<div align="center">
  <img src="docs/images/icon.png" width="128" height="128" alt="">
  <h1>Keymonk</h1>
  <p>Your own keyboard shortcuts for opening apps and getting things done on a Mac.</p>
</div>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/shortcuts-dark.png">
  <img src="docs/images/shortcuts-light.png" alt="Keymonk's window with a list of shortcuts, grouped by apps, browser, system and scripts">
</picture>

## Features

- **Apps:** open an app, press again to hide it, or open a new tab or window in it.
- **Browser profiles:** open a window or a link in the right profile of Chrome, Brave, Edge, Vivaldi or Firefox.
- **Mac controls:** dark mode, sound, screenshots, Do Not Disturb, locking the screen and keeping the Mac awake.
- **Windows:** move the window in front to a half, a quarter, a third or the next display.
- **Files, links and text:** open a project in your editor, or paste a saved snippet.
- **Commands:** run a shell command, a script or an Apple Shortcut, see what's running and stop it.
- **Steps:** do several things in order with one shortcut.
- **Leader key:** press Option K, then a letter. Groups put a whole set behind one letter.
- **Shortcuts per app:** the same key can do one thing in Chrome and another in Zed.
- **Clash warnings:** know when macOS, most apps or you already use a key.
- **One plain file** for everything, ready for your dotfiles.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/leader-dark.png">
  <img src="docs/images/leader-light.png" width="540" alt="The leader panel, showing which letter runs which shortcut, and three groups">
</picture>

## Install

Keymonk needs an Apple silicon Mac with macOS 15 or newer.

### Homebrew

```sh
brew install --cask vaibhavshn/tap/keymonk
```

### Download

Get the zip from the [latest release](https://github.com/vaibhavshn/keymonk/releases/latest), unpack it
and drag Keymonk into Applications.

## Usage

1. Open Keymonk and choose **New shortcut**, or pick one from **Ideas**.
2. Choose what it does, then press the keys you want.
3. Close the window. Your shortcuts keep working from the menu bar.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/edit-dark.png">
  <img src="docs/images/edit-light.png" alt="Setting up a shortcut that opens a new Chrome window in the Work profile">
</picture>

Click the menu bar icon and choose Settings to open the window again. Its menu also stops what's
running, looks for updates and quits. You can hide the icon in Settings.

Everything is saved in `~/.config/keymonk/shortcuts.toml`. The
[shortcuts file guide](docs/shortcuts-file.md) shows what you can write there.

## Permissions

Shortcuts work in every app with nothing to grant. Some actions need more:

| macOS asks about | When | Needed for |
|---|---|---|
| Automation | once per app | dark mode, new tabs, and new windows in some apps |
| Accessibility | once | moving windows, pasting snippets, and pressing keys in an app that can't be controlled any other way |

From macOS 27 on, listing your browser's profiles also needs a switch under Files & Folders. Keymonk shows you where.

## Privacy

- Keymonk never sees what you type. macOS only tells it when one of your own shortcuts is pressed.
- It goes online only to look for updates and for anonymous usage stats, each at most once a day. You can turn
  both off in Settings.
- The stats count how many people use Keymonk. They hold Keymonk's version, the macOS version and roughly how long
  Keymonk has been installed, with no ID and nothing about you or your shortcuts.
  [Everything that's sent](docs/how-it-works.md#usage-stats) is on one page.
- A command that arrives in an imported or edited file stays off until you've read and allowed it.

## Updates

Keymonk downloads new versions in the background and offers to restart when one is ready. This works the
same for Homebrew and direct downloads.

## Contributing

[CONTRIBUTING.md](CONTRIBUTING.md) covers building Keymonk and making changes. [How Keymonk works](docs/how-it-works.md)
explains what happens behind each action.

## License

Keymonk is available under the [MIT license](LICENSE). Icons are from [Lucide](https://lucide.dev), under
[their own license](assets/LUCIDE-LICENSE.txt).
