# সহজ কিতাবুল ঈমান — Android app

The whole book is packed inside the app, so it works with no internet. Quran/Tafsir links open in the phone's browser.

```
app/src/main/assets/www/   the book (index.html + offline CSS + fonts)
app/src/main/java/...      MainActivity.java (shows the book full-screen)
.github/workflows/         free automatic build on GitHub
store-assets/              Play Store icon, feature graphic, 4 phone screenshots
```

## 1. Pick your app ID (do this first)

Open `app/build.gradle` and change `applicationId 'com.sohojkitabuliman.app'` to something you own,
e.g. `com.yourname.kitabuliman`. Google Play never lets you change it after the first upload.

## 2. Build the app (free, nothing to install)

1. Create a free account on github.com, then make a new repository.
2. Upload **everything** in this folder, including the hidden `.github` folder
   (on Windows/Mac it may be hidden; if it doesn't upload, go to the **Actions** tab →
   "set up a workflow yourself" and paste in `build-android.yml`).
3. Open the **Actions** tab, wait about 5 minutes for the green tick, then open the run and download **test-apk**.
4. Copy the `.apk` to an Android phone and install it to check everything looks right.
   You can also share this APK directly (WhatsApp, Drive, etc.) without the Play Store.

Prefer your own computer? Install Android Studio (free), choose **Open**, pick this folder, and press **Run**.

## 3. Make your signing key (needed for the Play Store)

Run once (Java/Android Studio includes `keytool`):

```
keytool -genkeypair -v -keystore upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
```

**Back up `upload.jks` and its password. Never upload it to the repository.**

In GitHub: **Settings → Secrets and variables → Actions → New repository secret**, add:

| Secret | Value |
|---|---|
| `KEYSTORE_BASE64` | output of `base64 -w0 upload.jks` (Mac: `base64 -i upload.jks`; Windows PowerShell: `[Convert]::ToBase64String([IO.File]::ReadAllBytes("upload.jks"))`) |
| `KEYSTORE_PASSWORD` | the keystore password |
| `KEY_ALIAS` | `upload` |
| `KEY_PASSWORD` | the key password |

Run the workflow again (**Actions → Build Android app → Run workflow**). Download **play-store-release**: it holds the `.aab` file for Google Play.

In Android Studio instead: **Build → Generate Signed App Bundle / APK** creates the key and the `.aab` in one wizard.

## 4. Publish on Google Play

1. Create a Play Console developer account (one-time US$25).
2. Create the app, then upload the `.aab`. Use the files in `store-assets/` for the listing.
3. New personal accounts must run a **closed test with at least 12 testers for 14 days** before going public. Plan for this.
4. Data safety form: this app collects no data and asks for no permissions.
5. Play needs a privacy policy link. A one-paragraph page ("this app collects no personal data") on GitHub Pages is enough.
6. The book says rights are reserved by the publisher. Keep written permission from the publisher; Google can ask for proof that you may publish the content.

## Updating the book later

Replace `app/src/main/assets/www/index.html`, raise `versionCode` by 1 in `app/build.gradle`, and build again.
Text changes are fine as is. If you add new Tailwind classes, the CSS in `www/css/app.css` must be rebuilt.
