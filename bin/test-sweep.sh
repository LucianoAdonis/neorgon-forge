#!/usr/bin/env bash
# sweep.sh is the guard that runs before a repo's first push, so the one thing
# it must never do is say "clean" about history it did not read. It did: four
# repos had an iCloud sync-conflict file named "refs/heads/main 2" inside .git,
# `git rev-list --all` failed on it, the sweep threw the error away, and its
# verdict was "nothing credential-shaped found". This is the test that trips
# that, with a negative control (a healthy repo stays clean) and a positive one
# (a credential deleted in a later commit is still found in history).
#
# SWEEP=<path> points it at another copy of the script, which is how the fix
# was shown to fail against the version before it.
set -uo pipefail

REPO="$(cd "$(dirname "$0")/.." && pwd)"
SWEEP="${SWEEP:-$REPO/plugins/neorgon-forge/skills/during/secret-safe-reporting/scripts/sweep.sh}"
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT
fail=0

red()   { printf '\033[31m  FAIL %s\033[0m\n' "$1"; fail=1; }
green() { printf '\033[32m  ok   %s\033[0m\n' "$1"; }

# No global hooks, signing or identity from the machine running the test.
g() { git -c core.hooksPath=/dev/null -c commit.gpgsign=false \
          -c user.name=test -c user.email=test@example.invalid "$@"; }

# The sweep colours its output; strip the escapes so a line-anchored match sees
# the words and not the terminal codes around them.
plain() { sed $'s/\033\\[[0-9;]*m//g'; }

# A repo with one committed, harmless file.
new_repo() {
  mkdir -p "$1"
  g -c init.defaultBranch=main init -q "$1"
  printf 'hello\n' >"$1/a.txt"
  g -C "$1" add a.txt
  g -C "$1" commit -qm one
}

printf '\n\033[1m== secret-safe-reporting/sweep.sh\033[0m\n'
printf '\033[2m  script: %s\033[0m\n' "$SWEEP"

# 1. History git cannot enumerate is never reported as clean. The conflict copy
#    holds the same sha as the real ref, exactly as a file-sync copy would.
new_repo "$WORK/broken"
branch=$(git -C "$WORK/broken" symbolic-ref --short HEAD)
cp "$WORK/broken/.git/refs/heads/$branch" "$WORK/broken/.git/refs/heads/$branch 2"
where=$(cd "$WORK/broken" && pwd -P)
out=$(bash "$SWEEP" "$WORK/broken" --history 2>"$WORK/stderr" | plain); rc=${PIPESTATUS[0]}
err=$(cat "$WORK/stderr")

if [ "$rc" -eq 0 ]; then
  red "exit 0 on a repo whose history git could not enumerate"
elif [ "$rc" -eq 2 ]; then
  green "exits 2 (no verdict) when git cannot enumerate history"
else
  red "exit $rc: non-zero, but not the documented 2 for a sweep that could not run"
fi
if grep -q 'nothing credential-shaped found' <<<"$out"; then
  red "printed the clean verdict without having scanned history"
else
  green "no clean verdict for history it did not read"
fi
if sed -n '/History (every reachable blob)/,/Verdict/p' <<<"$out" | grep -qx '[[:space:]]*clean'; then
  red "the history section says clean"
else
  green "the history section does not say clean"
fi
if grep -qF "$where" <<<"$err"; then
  green "stderr names the repo"
else
  red "stderr does not name the repo: '$err'"
fi
if grep -q 'rev-list' <<<"$err"; then
  green "stderr carries the git command that failed"
else
  red "stderr does not say which git command failed: '$err'"
fi

# 2. Negative control: the same repo without the conflict file is clean. A guard
#    that fails on every repo is as useless as one that passes on every repo.
new_repo "$WORK/healthy"
out=$(bash "$SWEEP" "$WORK/healthy" --history 2>&1); rc=$?
if [ "$rc" -eq 0 ] && grep -q 'nothing credential-shaped found' <<<"$out"; then
  green "a healthy repo still sweeps clean"
else
  red "a healthy repo did not sweep clean (exit $rc)"
fi

# 3. Positive control: a credential deleted in a later commit is still found in
#    history. The value is assembled at run time from pieces, so this file does
#    not itself match the pattern, and it reads as synthetic at a glance.
new_repo "$WORK/leaky"
printf 'aws_key = %s%s%s\n' 'AKIA' 'EXAMPLE' 'EXAMPLE00' >"$WORK/leaky/config.txt"
g -C "$WORK/leaky" add config.txt
g -C "$WORK/leaky" commit -qm "add config"
rm -f "$WORK/leaky/config.txt"
g -C "$WORK/leaky" commit -qam "remove config"
out=$(bash "$SWEEP" "$WORK/leaky" --history 2>&1); rc=$?
if [ "$rc" -eq 1 ] && grep -q 'config.txt' <<<"$out"; then
  green "a credential removed from the tree is still found in history"
else
  red "missed a credential that only history holds (exit $rc)"
fi
if grep -q 'EXAMPLEEXAMPLE00' <<<"$out"; then
  red "printed the matched value: the sweep is the leak"
else
  green "reports where, never the value"
fi

printf '\n'
[ "$fail" -eq 0 ] && { printf '\033[32msweep.sh checks passed.\033[0m\n'; exit 0; }
printf '\033[31msweep.sh checks failed.\033[0m\n'; exit 1
