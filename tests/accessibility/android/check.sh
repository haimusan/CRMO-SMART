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
adb shell settings put secure tts_default_synth il.crmo.readercheck
adb shell settings put secure enabled_accessibility_services com.android.talkback/com.google.android.marvin.talkback.TalkBackService
adb shell settings put secure accessibility_enabled 1
sleep 8
adb shell dumpsys accessibility | grep -i 'TalkBackService' | head -c 1800 || true
adb shell am start -n il.crmo.readercheck/.Probe
sleep 18
adb shell uiautomator dump /sdcard/window.xml
adb pull /sdcard/window.xml "$build/window.xml"
python - "$build/window.xml" <<'PY'
import sys,xml.etree.ElementTree as E
nodes=list(E.parse(sys.argv[1]).iter('node'))
for node in nodes:
 if node.get('text') or node.get('content-desc'):print(node.get('text','')[:80],node.get('content-desc','')[:80])
PY
for i in $(seq 1 25); do
  adb shell input keyevent KEYCODE_TAB
  sleep .45
  if adb logcat -d -s CRMOReaderSpeech:I | grep -q 'HP';then break;fi
done
adb shell input keyevent KEYCODE_ENTER
sleep 2
for i in $(seq 1 16); do adb shell input keyevent KEYCODE_TAB; sleep .4; done
adb logcat -d -s CRMOReaderSpeech:I > "$build/speech.txt"
cat "$build/speech.txt"
python - "$build/speech.txt" <<'PY'
import pathlib,sys
text=pathlib.Path(sys.argv[1]).read_text()
if not ('HP' in text and ('עמדות הדגמה' in text or 'סגירת הגלריה' in text)):
 raise SystemExit('TalkBack speech did not verify the gallery interaction')
PY
