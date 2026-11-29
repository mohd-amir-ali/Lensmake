#!/usr/bin/env python3
import base64,os
from pathlib import Path
keys=['ANDROID_KEYSTORE_BASE64','ANDROID_KEYSTORE_PASSWORD','ANDROID_KEY_ALIAS','ANDROID_KEY_PASSWORD']
present=[bool(os.environ.get(key)) for key in keys]
if any(present) and not all(present):raise SystemExit('Configure all four Android signing secrets.')
if all(present):
    path=Path(os.environ['RUNNER_TEMP'])/'lensmake-release.jks'
    content=base64.b64decode(os.environ['ANDROID_KEYSTORE_BASE64'],validate=True)
    with os.fdopen(os.open(path,os.O_WRONLY|os.O_CREAT|os.O_TRUNC,0o600),'wb') as output:output.write(content)
    with open(os.environ['GITHUB_ENV'],'a') as output:output.write('ANDROID_KEYSTORE_PATH='+str(path)+'\n')
with open(os.environ['GITHUB_OUTPUT'],'a') as output:output.write('enabled='+str(all(present)).lower()+'\n')
