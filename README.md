# Lensmake

Eyewear, contact lenses and frame styling in one responsive application.

**Version 7.2.0** packages the tablet-tested V7.1.0 interface for web and Android delivery. Profiles, bags, orders, prescriptions and care requests remain on the device. Shopify, online accounts, live inventory and payments are not connected.

## Experience

- Four campaigns with 3.5-second rotation, swipe navigation and a filling capsule.
- Authentic frame photography, colour and angle selection, contact-lens configuration and a four-step lens customizer.
- Fit Studio, local wishlist and comparison, sample order tracking and membership previews.
- Black/charcoal dark mode with a teal header and theme-aware icons.
- Website toolbar for Tablet, Smartphone and Native views, with rotation and retained app state.
- Direct app entry for installed web use and Android, without the website toolbar.

## Run locally

Requires Node.js 22 and Python 3.12 or newer.

```bash
npm ci
npm test
npm run build
npm run check:release
npm run serve
```

Open `http://localhost:8085` for the website or `http://localhost:8085/app.html` for the direct app. The server exposes only `dist/`. Use `python3 app.py --lan` when intentionally testing on another device on the same network.

## Deploy

Add this repository to GitHub Desktop and publish it to the desired GitHub repository. In repository Settings, set Pages to **GitHub Actions**. Pushing `main` runs validation and publishes only `dist/` after the checks pass.

[GitHub setup](docs/GITHUB_SETUP.md) covers preserving the included commits. [Android delivery](docs/ANDROID.md) describes preview updates, signing secrets and APK/AAB builds. [Testing](docs/TESTING.md) distinguishes executed checks from pending CI validation.

## Build outputs

| Output | Purpose |
| --- | --- |
| `dist/` | Static website with device-view toolbar |
| `mobile-dist/` | Shared application without the toolbar |
| `releases/Lensmake-V7.2.0-preview.apk` | Locally signed tablet update, when built |
| GitHub Android artifacts | Debug APK or signed APK/AAB, depending on configured secrets |

```bash
npm run audit:source
npx playwright install chromium
npm run test:browser
npm run release:package
```

The included local APK retains the V7.1.0 preview application ID and signer. The Capacitor production application uses a separate ID. Signing material is never included in source control or release archives.

## Source layout

| Path | Responsibility |
| --- | --- |
| `index.html`, `styles/platform.css`, `scripts/web_platform.js` | Website device views |
| `app.html`, `styles/app.css`, `scripts/app_controller.js` | Shared application |
| `scripts/commerce.js`, `scripts/attachments.js` | Local commerce and attachment storage |
| `data/`, `assets/`, `Logo-Brandkit/` | Catalogue, image provenance and bundled artwork |
| `android-preview/` | SDK-only host for the existing tablet preview |
| `scripts/`, `tests/`, `.github/workflows/` | Build, validation and deployment |

Third-party rights and asset provenance are described in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). No general open-source licence is granted for the application or supplied brand artwork by this package.
