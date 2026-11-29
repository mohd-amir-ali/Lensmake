#!/usr/bin/env python3
"""Compile a local Android preview with SDK tools, without npm or Gradle downloads."""
from pathlib import Path
import hashlib
import json
import os
import shutil
import subprocess
import sys
import zipfile

ROOT = Path(__file__).resolve().parent.parent

def run(args, env=None):
    subprocess.run([str(x) for x in args], check=True, env=env, cwd=ROOT)

def main():
    previous = ROOT / 'releases/Lensmake-V5.1/source/.build-tools'
    sdk_candidates = [os.environ.get('ANDROID_HOME'), os.environ.get('ANDROID_SDK_ROOT'),
                      ROOT / '.build-tools/android-sdk', previous / 'android-sdk']
    sdk = next((Path(p) for p in sdk_candidates if p and (Path(p)/'platforms/android-35/android.jar').exists()), None)
    java_candidates = [os.environ.get('JAVA_HOME')]
    for folder in [ROOT/'.build-tools', previous]:
        if (folder/'java-home.txt').exists(): java_candidates.append((folder/'java-home.txt').read_text().strip())
    java = next((Path(p) for p in java_candidates if p and (Path(p)/'bin/javac').exists()), None)
    if sdk is None or java is None:
        raise SystemExit('Set ANDROID_HOME to an SDK with Android 35 / build-tools 35.0.0 and JAVA_HOME to JDK 21.')
    tool = sdk/'build-tools/35.0.0'; android = sdk/'platforms/android-35/android.jar'
    env = dict(os.environ, JAVA_HOME=str(java), PATH=str(java/'bin')+os.pathsep+os.environ.get('PATH',''))
    for script in ['audit.py','verify.py','build.py']: run([sys.executable,ROOT/'scripts'/script])
    work = ROOT/'.build-tools/preview-apk'
    if work.exists(): shutil.rmtree(work)
    for folder in ['classes','dex','assets/public']:(work/folder).mkdir(parents=True,exist_ok=True)
    shutil.copytree(ROOT/'mobile-dist',work/'assets/public',dirs_exist_ok=True)
    shutil.copy2(ROOT/'android-preview/bootstrap.html',work/'assets/bootstrap.html')
    run([tool/'aapt2','compile','--dir',ROOT/'Logo-Brandkit/icons/android/res','-o',work/'icons.zip'],env)
    run([tool/'aapt2','compile','--dir',ROOT/'android-preview/res','-o',work/'theme.zip'],env)
    run([tool/'aapt2','link','-o',work/'unsigned.apk','-I',android,'--manifest',ROOT/'android-preview/AndroidManifest.xml',
         '-A',work/'assets','--auto-add-overlay',work/'icons.zip',work/'theme.zip'],env)
    run([java/'bin/javac','-source','8','-target','8','-bootclasspath',android,'-d',work/'classes',ROOT/'android-preview/src/MainActivity.java'],env)
    run([tool/'d8','--lib',android,'--min-api','26','--output',work/'dex',*sorted((work/'classes').rglob('*.class'))],env)
    with zipfile.ZipFile(work/'unsigned.apk','a',zipfile.ZIP_DEFLATED) as apk:
        for dex in (work/'dex').glob('*.dex'): apk.write(dex,dex.name)
    run([tool/'zipalign','-f','4',work/'unsigned.apk',work/'aligned.apk'],env)
    key = ROOT/'.build-tools/preview-signing.jks'
    if not key.exists():
        run([java/'bin/keytool','-genkeypair','-keystore',key,'-storepass','android','-keypass','android',
             '-alias','androiddebugkey','-dname','CN=Lensmake Preview,O=Local Development,C=IN',
             '-keyalg','RSA','-keysize','2048','-validity','3650'],env)
    out = ROOT/'releases/Lensmake-V7.1.0-preview.apk';out.parent.mkdir(exist_ok=True)
    run([tool/'apksigner','sign','--ks',key,'--ks-pass','pass:android','--key-pass','pass:android','--out',out,work/'aligned.apk'],env)
    run([tool/'apksigner','verify','--verbose',out],env)
    run([tool/'zipalign','-c','4',out],env)
    with zipfile.ZipFile(out) as apk:
        assert apk.testzip() is None
        for required in ['classes.dex','AndroidManifest.xml','assets/bootstrap.html','assets/public/index.html','assets/public/styles/app.css']:
            assert required in apk.namelist(), required
    summary={'file':out.name,'bytes':out.stat().st_size,'sha256':hashlib.sha256(out.read_bytes()).hexdigest(),
             'applicationId':'com.lensmake.eyewearstudio.preview','version':'7.1.0','versionCode':70100,'minAndroid':8,
             'signature':'local preview key, not a production signing key','deviceTested':False}
    out.with_suffix('.json').write_text(json.dumps(summary,indent=2)+'\n')
    print('Created and signature-verified: '+str(out))

if __name__ == '__main__': main()
