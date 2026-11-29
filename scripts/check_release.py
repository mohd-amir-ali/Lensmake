#!/usr/bin/env python3
import json,re
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent

def check():
    release=json.loads((ROOT/'release.json').read_text())
    package=json.loads((ROOT/'package.json').read_text());lock=json.loads((ROOT/'package-lock.json').read_text())
    assert release['version']==package['version']==lock['version']==lock['packages']['']['version']
    manifest=(ROOT/'android-preview/AndroidManifest.xml').read_text()
    assert 'android:versionName="'+release['version']+'"' in manifest
    assert 'android:versionCode="'+str(release['androidVersionCode'])+'"' in manifest
    assert 'Lensmake '+release['version']+' | Build '+str(release['androidVersionCode']) in (ROOT/'app.html').read_text()
    assert json.loads((ROOT/'manifest.json').read_text())['start_url']=='./app.html'
    for folder in ['dist','mobile-dist']:
        base=ROOT/folder;info=json.loads((base/'build-info.json').read_text());assert info['version']==release['version']
        worker=(base/'sw.js').read_text();assets=json.loads(re.search(r'var BUILD_ASSETS = (\[.*?\]);',worker).group(1))
        for asset in assets:assert (base/asset.removeprefix('./')).is_file(),asset
        for p in base.rglob('*'):
            if p.is_file():assert p.suffix not in {'.py','.jks','.keystore','.apk','.aab','.zip'} and not p.name.startswith('.')
    assert 'id="application"' in (ROOT/'dist/index.html').read_text()
    assert 'id="application"' not in (ROOT/'mobile-dist/index.html').read_text()
    assert not (ROOT/'mobile-dist/scripts/web_platform.js').exists()
    print('PASS: release versions, offline assets and web/native bundle separation.')
if __name__=='__main__':check()
