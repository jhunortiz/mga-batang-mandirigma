#!/bin/sh
# Builds the signed test APK, and the AAB for Google Play when AAB=1: sh android/build.sh <version code> <version name>
# Needs Gradle 8.13 or newer, a JDK 17+, python3-pil, and the Android SDK (ANDROID_HOME) with platforms;android-36 and build-tools;36.0.0.
# KEYSTORE must point at the release keystore (kept outside the repository), KSPASS holds its password.
set -e
cd "$(dirname "$0")/.."; export OUT=${OUT:-/tmp/apk} VC=${1:-1} VN=${2:-1.0} ANDROID_HOME=${ANDROID_HOME:-/opt/android-sdk}
export KEYSTORE KSPASS KSALIAS="$(keytool -list -keystore "$KEYSTORE" -storepass:env KSPASS 2>/dev/null | grep PrivateKeyEntry | cut -d, -f1)"
if [ "$PACKED" != 1 ]; then rm -rf "$OUT/assets"; mkdir -p "$OUT/assets"; sh build.sh; python3 tools/pack.py www "$OUT/assets/www"; fi # PACKED=1 keeps the web files of the last build
T=assembleRelease; [ "$AAB" = 1 ] && T="$T bundleRelease"
gradle -p android $T --console=plain -q
cp "$OUT/gradle/outputs/apk/release/"*-release.apk "$OUT/mandirigma.apk"
[ "$AAB" = 1 ] && cp "$OUT/gradle/outputs/bundle/release/"*-release.aab "$OUT/mandirigma.aab"
B=$ANDROID_HOME/build-tools/36.0.0
$B/apksigner verify --verbose "$OUT/mandirigma.apk" 2>/dev/null | head -5; $B/aapt dump badging "$OUT/mandirigma.apk" | head -4; ls -la "$OUT"/mandirigma.*
[ $(stat -c %s "$OUT/mandirigma.apk") -lt 30800000 ] || echo "NOTE: the APK is over 30.8 MB: the Claude app on Android may not download it"
