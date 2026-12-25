#!/bin/sh
# Builds the signed test APK without ads (no Android SDK needed): copy this folder over android/ first. The Play Store build with ads is android/build.sh.
# Needs from Ubuntu: aapt apksigner zipalign dalvik-exchange, a JDK, python3-pil. No Android Studio.
# KEYSTORE must point at the release keystore (kept outside the repository), KSPASS holds its password.
set -e
cd "$(dirname "$0")/.."; VC=${1:-1}; VN=${2:-1.0}; B=/tmp/apk; T=36; rm -rf $B; mkdir -p $B/c $B/assets $B/aab/base/dex $B/aab/base/manifest
# Android's classes and resources come from Maven Central, because dl.google.com is blocked in the cloud.
# The code is compiled against Android 16. The aapt2 of Ubuntu can only read resources up to Android 14; the ids are the same.
lib(){ J=${ANDROID_JARS:-/tmp/android-jars}/$1.jar; [ -s $J ] || { mkdir -p "${J%/*}"; curl -fsS -o $J.t https://repo1.maven.org/maven2/org/robolectric/android-all/$1/android-all-$1.jar; mv $J.t $J; }; }
lib 16-robolectric-13921718-2; CODE=$J; lib 14-robolectric-10818077; RES=$J
sh build.sh; python3 tools/pack.py www $B/assets/www
javac -nowarn --release 8 -cp $CODE -d $B/c $(find android/java -name '*.java')
dalvik-exchange --dex --min-sdk-version=24 --output=$B/classes.dex $B/c
aapt2 compile --dir android/res -o $B/res.zip
link(){ aapt2 link "$@" -I $RES --manifest android/AndroidManifest.xml -A $B/assets --min-sdk-version 24 --target-sdk-version $T --compile-sdk-version-code $T --compile-sdk-version-name 16 --version-code $VC --version-name $VN -0 arsc -0 webp -0 ogg -0 woff2 -0 mp4 $B/res.zip; }
link -o $B/u.apk
(cd $B && zip -q u.apk classes.dex); zipalign -f 4 $B/u.apk $B/a.apk
apksigner sign --ks "$KEYSTORE" --ks-pass env:KSPASS --out $B/mandirigma.apk $B/a.apk
apksigner verify --verbose $B/mandirigma.apk | head -5; aapt dump badging $B/mandirigma.apk | head -4; ls -la $B/mandirigma.apk
[ $(stat -c %s $B/mandirigma.apk) -lt 30800000 ] || { echo "APK is over 30.8 MB: the Claude app on Android may not download it"; exit 1; }
[ "$AAB" = 1 ] || exit 0
link --proto-format -o $B/p.apk
python3 android/bundle.py $B/p.apk $B/classes.dex $B/mandirigma.aab
jarsigner -keystore "$KEYSTORE" -storepass:env KSPASS -sigalg SHA256withRSA -digestalg SHA-256 $B/mandirigma.aab "$(keytool -list -keystore "$KEYSTORE" -storepass:env KSPASS 2>/dev/null | grep PrivateKeyEntry | cut -d, -f1)" >/dev/null
jarsigner -verify $B/mandirigma.aab | grep -i verified; ls -la $B/mandirigma.aab
