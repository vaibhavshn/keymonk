# Keymonk

Keymonk is a macOS app for your own keyboard shortcuts. It lives in the menu bar and needs macOS 15 or newer on
Apple silicon. It's written in [Blood](https://blood-lang.org) 0.0.23 with Blood's own UI library, with no Swift and
no web view.

## Read these first

- [README.md](README.md): what the app does, for the people who use it
- [CONTRIBUTING.md](CONTRIBUTING.md): installing Blood, building, a map of the source files, releases
- [docs/how-it-works.md](docs/how-it-works.md): why shortcuts, commands, updates and the glass sidebar work the
  way they do, and the known limits
- [docs/shortcuts-file.md](docs/shortcuts-file.md): every key and value in `shortcuts.toml`
- [.github/SECURITY.md](.github/SECURITY.md): reporting a security problem

## Layout

- `src/`: the app. `*_tests.blood` files sit next to what they test.
- `assets/`: icons and `Info.plist`
- `tools/`: scripts to build the app, draw the icons and make releases
- `docs/`: the two guides above, and the README's pictures
- `site/`: the website, plain HTML, CSS and JavaScript, served by Cloudflare Workers. `worker.js` takes the usage stats.
- `.github/workflows/`: `check.yml` tests pull requests, `release.yml` makes releases

## Commands

```sh
blood pkg fetch                # once, before the first build
blood check                    # types only, the quickest check
blood test                     # every test
blood test src/store_tests.blood
node --test site/worker.test.mjs
tools/make-app.sh              # build/Keymonk.app, on a Mac only
blood build keymonk.main --target macos-arm64 --emit ir -o /tmp/mac.ll   # compiles the Mac code anywhere
keymonk --screenshot out.png --view list-light                           # draws a page without a window
```

The tests also run on Linux, where the calls to macOS do nothing. They can't press real keys, so
CONTRIBUTING.md lists what to try by hand after a change to `src/mac.blood`.

Blood is young, so don't guess its syntax or library. `blood guide` explains the language, `blood guide std` the
standard library, and `share/skill/` in the folder you unpacked has every signature.

## Rules for changes

- Every call to macOS stays in `src/mac.blood`, and each symbol or selector it uses is listed in `package.blood`.
- `src/actions.blood` plans what an action does as exact steps, and `src/run.blood` runs them. Keep the planning
  free of side effects, so it can be tested.
- State changes go through the messages in `src/model.blood`. The drawing code only reads the state.
- Keymonk never watches what someone types. Don't add anything that reads all key presses.
- The usage stats are anonymous. Don't add an ID or anything about a person, and don't read or log addresses in
  `site/worker.js`. A change to what's sent also changes `docs/how-it-works.md`.
- Commands, Apple Shortcuts, key presses, files and links that don't start with `http` need the person's OK
  before they run. Keep that check when you add an action.
- A new action or setting also needs a line in `docs/shortcuts-file.md`, and in the README if people will look
  for it.
- Write text in the app and the docs in plain, short sentences, without the names of internals.

## Branches and releases

- Work on `dev`, and open pull requests against it. Releases are made from `main`.
- Release only when the maintainer asks. A push to `main` with a new version makes a public release by itself;
  one with the same version doesn't.
- Never make or ask for the release signing key, and don't change `RELEASE_KEY` in `src/updates.blood`. The
  release workflow signs with it after the maintainer approves. Never approve a release or change that step.
- The version is in `package.blood`, `src/model.blood` and `assets/Info.plist`. `tools/version.sh` checks that
  they agree.
- Commit titles become the release notes, so write them for people who use Keymonk.

## The site

Open `site/index.html` in a browser, or run `wrangler dev --local` in `site/` and visit `/keymonk/`. Use relative links
for local files. The public address, `https://vaibhavshinde.com/keymonk/`, is in the tags at the top of
`index.html`. Give a font a new file name when you change it, because `site/_headers` lets browsers keep
fonts for a year.
