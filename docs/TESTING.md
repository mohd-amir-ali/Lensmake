# Testing and acceptance

## Accepted baseline

The project owner reported that V7.1.0 tablet layout and performance checks passed on 29 November 2026. This is recorded as owner acceptance, not a new automated frame-rate measurement.

## V7.2.0 release checks

- JavaScript and Python syntax, CSS grammar and required component rules.
- Catalogue IDs, local image references, image signatures and bundled contact photos.
- Controller and commerce regressions, including 3.5-second rotation, swipes, capsule timing, local checkout and sample-order isolation.
- Website view sizing, rotation, invalid view parameters, small viewport fitting and retention of the loaded iframe.
- Offline native/web entry separation and exclusion of non-public requests.
- Version consistency, complete precache assets and exclusion of build/signing files from public bundles.
- SDK-only APK compilation, alignment, integrity and signature verification; the signer matches V7.1.0.
- Capacitor native-project generation, sync and repeatable Android configuration. Full signed Gradle compilation remains a CI task.

Run:

```bash
npm ci
npm test
npm run audit:source
npm run build
npm run check:release
npx playwright install chromium
npm run test:browser
```

## Browser and remote CI status

The browser suite is configured for seven phone, tablet, landscape and desktop viewports, both themes and the website toolbar. Earlier local Chrome launches exited before loading a page, and the browser interface blocked local file previews. Those restrictions were not bypassed. The new website toolbar has functional sizing tests but has not received a fresh rendered browser pass in this session.

GitHub workflows have been prepared locally but have not run on a remote repository. Their browser checks gate Pages and Android builds. The signed Capacitor build also requires its four signing secrets and device acceptance; it is not represented as an already produced signed AAB.

## Final website review

1. Open the website, enter the application and select Shop.
2. Switch Tablet, Smartphone and Native views. Shop and the bag must remain unchanged.
3. Rotate both device views and resize the browser. The frame must fit the stage without horizontal overflow.
4. Check theme colours, coating icons, product images, the 3.5-second countdown and manual swipes in each view.
5. Open app.html directly and install the PWA. The presentation toolbar must be absent.
6. After an online visit, check both website and app entry points offline under the deployed repository subpath.
7. Install the updated local APK over V7.1.0 and confirm saved data and native navigation.
