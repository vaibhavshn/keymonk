#!/bin/bash
# Prints what's new since the last release, as Markdown. Each line is a commit's title with a link to its pull
# request, or to the commit when there's none, and to the issues it closes. What people notice in the app
# comes first, then the website, then work on the project itself.
# Usage: tools/release-notes.sh [from] [to]   (gh adds the pull requests)
set -euo pipefail
cd "$(dirname "$0")/.."

to=${2:-HEAD}
from=${1:-$(git describe --tags --abbrev=0 --match 'v*' "$to^" 2>/dev/null || true)}
repo=${GITHUB_REPOSITORY:-vaibhavshn/keymonk}
url=https://github.com/$repo

pulls() { # number and text of each pull request a commit came from
  gh api "repos/$repo/commits/$1/pulls" \
    --jq '.[] | [.number, ((.body // "") | gsub("[\\t\\r\\n]+"; " "))] | @tsv' 2>/dev/null || true
}

closed() { # the issues a text says it closes
  grep -oiE '(close[sd]?|fix(e[sd])?|resolve[sd]?):? #[0-9]+' <<<"$1" | grep -oE '[0-9]+' || true
}

part() { # which part of the project a commit changes
  local files
  files=$(git show --format= --name-only "$1")
  if grep -qE '^(src|assets)/|^package\.|^tools/(make-app|write-cask)\.sh' <<<"$files"; then echo app
  elif grep -qvE '^site/' <<<"$files"; then echo project
  else echo site; fi
}

app="" site="" project=""
for sha in $(git rev-list --no-merges --reverse "${from:+$from..}$to"); do
  title=$(git log -1 --format=%s "$sha")
  # The commit that only sets the version says nothing new.
  if [[ "$title" =~ ^Keymonk\ [0-9.]+$ ]]; then continue; fi

  numbers="" issues=$(closed "$(git log -1 --format=%B "$sha")")
  # GitHub ends the title of a squashed pull request with its number.
  if [[ "$title" =~ ^(.*[^\ ])\ \(#([0-9]+)\)$ ]]; then title=${BASH_REMATCH[1]} numbers=${BASH_REMATCH[2]}; fi
  while IFS=$'\t' read -r number body; do
    if [[ "$number" =~ ^[0-9]+$ ]]; then numbers="$numbers $number" issues="$issues $(closed "$body")"; fi
  done <<<"$(pulls "$sha")"

  links=""
  for n in $(tr ' ' '\n' <<<"$numbers" | sort -un); do links="$links${links:+, }[#$n]($url/pull/$n)"; done
  if [[ -z "$links" ]]; then links="[\`${sha:0:7}\`]($url/commit/$sha)"; fi
  fixes=""
  for n in $(tr ' ' '\n' <<<"$issues" | sort -un); do fixes="$fixes${fixes:+, }[#$n]($url/issues/$n)"; done

  line="- $title ($links${fixes:+, fixes $fixes})"$'\n'
  case $(part "$sha") in
    app) app="$app$line" ;;
    site) site="$site$line" ;;
    *) project="$project$line" ;;
  esac
done

section() { if [[ -n "$2" ]]; then printf '### %s\n\n%s\n' "$1" "$2"; fi; }
if [[ -z "$app$site$project" ]]; then printf 'Small fixes.\n\n'; fi
section "In the app" "$app"
section "On the website" "$site"
section "In the project" "$project"

if [[ -n "$from" ]]; then echo "[Everything since ${from#v}]($url/compare/$from...${RELEASE_TAG:-$to})"; echo; fi
echo "For Apple silicon Macs with macOS 15 or newer."
