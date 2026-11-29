<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="Logo-Brandkit/logos/dark/lensmake-horizontal.svg" />
    <source media="(prefers-color-scheme: light)" srcset="Logo-Brandkit/logos/light/lensmake-horizontal.svg" />
    <img src="Logo-Brandkit/logos/light/lensmake-horizontal.svg" alt="Lensmake" width="320" />
  </picture>

  <h3>Modern Eyewear Tech &amp; Optical Commerce Interface</h3>

  <p>
    A responsive, offline-capable Progressive Web App and Capacitor Android application for prescription eyewear, contact lenses, frame styling, and optical care.
  </p>

  <p>
    <a href="https://mohd-amir-ali.github.io/Lensmake/">
      <img src="https://img.shields.io/badge/Open_Live_Website-033540?style=for-the-badge&logo=googlechrome&logoColor=F3BD49" alt="Open Live Website" />
    </a>
    <a href="https://mohd-amir-ali.github.io/Lensmake/app.html">
      <img src="https://img.shields.io/badge/Launch_Direct_App-0F5C6E?style=for-the-badge&logo=pwa&logoColor=FFFFFF" alt="Launch Direct App" />
    </a>
    <a href="https://github.com/mohd-amir-ali/Lensmake/releases">
      <img src="https://img.shields.io/badge/Download_Android_APK-F3BD49?style=for-the-badge&logo=android&logoColor=033540" alt="Download Android APK" />
    </a>
  </p>

  <p>
    <a href="https://github.com/mohd-amir-ali/Lensmake/actions/workflows/deploy-pages.yml">
      <img src="https://github.com/mohd-amir-ali/Lensmake/actions/workflows/deploy-pages.yml/badge.svg" alt="Deploy Lensmake website" />
    </a>
    <img src="https://img.shields.io/badge/Version-7.2.0-033540?style=flat-square" alt="Version 7.2.0" />
    <img src="https://img.shields.io/badge/Catalog-32_SKUs_%7C_668_Assets-0F5C6E?style=flat-square" alt="32 SKUs" />
    <img src="https://img.shields.io/badge/Browser_QA-98_Playwright_Tests-2E7D32?style=flat-square" alt="98 Playwright Tests" />
    <img src="https://img.shields.io/badge/Platform-Web_PWA_%7C_Android-F3BD49?style=flat-square" alt="Web PWA and Android" />
  </p>
</div>

## Product Vision & PM Perspective

Drawing directly from my hands-on experience as a Product Manager working on **Lensmake**, I designed and built this application interface to model what an essential, low-friction optical commerce experience should feel like across smartphones, tablets, desktops, and native Android.

Buying prescription eyewear online often breaks down across fragmented touchpoints: shoppers browse frames in one view, guess how a silhouette fits their face shape, navigate confusing sphere/cylinder/axis and refractive index choices, and lose visibility once an order enters the optical lab. This project brings that entire customer journey together in a cohesive 5-tab interface built with zero frontend framework overhead and full offline resilience.

**Prototype Scope:** Version 7.2.0 packages the tablet-tested V7.1.0 interface for GitHub Pages and Android delivery. Profiles, bags, demo orders, prescriptions, uploaded attachments, and care requests remain locally on the device (`localStorage` and IndexedDB). Shopify storefronts, live inventory, online accounts, and payment gateways are intentionally not connected.

## How Each Section Works

### 1. Home (Discovery & Campaign Hub)
Designed as a high-clarity landing surface that guides shoppers into the catalog in one tap:
- **Timed Campaign Carousel:** Four curated campaigns (`Eyeglasses`, `Premium`, `Contact Lenses`, and `Eyes for All`) rotate on a 3.5-second cycle with a linear filling progress capsule, touch swipe navigation, keyboard arrow support, `IntersectionObserver` pause-when-offscreen, and automatic `prefers-reduced-motion` handling.
- **Instant Autocomplete Search:** Live search across all 32 SKUs matching frame name, brand, model code, category, and shape with thumbnail previews that open directly into the detail modal or full catalog results.
- **Visual Category Rail & Curated Grids:** Full-width visual category tiles, a dynamic Membership Pass strip reflecting the active tier and loyalty balance, featured eyewear and contact lens grids, a 20-brand dual-track partner strip (with persistent motion/still playback controls), and readable optical buying guides.

