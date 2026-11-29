#!/usr/bin/env python3
"""Build curated web and Android assets, excluding reference folders."""
import json
import shutil
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / 'dist'

def main():
    if DIST.exists(): shutil.rmtree(DIST)
    DIST.mkdir()
    files = ['index.html','app.html','manifest.json','sw.js','styles/app.css','data/lensmake_catalog.js','data/asset-map.js','scripts/commerce.js','scripts/attachments.js','scripts/app_controller.js']
    for name in files:
        target = DIST / name
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(ROOT / name, target)
    for name in ['logos/light','logos/dark','partners','products','icons']:
        for p in (ROOT / 'Logo-Brandkit' / name).rglob('*'):
            if not p.is_file() or p.name.startswith('.') or 'masters' in p.parts or p.suffix.lower() not in {'.svg','.png','.webp','.jpg','.jpeg','.ico'}: continue
            target = DIST / p.relative_to(ROOT)
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(p,target)
    shutil.copytree(ROOT / 'assets/v6',DIST / 'assets/v6')
    if (ROOT / 'assets/contact-lenses').exists(): shutil.copytree(ROOT / 'assets/contact-lenses',DIST / 'assets/contact-lenses')
    paths=sorted('./'+p.relative_to(DIST).as_posix() for p in DIST.rglob('*') if p.is_file() and p.name!='sw.js')
    (DIST/'sw.js').write_text((ROOT/'sw.js').read_text().replace('/* BUILD_ASSETS */ []',json.dumps(paths)))
    mobile=ROOT/'mobile-dist'
    if mobile.exists(): shutil.rmtree(mobile)
    shutil.copytree(DIST,mobile)
    shutil.copy2(DIST/'app.html',mobile/'index.html')
    size=sum(p.stat().st_size for p in DIST.rglob('*') if p.is_file())
    print('Web and Android assets: %.1f MB, %d web files.'%(size/1024**2,len(paths)+1))
    missing=[s['productId'] for s in json.loads((ROOT/'data/image-sources.json').read_text()) if not (ROOT/s['localPath']).exists()]
    if missing:
        print('Online-only contact photos: '+', '.join(missing))
        print('Run python3 scripts/download_assets.py before an offline Android release.')
if __name__=='__main__':main()
