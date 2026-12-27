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
- **Mac controls:** toggle dark mode, keep the Mac awake, sleep the display, lock the screen, switch Do Not Disturb, change the sound, take a
  screenshot.
- **Windows:** put the window in front in a half, a quarter or a third of the screen, fill it, centre it, put it
  back, or send it to the next display. Off until you switch it on.
- **Files and links:** open a project in your editor, a folder or a page.
- **Commands and text:** run a shell command, a script or one of your Apple Shortcuts, and paste or copy a saved
  snippet.
- **Several things at once:** one shortcut can do a list of steps in order.
- **See what's running:** a command's last line, a button to stop it, and one to open it in Terminal, Ghostty,
  Rex and others.
- **Leader key:** press Option K, then one letter, so you remember words and not key positions.
- **Groups:** put a set of shortcuts behind one letter. Option K, W, H is the left half of the screen, and a group
  can stay open to press several keys in a row.
- **Shortcuts per app:** the same key can do one thing in Chrome, another in Zed, and the usual thing everywhere
  else. A shortcut can also leave some apps alone.
- **Warnings about clashes** with macOS, common app shortcuts and your own.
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

Shortcuts work in every app with nothing to grant.

| macOS asks about | When | Needed for |
|---|---|---|
| Automation | once per app | dark mode, new tabs, and new windows in some apps |
| Accessibility | once | moving windows, and pressing keys in an app that can't be controlled any other way |

## Privacy

- Keymonk never sees what you type. macOS only tells it when one of your own shortcuts is pressed.
- It goes online only to look for updates, once a day. You can turn that off in Settings.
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
