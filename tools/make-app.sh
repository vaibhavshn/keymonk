#!/bin/bash
# Builds Keymonk and puts it together as build/Keymonk.app. Run it on a Mac: tools/make-app.sh
set -euo pipefail
cd "$(dirname "$0")/.."

if [[ "$(uname)" != "Darwin" ]]; then echo "This makes a Mac app, so it has to run on a Mac." >&2; exit 1; fi
if ! command -v blood >/dev/null; then echo "Blood isn't on your PATH yet. The README has the two lines that install it." >&2; exit 1; fi

app=build/Keymonk.app
mkdir -p build
blood pkg fetch
blood build keymonk.main -o build/keymonk

rm -rf build/Keymonk.app
mkdir -p "$app/Contents/MacOS" "$app/Contents/Resources"
cp build/keymonk "$app/Contents/MacOS/keymonk"
cp assets/Keymonk.icns assets/KeymonkMenu.png assets/KeymonkMenu@2x.png assets/KeymonkMenuDot.png assets/KeymonkMenuDot@2x.png assets/LUCIDE-LICENSE.txt "$app/Contents/Resources/"
cp assets/Info.plist "$app/Contents/Info.plist"

# "-" signs it for this Mac only. macOS then treats every rebuild as a new app and may ask for
# its permissions again. If you have a signing identity, KEYMONK_SIGN="its name" keeps them.
codesign --force --sign "${KEYMONK_SIGN:--}" "$app"
codesign --verify "$app"
echo "Made $app"
