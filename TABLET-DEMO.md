# Lensmake V7.1.0 tablet build

Install `releases/Lensmake-V7.1.0-preview.apk` on Android 8 or newer. The launcher label is **Lensmake**. The file remains a preview build because transactions and accounts are device-local demonstrations.

Install over V7 without uninstalling to retain your local data. Version code 70100 supersedes V7's 70000, with the same application ID and signing certificate. Retain the existing private preview signing key locally; it is excluded from the archives. Do not use it for production signing.

The application, campaign artwork, brand logos, frame photos and seven authentic contact-lens pack photos are bundled for offline use. External website links still need internet.

The banner advances automatically every 3.5 seconds with a filling capsule. Swipe left/right or tap a dot to choose a campaign; a fresh automatic countdown follows. No pause or arrow buttons are displayed. Background/offscreen work is suspended, and the device's reduced-motion setting is respected.

See `QA-V7.md` for executed checks and the tablet acceptance checklist. Browser visual confirmation, physical-device validation and performance measurements remain pending.

Rebuild with JDK 21, Android SDK 35 and build-tools 35.0.0:

```bash
python3 scripts/build_preview_apk.py
```

The original Capacitor build uses a different application ID and is a separate production path. Its APK is not an update to this preview installation.
