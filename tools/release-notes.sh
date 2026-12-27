#!/bin/bash
# Prints what's new since the last release: each commit, with the pull request it came from and the
# issues it mentions. GitHub turns the numbers and the commits into links.
# Usage: tools/release-notes.sh [from] [to]   (GITHUB_REPOSITORY and gh add the pull requests)
set -euo pipefail
cd "$(dirname "$0")/.."

to=${2:-HEAD}
from=${1:-$(git describe --tags --abbrev=0 --match 'v*' "$to^" 2>/dev/null || true)}
range=${from:+$from..}$to

pulls() { # number and text of each pull request a commit came from
  [[ -n "${GITHUB_REPOSITORY:-}" ]] || return 0
  gh api "repos/$GITHUB_REPOSITORY/commits/$1/pulls" \
    --jq '.[] | [.number, ((.body // "") | gsub("[\\t\\r\\n]+"; " "))] | @tsv' 2>/dev/null || true
}

echo "## What's new"
echo
some=false
for sha in $(git rev-list --no-merges --reverse "$range"); do
  title=$(git log -1 --format=%s "$sha")
  # The commit that only sets the version says nothing new.
  if [[ "$title" =~ ^Keymonk\ [0-9.]+$ ]]; then continue; fi

  refs=$(git log -1 --format=%B "$sha" | grep -oE '(^|[^A-Za-z0-9&/])#[0-9]+' | grep -oE '#[0-9]+' || true)
  while IFS=$'\t' read -r number body; do
    if [[ -z "$number" ]]; then continue; fi
    # The pull request itself, and the issues it says it closes.
    closes=$(echo "$body" | grep -oiE '(close[sd]?|fix(e[sd])?|resolve[sd]?):? #[0-9]+' | grep -oE '#[0-9]+' || true)
    refs="$refs #$number $closes"
  done <<<"$(pulls "$sha")"

  # Only the numbers that the title doesn't already show, each once.
  extra=""
  for ref in $(echo "$refs" | tr ' ' '\n' | sort -u -t'#' -k2n); do
    if [[ ! "$title" =~ $ref([^0-9]|$) ]]; then extra="$extra${extra:+, }$ref"; fi
  done
  echo "- $title${extra:+ ($extra)} $sha"
  some=true
done
if ! $some; then echo "- Small fixes"; fi

if [[ -n "$from" && -n "${GITHUB_REPOSITORY:-}" ]]; then
  echo
  echo "All changes: https://github.com/$GITHUB_REPOSITORY/compare/$from...${RELEASE_TAG:-$to}"
fi
echo
echo "For Apple silicon Macs with macOS 15 or newer."
