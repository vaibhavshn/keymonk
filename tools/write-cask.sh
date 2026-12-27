#!/bin/bash
# Writes the Homebrew cask for a release that's already on GitHub, into a copy of the tap:
#   tools/write-cask.sh 0.4.0 build/Keymonk-0.4.0-arm64.zip ../homebrew-tap
# KEYMONK_URL makes it install from there instead, to try a build that isn't released yet.
set -euo pipefail
version=$1 zip=$2 tap=$3

repo=${GITHUB_REPOSITORY:-vaibhavshn/keymonk}
name=$(basename "$zip")
sha=$(shasum -a 256 "$zip" | cut -d' ' -f1)
private=false
if [[ -z "${KEYMONK_URL:-}" ]]; then private=$(gh api "repos/$repo" --jq .private); fi

if [[ -n "${KEYMONK_URL:-}" ]]; then
  before=''
  url="  url \"$KEYMONK_URL\""
elif [[ "$private" == "true" ]]; then
  # A private release only downloads through GitHub's API, with a token.
  asset=$(gh api "repos/$repo/releases/tags/v$version" --jq ".assets[] | select(.name == \"$name\") | .id")
  if [[ -z "$asset" ]]; then echo "Release v$version has no $name." >&2; exit 1; fi
  before='  token = ENV.fetch("HOMEBREW_GITHUB_API_TOKEN", "")
  headers = ["Accept: application/octet-stream"]
  headers << "Authorization: Bearer #{token}" unless token.empty?

'
  url="  url \"https://api.github.com/repos/$repo/releases/assets/$asset\",
      header: headers"
else
  before=''
  url="  url \"https://github.com/$repo/releases/download/v#{version}/Keymonk-#{version}-arm64.zip\""
fi

mkdir -p "$tap/Casks"
cat > "$tap/Casks/keymonk.rb" <<EOF
# Written by Keymonk's release workflow.
cask "keymonk" do
${before}  version "$version"
  sha256 "$sha"

$url
  name "Keymonk"
  desc "Keyboard shortcuts for opening apps and doing things"
  homepage "https://github.com/$repo"

  auto_updates true
  depends_on macos: :sequoia
  depends_on arch: :arm64

  app "Keymonk.app"

  # Keymonk isn't notarized, so macOS would warn about the download the first time it opens.
  postflight_steps do
    run "/usr/bin/xattr", args: ["-dr", "com.apple.quarantine", "{{appdir}}/Keymonk.app"], must_succeed: false
  end

  uninstall quit: "app.keymonk.Keymonk"

  zap trash: [
    "~/.config/keymonk",
    "~/Library/Application Support/Keymonk",
    "~/Library/Caches/app.keymonk.Keymonk.running",
    "~/Library/Caches/app.keymonk.Keymonk.update",
  ]
end
EOF
