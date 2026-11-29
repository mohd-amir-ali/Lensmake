#!/usr/bin/env python3
"""
Lensmake Source Sanitization Audit
Verifies zero em-dashes/en-dashes, zero emojis, zero debug console.log calls, and zero leaked secrets.
"""

import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TARGET_EXTS = {".html", ".css", ".js", ".json", ".py", ".md", ".yml", ".yaml"}
SKIP_DIRS = {".git", "node_modules", "android", "__pycache__", "Logo-Banner", "Logo-Brandkit", "Lensmake-Product-Catalog", "dist", "mobile-dist", "releases", "qa", ".build-tools", "generated_images", "asset-intake", "test-results", "playwright-report"}

EMOJI_RE = re.compile(
    "["
    "\U0001F300-\U0001F9FF"
    "\U0001FA00-\U0001FAFF"
    "\U00002600-\U000027BF"
    "]",
    flags=re.UNICODE,
)
SECRET_RE = re.compile(r"(AIza[0-9A-Za-z\-_]{35}|sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{30,})")


def audit_file(path):
    findings = []
    rel = os.path.relpath(path, ROOT)
    with open(path, "r", encoding="utf-8", errors="ignore") as f:
        lines = f.readlines()

    is_self = os.path.abspath(path) == os.path.abspath(__file__)
    for idx, line in enumerate(lines, start=1):
        if "\u2014" in line or "\u2013" in line:
            findings.append(f"{rel}:{idx}: Em-dash or en-dash detected")
        if EMOJI_RE.search(line) and not is_self:
            findings.append(f"{rel}:{idx}: Emoji character detected")
        if not is_self and path.endswith(".js") and "console.log(" in line:
            findings.append(f"{rel}:{idx}: Debug console.log detected")
        if SECRET_RE.search(line):
            findings.append(f"{rel}:{idx}: Potential secret token detected")
    return findings


def main():
    all_findings = []
    scanned = 0
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS]
        for fname in filenames:
            ext = os.path.splitext(fname)[1].lower()
            if ext in TARGET_EXTS:
                scanned += 1
                all_findings.extend(audit_file(os.path.join(dirpath, fname)))

    print(f"Lensmake Audit: scanned {scanned} source files, found {len(all_findings)} issue(s).")
    for item in all_findings:
        print(" -", item)
    sys.exit(1 if all_findings else 0)


if __name__ == "__main__":
    main()
