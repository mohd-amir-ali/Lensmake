#!/usr/bin/env python3
"""Build a verified debug APK on macOS, with a project-local toolchain."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import platform
import re
import shutil
import subprocess
import sys
import tarfile
import urllib.parse
import xml.etree.ElementTree as ET
import zipfile

ROOT = Path(__file__).resolve().parent.parent
TOOLS = ROOT / '.build-tools'
DOWNLOADS = TOOLS / 'downloads'
SDK = TOOLS / 'android-sdk'
ENV = dict(os.environ)
VERSION = '7.2.0'

def run(args, cwd=ROOT):
    subprocess.run([str(a) for a in args], cwd=cwd, env=ENV, check=True)

def download(url, target):
    if urllib.parse.urlsplit(url).scheme != 'https':
        raise ValueError('Build tool downloads require HTTPS.')
    target.parent.mkdir(parents=True, exist_ok=True)
    temp = target.with_suffix(target.suffix + '.partial')
    # Use macOS curl's certificate store rather than changing Python TLS settings.
    run(['/usr/bin/curl','--fail','--location','--retry','2','--connect-timeout','30',
         '--proto','=https','--proto-redir','=https',url,'--output',temp])
    temp.replace(target)
    return target

def verify(path, expected, algorithm='sha256'):
    if algorithm not in {'sha1','sha256'}:
        raise ValueError('Unsupported upstream checksum algorithm.')
    digest = hashlib.new(algorithm)
    with path.open('rb') as f:
        for block in iter(lambda:f.read(1024*1024),b''):
            digest.update(block)
    if digest.hexdigest().lower() != expected.strip().lower():
        raise ValueError('Checksum mismatch: ' + path.name)

def untar(archive, target):
    target.mkdir(parents=True, exist_ok=True)
    # Python 3.12+ supports restrictive extraction. The launcher requires it.
    with tarfile.open(archive) as bundle:
        bundle.extractall(target, filter='data')

def setup_node(arch):
    node = TOOLS / 'node/bin/node'
    if not node.exists():
        listing = download('https://nodejs.org/dist/latest-v22.x/SHASUMS256.txt',DOWNLOADS/'node-shasums.txt').read_text()
        match = re.search(r'^([a-f0-9]{64})\s+(node-v22\.[0-9.]+-darwin-' + arch + r'\.tar\.gz)$', listing, re.M)
        if not match:
            raise ValueError('Could not resolve the official Node.js 22 archive.')
        archive = download('https://nodejs.org/dist/latest-v22.x/'+match[2],DOWNLOADS/match[2])
        verify(archive,match[1]); unpack=TOOLS/'node-unpack';untar(archive,unpack)
        (unpack/match[2].removesuffix('.tar.gz')).rename(TOOLS/'node')
    ENV['PATH']=str(node.parent)+os.pathsep+ENV.get('PATH','')
    run([node,'--version'])

def setup_java(arch):
    marker=TOOLS/'java-home.txt'
    home=Path(marker.read_text().strip()) if marker.exists() else None
    if not home or not (home/'bin/java').exists():
        query=urllib.parse.urlencode({'architecture':'aarch64' if arch=='arm64' else 'x64','image_type':'jdk','os':'mac','vendor':'eclipse'})
        meta=json.loads(download('https://api.adoptium.net/v3/assets/latest/21/hotspot?'+query,DOWNLOADS/'jdk.json').read_text())
        if not meta:
            raise ValueError('No matching Temurin 21 JDK found.')
        package=meta[0]['binary']['package']
        archive=download(package['link'],DOWNLOADS/Path(package['name']).name)
        verify(archive,package['checksum']);unpack=TOOLS/'jdk';untar(archive,unpack)
        homes=list(unpack.glob('*/Contents/Home'))
        if len(homes)!=1:
            raise ValueError('Could not identify the extracted JDK.')
        home=homes[0];marker.write_text(str(home))
    ENV['JAVA_HOME']=str(home)
    ENV['PATH']=str(home/'bin')+os.pathsep+ENV['PATH']
    run([home/'bin/java','-version'])

def android_archive(xml):
    doc=ET.fromstring(xml)
    for package in doc.iter():
        if package.tag.rsplit('}',1)[-1]=='remotePackage' and package.get('path')=='cmdline-tools;19.0':
            for archive in package.findall('./archives/archive'):
                if archive.findtext('host-os')=='macosx':
                    complete=archive.find('complete');checksum=complete.find('checksum')
                    url=complete.findtext('url')
                    if not re.fullmatch(r'commandlinetools-mac-[0-9]+_latest\.zip',url or ''):
                        raise ValueError('Unexpected SDK archive name.')
                    return url,checksum.text,checksum.get('type','sha1')
    raise ValueError('Pinned Android command-line tools 19.0 were not found.')

def setup_android():
    manager=SDK/'cmdline-tools/latest/bin/sdkmanager'
    if not manager.exists():
        metadata=download('https://dl.google.com/android/repository/repository2-1.xml',DOWNLOADS/'android-repository.xml')
        name,checksum,algorithm=android_archive(metadata.read_text())
        archive=download('https://dl.google.com/android/repository/'+name,DOWNLOADS/name)
        verify(archive,checksum,algorithm)
        unpack=TOOLS/'sdk-unpack';unpack.mkdir(exist_ok=True)
        with zipfile.ZipFile(archive) as bundle:
            for entry in bundle.infolist():
                if Path(entry.filename).is_absolute() or '..' in Path(entry.filename).parts:
                    raise ValueError('Unexpected path in SDK archive.')
            bundle.extractall(unpack)
        manager.parent.parent.parent.mkdir(parents=True,exist_ok=True)
        (unpack/'cmdline-tools').rename(manager.parent.parent)
        for executable in manager.parent.iterdir():
            executable.chmod(executable.stat().st_mode | 0o111)
    ENV['ANDROID_HOME']=str(SDK)
    ENV['ANDROID_SDK_ROOT']=str(SDK)
    ENV['GRADLE_USER_HOME']=str(TOOLS/'gradle-cache')
    print('\nReview the Android SDK license prompts below. Accept only if you agree.',flush=True)
    run([manager,'--sdk_root='+str(SDK),'--licenses'])
    run([manager,'--sdk_root='+str(SDK),'platform-tools','platforms;android-35','build-tools;35.0.0'])

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check',action='store_true',help='Report requirements without downloading or building.')
    parser.add_argument('--skip-browser-tests',action='store_true',help='Build only; output is still unverified on a device.')
    args=parser.parse_args()
    if args.check:
        print('Mac build: requires Python 3.12+, internet, and several GB of disk space.')
        print('Downloads Node 22, Temurin 21, Android CLI tools 19.0 and SDK 35 into .build-tools/.')
        print('Runs browser regression tests, builds debug APK and verifies its signature.')
        print('This check has not downloaded, compiled or installed anything.')
        return
    if platform.system()!='Darwin' or sys.version_info<(3,12):
        raise RuntimeError('Run this launcher on macOS with Python 3.12 or later.')
    machine=platform.machine()
    if machine not in {'arm64','x86_64'}:
        raise RuntimeError('Unsupported Mac architecture: '+machine)
    DOWNLOADS.mkdir(parents=True,exist_ok=True)
    print('Preparing the Lensmake tablet APK. The first build needs internet and several GB of free space.',flush=True)
    setup_node('arm64' if machine=='arm64' else 'x64');setup_java('arm64' if machine=='arm64' else 'x64');setup_android()
    run(['npm','ci' if (ROOT/'package-lock.json').exists() else 'install'])
    run([sys.executable,'scripts/download_assets.py'])
    for script in ['audit.py','verify.py','build.py']:
        run([sys.executable,ROOT/'scripts'/script])
    if not args.skip_browser_tests:
        run(['npx','--no-install','playwright','install','chromium'])
        run(['npm','run','test:browser'])
    if not (ROOT/'android').exists():
        run(['npx','--no-install','cap','add','android'])
    run(['npx','--no-install','cap','sync','android'])
    run([sys.executable,'scripts/configure_android.py'])
    # Use environment SDK resolution; no global SDK paths are changed.
    run(['/bin/sh','./gradlew','assembleDebug'],cwd=ROOT/'android')
    apk=ROOT/'android/app/build/outputs/apk/debug/app-debug.apk'
    run([SDK/'build-tools/35.0.0/apksigner','verify','--verbose',apk])
    output=ROOT/'releases'/('Lensmake-V'+VERSION+'-demo.apk');output.parent.mkdir(exist_ok=True)
    shutil.copy2(apk,output)
    output.with_suffix('.sha256').write_text(hashlib.sha256(output.read_bytes()).hexdigest()+'  '+output.name+'\n')
    print('\nAPK compiled and signature verified: '+str(output),flush=True)
    print('Transfer it to your Android tablet and open it to install the demo. Physical-device testing is still required.')
    run(['/usr/bin/open','-R',output])

if __name__=='__main__':
    try:
        main()
    except (OSError,ValueError,RuntimeError,subprocess.CalledProcessError) as error:
        print('\nBuild stopped: '+str(error),file=sys.stderr)
        print('No new APK has been confirmed. Resolve the error above and run the launcher again.',file=sys.stderr)
        sys.exit(1)
