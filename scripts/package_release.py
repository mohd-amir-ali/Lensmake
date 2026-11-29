#!/usr/bin/env python3
from pathlib import Path
import hashlib,json,subprocess,sys,zipfile

ROOT=Path(__file__).resolve().parent.parent
OUT=ROOT/'releases'

def archive(destination,files):
    with zipfile.ZipFile(destination,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as bundle:
        for path,name in sorted(files,key=lambda pair:str(pair[1])):bundle.write(path,str(name))
    with zipfile.ZipFile(destination) as bundle:assert bundle.testzip() is None
    return {'file':destination.name,'bytes':destination.stat().st_size,'sha256':hashlib.sha256(destination.read_bytes()).hexdigest()}

def main():
    for script in ['audit.py','verify.py','build.py','check_release.py']:
        subprocess.run([sys.executable,str(ROOT/'scripts'/script)],cwd=ROOT,check=True)
    OUT.mkdir(exist_ok=True)
    version=json.loads((ROOT/'package.json').read_text())['version']
    source=set()
    for name in ['app.html','index.html','app.py','manifest.json','sw.js','package.json','package-lock.json','release.json','capacitor.config.json','playwright.config.js','.gitignore','.gitattributes','README.md','CHANGELOG.md','THIRD_PARTY_NOTICES.md','Build-Tablet-APK.command']:
        source.add(ROOT/name)
    for name in ['scripts','styles','data','tests','.github','android-preview','docs']:
        source.update(p for p in (ROOT/name).rglob('*') if p.is_file() and '__pycache__' not in p.parts and p.suffix!='.pyc' and not p.name.startswith('.') and p.name!='V5.1-presentation-reference.html')
    for p in (ROOT/'dist').rglob('*'):
        rel=p.relative_to(ROOT/'dist')
        if p.is_file() and rel.parts[0] in ['Logo-Brandkit','assets']:source.add(ROOT/rel)
    source.update((ROOT/'Logo-Brandkit/icons/android/res').rglob('*.xml'))
    files=[(p,Path('Lensmake/source')/p.relative_to(ROOT)) for p in source]
    files += [(p,Path('Lensmake/web')/p.relative_to(ROOT/'dist')) for p in (ROOT/'dist').rglob('*') if p.is_file()]
    results=[archive(OUT/('Lensmake-'+version+'-source-and-web.zip'),files)]
    apk=OUT/('Lensmake-V'+version+'-preview.apk')
    if apk.exists():results.append({'file':apk.name,'bytes':apk.stat().st_size,'sha256':hashlib.sha256(apk.read_bytes()).hexdigest()})
    (OUT/'checksums.json').write_text(json.dumps(results,indent=2)+'\n')
    for item in results:print(item['file']+': '+str(item['bytes'])+' bytes')
if __name__=='__main__':main()
