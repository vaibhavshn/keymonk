# Written by tools/write-cask.sh on each release.
cask "keymonk" do
  token = ENV.fetch("HOMEBREW_GITHUB_API_TOKEN", "")
  headers = ["Accept: application/octet-stream"]
  headers << "Authorization: Bearer #{token}" unless token.empty?

  version "0.4.0"
  sha256 "7070818120be2c53394f8272c60a40e1d553a9aaf7d3cccb6cd59ca2c6ca6694"

  url "https://api.github.com/repos/vaibhavshn/keymonk/releases/assets/951585665",
      header: headers
  name "Keymonk"
  desc "Keyboard shortcuts for opening apps and doing things"
  homepage "https://github.com/vaibhavshn/keymonk"

  auto_updates true
  depends_on macos: :sequoia
  depends_on arch: :arm64

  app "Keymonk.app"

  uninstall quit: "app.keymonk.Keymonk"

  zap trash: [
    "~/.config/keymonk",
    "~/Library/Application Support/Keymonk",
  ]

  caveats <<~EOS
    Apple hasn't notarized Keymonk, so macOS blocks its first launch. To allow it, open Keymonk
    once, then choose Open Anyway in System Settings, Privacy & Security.
  EOS
end
