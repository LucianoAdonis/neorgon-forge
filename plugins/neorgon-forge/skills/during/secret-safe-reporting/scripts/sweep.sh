#!/usr/bin/env bash
# Sweep a repo for credential-shaped content before it is published.
#
# Why the skill needs it: .gitignore does nothing for an already-tracked file,
# and a value deleted in a later commit is still in every clone's history. The
# default scan covers the working tree and the index: what a commit made now
# would contain. --history scans every reachable blob, which is the check that
# matters before a repo's FIRST push: after that push, history is public.
#
# This is a pre-publish tripwire, not a substitute for gitleaks/trufflehog in
# CI. It reports file and line, never the matched value itself: a sweep whose
# own output leaks the secret would be the joke writing itself.
#
# Reads only. Nothing here writes to the surveyed repo; git's error text goes to
# one temp file under $TMPDIR, removed on exit.
#
# A scan that could not run is never reported as clean. When git cannot list or
# read what it was asked to search (a sync-conflict file such as
# ".git/refs/heads/main 2" makes `git rev-list --all` fail), the sweep names the
# repo and git's error on stderr and exits 2. It used to swallow that error and
# print "clean" for four repos it had not scanned at all.
#
# Usage: sweep.sh [dir] [--history]
# Exit:  0 nothing found, 1 hits to inspect, 2 the sweep could not run (no verdict)
set -uo pipefail

DIR="."
HISTORY=0
for arg in "$@"; do
  case "$arg" in
    --history) HISTORY=1 ;;
    *) DIR="$arg" ;;
  esac
done
[ -d "$DIR" ] || { printf 'sweep: no such directory: %s\n' "$DIR" >&2; exit 2; }
cd "$DIR" || exit 2
WHERE=$(pwd -P)

head_() { printf '\n\033[1m== %s\033[0m\n' "$1"; }
dim()   { printf '\033[2m%s\033[0m\n' "$1"; }
red()   { printf '\033[31m%s\033[0m\n' "$1"; }

# One pattern per shape, alternated. Fixed provider prefixes are the strongest
# signals; bare hex runs are word-bounded to cut noise from minified assets.
PATTERN='AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{36}|xox[baprs]-[A-Za-z0-9-]{10}|sk-[A-Za-z0-9_-]{20}|eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.|BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY|[a-z+]+://[^/:[:space:]]+:[^@[:space:]]+@|(^|[^0-9a-fA-F])[0-9a-fA-F]{32,}([^0-9a-fA-F]|$)'

findings=0
scan_errors=0

ERR=$(mktemp "${TMPDIR:-/tmp}/sweep-err.XXXXXX") || {
  printf 'sweep: %s: cannot create a temp file for git errors\n' "$WHERE" >&2; exit 2; }
trap 'rm -f "$ERR"' EXIT

# Called when a git command the scan depends on failed. It names the repo and
# git's own words on stderr, and marks the run as having no verdict.
scan_failed() { # <what could not be done> <git exit status>
  local msg
  msg=$(tr '\n' ' ' <"$ERR" | sed 's/ *$//')
  [ -n "$msg" ] || msg="git exited $2 and said nothing"
  printf 'sweep: %s: cannot %s: %s\n' "$WHERE" "$1" "$msg" >&2
  red "  NOT SCANNED: git could not $1 (the error is on stderr)"
  scan_errors=$((scan_errors + 1))
}

report() { # <where> <grep output lines "path:line:content" or "sha:content">
  local where="$1" hits="$2"
  [ -n "$hits" ] || return 0
  red "  $where"
  # File and line only: printing the matched value would make this script the leak.
  printf '%s\n' "$hits" | cut -d: -f1-2 | sort -u | sed 's/^/    /' | head -40
  findings=$((findings + $(printf '%s\n' "$hits" | wc -l | tr -d ' ')))
}

