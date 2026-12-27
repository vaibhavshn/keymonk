#!/bin/bash
# Builds Keymonk and puts it together as build/Keymonk.app. Run it on a Mac: tools/make-app.sh
set -euo pipefail
cd "$(dirname "$0")/.."

if [[ "$(uname)" != "Darwin" ]]; then echo "This makes a Mac app, so it has to run on a Mac." >&2; exit 1; fi
if ! command -v blood >/dev/null; then echo "Blood isn't on your PATH yet. CONTRIBUTING.md has the lines that install it." >&2; exit 1; fi

app=build/Keymonk.app
mkdir -p build
blood pkg fetch
blood build keymonk.main -o build/keymonk

rm -rf build/Keymonk.app   # written out, so that an empty name can never remove anything else
mkdir -p "$app/Contents/MacOS" "$app/Contents/Resources"
cp build/keymonk "$app/Contents/MacOS/keymonk"
cp assets/Keymonk.icns assets/KeymonkMenu*.png assets/LUCIDE-LICENSE.txt "$app/Contents/Resources/"
cp assets/Info.plist "$app/Contents/Info.plist"
# macOS tells builds apart by this number, so it's the version too.
plutil -replace CFBundleVersion -string "$(plutil -extract CFBundleShortVersionString raw assets/Info.plist)" "$app/Contents/Info.plist"

# "-" signs it for this Mac only. macOS then treats every rebuild as a new app and may ask for
# its permissions again. If you have a signing identity, KEYMONK_SIGN="its name" keeps them.
# The hardened runtime keeps other programs from loading their code into Keymonk and using its permissions.
codesign --force --options runtime --entitlements assets/Keymonk.entitlements --sign "${KEYMONK_SIGN:--}" "$app"
codesign --verify "$app"
echo "Made $app"
