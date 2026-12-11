#!/usr/bin/env bash
set -eu
base=$(cd "$(dirname "$0")" && pwd)
build="$RUNNER_TEMP/reader-probe"
mkdir -p "$build/res/xml" "$build/classes" "$build/dex"
printf '<tts-engine xmlns:android="http://schemas.android.com/apk/res/android"/>\n' > "$build/res/xml/tts.xml"
bt="$ANDROID_HOME/build-tools/35.0.0"; jar="$ANDROID_HOME/platforms/android-36/android.jar"
"$bt/aapt2" compile --dir "$build/res" -o "$build/resources.zip"
"$bt/aapt2" link -I "$jar" --manifest "$base/AndroidManifest.xml" -o "$build/probe.apk" "$build/resources.zip"
javac -source 8 -target 8 -cp "$jar" -d "$build/classes" "$base/Probe.java" "$base/SpeechObserver.java"
"$bt/d8" --lib "$jar" --min-api 26 --output "$build/dex" "$build/classes/il/crmo/readercheck/"*.class
(cd "$build/dex" && zip -q "$build/probe.apk" classes.dex)
"$bt/zipalign" -f 4 "$build/probe.apk" "$build/aligned.apk"
keytool -genkeypair -keystore "$build/debug.jks" -storepass android -keypass android -alias test -dname CN=EphemeralTest -keyalg RSA -validity 1
"$bt/apksigner" sign --ks "$build/debug.jks" --ks-pass pass:android "$build/aligned.apk"
adb install -r "$build/aligned.apk"
apk=$(find "$RUNNER_TEMP/talkback/build/outputs/apk" -name '*phone*debug*.apk' -print -quit)
adb install -r "$apk"
adb shell input keyevent KEYCODE_WAKEUP
adb shell wm dismiss-keyguard
adb shell settings put global hide_error_dialogs 1
adb shell settings put secure tts_default_synth il.crmo.readercheck
adb shell cmd package set-home-activity il.crmo.readercheck/.Probe
adb shell pm disable-user --user 0 com.google.android.apps.nexuslauncher
adb shell pm disable-user --user 0 com.google.android.googlequicksearchbox || true
adb shell am start -W -n il.crmo.readercheck/.Probe
sleep 12
adb shell settings put secure enabled_accessibility_services com.android.talkback/com.google.android.marvin.talkback.TalkBackService
adb shell settings put secure accessibility_enabled 1
sleep 10
adb shell dumpsys accessibility | grep -i -E 'Bound services|Enabled services|TalkBackService' | head -c 2500 || true
for i in $(seq 1 12);do
 adb shell am start --activity-single-top -n il.crmo.readercheck/.Probe --es probe hp >/dev/null
 sleep 2
 if adb logcat -d -s CRMOFocusCheck:I | grep -q 'HP] true';then break;fi
done
adb shell dumpsys activity activities | grep -E 'topResumedActivity|mResumedActivity' | head -c 1200 || true
adb shell input keyevent KEYCODE_ENTER
sleep 2
adb shell am start --activity-single-top -n il.crmo.readercheck/.Probe --es probe open
sleep 2
adb shell am start --activity-single-top -n il.crmo.readercheck/.Probe --es probe thumb
sleep 2
sleep 3
adb shell input keyevent KEYCODE_TAB
sleep 2
adb shell input keyevent KEYCODE_TAB
sleep 2
adb shell uiautomator dump /sdcard/window.xml || true
adb pull /sdcard/window.xml "$build/window.xml" || true
if test -f "$build/window.xml";then python - "$build/window.xml" <<'DUMP'
import sys,xml.etree.ElementTree as E
for node in E.parse(sys.argv[1]).iter('node'):
 if node.get('text') or node.get('content-desc'):print(node.get('text','')[:130],node.get('content-desc','')[:150])
DUMP
fi
adb logcat -d -s CRMOFocusCheck:I TextToSpeech:I AndroidRuntime:E | tail -55
adb logcat -d -s CRMOReaderSpeech:I > "$build/speech.txt"
cat "$build/speech.txt"
python - "$build/speech.txt" <<'PY'
import pathlib,sys
text=pathlib.Path(sys.argv[1]).read_text()
if not ('HP' in text and ('עמדות הדגמה' in text or 'סגירת הגלריה' in text)):
 raise SystemExit('TalkBack speech did not verify the gallery interaction')
PY
