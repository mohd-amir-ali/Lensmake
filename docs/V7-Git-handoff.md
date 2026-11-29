# V7.1.0 source handoff

Canonical source: this project folder. Runtime output: dist/ and mobile-dist/. Review builds are in releases/ and are excluded from source control.

This session did not initialize Git, commit, push or deploy. The .git path is write-protected. Keep .build-tools/, signing keys, customer data, dependencies and old releases excluded by .gitignore.

Before publishing: run audit.py and verify.py, execute the prepared browser suite, complete QA-V7.md on the target tablet, confirm the intended GitHub remote and contributor identity, then commit the V7.1.0 changes. Do not claim a production checkout or connected account service until those integrations exist.

Suggested commit: "Release V7.1.0: fix stylesheet parsing, swipe carousel, gallery and themed icons".
