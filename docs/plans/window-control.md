# Plan: window control

Status: waiting for approval. Nothing here is built yet.

## Why

macOS 15 and newer can already place windows, but only partly from the keyboard:

- Halves, fill, centre and "previous size" have shortcuts, all on `fn ⌃` ([Apple's list][apple]).
- The four corners are only in menus, with no shortcut.
- Thirds aren't in Apple's list at all, and neither is a shortcut for the next display.

Keymonk can fill those gaps, with any keys you like, and with [groups](groups.md) it all fits behind one leader key.

## What you get

One new action, **Move a window**, with a page of small diagrams to choose a place from:

| Places | |
|---|---|
| Halves | left, right, top, bottom |
| Corners | all four |
| Thirds | left, centre, right, left two thirds, right two thirds |
| Size | fill, centre, larger, smaller, full screen |
| Displays | next, previous |
| Undo | back to the size and place before Keymonk moved it |

- **It acts on the window in front**, without bringing Keymonk forward.
- **Fill** uses the space between the menu bar and the Dock. **Full screen** is macOS's own full screen.
- **Next display** keeps the same share of the screen: a left half stays a left half.
- **Press again:** left half goes to two thirds, then one third, then back. A switch turns that off.
- **Gap:** one setting for the space around windows: none, small or large. None to start with.
- **A ready-made set:** the Ideas page offers the whole set as one group behind `W`, so nobody sets up 20 shortcuts.

## Should it also tile?

There are three things people mean by tiling. I suggest the first two, and not the third.

1. **Placing one window:** everything above. Yes, first.
2. **Arranging what's on screen once:** press a key, and the windows on this display line up side by side, as one big
   and the rest stacked, or in a grid. After that they're ordinary windows again. Yes, as the second step. It's
   the same code called several times, and it covers most of what people want from tiling.
3. **Automatic tiling**, where every window always has a slot and opening one moves the others. No, because:
   - It's a different app. It has to follow every window that opens, closes or resizes all day, and win against apps
     that place their own windows. Keymonk does nothing until you press a key.
   - macOS gives apps no public way to control Spaces. [AeroSpace][aerospace] made its own workspaces instead, calls
     itself a public beta, and lists windows that jump as an open issue. [yabai][yabai] adds code to the Dock for
     some features, which needs part of macOS's protection turned off.
   - Those two are good and free. Keymonk can run their commands from a shortcut today, so nobody has to choose.

**Saved layouts** ("editor left, browser right, terminal below, on one key") are a good third step, once the first two
have been used for a while.

## The permission

Moving other apps' windows needs macOS's Accessibility permission. "Press keys in an app" already asks for something
in the same list in System Settings, but it's a narrower permission, so macOS may ask once more. Keymonk asks the
first time you add a window shortcut, says why, and works without it for everything else.

## How it works

- macOS's accessibility calls give the front app's focused window, and set its place and size. Blood can call them
  directly, as it does for key presses now. No private calls.
- Size, then place, then size again: a window can't be made larger than the display it's still on.
- The place asked for and the place the window took are compared. If an app has a smallest size, the window is lined
  up with the edge it was sent to instead of hanging off the screen.
- Some apps animate every change when a helper app is present, which ends in the wrong place. Keymonk switches that
  off for the move and back on after, as Rectangle does.
- An app that doesn't answer gets half a second, then a message. Keymonk never hangs with it.

## Limits to accept

- Some windows can't be resized, like System Settings. They're moved only.
- Terminals resize by whole characters, so a small gap can stay at an edge.
- Moving a window to another Space isn't possible without private calls, so it isn't offered.
- Windows in macOS's full screen have to leave it first. Keymonk says so.

## In the shortcuts file

```toml
[settings]
window_gap = 8
window_cycle = true

[[shortcut]]
do = "move-window"
value = "left-half"
after_leader = "w h"
```

It needs no approval when it comes from a file, because it changes nothing but where a window is.

## Work, in order

1. Placing: the geometry with tests, the macOS calls, the permission, undo, displays.
2. The page of diagrams, the setting for gaps, the ready-made set.
3. Arranging once: side by side, one big and the rest stacked, grid.
4. Saved layouts, only if you want them after using the rest.

Groups come first, because window control without them means a lot of shortcuts to remember.

## Done when

- Every place is right to the point on one display, on two with different sizes, with the Dock on each side, and on a
  Mac with a notch.
- It's been tried with Finder, Safari, Chrome, Zed, Ghostty, Slack and System Settings.
- A move takes less than a tenth of a second in an app that answers.

[apple]: https://support.apple.com/guide/mac-help/mchl9674d0b0/mac
[aerospace]: https://github.com/nikitabobko/AeroSpace
[yabai]: https://github.com/koekeishiya/yabai
