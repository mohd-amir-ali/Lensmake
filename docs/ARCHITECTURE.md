# Application boundaries

The website index embeds app.html once. Device controls resize and scale that iframe; they do not reload it. Native view uses the available browser area. Smartphone and tablet modes use actual 390 x 844 and 820 x 1180 CSS pixel layouts, with optional rotation. The chosen web mode is stored only for the browser session.

The build creates separate web and mobile bundles. The mobile index contains the direct application and has no presentation assets. The PWA manifest also launches app.html directly. Relative asset paths support GitHub Pages project subdirectories.

The service worker precaches only files enumerated by the build. A content hash forms part of its cache name. Web root navigation resolves to index.html; direct application navigation resolves to app.html. Unknown routes, cross-origin requests and non-GET operations are not cached. Public cache updates do not clear saved profiles or prescriptions.

The application uses local storage for profile, bag and demo order state, and IndexedDB for attachments. No cloud user database or live commerce API is present. Keep that boundary explicit when adding a backend: authentication, inventory, price validation and order confirmation belong in trusted services.

The local server serves only dist, rejects hidden paths and directory listings, and binds to localhost unless LAN preview is explicitly enabled. The GitHub workflows publish only the curated web bundle or generated Android artifacts.
