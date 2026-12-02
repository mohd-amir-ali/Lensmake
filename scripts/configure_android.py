#!/usr/bin/env python3

from pathlib import Path
import re
import json
import shutil
import xml.etree.ElementTree as ET
ROOT=Path(__file__).resolve().parent.parent
release=json.loads((ROOT/'release.json').read_text())
app=ROOT/'android/app'
if not app.exists(): raise SystemExit('Run npx cap add android first.')
p=app/'build.gradle';s=p.read_text();s=re.sub(r'versionCode\s+\d+','versionCode '+str(release['androidVersionCode']),s);s=re.sub(r'versionName\s+"[^"]+"','versionName "'+release['version']+'"',s);p.write_text(s)
source=ROOT/'Logo-Brandkit/icons/android/res';target=app/'src/main/res'
if not source.exists(): raise SystemExit('Missing Logo-Brandkit/icons/android/res')
for stale in list(target.glob('drawable*/ic_launcher_foreground.*'))+list(target.glob('mipmap*/ic_launcher_foreground.*'))+list(target.glob('mipmap*/ic_launcher_background.*'))+list(target.glob('drawable*/ic_launcher_background.*'))+[target/'values/ic_launcher_background.xml']:
    if stale.is_file(): stale.unlink()
for image in source.rglob('*'):
    if not image.is_file(): continue
    out=target/image.relative_to(source);out.parent.mkdir(parents=True,exist_ok=True)
    if image.name=='colors.xml' and out.exists():
        tree=ET.parse(out);resources=tree.getroot()
        for color in ET.parse(image).getroot():
            for old in list(resources):
                if old.tag==color.tag and old.attrib.get('name')==color.attrib.get('name'):resources.remove(old)
            resources.append(color)
        tree.write(out,encoding='utf-8',xml_declaration=True)
    else:shutil.copy2(image,out)
    if image.name in ['ic_launcher.png','ic_launcher.xml']:shutil.copy2(out,out.with_name(image.name.replace('ic_launcher','ic_launcher_round')))
splash_src=ROOT/'Logo-Brandkit/logos/dark/lensmake-splash.png'
if splash_src.exists():
    for splash in target.glob('drawable*/splash.png'):
        shutil.copy2(splash_src,splash)
print('Applied Lensmake launcher icons and Android version 7.2.0 (70200).')
variables=ROOT/'android/variables.gradle'
s=variables.read_text()
for key,value in [('minSdkVersion',26),('compileSdkVersion',36),('targetSdkVersion',36)]:
    s=re.sub(r'('+key+r'\s*=\s*)\d+',lambda m:m.group(1)+str(value),s)
variables.write_text(s)
s=p.read_text().split('\nandroid {\n    signingConfigs {')[0]
p.write_text(s)
with p.open('a') as gradle:
    gradle.write('''
android {
    signingConfigs {
        release {
            if (System.getenv('ANDROID_KEYSTORE_PATH')) {
                storeFile file(System.getenv('ANDROID_KEYSTORE_PATH'))
                storePassword System.getenv('ANDROID_KEYSTORE_PASSWORD')
                keyAlias System.getenv('ANDROID_KEY_ALIAS')
                keyPassword System.getenv('ANDROID_KEY_PASSWORD')
            }
        }
    }
    buildTypes {
        release {
            if (System.getenv('ANDROID_KEYSTORE_PATH')) {
                signingConfig signingConfigs.release
            }
        }
    }
}
''')
