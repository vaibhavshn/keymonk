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

- **Apps:** open an app or bring it forward, and press again to hide it. Open a new tab or window.
- **Browser profiles:** open a window or a link in the right profile of Chrome, Brave, Edge, Vivaldi or
  Firefox.
- **Mac controls:** toggle dark mode, keep the Mac awake, turn the display off, change the sound, take a
  screenshot.
- **Files and links:** open a project in your editor, a folder or a page.
- **Commands and text:** run a shell command or an Apple Shortcut, or copy a saved snippet.
- **Leader key:** press Control Option K, then one letter, so you remember words and not key positions.
- **Warnings about clashes** with macOS, common app shortcuts and your own.
- **One plain file** for everything, ready for your dotfiles.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/leader-dark.png">
  <img src="docs/images/leader-light.png" width="540" alt="The leader panel, showing which letter runs which shortcut">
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

### First launch

Apple hasn't notarized Keymonk, so macOS blocks its first launch. Open it once, then choose
**Open Anyway** in System Settings, Privacy & Security.

## Usage

1. Open Keymonk and choose **New shortcut**, or pick one from **Ideas**.
2. Choose what it does, then press the keys you want.
3. Close the window. Your shortcuts keep working from the menu bar.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/edit-dark.png">
  <img src="docs/images/edit-light.png" alt="Setting up a shortcut that opens a new Chrome window in the Work profile">
</picture>

Click the menu bar icon to open the window again, or right click it to pause or quit. You can hide the
icon in Settings.

Everything is saved in `~/.config/keymonk/shortcuts.toml`. The
[shortcuts file guide](docs/shortcuts-file.md) shows what you can write there.

## Permissions

Shortcuts work in every app with nothing to grant.

| macOS asks about | When | Needed for |
|---|---|---|
| Automation | once per app | dark mode, new tabs, and new windows in some apps |
| Accessibility | once | pressing keys in an app that can't be controlled any other way |

## Privacy

- Keymonk never sees what you type. macOS only tells it when one of your own shortcuts is pressed.
- It goes online only to look for updates on GitHub, once a day. You can turn that off in Settings.
- A command that arrives in an imported or edited file stays off until you've read and allowed it.

## Updates

Keymonk downloads new versions in the background and offers to restart when one is ready. This works the
same for Homebrew and direct downloads.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) to build Keymonk and make changes, and
[How Keymonk works](docs/how-it-works.md) for what happens behind each action.

## License

Keymonk is available under the [MIT license](LICENSE). Icons are from [Lucide](https://lucide.dev), under
[their own license](assets/LUCIDE-LICENSE.txt).
