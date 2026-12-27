# Plan: a `keymonk` command, for you and for agents

Status: waiting for approval. Nothing here is built yet.

## Why

An agent such as Claude Code can already run commands. What it can't do well is act on the Mac you're sitting at: open
an app, switch dark mode, press keys, paste text. macOS ties those permissions to an app, so a script started from a
terminal makes the terminal ask for them, and one started over SSH often can't get them at all. Keymonk already has
them, already has your shortcuts, and already knows what you've allowed. A command lets an agent use that, on your
Mac or from another machine, without getting more power than you gave Keymonk.

## What it looks like

```sh
keymonk list                         # your shortcuts, with their ids
keymonk run start-work               # as if you'd pressed it
keymonk run deploy --wait            # prints its output, ends with its exit code
keymonk do dark-mode                 # one action, with no shortcut for it
keymonk do open-app --app Zed

keymonk add --do run-command --value "make deploy" --folder ~/code/shop --name Deploy --after-leader d
keymonk edit deploy --keys ctrl+alt+d
keymonk remove deploy

keymonk running                      # commands still going, and whether the Mac is kept awake
keymonk output 3                     # what one has printed so far
keymonk stop 3

keymonk status                       # is Keymonk running, permissions, what waits for an OK
keymonk actions                      # every action and what it needs
keymonk check                        # what's wrong with the shortcuts file
```

- **Ids:** each shortcut gets a short id made from its name, kept in the file as `id = "deploy"`. Renaming the
  shortcut doesn't change it.
- **Free keys:** `keymonk add` refuses keys that are taken and says what has them, as the window does.

## Made for agents

- `--json` on every command, with one shape: `{"v":1,"ok":true,"data":…}` or
  `{"v":1,"ok":false,"error":{"code":"needs_ok","message":"…","next":"…"}}`. `next` says what to do about it.
- Exit codes: 0 done, 1 it failed, 2 the command was wrong, 3 Keymonk isn't running, 4 waits for your OK, 5 not found.
- It never asks a question on the terminal, so an agent can't get stuck.
- `keymonk actions --json` lists every action with its fields, so an agent doesn't have to guess.
- `keymonk help agents` prints one short page to put in an `AGENTS.md` or a skill.

## How it works

The command is the same program as the app, so there's nothing extra to install or keep in step. Blood already has
everything it needs.

- **Homebrew:** the cask adds `keymonk` to your path.
- **A downloaded app:** Settings shows one line to paste in a terminal.
- **Talking to the app:** through a socket file in Keymonk's own folder that only your user can open. Keymonk also
  checks that the other side is your user. There's no network port.
- **Who does the work:** always the app, never the command, because the app holds the macOS permissions.
- **When Keymonk isn't running:** `list`, `add`, `edit`, `remove` and `check` work on the file. `run` and `do` say so,
  or start it with `--start`.

## What an agent may do

A setting, **Let commands use Keymonk**, with four steps:

| Step | Allows |
|---|---|
| Off | nothing |
| Look | `list`, `running`, `output`, `status` |
| Run what I've allowed (to start with) | also `run`, `stop`, and `do` for harmless actions like dark mode |
| Change shortcuts too | also `add`, `edit`, `remove` |

- **Your OK stays yours.** A new command, script, snippet, key press or file goes to "Needs review", as it does from a
  file now, and does nothing until you allow it in the window. The command has no way to allow anything.
- **Asking on the spot:** with `--ask`, `do` and `run` show a small panel on your Mac with the exact command and
  "Allow once" or "Don't". No answer in a minute counts as no.
- **A record:** the Running page lists what came from the command line, when, and from which program.

One limit to be honest about: an agent that runs as your user can already run commands and edit your files without
Keymonk. These steps stop mistakes and surprises. They aren't a wall against a hostile program on your Mac.

## From another machine

**An agent elsewhere, acting on your Mac.** I suggest using SSH, and never opening a port in Keymonk:

```sh
ssh my-mac keymonk run start-work --json      # works with nothing new
keymonk --on my-mac run start-work --json     # the same, shorter
```

`--on` runs your own `ssh` with your own keys and config, so it's encrypted, you can take a key away, and it works over
Tailscale or any network where you can reach the Mac. Remote Login has to be on in System Settings, and you have
to be logged in to the Mac with Keymonk running, because SSH alone can't show windows or press keys.

To limit a key to Keymonk, `keymonk help remote` prints the line for `authorized_keys` that lets that key run only
`keymonk`, and nothing else on the Mac.

**Your shortcuts, acting on another machine.** "Run a command" gets a choice of where: this Mac, or a host from your SSH
config. The output, the Running page and Stop work as they do now. An agent can use the same with
`keymonk do run-command --host build-box --value "make test" --wait`, after your OK.

**Keymonk on a server with no screen.** I suggest not doing this. There are no keys, apps or windows there, and an
agent on that server already has a shell.

## Left out

- A network port, an account or a relay service.
- An MCP server. Agents that can run commands don't need one. If you use one that can't, `keymonk mcp` would be a thin
  layer over the same commands, added later.
- Reading the screen or clicking inside apps.

## Work, in order

1. Ids in the file, then `list`, `status`, `actions`, `check`, `add`, `edit`, `remove`, with `--json`.
2. The socket, `run`, `do`, `running`, `output`, `stop`, `--wait`, the setting and the record.
3. `--ask`, and the Homebrew and Settings parts.
4. `--on`, the limited SSH key, and commands on another host.
5. The page for agents, `docs/command-line.md`, and tests that drive the real command against the real app.

## Done when

- An agent that has read only `keymonk help agents` can list, add, run and stop a shortcut without help.
- Nothing that needs your OK ever runs without it, tested for every action and every step of the setting.
- Another user on the same Mac can't reach the socket.
- `list` answers in under a tenth of a second.