### 2. Shop (Catalog, Multi-Facet Filtering & 4-Step Lens Customizer)
Built to handle real optical merchandising complexity cleanly across small and large screens:
- **32-SKU Catalog & Multi-Angle Gallery:** 25 eyewear frames backed by 668 local multi-angle WebP/JPEG product images plus 7 contact lens packs. Each card supports inline colorway swatch switching, wishlist toggling, and a 2-frame side-by-side **Compare** dock.
- **Layered Filtering & Sorting:** Horizontal category and frame-shape pills paired with a Filter & Sort modal for gender/age fit, USD price tiers, and sort order (`Featured`, `Price: Low to High`, `Price: High to Low`, `Name A-Z`).
- **4-Step Prescription & Lens Customizer:**
  1. **Usage & Colorway:** Select frame finish and lens type (Single Vision, Progressive, Non-Prescription Plano, or Sun).
  2. **Prescription Entry (Rx):** Validated OD/OS Sphere, Cylinder, Axis, and PD inputs, one-tap loading from the saved profile vault, and optional prescription image/PDF attachment saved locally in IndexedDB (up to 5 MB).
  3. **Refractive Index Comparison:** Visual cross-section profile comparison across `1.56` Standard, `1.61` Slim, `1.67` Extra Slim, and `1.74` Ultra Slim indices based on maximum sphere power.
  4. **Interactive Coating Preview:** Live split-slider finish preview comparing Clear AR, Blue Shield, Photochromic, and Polarized Sun coatings before adding to bag.
- **Contact Lens Configurator:** Dedicated per-eye (`OD` / `OS`) power and box-quantity flow (0 to 12 boxes per eye) with transparent demo pricing and prescription confirmation.

### 3. Fit Studio (Face-Shape Style Explorer)
Helps shoppers narrow frame silhouettes before configuring lenses:
- **Face-Shape Profiles:** Interactive selector across Oval, Round, Square, Heart, Diamond, and Oblong face shapes with tailored stylist traits and recommendations.
- **Interactive Silhouette Overlay:** Renders the selected frame shape and colorway over a scalable face-shape illustration alongside real product thumbnails, frame-shape/style filters, and instant compatibility verdicts (`This could be your perfect make` vs. `A different look to explore`) with direct handoff to lens customization.

### 4. Care & Lab Tracker (Post-Purchase & Optical Services)
Models the post-checkout and clinical service touchpoints that drive retention in optical retail:
- **5-Stage Optical Lab Tracker:** Interactive timeline tracking orders from `Order received` through `Prescription review`, `Lens preparation`, `Quality check`, and `Ready for dispatch`. Includes a fictional sample order (`LM-SAMPLE-60002`) for immediate exploration alongside any locally placed demo orders, plus printable order receipts, JSON export, stage advancement preview, and cancellation window logic.
- **Optical Services & Impact:** Authorized eye-exam center booking with future-date and duplicate-slot validation, Corporate Vision inquiry kits, 90-day Rx change warranty requests, and **Eyes for All** frame donation and application forms.

### 5. Profile & Pass (Personal Optical Vault)
Centralizes customer preferences, saved clinical data, and device controls:
- **Lensmake Pass (Silver, Gold, Platinum):** Preview membership tiers with automatic cart discount calculation, points multipliers, and reduced-motion-aware celebration feedback.
- **Saved Rx Vault & Attachments:** Persistent OD/OS/PD storage, annual review toggle, and IndexedDB prescription file viewer/downloader.
- **Saved Collections & Preferences:** Wishlist grid, eye-exam request history with cancellation controls, exported care requests, brand-marquee playback settings (`Auto` vs. `Still`), and one-tap local data reset.