head_ "Working tree"
if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  # git grep exits 1 for "no match"; anything above 1 is git failing to search.
  hits=$(git grep -nIE "$PATTERN" -- . 2>"$ERR"); rc=$?
  if [ "$rc" -gt 1 ]; then scan_failed "search the working tree" "$rc"; else report "tracked files" "$hits"; fi
  head_ "Index (what a commit right now would contain)"
  hits=$(git grep -nIE --cached "$PATTERN" -- . 2>"$ERR"); rc=$?
  if [ "$rc" -gt 1 ]; then scan_failed "search the index" "$rc"; else report "staged content" "$hits"; fi

  # .env-class files tracked at all is its own finding, match or no match.
  head_ "Tracked env files"
  tracked=$(git ls-files 2>"$ERR"); rc=$?
  envs=$(printf '%s\n' "$tracked" | grep -E '(^|/)\.env(\.|$)' | grep -vE '\.(example|sample|template)$' || true)
  if [ "$rc" -ne 0 ]; then
    scan_failed "list tracked files" "$rc"
  elif [ -n "$envs" ]; then
    red "  tracked: .gitignore does not untrack a file already committed:"
    printf '%s\n' "$envs" | sed 's/^/    /'
    findings=$((findings + 1))
    dim "    fix: git rm --cached <file>, and the value it held is in history, see --history"
  else
    dim "  none tracked"
  fi

  if [ "$HISTORY" -eq 1 ]; then
    head_ "History (every reachable blob)"
    dim "  slow on large repos; the check that matters before a FIRST push"
    # Any complaint from rev-list counts as a failure, not only a non-zero exit:
    # a git that warns about a broken ref and carries on has skipped that ref's
    # history, and "clean" would describe commits it never walked.
    revs=$(git rev-list --all 2>"$ERR"); rc=$?
    if [ "$rc" -ne 0 ] || [ -s "$ERR" ]; then
      scan_failed "enumerate history (git rev-list --all)" "$rc"
      dim "    a ref named like 'refs/heads/main 2' is usually a file-sync conflict copy inside .git"
    else
      hist="" hist_ok=1
      while IFS= read -r c; do
        [ -n "$c" ] || continue
        out=$(git grep -lIE "$PATTERN" "$c" -- . 2>"$ERR"); rc=$?
        if [ "$rc" -gt 1 ]; then
          scan_failed "search commit $c" "$rc"
          hist_ok=0
          break
        fi
        [ -n "$out" ] && hist+="$out"$'\n'
      done <<<"$revs"
      hist=$(printf '%s' "$hist" | sort -u | head -60)
      if [ -n "$hist" ]; then
        red "  credential-shaped content in committed history:"
        printf '%s\n' "$hist" | sed 's/^/    /'
        findings=$((findings + 1))
        dim "    unpushed: squash to a clean root (and warn that old clones must hard-reset, not pull)"
        dim "    pushed:   the value is burned, rotate it first, then clean"
      elif [ "$hist_ok" -eq 1 ]; then
        dim "  clean"
      fi
    fi
  fi
else
  report "files (not a git repo)" "$(grep -rnIE --exclude-dir=node_modules --exclude-dir=.git "$PATTERN" . 2>/dev/null | head -60 || true)"
fi

head_ "Verdict"
if [ "$scan_errors" -gt 0 ]; then
  red "  NO VERDICT: $scan_errors part(s) of the scan could not run, so \"clean\" would be a guess"
  [ "$findings" -gt 0 ] && red "  $findings hit(s) in the parts that did run: inspect each"
  dim "  fix what git reported on stderr, then sweep again"
  exit 2
fi
if [ "$findings" -gt 0 ]; then
  red "  $findings hit(s): inspect each before publishing anything"
  dim "  a hit in a test fixture is still a hit: synthesize a same-shape substitute"
  dim "  (reference/shapes.md) rather than shipping the observed value"
  exit 1
fi
dim "  nothing credential-shaped found (this narrows the risk; it does not prove absence)"
exit 0
