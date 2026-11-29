#!/usr/bin/env python3

import json
import re
import shutil
import subprocess
import tempfile
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
JSC=Path('/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc')
ENGINE=shutil.which('node') or (str(JSC) if JSC.exists() else None)

def run_js(source):
    if not ENGINE: raise RuntimeError('Install Node.js to run JavaScript checks.')
    with tempfile.NamedTemporaryFile(suffix='.js',mode='w') as f:
        f.write(source);f.flush()
        result=subprocess.run([ENGINE,f.name],capture_output=True,text=True)
        if result.returncode: raise AssertionError(result.stdout+result.stderr)

def main():
    catalog=(ROOT/'data/lensmake_catalog.js').read_text()
    data=json.loads(catalog[catalog.index('{'):].strip().removesuffix(';'))
    products=data['products']
    assert len(products)==32
    assert len({p['id'] for p in products})==32
    assert sum(p['category']=='Contact Lenses' for p in products)==7
    assert len(data['heroSlides'])==4
    assert {s['ctaCategory'] for s in data['heroSlides']}=={'Eyeglasses','Premium','Contact Lenses','Donation'}
    local=set();remote=set()
    def visit(x):
        if isinstance(x,dict):
            for v in x.values():visit(v)
        elif isinstance(x,list):
            for v in x:visit(v)
        elif isinstance(x,str):
            if x.startswith(('Logo-Brandkit/','assets/')):local.add(x)
            elif x.startswith('https://lensmake.com/cdn/'):remote.add(x)
    visit(data)
    for path in local: assert (ROOT/path).exists(),'Missing asset: '+path
    images=list((ROOT/'Logo-Brandkit/products').rglob('*'))
    for p in images:
        if p.suffix.lower() in {'.jpg','.jpeg','.png','.webp'}:
            b=p.read_bytes()
            assert len(b)>32,'Empty image: '+str(p)
            assert b.startswith((b'\xff\xd8',b'RIFF',b'\x89PNG')),'Invalid image signature: '+str(p)
    for name in ['app.html','index.html']:
        html=(ROOT/name).read_text();ids=re.findall(r'\bid="([^"]+)"',html)
        assert len(ids)==len(set(ids)),'Duplicate IDs: '+name
        for path in re.findall(r'(?:src|href)="([^"#]+)"',html):
            if not path.startswith(('http','data:')):assert (ROOT/path).exists(),'Missing HTML reference: '+path
    sources=list((ROOT/'scripts').glob('*.js'))+list((ROOT/'data').glob('*.js'))+list((ROOT/'tests').rglob('*.js'))+[ROOT/'sw.js',ROOT/'playwright.config.js']
    for css in (ROOT/'styles').glob('*.css'):

        tokens=re.sub(r"/\*.*?\*/|'(?:\\.|[^'\\])*'|\"(?:\\.|[^\"\\])*\"",'',css.read_text(),flags=re.S)
        depth=0
        for char in tokens:
            if char=='{':depth+=1
            if char=='}':depth-=1
            assert depth>=0,'Unexpected CSS closing brace: '+str(css)
        assert depth==0,'Unclosed CSS block: '+str(css)

        for match in re.finditer(r'url\([\'"]?([^\)\'\"]+)',css.read_text()):
            path=match.group(1)
            if not path.startswith(('http','data:')):assert (css.parent/path).exists(),'Missing CSS asset: '+path
    css_parser=ROOT/'node_modules/css-tree/package.json'
    if shutil.which('node') and css_parser.exists():
        subprocess.run([shutil.which('node'),str(ROOT/'scripts/check_styles.js')],cwd=ROOT,check=True)
    else:
        print('CSS block balance checked; install npm dependencies for the full CSS grammar check.')
    if shutil.which('node'):
        for name in ['web_platform.test.js','service_worker.test.js']:
            subprocess.run([shutil.which('node'),str(ROOT/'tests'/name)],cwd=ROOT,check=True)
    for p in sources:run_js('new Function('+json.dumps(p.read_text())+');')
    for name in ['app.html','index.html','android-preview/bootstrap.html']:
        for code in re.findall(r'<script\b[^>]*>(.*?)</script>',(ROOT/name).read_text(),re.S):run_js('new Function('+json.dumps(code)+');')
    run_js((ROOT/'scripts/commerce.js').read_text()+(ROOT/'tests/commerce.test.js').read_text())
    controller=(ROOT/'scripts/app_controller.js').read_text()
    exports=['state','switchView','openProductDetailModal','openLensCustomizer','addCustomizedItemToCart','openCartModal','openCheckout','placeDemoOrder','printOrderReceipt','cancelOrder','addContactItems','openRequestForm','saveCareRequest','persistState','hydrateState','heroCanRotate','scheduleHeroRotation','applyMotionPreference','trackingOrder','renderCustomizerModal','coatingIcon']
    controller=controller.rsplit('})();',1)[0]+'window.TestApp={'+','.join(x+':'+x for x in exports)+'};})();'
    harness=(ROOT/'tests/dom-harness.js').read_text()+'\nparseDOM('+json.dumps((ROOT/'app.html').read_text())+');\n'
    run_js(harness+catalog+(ROOT/'scripts/commerce.js').read_text()+controller+(ROOT/'tests/controller.test.js').read_text())
    for p in (ROOT/'scripts').glob('*.py'):compile(p.read_text(),str(p),'exec')
    subprocess.run([shutil.which('python3'),'tests/test_build_tablet.py'],cwd=ROOT,check=True)
    print('PASS: 32 products; %d local catalog paths; %d public contact photos.'%(len(local),len(remote)))
    print('PASS: JavaScript/Python syntax, CSS block balance, HTML references and image signatures.')
    print('PASS: commerce regressions and controller workflow contract tests.')
    print('Browser layout, IndexedDB persistence and Android device tests require browser/device QA.')
if __name__=='__main__':main()
