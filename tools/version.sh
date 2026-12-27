#!/bin/bash
# Prints the version, and whether it still needs a release. Stops if the three places disagree.
set -euo pipefail
cd "$(dirname "$0")/.."

package=$(sed -n 's/^    version: "\(.*\)"$/\1/p' package.blood)
app=$(sed -n 's/^pub const VERSION: str = "\(.*\)"$/\1/p' src/model.blood)
plist=$(sed -n 's/.*CFBundleShortVersionString<\/key><string>\(.*\)<\/string>.*/\1/p' assets/Info.plist)

if [[ ! "$package" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ || "$package" != "$app" || "$package" != "$plist" ]]; then
  echo "The version differs: package.blood has '$package', src/model.blood '$app', assets/Info.plist '$plist'." >&2
  exit 1
fi

tag=$(git ls-remote --tags origin "refs/tags/v$package")
echo "version=$package"
if [[ -z "$tag" ]]; then echo "new=true"; else echo "new=false"; fi
