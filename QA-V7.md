# Lensmake V7.1.0 validation

Version 7.1.0, Android version code 70100. Updated 28 November 2026.

## Verified checks

- JavaScript/Python syntax, CSS block balance and full CSS grammar parsing. Essential component selectors are confirmed outside keyframes.
- Local HTML/CSS references, 32 product IDs, 668 catalog asset paths and image signatures.
- Commerce/controller regressions: local profile, wishlist, prescriptions, pending-upload guard, per-eye quantities, checkout, immutable receipts, cancellation, retained care requests and sample tracking isolation.
- Carousel: 3,500 ms automatic advance and wraparound; no timer starvation; left/right swipe; vertical-scroll rejection; full countdown after swipe; background suspension and preserved remaining time. Web Animation contract uses a matching linear 3,500 ms fill.
- Startup gate, selectable lens schematics, four distinct coating SVGs and removal of gallery zoom controls.
- Source-level icon palette review: theme-inherited navigation, header, search, modal and trust icons; fixed readable wishlist/photo-stage controls; theme-aware select arrows and face contours; selected gold-on-teal coating icons. Brand/product artwork retains its original colours.
- npm dependency audit: zero known vulnerabilities after updating the existing Capacitor 7 dependencies to 7.6.11.

## Release checks

The release process runs source/functional checks, builds the website and Android runtime, compiles Java/resources/DEX, checks APK ZIP integrity/alignment and verifies its signatures. The APK metadata and checksums are included with the release. The application ID and private local signing key remain unchanged from V7.

## Verification limitation

The local Playwright run could not launch Chrome: the browser process exited before any page loaded. The supported browser interface also refused the local file URL under its URL security policy. No browser-policy bypass was attempted. Therefore rendered layout, computed icon contrast, IndexedDB browser persistence and physical-device performance are **not recorded as passed**.

Prepared browser tests cover 320, 390, 600, 820 and 1440 CSS pixel widths plus phone/tablet landscape. They include all four campaigns, every section, gallery angles, both themes, four coating choices, icon contrast and checkout workflows. Run them in an environment where browser launching is allowed:

```bash
npm ci
npm run build
npx playwright install chromium
npm run test:browser
```

## Tablet acceptance

1. Install V7.1.0 over V7 without uninstalling. Check saved name, wishlist, bag, orders and attachments.
2. Launch cold and warm. Verify branded loading leads directly to login or Home, with no Home flash.
3. Watch all four campaigns advance every 3.5 seconds and the gold capsule fill. Swipe left/right, then confirm automatic rotation continues after a fresh 3.5 seconds. Vertical scrolling must not change slides. No pause or arrow buttons are displayed. System reduced-motion keeps automatic banners still; swipe and dots remain available.
4. Check phone banners are compact, with continuous fading over the same wide artwork. Tablet/web banners use the wide aspect ratio. Check all subjects and CTA labels.
5. Check six equal category columns at widths of at least 640 CSS pixels; below that, three columns and two rows. Both outer edges should align with the banner.
6. Open multiple products, colours and all three image angles. The full photograph should remain centred and contained, with no zoom controls or clipped frame.
7. Check each coating has a visible icon, consistent spacing and readable price. Inspect header, bottom navigation, search, wishlist, close, trust, select and Fit Studio graphics in light and dark modes.
8. Dark mode should have a black canvas, charcoal cards and a teal logo bar with white controls. Verify the selected customizer step remains readable.
9. Save a wishlist item and rotate the tablet. The notification should stay below the header. Advance the sample order; its pulse must remain centred.
10. Test airplane mode, Android Back, attachments, printing and external links. Measure frame times on the target device before making performance claims.

## Deployment status

The APK is an installable local demonstration. There is no Shopify connection, online authentication, live stock, payment, subscription purchase or optical-center integration. Git initialization, commit and deployment have not been performed because this session's .git path is write-protected. Complete browser/device acceptance before publishing.
