# Written by tools/write-cask.sh on each release.
cask "keymonk" do
  token = ENV.fetch("HOMEBREW_GITHUB_API_TOKEN", "")
  headers = ["Accept: application/octet-stream"]
  headers << "Authorization: Bearer #{token}" unless token.empty?

  version "0.3.0"
  sha256 "4b4ce3c05c8e6e7afe7b4bdacf8fa958f66fd1f0b697d2b60f236841ab323275"

  url "https://api.github.com/repos/vaibhavshn/keymonk/releases/assets/951550294",
      header: headers
  name "Keymonk"
  desc "Keyboard shortcuts for opening apps and doing things"
  homepage "https://github.com/vaibhavshn/keymonk"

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
