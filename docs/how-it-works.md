# How Keymonk works

## Shortcuts

Keymonk registers each shortcut with macOS through `RegisterEventHotKey`. macOS then calls it for those
keys and no others, so it needs no permission and never sees other typing.

## The menu bar icon

A click with either button opens its menu. Settings there opens the window, and so does opening Keymonk again, which
is the way in while the icon is hidden.

## The leader panel

The leader is one shortcut like any other. It opens a panel that takes the keyboard without bringing Keymonk to the
front, so the app you were in stays the one your shortcut acts on. Letters are only read while the panel is open.

- **A group's key** changes what the panel shows. Delete goes back, and Esc closes it.
- **A group that stays open** closes anyway for an action that opens an app or types for you, because the panel
  would be in the way.

## Shortcuts for some apps

macOS tells Keymonk when another app comes to the front, and that's all this needs. There is no permission to give.

- **Keys** for an app are registered only while it's in front. Everywhere else that app's keys go to whatever you're
  using, as if Keymonk weren't there. Keys that work in both apps stay registered through the switch.
- **After the leader**, Keymonk looks up the app in front when you press the leader, and the panel keeps to that app
  until it closes. The app's own keys come first, and an everyday shortcut on the same key is left out.
- **Spotlight and similar panels** don't count as the app in front. macOS still names the app behind them.
- **Groups, the leader and the pause key** work in every app, so an app's shortcut can't use their keys.

## Tabs, windows and profiles

`open -n` starts a second copy of an app, which is wrong for most of them, so Keymonk only uses it where
the app expects it.

- **New tabs** ask the running app through its own scripting commands: Safari, the Chrome family, iTerm2
  and Ghostty. Firefox takes a request on its command line. Any other app gets Command T pressed for you,
  which needs the Accessibility permission.
- **Windows and profiles in Chrome's family and Firefox** use
  `open -n -b <browser> --args --profile-directory="Profile 1" --new-window`. The second copy hands its
  request to the browser that's already open and closes.
- **A new tab in a chosen profile** isn't possible, because Chrome refuses its new tab page on the command
  line. Use a new window, or a link, which opens as a tab.
- **Safari profiles** have no known way to be opened from outside Safari.
- **The names of your profiles** are read from the browser's own list, and nothing else of the browser's is.
  macOS 27 blocks that until you allow it: System Settings, Privacy & Security, Files & Folders, Keymonk. It
  doesn't ask by itself, so Keymonk says when it happens. You can also type the profile yourself.
- **Firefox's newer profile switcher** keeps its profiles elsewhere. Keymonk lists the ones on Firefox's
  `about:profiles` page.

## Windows

Keymonk moves the window in front through macOS's accessibility calls, so the Windows page asks for the
Accessibility permission when you switch it on. It asks a window for its place and size and sets them, and
reads nothing else.

- **The free part of the screen** is what's left beside the menu bar and the Dock. Halves meet exactly and thirds
  leave no gap.
- **A window with a smallest size**, or one that can't be resized, stays against the edge you chose and inside the
  screen.
- **Restore last size** goes back to how the window was before Keymonk moved it. Keymonk remembers that until it
  quits.
- **Full screen windows** have to leave full screen first, and macOS has no way to send a window to another Space.
- **Your own shortcuts win.** If one already uses a window key, that window key does nothing, and the page says so.

## Commands

A command runs with your login shell, in a process group of its own. What it prints goes to a file in
`~/Library/Caches/app.keymonk.Keymonk.running`, which only you can read, and which goes away when the command
ends. A file that grows past 20 MB is cut back.

- **Stop** asks the whole group to end, and forces it after 8 seconds.
- **Open in a terminal** runs a small script that follows that file. The command stays where it is, so closing
  the window leaves it running, and Control C stops it.
- Quitting Keymonk leaves commands running, but it no longer shows them after that. A small background script
  keeps their output under 20 MB until they end or Keymonk is back.

A script runs the same way. One that can be started by itself is, and any other goes to the program for its
ending: `osascript` for AppleScript, `python3`, `node`, `ruby`, `bash`, and `zsh` for the rest.

## Several steps, and pasting

