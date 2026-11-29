#!/usr/bin/env python3
import hashlib,json
from pathlib import Path
folder=Path(__file__).resolve().parent.parent/'releases'
items=[]
for path in sorted(folder.glob('Lensmake-*.apk'))+sorted(folder.glob('Lensmake-*.aab')):
    items.append({'file':path.name,'bytes':path.stat().st_size,'sha256':hashlib.sha256(path.read_bytes()).hexdigest()})
(folder/'android-checksums.json').write_text(json.dumps(items,indent=2)+'\n')
