#!/bin/bash
# Exercise the same offline assets on a clean, disposable Android virtual device.
set -euo pipefail
export PATH="$ANDROID_HOME/build-tools/35.0.0:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/emulator:$ANDROID_HOME/platform-tools:$PATH"
tmp=$(mktemp -d)
trap 'adb emu kill >/dev/null 2>&1 || true; rm -rf "$tmp"' EXIT
image='system-images;android-35;google_apis;x86_64'
sdkmanager "$image" >/dev/null
export ANDROID_USER_HOME="$tmp/.android"
export ANDROID_AVD_HOME="$ANDROID_USER_HOME/avd"
mkdir -p "$ANDROID_AVD_HOME"
echo no | avdmanager create avd -f -n mak_test -k "$image" --device pixel_4
ini=$(find "$tmp" "$HOME" -name mak_test.ini -print -quit 2>/dev/null || true)
if [[ -z "$ini" ]]; then avdmanager list avd; exit 1; fi
export ANDROID_AVD_HOME="$(dirname "$ini")"
emulator -list-avds | grep -Fx mak_test
emulator -avd mak_test -no-window -no-boot-anim -noaudio -no-snapshot -gpu off -feature -Vulkan -cores 2 -memory 3072 >"$tmp/avd.log" 2>&1 &
pid=$!
adb start-server
sleep 4
if ! kill -0 "$pid"; then tail -25 "$tmp/avd.log"; exit 1; fi
if ! timeout 155 bash -c 'until adb shell getprop sys.boot_completed 2>/dev/null | grep -q 1; do sleep 3; done'; then
  tail -24 "$tmp/avd.log"
  exit 1
fi
adb shell settings put global window_animation_scale 0
adb shell settings put global transition_animation_scale 0
adb shell settings put global animator_duration_scale 0
adb shell svc wifi disable
adb shell svc data disable
adb shell wm size 720x1620
adb shell wm density 240
adb shell input keyevent 82
adb shell wm dismiss-keyguard
adb install mak.apk
adb shell am start -W -n io.github.zihengma27.mak/.MainActivity
sleep 10
adb shell dumpsys window | grep -m1 mCurrentFocus || true
adb logcat -d -t 450 | grep -E 'chromium|AndroidRuntime|WebViewFactory' | tail -12 || true
sleep 2
snapshot() {
  timeout 20 adb shell uiautomator dump /sdcard/mak.xml >&2 || return 1
  timeout 5 adb exec-out cat /sdcard/mak.xml > "$tmp/page.xml" || return 1
  python3 - "$tmp/page.xml" "$1" <<'PY'
from xml.etree import ElementTree
import sys, re
nodes=list(ElementTree.parse(sys.argv[1]).iter('node'))
def label(n):
    return n.get('text','')+n.get('content-desc','')
print('Screen:',[label(n)[:42] for n in nodes if label(n)][:22],file=sys.stderr)
for n in nodes:
    if sys.argv[2] in label(n):
        x,y,r,b=map(int,re.findall(r'\d+',n.get('bounds')))
        if r>x and b>y:
            print((x+r)//2,(y+b)//2)
            break
else:
    sys.exit(1)
PY
}
tap() {
  local point
  for n in 1 2 3; do
    if point=$(snapshot "$1"); then adb shell input tap $point; sleep 4; return; fi
    adb shell input swipe 685 1250 685 665 390
    sleep 1
  done
  point=$(snapshot "$1") || { adb logcat -d -t 400 | grep -E 'chromium|AndroidRuntime' | tail -12; return 1; }
  adb shell input tap $point
  sleep 3
}
tap '进入星图'
tap '打开图鉴'
snapshot '谐波数' || { adb shell input swipe 685 1250 685 655 380; sleep 2; snapshot '谐波数'; }
echo "Offline app launch, star map, chapter and 3D controls passed."
