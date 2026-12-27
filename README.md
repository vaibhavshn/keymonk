# Keymonk

Your own keyboard shortcuts for opening apps and doing things on a Mac, written in
[Blood](https://blood-lang.org) with its own UI library.

![All shortcuts](docs/list.png)

![The leader panel](docs/leader.png)

## Install with Homebrew

You need an Apple silicon Mac with macOS 15 or newer.

```sh
brew tap vaibhavshn/keymonk https://github.com/vaibhavshn/keymonk
brew install --cask vaibhavshn/keymonk/keymonk
```

While this repository is private, sign in to GitHub first with an account that can see it, and give
Homebrew that sign-in for the download:

```sh
brew install gh
gh auth login --hostname github.com --git-protocol https --web
gh auth setup-git
export HOMEBREW_GITHUB_API_TOKEN="$(gh auth token)"
```

If you built Keymonk yourself before, quit it and move that copy out of Applications first.

Apple hasn't notarized Keymonk, so macOS blocks its first launch. Open it once, then choose
**Open Anyway** in System Settings, Privacy & Security.

## Or download it

Each [release](https://github.com/vaibhavshn/keymonk/releases) has the app in a zip. Unpack it, drag
Keymonk into Applications, and allow the first launch as above.

## Updates

Once a day Keymonk asks GitHub for the newest release, downloads it in the background, and checks its
checksum and signature. Then a note in the sidebar, a line in the menu bar menu and a dot on the icon
offer to restart. Nothing installs until you choose that, and Settings has a switch to turn it off.

It's the same however you installed it. Homebrew knows Keymonk updates itself, so `brew upgrade`
leaves it alone. Two things to know:

- Updates need public releases, so they find nothing while this repository is private.
- macOS sees each version as a new app until Keymonk is signed with an Apple Developer ID, so it may
  ask for the permissions below again after an update.

## Build it yourself

You need an Apple silicon Mac with macOS 15 or newer, the Xcode Command Line Tools 16.3 or newer
(`xcode-select --install`), and Blood 0.0.23:

```sh
mkdir -p ~/.local/blood && cd ~/.local/blood
curl -fsSLO https://github.com/anomalyco/blood/releases/download/v0.0.23/blood-0.0.23-macos-arm64.tar.gz
tar xzf blood-0.0.23-macos-arm64.tar.gz && export PATH="$HOME/.local/blood:$PATH"
```

Then, in this folder:

```sh
tools/make-app.sh
cp -R build/Keymonk.app /Applications/
open /Applications/Keymonk.app
```

Open it from Applications rather than from the build folder: starting at login and macOS's
permissions both belong to the app in that place.

## Try these first

Keymonk was written and tested on Linux, where every page, the logic and the file handling run,
but macOS's own parts don't. These are the parts to check on a Mac, in this order:

1. **The window opens** with "Make your first shortcut", and a small stack of keys sits in the menu bar.
2. **A shortcut fires.** Add "Open" for your terminal, close the window, and press Control Option T.
   Press it again and the app hides.
3. **The menu bar icon.** A click opens the window. A right click shows Pause and Quit.
4. **Dark mode.** Add it and press Control Option D. macOS asks once about System Events.
5. **A new tab** in your browser. macOS asks once about that browser.
6. **A browser profile.** New shortcut, "New window in an app", your browser, then its profile. Try it
   with the browser already open, and again with it closed.
7. **The recorder.** Try Command Q, Option E, Command Space and F13, and hold a shortcut down for a
   second. The keys you hold show as you press them.
8. **App icons.** Rows for an app show that app's own icon.
9. **The leader panel.** Press Control Option K, then a letter. Try Space to search, and Escape.
10. **Settings:** hide the menu bar icon, open Keymonk again from Spotlight, and turn on Open at login.

If something is off, run it from Terminal to see any message:
`/Applications/Keymonk.app/Contents/MacOS/keymonk`

## What it does

| | |
|---|---|
| **Apps** | Open or bring forward, press again to hide. New tab, new window, quit. |
| **Browser profiles** | A new window or a link in a chosen profile of Chrome, Brave, Edge, Vivaldi or Firefox. |
| **Files and links** | A folder, a project in your editor, a page, localhost. |
| **Mac controls** | Dark mode, keep awake, display off, screen saver, sound, Mission Control, screenshots. |
| **Commands and text** | A shell command, an Apple Shortcut, saved text to the clipboard, keys pressed in an app. |

- **Leader key.** Press Control Option K, let go, then one letter. The panel shows what each letter
  does, and Space searches everything.
- **Clash checks** against your own shortcuts, the ones macOS has turned on, and the ones most apps use.
- **Pause** everything from the sidebar, the menu bar, or a shortcut of its own.
- **A plain file**, `~/.config/keymonk/shortcuts.toml`. Edit it by hand, or keep it with your dotfiles.
  Set `KEYMONK_FILE` to keep it somewhere else. `keymonk --check` says what's wrong with it.

```toml
[[shortcut]]
keys = "ctrl+alt+w"
after_leader = "w"
do = "new-window"
app = "Google Chrome"
app_id = "com.google.Chrome"
profile = "Profile 1"
profile_name = "Work"
```

## How tabs, windows and profiles open

`open -n` starts a second copy of an app, which is wrong for most of them, so Keymonk only uses it
where the app expects it.

- **New tabs** ask the running app through its own scripting commands: Safari, the Chrome family,
  iTerm2 and Ghostty. Firefox takes a request on its command line. Any other app gets Command T
  pressed for you, which needs the strong permission below.
- **Windows and profiles in Chrome's family and Firefox** use
  `open -n -b <browser> --args --profile-directory="Profile 1" --new-window`. The second copy hands
  its request to the browser that's already open and closes. macOS doesn't ask about this.
- **A new tab in a chosen profile** isn't possible: Chrome refuses its new tab page on the command
  line. Use a new window, or a link, which opens as a tab.
- **Safari profiles** can't be opened from outside Safari as far as I could find.
- **Firefox's newer profile switcher** keeps its profiles elsewhere. Keymonk lists the ones on
  Firefox's `about:profiles` page.

## Permissions

| What | macOS asks | Needed for |
|---|---|---|
| Shortcuts in every app | nothing | everything |
| Controlling an app (Automation) | once per app | dark mode, new tabs, windows in Safari, iTerm2, Ghostty, Terminal and Finder |
| Pressing keys (called Accessibility before macOS 27) | once, with a strong warning | "Press keys in an app", and tabs or windows in apps with no command for them |

The build is signed for your Mac only, so macOS may ask again after each rebuild. With a signing
identity, `KEYMONK_SIGN="its name" tools/make-app.sh` avoids that.

## Safety

- Keymonk asks macOS for its own shortcuts and nothing else, so it never sees what you type.
- Its only network connections are the daily look for a new version on GitHub, and its download. Turn
  that off in Settings and it makes none.
- A command, Apple Shortcut, key press or file open that arrives in the file or an import stays off
  until you've seen the whole of it and allowed it. Changing one letter asks again. What you've
  allowed is kept apart from the file, in `~/Library/Application Support/Keymonk/allowed`.
- Imported shortcuts arrive switched off and can't take keys you already use.
- A file Keymonk can't read is left alone, and your last working shortcuts stay on.

## Known limits

- Commands run with your login shell (`zsh -lc`), which reads `.zprofile` but not `.zshrc`.
- Keys that macOS or another app already took, such as Command Space, never reach the recorder. It
  says so when that happens.
- F1 to F12 act as brightness and sound keys unless you hold Fn too, or change that in System
  Settings under Keyboard.
- While you type in the leader panel, input methods such as Japanese aren't supported.

## Branches and releases

Work happens on `dev`. A push to `main` with a new version runs `.github/workflows/release.yml`, which
tests and builds Keymonk on a Mac, makes a GitHub release with the app in it, and updates
`Casks/keymonk.rb` so Homebrew installs that release.

1. On `dev`, raise the version in `package.blood`, `src/model.blood` and `assets/Info.plist`.
   `tools/version.sh` checks that they agree.
2. Merge `dev` into `main`.
3. Afterwards, merge `main` back into `dev`, which brings the Homebrew change with it.

## Inside

| File | |
|---|---|
| `src/keys.blood` | Shortcuts as text, as macOS key codes, and as keycaps |
| `src/actions.blood` | What each action does, planned as exact steps before anything runs |
| `src/browsers.blood` | Browser profiles |
| `src/store.blood` | The shortcuts file and clash checks |
| `src/mac.blood` | Every call to macOS |
| `src/model.blood` | The state, and what each click and key changes |
| `src/updates.blood` | Finding, checking and installing new versions |
| `src/run.blood`, `src/main.blood` | Running shortcuts, and the main loop |
| `src/kit.blood`, `src/draw.blood`, `src/pages.blood` | The controls, pages and panels |

`blood test` runs the tests. `keymonk --screenshot out.png --view list-light` draws a page without a
window; `src/demo.blood` has the names. Icons are from [Lucide](https://lucide.dev) (ISC licence),
turned into strokes by `tools/make-icons.py`.

## Licence

[MIT](LICENSE). The icons keep their own licence, in `assets/LUCIDE-LICENSE.txt`.
