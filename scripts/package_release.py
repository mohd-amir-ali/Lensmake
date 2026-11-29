#!/usr/bin/env python3
"""Create source and static-web archives without reference/master folders."""
from pathlib import Path
import hashlib
import json
import subprocess
import sys
import zipfile

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'releases'

def archive(name, files, prefix):
    destination = OUT / name
    with zipfile.ZipFile(destination, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as z:
        for source, relative in sorted(files, key=lambda pair: str(pair[1])):
            z.write(source, str(Path(prefix) / relative))
    with zipfile.ZipFile(destination) as z:
        assert z.testzip() is None
    return {'file': name, 'bytes': destination.stat().st_size,
            'sha256': hashlib.sha256(destination.read_bytes()).hexdigest()}

def main():
    for script in ['audit.py', 'verify.py', 'build.py']:
        subprocess.run([sys.executable, str(ROOT / 'scripts' / script)], check=True)
    OUT.mkdir(exist_ok=True)
    source = set()
    for name in ['app.html','index.html','app.py','manifest.json','sw.js','package.json',
                 'capacitor.config.json','playwright.config.js','.gitignore','README.md',
                 'QA-V7.md','CHANGELOG.md','Build-Tablet-APK.command','TABLET-DEMO.md','package-lock.json']:
        source.add(ROOT / name)
    for directory in ['scripts','styles','data','tests','.github','android-preview']:
        source.update(p for p in (ROOT / directory).rglob('*')
                      if p.is_file() and '__pycache__' not in p.parts and not p.name.startswith('.'))
    # Use exactly the runtime imagery selected by build.py.
    for p in (ROOT / 'dist').rglob('*'):
        rel = p.relative_to(ROOT / 'dist')
        if p.is_file() and rel.parts[0] in ['Logo-Brandkit','assets']:
            source.add(ROOT / rel)
    # Android setup also needs adaptive icon XML resources.
    source.update((ROOT / 'Logo-Brandkit/icons/android/res').rglob('*.xml'))
    files = [(p, Path('source') / p.relative_to(ROOT)) for p in source]
    files += [(p,Path('web') / p.relative_to(ROOT / 'dist')) for p in (ROOT / 'dist').rglob('*') if p.is_file()]
    for p in (ROOT/'docs').glob('V7-*.md'):files.append((p,Path('source/docs')/p.name))
    results = [archive('Lensmake-V7.1.0-source-and-web.zip', files, 'Lensmake-V7.1.0')]
    apk=OUT/'Lensmake-V7.1.0-preview.apk'
    if apk.exists():results.append({'file':apk.name,'bytes':apk.stat().st_size,'sha256':hashlib.sha256(apk.read_bytes()).hexdigest()})
    (OUT / 'checksums.json').write_text(json.dumps(results, indent=2) + '\n')
    for item in results:
        print('%s: %.1f MB, ZIP integrity verified' % (item['file'],item['bytes']/1024**2))

if __name__ == '__main__':
    main()
