# Plan: groups of leader keys

Status: waiting for approval. Nothing here is built yet.

## Why

The leader panel gives every shortcut one key, so it's full at about 36, and long before that the letters stop
meaning anything. With groups, the first key picks a subject and the second key an action: `W` for windows, then
`H` for the left half. You learn a few subjects instead of a flat list.

## How it works

1. Press the leader. The panel shows your loose shortcuts as it does now, and your groups below them.
2. Press a group's key. The panel shows what's in that group, with the group's name at the top.
3. Press a key. It runs, and the panel closes.

```text
 ⌥K                                ⌥K  W
┌────────────────────────────┐     ┌────────────────────────────┐
│ Press a key                │     │ ‹ Windows                  │
│ T  Ghostty    D  Dark mode │     │ H  Left half   L  Right    │
│ C  Zed        M  Mute      │     │ F  Fill        N  Next     │
│────────────────────────────│     │                display     │
│ W  Windows  ›  G  Git    › │     │                            │
└────────────────────────────┘     └────────────────────────────┘
```

- **Back:** Delete goes back to the first panel, Esc closes it, and so does pressing the leader again.
- **Search:** Space searches everything in every group, from either panel. Results show their keys, like `W H`.
- **A key with nothing on it:** the panel stays open and says so, as it does now.
- **Keep the panel open:** a switch on each group, off to start with. When it's on, the panel stays after a key,
  so `W L L L` or volume up five times needs the leader only once. Esc ends it.
- **Straight to a group:** a group can have a shortcut of its own, such as `⌃⌥W`, that opens the panel inside it.
- **No waiting:** the second key can come as fast as you type it. The panel is drawn in the same moment.

## Setting it up

- **Leader keys page:** groups become headings with their shortcuts under them. "New group" asks for a name, a key
  and an icon.
- **Editing a shortcut:** the line "or `⌥K` then `H`" gets a menu in the middle: "or `⌥K` then `W Windows` then
  `H`". The menu ends with "New group".
- **All shortcuts:** the key column shows `W H`.
- **Deleting a group:** its shortcuts stay, without a leader key. Undo brings back the group and the keys.

## Rules

- A shortcut is in one group or none. It can still have its own direct keys as well.
- A letter is used once inside a group, and once on the first panel, groups included. The editor says which
  shortcut has the letter already.
- One level only: groups don't hold groups. Two keys cover over a thousand shortcuts, and a third key is slower to
  type than searching. The file format leaves room for it.

## In the shortcuts file

```toml
[[group]]
key = "w"
name = "Windows"
icon = "app-window"
keys = "ctrl+alt+w"   # optional, opens the panel in this group
stay_open = true      # optional

[[shortcut]]
do = "open-app"
app = "Zed"
app_id = "dev.zed.Zed"
after_leader = "w z"
```

`after_leader = "z"` keeps meaning what it means now, so today's files work unchanged. If a shortcut names a group
that isn't in the file, Keymonk makes one called `W` and leaves the shortcut working. Import brings groups along. If
you already use that letter, your group stays and the imported shortcuts join it.

## Left out

- Groups that change with the app in front. That's useful, but a feature of its own.
- Hiding a group's shortcuts from macOS or other apps. They already only exist while the panel is open.

## Work, in order

1. The file: read, write, import, and tests for old files and broken ones.
2. The panel: groups, back, search across groups, keeping it open, a group's own shortcut.
3. The Leader keys page and the menu in the editor.
4. README, `docs/shortcuts-file.md`, pictures.

## Done when

- A file from 0.6.0 loads and saves with no change to any shortcut.
- `⌥K W H` typed as fast as possible never loses a key or types a letter into the app in front, tried on a real Mac.
- Every page and the panel are checked with 0, 1 and 40 groups, long names, and the smallest window.
