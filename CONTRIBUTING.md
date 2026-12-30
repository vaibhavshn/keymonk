# Contributing to Keymonk

Keymonk is written in [Blood](https://blood-lang.org) with its own UI library.

## Build it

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
ditto build/Keymonk.app /Applications/Keymonk.app
open /Applications/Keymonk.app
```

Open it from Applications rather than from the build folder, because starting at login, permissions and
updates all belong to the app in that place. The build is signed for your Mac only, so macOS may ask for
permissions again after each one. `KEYMONK_SIGN="your identity" tools/make-app.sh` avoids that.

To see any messages, run `/Applications/Keymonk.app/Contents/MacOS/keymonk` in Terminal.

## Test it

```sh
blood pkg fetch
blood test
```

`keymonk --screenshot out.png --view list-light` draws a page without opening a window. The names are in
`src/demo.blood`.

The tests can't press real keys, so try these by hand after changing `src/mac.blood`:

- a shortcut fires while another app is in front
- a click on the menu bar icon opens its menu, and Settings in it opens the window
- dark mode, a new tab and a browser profile, with the browser open and closed
- a shortcut for one app: it works there, and its keys reach other apps as usual
- the window keys, with the Dock on each side, on two displays, and with a window that has a smallest size
- the recorder takes Command Q, Option E and F13, and explains why Command Space doesn't arrive
- the leader panel opens, runs a letter, opens a group, searches with Space and closes with Escape

## Find your way around

| File | What it holds |
|---|---|
| `src/keys.blood` | Shortcuts as text, as macOS key codes and as keycaps |
| `src/chain.blood`, `src/ideas.blood` | Lists of steps and pasting, and the Ideas page |
| `src/actions.blood` | What each action does, planned as exact steps before anything runs |
| `src/browsers.blood` | Browser profiles |
| `src/apps.blood` | Shortcuts for certain apps: choosing them, and the list sorted by app |
| `src/groups.blood` | Making, changing and deleting groups, and the group the window keys share |
| `src/windows.blood` | The places a window can go, their usual keys and the arithmetic |
| `src/store.blood` | The shortcuts file and clash checks |
| `src/mac.blood` | Every call to macOS |
| `src/model.blood` | The state, and what each click and key changes |
| `src/updates.blood` | Finding, checking and installing new versions |
| `src/usage.blood` | The anonymous daily count |
| `src/run.blood`, `src/running.blood` | Running shortcuts, and what is still running |
| `src/main.blood` | The windows and the main loop |
| `src/kit.blood`, `src/draw.blood`, `src/pages.blood` | The controls, pages and panels |
| `src/icons.blood`, `src/theme.blood` | The icons and colours |
| `src/switches.blood` | Which switch is which, for the ones macOS draws |
| `src/live.blood`, `src/demo.blood` | Drawing during a resize, and made-up states for screenshots and tests |
| `tools/make-icon.py`, `tools/make-icons.py` | The app icon, and the Lucide icons as strokes |

[How Keymonk works](docs/how-it-works.md) has the reasons behind the main choices.

## The site

`site/` is plain HTML, CSS and JavaScript with nothing to build. Open `site/index.html` directly, or run
`wrangler dev --local --config site/wrangler.jsonc` and visit `http://localhost:8787/keymonk/` to test the live URL layout.

Deploy with `wrangler deploy --config site/wrangler.jsonc` (Wrangler 4.148.0 or later). The `keymonk` Worker
serves `https://vaibhavshinde.com/keymonk/`; the bare `/keymonk` redirects to `/keymonk/` so relative asset URLs work.
The Cloudflare zone's `keymonk_trailing_slash` redirect rule also handles bare URLs with query strings,
which the exact Worker route does not match.

`site/worker.js` answers under `/keymonk/api/`, and `node --test site/worker.test.mjs` tests it.

- `POST /keymonk/api/ping` takes the [usage stats](docs/how-it-works.md#usage-stats) and writes them to the
  `keymonk_usage` dataset in Workers Analytics Engine. The Cloudflare account needs Analytics Engine turned on before
  the first deploy.
- `GET /keymonk/api/stats` shows the totals, as a page in a browser and as JSON otherwise. It asks for a password: any
  user name, and the `STATS_KEY` secret. Make one with `openssl rand -base64 32`, and set it with
  `wrangler secret put STATS_KEY --config site/wrangler.jsonc`.

Deploy the site before a version of Keymonk that sends something new, because the Worker turns away messages it
doesn't know. Previews of other branches answer too, but count nothing.

## Branches and releases

Work happens on `dev`, and pull requests go there. Each one is tested before it can be merged, and
`tools/protect-branches.sh` sets the rules for both branches. A push to `main` with a new version runs
`.github/workflows/release.yml`, which tests and builds Keymonk on a Mac, makes a GitHub release and updates
the cask in [homebrew-tap](https://github.com/vaibhavshn/homebrew-tap).

1. On `dev`, raise the version in `package.blood`, `src/model.blood` and `assets/Info.plist`.
   `tools/version.sh` checks that they agree.
2. Merge `dev` into `main`.
3. When the build has passed, approve the release under Actions on GitHub. It's signed and published then.

Commit titles become the release notes, so write them for people who use Keymonk. `tools/release-notes.sh` shows
the notes ahead of time.

**The signing key.** Keymonk updates itself only to a release signed with the key that's built into the app. Make it
once with `tools/sign-release.sh --new-key`, commit the change to `src/updates.blood`, and back up
`~/.ssh/keymonk-release`. Then `tools/sign-release.sh --to-github` puts it into the `release` environment, where only
a release from `main` that you approved can use it. If a release goes out unsigned, Keymonk only says that a new
version is out and how to get it with Homebrew, until `tools/sign-release.sh` and its version sign it by hand.

**The tap key.** The workflow updates the cask with a deploy key that can write to the tap, in a secret called
`TAP_DEPLOY_KEY`. Without it the release is still made, and `tools/write-cask.sh` updates the cask by hand.
