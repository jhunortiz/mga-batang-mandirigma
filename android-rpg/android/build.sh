#!/bin/sh
# Builds a signed APK with Ubuntu's Android tools. Needs: aapt apksigner zipalign dalvik-exchange android-sdk-platform-23
# KEYSTORE must point at the release keystore (kept outside the repository), KSPASS holds its password.
set -e
cd "$(dirname "$0")/.."; VC=${1:-1}; VN=${2:-1.0}; J=/usr/lib/android-sdk/platforms/android-23/android.jar; B=/tmp/apk; rm -rf $B; mkdir -p $B/c $B/assets
sh build.sh; python3 tools/pack.py www $B/assets/www
javac --release 8 -cp $J -d $B/c $(find android/java -name '*.java') 2>&1 | grep -v -i warning || true
dalvik-exchange --dex --min-sdk-version=24 --output=$B/classes.dex $B/c
aapt package -f -M android/AndroidManifest.xml -S android/res -A $B/assets -I $J --min-sdk-version 24 --target-sdk-version 34 --version-code $VC --version-name $VN -0 arsc -0 webp -0 ogg -0 woff2 -0 mp4 -F $B/u.apk
(cd $B && aapt add u.apk classes.dex >/dev/null); zipalign -f 4 $B/u.apk $B/a.apk
apksigner sign --ks "$KEYSTORE" --ks-pass env:KSPASS --out $B/mandirigma.apk $B/a.apk
apksigner verify --verbose $B/mandirigma.apk | head -5; aapt dump badging $B/mandirigma.apk | head -4; ls -la $B/mandirigma.apk
[ $(stat -c %s $B/mandirigma.apk) -lt 30800000 ] || { echo "APK is over 30.8 MB: the Claude app on Android may not download it"; exit 1; }
