# The shortcuts file

Keymonk keeps everything in one TOML file, `~/.config/keymonk/shortcuts.toml`. Edit it by hand or keep it
with your dotfiles, and Keymonk picks up changes when you save. It writes the file again when you change
something in its window, which drops any comments you added.

- `KEYMONK_FILE` keeps the file somewhere else. `XDG_CONFIG_HOME` works too.
- `/Applications/Keymonk.app/Contents/MacOS/keymonk --check` says what's wrong with the file.

## An example

```toml
[settings]
leader = "ctrl+alt+k"
pause = "none"
appearance = "system"   # or "light", "dark"
menu_bar = true
updates = true
terminal = "Ghostty"     # where running commands open; leave it out for Terminal

[[shortcut]]
keys = "ctrl+alt+w"
after_leader = "w"
do = "new-window"
app = "Google Chrome"
app_id = "com.google.Chrome"
profile = "Profile 1"
profile_name = "Work"

[[shortcut]]
name = "Start the shop's containers"
keys = "f6"
do = "run-command"
value = "docker compose up -d"
folder = "~/code/shop"
```

## What a shortcut can have

| Key | Meaning |
|---|---|
| `do` | What it does, from the list below. The only one every shortcut needs. |
| `keys` | The shortcut, such as `"cmd+shift+d"` |
| `after_leader` | The key to press after the leader, such as `"d"` |
| `name` | Your own name for it |
| `app`, `app_id` | The app's name and its bundle identifier |
| `value` | The file, link, command, text or keys |
| `folder` | Where a command runs |
| `profile`, `profile_name` | A browser profile's folder and the name you see |
| `on` | `false` turns it off |

## What `do` can be

| Group | Values |
|---|---|
| Apps | `open-app`, `new-tab`, `new-window`, `quit-app` |
| Files and links | `open-file`, `open-link` |
| Mac controls | `dark-mode`, `keep-awake`, `sleep-display`, `screen-saver`, `mute`, `volume-up`, `volume-down`, `mission-control`, `screenshot` |
| Commands and text | `run-command`, `run-shortcut`, `copy-text`, `press-keys` |

## What needs your OK

Commands, Apple Shortcuts, key presses, files and links that don't start with `http` stay off until you
allow them in Keymonk, even with `on = true`. Changing one letter asks again. What you've allowed is kept
apart from this file, so sharing the file never shares your approval.
