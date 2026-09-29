#!/usr/bin/env bash
# Prove a Pathfinder canvas loads before handing it over.
#
# Uses the app's published validator, which wraps the app's own normalize.js:
# what it accepts is exactly what the canvas accepts. Prefers a local checkout
# when one is nearby; otherwise fetches the published copy once per run.
#
# A share link (#z= or #s=) is decoded here first, by share-link.mjs, which
# reads it exactly as the app does. The validator then sees a plain file, so a
# copy of validate.mjs older than the #z= format still checks a new link, and
# a link the app would refuse fails here even where validate.mjs is lenient.
#
# Usage: validate-canvas.sh <canvas.json | - | '#z=...' | '#s=...' | share-url>
# Exit: 0 clean, 1 items dropped or coerced, 2 unreadable or refused.
set -euo pipefail
TARGET="${1:?usage: validate-canvas.sh <canvas.json | - | '#z=...' | '#s=...' | share-url>}"
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# A file wins over a name that merely looks like a link. Any other argument
# with a hash is a link, and share-link.mjs says why the app would refuse one
# whose hash does not start with #z= or #s=.
if [ "$TARGET" != "-" ] && [ ! -f "$TARGET" ]; then
  case "$TARGET" in
    *'#'* | z=* | s=*)
      node "$HERE/share-link.mjs" decode "$TARGET" >"$TMP/canvas.json" || exit 2
      TARGET="$TMP/canvas.json"
      ;;
  esac
fi

# Not exec: the trap has to outlive the validator to remove the decoded copy.
validate() {
  local rc=0
  node "$1" "$TARGET" || rc=$?
  exit "$rc"
}

# Only a validate.mjs that is Pathfinder's: a checkout of another project can
# carry a file by the same name.
for local in \
  "./validate.mjs" \
  "./projects/pathfinder-site/validate.mjs" \
  "$HOME/dev/Personal/projects/pathfinder-site/validate.mjs"; do
  if [ -f "$local" ] && grep -q normalizeCanvas "$local"; then validate "$local"; fi
done

curl -fsS https://pathfinder.neorgon.com/validate.mjs -o "$TMP/validate.mjs"
validate "$TMP/validate.mjs"
