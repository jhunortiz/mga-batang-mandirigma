# Mga Batang Mandirigma, Android action RPG

Three.js game in an Android WebView shell. It is separate from the web game at the root of this repository.

- `src/`: game code. `data.js` holds heroes, monsters, items, world layout and story.
- `www/`: page, styles, art and sound. `npm install && sh build.sh` creates `www/game.js`.
- `android/`: the app shell. `KEYSTORE=... KSPASS=... sh android/build.sh <versionCode> <versionName>` makes the signed APK.
- `tools/`: scripts that cut the art sheets and generate the voices.
- `tests/`: browser checks (Playwright) for controls, saves, map reachability and a bot that plays the story.

The signing key is not in this repository. Every update must use the same key.

Sounds: Oculus Audio Pack 01 by Oculus VR, LLC (CC BY 4.0) and Kenney (CC0). Voices: Kokoro (Apache 2.0). Art: generated with ChatGPT and Gemini.
