#!/bin/bash
# Double-click in Finder, or run: bash Build-Tablet-APK.command
cd -- "$(dirname -- "$0")" || exit 1
python3 scripts/build_preview_apk.py
build_status=$?
if [ "$build_status" -ne 0 ]; then
  echo "Build stopped. The error is shown above."
fi
read -r -p "Press Return to close this window. "
exit "$build_status"