- **Steps** wait for each other: for a command to end, however long that takes, or for an app to be in front. A step
  can be told not to be waited for, as for a server. If one fails, the rest don't run, and Stop on the Running page
  ends the whole list.
- **Text goes only where it belongs.** When a step opens an app and a later one pastes, that app has to be in front.
  If it isn't there within 20 seconds, the rest doesn't run.
- **Paste a snippet** puts the text on the clipboard, presses Command V, and puts everything that was there back about
  half a second later: text, pictures and files, with the marks password managers leave. If you copy something in
  between, that stays instead. The snippet is marked so that clipboard history apps leave it out.
- **Lock the screen** uses the call behind the Apple menu's own item, which Apple doesn't document. It needs no
  permission.
- **Do Not Disturb** goes through an Apple Shortcut, because macOS gives other apps no way to switch it.

## Updates

Ten seconds after it starts, and then once a day, Keymonk looks for a newer version. If there is one, it
is downloaded to `~/Library/Caches/app.keymonk.Keymonk.update`, and it's only offered when:

- the release is signed with Keymonk's release key, for exactly that version and download. Only a release from
  `main` that the maintainer approved can use the key
- the file comes from this project's releases and matches the checksum that was signed
- it unpacks to Keymonk, in the version the release promised
- `codesign` finds nothing changed since it was signed

Restarting moves the old app aside, puts the new one in its place and opens it. If macOS doesn't allow that,
the old one goes back and Keymonk shows the new copy in the Finder. A release that isn't signed is only
mentioned, with the Homebrew command that gets it.

The Homebrew cask is marked `auto_updates`, so a plain `brew upgrade` leaves updating to Keymonk.

macOS sees each version as a new app until releases are signed with an Apple Developer ID, so it may ask
for permissions again after an update.

## Usage stats

On a day you run a shortcut or open its window, Keymonk sends one message to its website, so that people can be
counted per day, week and month. This is all of it:

```json
{"version": "0.12.0", "macos": 27, "age": "month", "week": true, "month": false}
```

- `age` is how long Keymonk has been on the Mac, in four steps: `new` for the first day, `week` for the first seven
  days, `month` for the first thirty, then `older`.
- `week` and `month` say whether this is the first message in that week or month. Keymonk works that out itself from
  `~/Library/Application Support/Keymonk/usage`, which stays on the Mac.

There's no ID, so messages can't be linked to each other or to a person. The website's code in `site/worker.js` adds
the message to the day's counts and never reads the address it came from, and its logs are off. Cloudflare, which
runs the website, handles the connection as it does for any page, and keeps the counts for about three months.

Nothing is sent before a note in the sidebar has said so, with a button that turns it off. From then on it's a switch
in Settings, or `usage_stats = false` in the shortcuts file. Without a connection Keymonk tries again an hour later,
and a day that's over is left out. Days are in UTC, and weeks start on Monday.

## The glass sidebar

On macOS 26 and later an empty macOS sidebar sits behind Keymonk's own rows, and macOS draws its Liquid
Glass. So it looks as sidebars do on that version, and follows Reduce Transparency and Increase Contrast. On
macOS 15 the sidebar is a plain colour.

## Files Keymonk didn't write

- An action that can change things stays off until you've seen all of it and allowed it. Keymonk remembers
  a fingerprint of it in `~/Library/Application Support/Keymonk/allowed`, and forgets it when you delete the
  shortcut.
- For a script that includes what's in the file. When the script changes, its shortcut stops until you've
  looked at it again, and it's checked once more at the moment it runs.
- Keymonk is signed with macOS's hardened runtime, which keeps other programs from loading their code into it
  and using the permissions you gave it.
- Your shortcuts file can hold commands and text you'd rather keep to yourself, so Keymonk saves it for your
  account only.
- Imported shortcuts arrive switched off and can't take keys you already use.
- A file Keymonk can't read is left alone, and your last working shortcuts stay on.

## Known limits

- Commands run with your login shell (`zsh -lc`), which reads `.zprofile` but not `.zshrc`.
- Keys that macOS or another app already took, such as Command Space, never reach the recorder. It says so
  when that happens.
- F1 to F12 act as brightness and sound keys unless you hold Fn too, or change that in System Settings
  under Keyboard.
- While you type in the leader panel, input methods such as Japanese aren't supported.
