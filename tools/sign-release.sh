#!/bin/bash
# Signs a release, so that Keymonk's own updates accept it.
#
#   tools/sign-release.sh --new-key        once: makes the key and puts its public half into the app
#   tools/sign-release.sh --to-github      once: lets the release workflow sign, after you approve each release
#   tools/sign-release.sh 1.2.3            by hand: signs a release that went out without a signature
#   tools/sign-release.sh --file ZIP 1.2.3 for the workflow: writes ZIP.sig
#
# The key is an ordinary SSH key in ~/.ssh/keymonk-release, or wherever KEYMONK_RELEASE_KEY says. Give it a
# passphrase and keep a backup. Without it, people have to get the next version from Homebrew.
set -euo pipefail
cd "$(dirname "$0")/.."

key="${KEYMONK_RELEASE_KEY:-$HOME/.ssh/keymonk-release}"
source_file=src/updates.blood
repo=${GITHUB_REPOSITORY:-vaibhavshn/keymonk}

# The private half must never end up in the repo.
mkdir -p "$(dirname "$key")"
case "$(cd "$(dirname "$key")" && pwd -P)/" in
  "$(pwd -P)"/*) echo "Keep the key outside this folder, so it can't be pushed. $key is inside it." >&2; exit 1 ;;
esac

hex() { od -An -v -tx1 | tr -d ' \n'; }

# The last 32 bytes of an Ed25519 public key are the key itself.
public_half() { if [[ -f "$key.pub" ]]; then cat "$key.pub"; else ssh-keygen -y -f "$key"; fi | cut -d' ' -f2 | base64 -d | tail -c 32 | hex; }

need_key() {
  [[ -f "$key" ]] || { echo "There's no key at $key yet. Make one with tools/sign-release.sh --new-key" >&2; exit 1; }
  grep -q "RELEASE_KEY: str = \"$(public_half)\"" "$source_file" || { echo "The app expects another key than $key." >&2; exit 1; }
}

need_version() { [[ "${1:-}" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || { sed -n '2,10s/^# \{0,1\}//p' "$0" >&2; exit 1; }; }

sign() { # the download and its version; writes the signature beside it
  printf 'keymonk release\n%s\n%s\n' "$2" "$(shasum -a 256 "$1" | cut -d' ' -f1)" > "$work/statement"
  rm -f "$work/statement.sig"
  ssh-keygen -q -Y sign -n keymonk-release -f "$key" "$work/statement"
  # The last 64 bytes of the signature file are the signature itself.
  sed '/^-----/d' "$work/statement.sig" | base64 -d | tail -c 64 | hex > "$1.sig"
}

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

case "${1:-}" in
--new-key)
  if [[ -e "$key" ]]; then echo "There's a key at $key already."; else ssh-keygen -t ed25519 -C "Keymonk releases" -f "$key"; fi
  half="$(public_half)"
  [[ "$half" =~ ^[0-9a-f]{64}$ ]] || { echo "$key isn't an Ed25519 key." >&2; exit 1; }
  sed -i.old "s/^pub const RELEASE_KEY: str = \".*\"$/pub const RELEASE_KEY: str = \"$half\"/" "$source_file" && rm "$source_file.old"
  grep -q "RELEASE_KEY: str = \"$half\"" "$source_file"
  echo "$source_file has the public half now. Commit it, and every version from the next release on checks for this key."
  ;;

--to-github)
  need_key
  [[ "$(gh api "repos/$repo" --jq .private)" == "false" ]] || { echo "Make $repo public first. GitHub can't ask for your approval in a private one." >&2; exit 1; }
  # Only main can use it, and only after the person running this has approved the release.
  env="repos/$repo/environments/release"
  gh api -X PUT "$env" --silent --input - <<EOF
{ "prevent_self_review": false, "reviewers": [{ "type": "User", "id": $(gh api user --jq .id) }],
  "deployment_branch_policy": { "protected_branches": false, "custom_branch_policies": true } }
EOF
  if [[ -z "$(gh api "$env/deployment-branch-policies" --jq '.branch_policies[] | select(.name == "main") | .name')" ]]; then
    gh api -X POST "$env/deployment-branch-policies" -f name=main -f type=branch --silent
  fi
  asks="$(gh api "$env" --jq '[.protection_rules[] | select(.type == "required_reviewers")] | length')"
  [[ "$asks" == "1" ]] || { echo "GitHub didn't switch on your approval, so the key stays here." >&2; exit 1; }
  # GitHub keeps secrets encrypted, and the workflow can't type a passphrase, so a copy goes there without one.
  (umask 077 && cp "$key" "$work/key")
  ssh-keygen -q -p -N "" -f "$work/key"
  gh secret set RELEASE_SIGNING_KEY --repo "$repo" --env release < "$work/key"
  echo "Done. Each release now waits for your approval on GitHub, and is signed there."
  ;;

--file)
  zip="${2:-}"; need_version "${3:-}"; need_key
  [[ -f "$zip" ]] || { echo "There's no $zip." >&2; exit 1; }
  sign "$zip" "$3"
  echo "Signed $(basename "$zip")"
  ;;

*)
  version="${1:-}"; need_version "$version"; need_key
  zip="$work/Keymonk-$version-arm64.zip"
  gh release download "v$version" --repo "$repo" --pattern "$(basename "$zip")" --dir "$work"
  git fetch --quiet --tags origin
  echo "Keymonk $version, from $(git log -1 --format='%h %s' "v$version")"
  echo "Checksum: $(shasum -a 256 "$zip" | cut -d' ' -f1)"
  read -r -p "Sign it? [y/N] " answer
  [[ "$answer" == [yY]* ]] || exit 1
  sign "$zip" "$version"
  gh release upload "v$version" "$zip.sig" --repo "$repo" --clobber
  echo "Signed. Keymonk will offer $version to people now."
  ;;
esac
