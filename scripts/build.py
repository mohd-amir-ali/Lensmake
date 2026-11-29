#!/usr/bin/env python3
import hashlib
import json
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / 'dist'
RUNTIME = ['app.html','manifest.json','styles/app.css','data/lensmake_catalog.js','data/asset-map.js','scripts/commerce.js','scripts/attachments.js','scripts/app_controller.js']
WEB_ONLY = ['index.html','styles/platform.css','scripts/web_platform.js']

def finish_bundle(folder, version):
    paths = sorted(p.relative_to(folder).as_posix() for p in folder.rglob('*') if p.is_file() and p.name not in {'sw.js','build-info.json'})
    digest = hashlib.sha256()
    for name in paths:
        digest.update(name.encode());digest.update((folder/name).read_bytes())
    revision = digest.hexdigest()[:12]
    (folder/'build-info.json').write_text(json.dumps({'version':version,'revision':revision,'files':len(paths)},indent=2)+'\n')
    paths.append('build-info.json')
    worker = (ROOT/'sw.js').read_text().replace('var BUILD_ASSETS = [];','var BUILD_ASSETS = '+json.dumps(['./'+name for name in paths])+';')
    worker = worker.replace('lensmake-public-development','lensmake-public-'+version+'-'+revision)
    (folder/'sw.js').write_text(worker)
    return revision

def main():
    if DIST.exists():shutil.rmtree(DIST)
    DIST.mkdir()
    for name in RUNTIME+WEB_ONLY:
        target=DIST/name;target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(ROOT/name,target)
    for name in ['logos/light','logos/dark','partners','products','icons']:
        for p in (ROOT/'Logo-Brandkit'/name).rglob('*'):
            if not p.is_file() or p.name.startswith('.') or 'masters' in p.parts or p.suffix.lower() not in {'.svg','.png','.webp','.jpg','.jpeg','.ico'}:continue
            target=DIST/p.relative_to(ROOT);target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,target)
    for name in ['assets/v6','assets/contact-lenses']:
        shutil.copytree(ROOT/name,DIST/name,ignore=shutil.ignore_patterns('.*'))
    missing=[item['productId'] for item in json.loads((ROOT/'data/image-sources.json').read_text()) if not (ROOT/item['localPath']).exists()]
    if missing:raise SystemExit('Missing bundled product photos: '+', '.join(missing))
    mobile=ROOT/'mobile-dist'
    if mobile.exists():shutil.rmtree(mobile)
    shutil.copytree(DIST,mobile)
    shutil.copy2(ROOT/'app.html',mobile/'index.html')
    for name in WEB_ONLY[1:]:(mobile/name).unlink()
    version=json.loads((ROOT/'package.json').read_text())['version']
    web_revision=finish_bundle(DIST,version);mobile_revision=finish_bundle(mobile,version)
    print('Built web '+version+' ('+web_revision+') and native ('+mobile_revision+').')
    print('Web bundle: %.1f MB.'%(sum(p.stat().st_size for p in DIST.rglob('*') if p.is_file())/1024**2))
if __name__=='__main__':main()
