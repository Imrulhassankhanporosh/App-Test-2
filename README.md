# সহজ কিতাবুল ঈমান (Android)

Offline reader for the third edition (December 2026). No permissions, no network.

- `app/src/main/assets/book.js`: the full text, as data
- `app/src/main/assets/app.js`, `style.css`: the reader interface
- `app/src/main/java/.../MainActivity.java`: Android shell (WebView, insets, back, share, storage)

## Debug APK

Open the folder in Android Studio and press Run, or:

    ./gradlew assembleDebug

Output: `app/build/outputs/apk/debug/`. Pushing to GitHub also builds it (Actions > Android build).

## Production bundle for Google Play

1. Confirm `applicationId` in `app/build.gradle`. It can never change after the first upload.
2. Create an upload key once, and back it up:

       keytool -genkeypair -v -keystore upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000

3. Create `keystore.properties` (ignored by git):

       KEYSTORE_FILE=upload.jks
       KEYSTORE_PASSWORD=...
       KEY_ALIAS=upload
       KEY_PASSWORD=...

4. `./gradlew bundleRelease`. Upload `app/build/outputs/bundle/release/app-release.aab`.

Raise `versionCode` for every upload.

Fonts: Noto Serif Bengali and Amiri, SIL Open Font License 1.1.
