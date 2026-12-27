# Plan: window control

Status: built, as described here. Tiling, saved layouts, gaps and cycling through sizes are not part of it.

## What was agreed

- **A Windows page in the sidebar**, with one switch. It starts off, and switching it on is when Keymonk asks for
  the Accessibility permission. People who never use it never see that request.
- **Places:** halves, quarters, thirds and two thirds, fill, centre, restore last size, next display.
- **Two ways to press them:** each place has keys of its own, ready to use, and can also have a key after the leader.
- **No tiling.** Nothing moves unless you press a key. macOS gives apps no public way to control Spaces, and
  AeroSpace and yabai already do automatic tiling well. Keymonk can run their commands from a shortcut.

## Where it differs from the first plan

- Moves have a page of their own instead of being one more action in the list, because you switch them on as a set.
- It doesn't need [groups](groups.md), because the usual keys work without a leader.

[How Keymonk works](../how-it-works.md#windows) covers the details and the limits, and
[the shortcuts file](../shortcuts-file.md#window-keys) the names and keys.
