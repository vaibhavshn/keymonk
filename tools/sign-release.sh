#!/bin/bash
# Signs a release, so that Keymonk's own updates accept it. Run it on your own Mac, never on GitHub.
#
#   tools/sign-release.sh --new-key    once: makes the key and puts its public half into the app
#   tools/sign-release.sh 1.2.3        after each release: signs it and adds the signature to it
#
# The key is an ordinary SSH key in ~/.ssh/keymonk-release, or wherever KEYMONK_RELEASE_KEY says. Give it a
# passphrase and keep a backup. Without it, people have to get the next version from Homebrew.
set -euo pipefail
cd "$(dirname "$0")/.."

key="${KEYMONK_RELEASE_KEY:-$HOME/.ssh/keymonk-release}"
source_file=src/updates.blood

# The private half must never end up in the repo.
mkdir -p "$(dirname "$key")"
case "$(cd "$(dirname "$key")" && pwd -P)/" in
  "$(pwd -P)"/*) echo "Keep the key outside this folder, so it can't be pushed. $key is inside it." >&2; exit 1 ;;
esac

# The last 32 bytes of an Ed25519 public key are the key itself.
public_half() { cut -d' ' -f2 "$1.pub" | base64 -d | tail -c 32 | xxd -p | tr -d '\n'; }

if [[ "${1:-}" == "--new-key" ]]; then
  if [[ -e "$key" ]]; then echo "There's a key at $key already."; else ssh-keygen -t ed25519 -C "Keymonk releases" -f "$key"; fi
  hex="$(public_half "$key")"
  [[ "$hex" =~ ^[0-9a-f]{64}$ ]] || { echo "$key isn't an Ed25519 key." >&2; exit 1; }
  sed -i.old "s/^pub const RELEASE_KEY: str = \".*\"$/pub const RELEASE_KEY: str = \"$hex\"/" "$source_file" && rm "$source_file.old"
  grep -q "RELEASE_KEY: str = \"$hex\"" "$source_file"
  echo "$source_file has the public half now. Commit it, and every version from the next release on checks for this key."
  exit 0
fi

version="${1:-}"
[[ "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || { sed -n '2,8s/^# \{0,1\}//p' "$0" >&2; exit 1; }
[[ -f "$key" ]] || { echo "There's no key at $key yet. Make one with tools/sign-release.sh --new-key" >&2; exit 1; }
grep -q "RELEASE_KEY: str = \"$(public_half "$key")\"" "$source_file" || { echo "The app expects another key than $key." >&2; exit 1; }

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
name="Keymonk-$version-arm64.zip"
gh release download "v$version" --pattern "$name" --dir "$work"
sum="$(shasum -a 256 "$work/$name" | cut -d' ' -f1)"
git fetch --quiet --tags origin

echo "Keymonk $version, from $(git log -1 --format='%h %s' "v$version")"
echo "Checksum: $sum"
read -r -p "Sign it? [y/N] " answer
[[ "$answer" == [yY]* ]] || exit 1

printf 'keymonk release\n%s\n%s\n' "$version" "$sum" > "$work/statement"
ssh-keygen -q -Y sign -n keymonk-release -f "$key" "$work/statement"
# The last 64 bytes of the signature file are the signature itself.
sed '/^-----/d' "$work/statement.sig" | base64 -d | tail -c 64 | xxd -p | tr -d '\n' > "$work/$name.sig"
gh release upload "v$version" "$work/$name.sig" --clobber
echo "Signed. Keymonk will offer $version to people now."
