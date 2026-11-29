# Lensmake 7.1.0

The canonical application source is this folder. The app runs as a static website and in the included Android preview shell. Shopify, real authentication, payments, memberships and optical-center services are not connected. Transaction previews and care requests identify their local-only behavior.

## V7.1.0 changes

- Fixed an unclosed keyframe block that prevented V7 gallery, category, coating and capsule styles from loading. Consolidated runtime styles into styles/app.css and added CSS grammar checks.
- Automatic 3.5-second banners, left/right swipe, clickable dots and a synchronized filling capsule. Swipe starts a fresh countdown. No pause or arrow buttons. Offscreen/background work is suspended and device reduced-motion is respected.
- Compact 210px phone banners using wide artwork with a continuous teal fade; tablet/web artwork keeps its wide aspect ratio.
- Six equal category columns on tablet/desktop and three columns/two rows on phones.
- Fixed-size, centred product gallery with contained photographs. Removed zoom and reset; retained colours and image angles.
- Four distinct, aligned coating icons. Theme-aware interface/face graphics and readable selected customizer steps.
- Black/charcoal dark mode with a teal logo bar, white header controls and gold/cyan accents.
- Existing tracker alignment, notifications and startup visibility gates retained.
- Android launcher name Lensmake, version 7.1.0, code 70100, unchanged app ID/signing key.
- Updated Capacitor 7 dependencies to 7.6.11; npm audit reports zero known vulnerabilities.

Existing checkout, local profile, wishlist, prescription, membership, sample tracking and care-request workflows remain available. These are demonstrations without live service connectivity.

## Open and build

Open `app.html` for a basic local preview. Use localhost or HTTPS for service workers and dependable attachment storage. The website root opens the actual app, without the old device-presentation frame.

```bash
npm ci
python3 scripts/verify.py
python3 scripts/build.py
python3 -m http.server 8085 --directory dist
```

`dist/` is the static website. `mobile-dist/` is the shared mobile runtime. Original PNGs remain in `asset-intake/v6/`; optimized assets live in `assets/v6/`. Reference folders, previous releases, dependencies and toolchains are excluded from release archives.

## Tablet preview APK

The compiled file is `releases/Lensmake-V7.1.0-preview.apk`. It uses a local preview signing key and application ID `com.lensmake.eyewearstudio.preview`, so it can coexist with a future production app. Android 8 or newer is required. Compilation, integrity, alignment and v2/v3 signatures have been checked. Physical-device testing remains pending.

The SDK-only shell in `android-preview/` packages the shared web app without downloading Gradle. It supports local HTTPS asset delivery, DOM storage, IndexedDB, system file selection, Android Back navigation, external links and native receipt printing. These native interactions still need device acceptance testing.

```bash
# Requires JDK 21 and Android SDK platform 35 / build-tools 35.0.0.
python3 scripts/build_preview_apk.py
```

The script discovers installed project tools or uses `JAVA_HOME` and `ANDROID_HOME`. It does not fetch missing dependencies. The original Capacitor configuration and GitHub workflow remain the production-build path; they produce a debug APK and unsigned AAB after networked checks succeed. Do not use the preview signing key for production.

## Images and offline use

Campaign, membership and brand artwork, frame photography and seven authentic contact-lens pack photos are bundled. Source URLs and checksums are retained in data/. Public image downloads use no Shopify credentials. Prescriptions remain local to IndexedDB.

```bash
python3 scripts/download_assets.py
python3 scripts/build_preview_apk.py
```

Public assets use the website cache. Prescriptions remain in IndexedDB and are not submitted to a server. Brand provenance is in `data/v6-brand-provenance.json`; several raster logos are suitable only for compact tiles.

## Checks and release status

```bash
python3 scripts/audit.py
python3 scripts/verify.py
npx playwright install chromium
npm run build
npm run test:browser
```

Controller, commerce, syntax, CSS grammar and asset checks pass. The release build also verifies APK integrity, alignment and signatures. Local Chrome exited before page loading; the browser interface blocked local file previews. Prepared browser tests have not passed a rendered run in this session. See QA-V7.md for exact results and tablet acceptance steps.

The folder is not yet a Git repository. Its .git path is write-protected in this session. No commit, push or deployment is claimed. `docs/V7-Git-handoff.md` describes the remaining handoff.

## Architecture

| Path | Responsibility |
| --- | --- |
| `app.html`, `index.html`, `styles/` | Shared markup and responsive presentation |
| `data/lensmake_catalog.js` | Catalog, campaigns and style guidance |
| `scripts/app_controller.js` | Rendering, navigation and interactions |
| `scripts/commerce.js` | Validation and immutable order records |
| `scripts/attachments.js` | Local prescription attachments |
| `assets/v6/` | Supplied artwork and brand identities |
| `sw.js` | Public asset caching |
| `android-preview/` | Android preview host |
| `scripts/build_preview_apk.py` | Offline SDK compilation and signature checks |
| `capacitor.config.json`, `.github/workflows/` | Networked release workflows |
