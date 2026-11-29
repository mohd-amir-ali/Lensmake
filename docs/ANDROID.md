# Android delivery

## Existing tablet installation

Install `Lensmake-V7.2.0-preview.apk` over V7.1.0 without uninstalling. It uses application ID `com.lensmake.eyewearstudio.preview`, version code 70200 and the original local preview signing key. Android 8 or newer is supported by this host. The website device-view toolbar is excluded.

Rebuild this host with JDK 21, Android SDK platform 35 and build-tools 35.0.0:

```bash
python3 scripts/build_preview_apk.py
```

The existing development workspace retains the private preview key. The clean repository does not contain it. Rebuilding elsewhere without the same key creates a separately signed preview that cannot update the existing installation. Keep the original key privately backed up.

## Capacitor application

The production path uses `com.lensmake.eyewearstudio`, Node.js 22, JDK 21, Android SDK 36 and build-tools 36.0.0. It is a separate installation from the SDK-only tablet preview and requires its own device acceptance. Local profiles are not automatically migrated between application IDs.

```bash
npm ci
npm run build
npx cap add android
npm run android:prepare
```

The Build Lensmake Android workflow builds a debug APK when signing secrets are absent. A debug artifact's temporary CI signer may change across builds. With all four secrets below it is configured to produce a signed release APK and AAB:

- `ANDROID_KEYSTORE_BASE64`
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

Partial signing configuration fails the build. The workflow decodes the keystore only into the runner's temporary directory and removes it afterward. Never commit a keystore or its passwords, and use the same production signing identity for future updates.

The APK is directly installable. The AAB is for Play Console submission and is not directly installable. This package has not been submitted to Google Play. Signing does not connect Shopify, payments or online accounts.
