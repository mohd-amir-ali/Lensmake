# GitHub setup

The clean repository is `releases/Lensmake-deploy` in the development workspace. In the deployment archive, use the `Lensmake` folder. It contains its own Git history; the .git directory is normally hidden.

## GitHub Desktop

1. Extract the complete deployment archive.
2. Choose File > Add Local Repository and select `Lensmake`.
3. Confirm the existing commit history and author `mohd-amir-ali`.
4. Choose Publish repository, enter the desired repository name and visibility, and publish.
5. In GitHub Settings > Pages, select GitHub Actions as the build source.
6. Inspect the Validate Lensmake and Deploy Lensmake website workflow results. The Pages URL appears after successful deployment.

Do not use the browser's Upload files form if you want to preserve commits: it does not import .git history. Do not reinitialize the supplied repository. No remote is preconfigured, and nothing has been pushed by this release preparation.

## Android downloads

Run Build Lensmake Android from Actions, or push the matching version tag when ready. Without signing secrets it builds a debug artifact. Configure the four documented secrets before expecting signed release APK/AAB files. Enable Publish release only when the resulting package should appear under Releases.

## History policy

The first commit imports the accepted V7.1.0 source. Following commits record the actual presentation, offline routing, server, cleanup, testing, CI, build and documentation changes. They use current timestamps and the configured contributor identity. No empty commits or fabricated historical work are included.

## Exclusions

Build outputs, old releases, toolchains, dependencies, signing keys, environment files and reference masters are excluded. GitHub Pages uploads only the generated public dist directory. Inspect the repository's visibility before publishing supplied business assets.
