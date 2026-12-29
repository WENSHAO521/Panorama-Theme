#!/usr/bin/env bash
# Packs the checked-out theme and publishes it on Releases, unless this version is already there.
# With --dry-run it only makes the package and the text, in the folder dist.
set -euo pipefail
cd "$(dirname "$0")/.."

version=$(sed -n 's:.*<release>\(.*\)</release>.*:\1:p' version.xml)
[[ $version =~ ^[0-9]+(\.[0-9]+){3}$ ]] || { echo "version.xml has no usable release number"; exit 1; }

mkdir -p dist
awk -v head="## $version" 'index($0, "## ") == 1 { on = ($0 == head); next } on' CHANGELOG.md > dist/notes.md
grep -q '[^[:space:]]' dist/notes.md || { echo "CHANGELOG.md has no text for $version"; exit 1; }
package="dist/panorama-$version.tar.gz"
git archive --format=tar --prefix=panorama/ HEAD | gzip -n -9 > "$package"

if [[ ${1:-} == --dry-run ]]; then echo "$package"; exit; fi
if gh release view "v$version" >/dev/null 2>&1; then echo "v$version is already published"; exit; fi
gh release create "v$version" "$package" --target "$(git rev-parse HEAD)" --title "Panorama $version" --notes-file dist/notes.md