### 6. Cross-Cutting Interface Systems
- **Multi-Device Showcase Toolbar (`index.html`):** Switch live between **Tablet (`820x1180`)**, **Smartphone (`390x844`)**, and **Native (`100%`)** views with a Rotate toggle, `ResizeObserver` auto-scaling, and preserved app state. Installed PWAs and Capacitor Android builds bypass the toolbar and launch `app.html` directly.
- **Theme & Global Commerce Controls:** Pure-black/charcoal dark mode with the signature Deep Optical Petrol (`#033540`) header and contrast-verified icons, 7-currency live conversion (`USD`, `INR`, `CAD`, `AED`, `SAR`, `QAR`, `MXN`), 3-step demo checkout with `LENS15` promo support, and Service Worker offline caching.

## Automated Quality & Delivery Pipeline

Every push to `main` runs an automated GitHub Actions verification suite before deploying to GitHub Pages or building Android packages:

| Check | Scope |
| :--- | :--- |
| `npm test` (`scripts/verify.py`) | Validates all 32 SKUs, 668 local image signatures, HTML references, JS/Python syntax, CSS grammar/balance, commerce calculations, and controller workflow contracts. |
| `npm run audit:source` | Scans all source files to enforce zero secrets, zero debug logs, and clean repository formatting. |
| `npm run test:browser` | Runs **98 Playwright Chromium tests** across 7 device viewports (`small-phone`, `phone`, `phone-landscape`, `small-tablet`, `tablet`, `tablet-landscape`, `desktop`). |
| `Deploy Lensmake website` | Publishes the verified `dist/` bundle directly to GitHub Pages. |
| `Build Lensmake Android` | Packages Capacitor Android with SDK 36 into a downloadable debug APK (or signed release APK + AAB when keystore secrets are configured) and publishes versioned GitHub Releases. |

## Run Locally

Requires **Node.js 22** and **Python 3.12+**.

```bash
npm install
npm test
npm run audit:source
npm run build
npm run check:release
npm run serve
```
- **Device-Preview Website:** `http://localhost:8085`
- **Direct Application:** `http://localhost:8085/app.html`
- **LAN Testing (Phone / Tablet):** `python3 app.py --lan`

## Source Layout & Documentation

| Path | Responsibility |
| :--- | :--- |
| `index.html`, `styles/platform.css`, `scripts/web_platform.js` | Website showcase shell with Tablet, Smartphone, and Native device views |
| `app.html`, `styles/app.css`, `scripts/app_controller.js` | Core 5-tab optical commerce application and UI controller |
| `scripts/commerce.js`, `scripts/attachments.js` | Pricing, promo, Rx validation, order lifecycle, and IndexedDB file storage |
| `data/`, `assets/`, `Logo-Brandkit/` | 32-SKU catalog, 668 product photos, partner logos, and brand artwork |
| `android-preview/`, `capacitor.config.json` | Native Android packaging and tablet preview host |
| `scripts/`, `tests/`, `.github/workflows/` | Build pipeline, 98 browser tests, release checks, and CI/CD workflows |

Additional project guides:
- [Architecture Overview](docs/ARCHITECTURE.md)
- [Android Build & Signing Guide](docs/ANDROID.md)
- [Testing & Verification Matrix](docs/TESTING.md)
- [GitHub Setup & Pages Deployment](docs/GITHUB_SETUP.md)
- [Third-Party Notices & Asset Provenance](THIRD_PARTY_NOTICES.md)

<div align="center">
  <p>
    Built &amp; Product-Managed by <a href="https://github.com/mohd-amir-ali"><strong>Mohd Amir Ali</strong></a>
  </p>
  <p><sub>Third-party rights and asset provenance are detailed in THIRD_PARTY_NOTICES.md. No general open-source licence is granted for the application or supplied brand artwork by this package.</sub></p>
</div>
