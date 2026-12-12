#!/bin/bash
set -euo pipefail
: "${ANDROID_HOME:?Install Android SDK platform 35 and build tools 35.0.0}"
export PATH="$ANDROID_HOME/build-tools/35.0.0:$PATH"
sdk="$ANDROID_HOME/platforms/android-35/android.jar"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$tmp/res/drawable-xxxhdpi" "$tmp/classes"
cp math/mobile/icon-192.png "$tmp/res/drawable-xxxhdpi/mak.png"
aapt2 compile --dir "$tmp/res" -o "$tmp/icons.zip"
aapt2 link -I "$sdk" --manifest android/AndroidManifest.xml "$tmp/icons.zip" -o "$tmp/base.apk"
javac -encoding UTF-8 -g:none -source 8 -target 8 -bootclasspath "$sdk" -d "$tmp/classes" android/MainActivity.java
d8 --min-api 26 --lib "$sdk" --output "$tmp" "$tmp/classes/io/github/zihengma27/mak/"*.class
python3 android/package.py assemble "$tmp"
zipalign -f 4 "$tmp/payload.apk" "$tmp/unsigned.apk"
python3 android/package.py digest "$tmp"
if [[ -f android/signature.json && "${PREPARE:-}" != 1 ]]; then
  python3 android/package.py attach "$tmp"
  zipalign -c 4 mak.apk
  apksigner verify --verbose --print-certs mak.apk
  aapt dump badging mak.apk | grep -E '^(package:|launchable-activity:|sdkVersion:|targetSdkVersion:)'
fi
