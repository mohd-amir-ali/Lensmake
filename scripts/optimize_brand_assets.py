#!/usr/bin/env python3
"""Bound PNG logo delivery resolution, retaining aspect ratio and original intake files."""
from pathlib import Path
import hashlib
import json
import shutil
import struct
import subprocess

ROOT=Path(__file__).resolve().parent.parent

def dimensions(path):
    return struct.unpack('>II',path.read_bytes()[16:24])

def main():
    sips=shutil.which('sips')
    if not sips: raise SystemExit('This optional asset preparation step uses macOS sips. Optimized assets are already supplied for other systems.')
    records=[]
    for out in sorted((ROOT/'assets/v6/brands').glob('*.png')):
        source=ROOT/'asset-intake/v6/brands'/out.name
        if not source.exists(): source=out
        old=dimensions(source)
        if max(old)>480:
            subprocess.run([sips,'--resampleHeightWidthMax','480',str(source),'--out',str(out)],check=True,stdout=subprocess.DEVNULL)
        records.append({'file':out.relative_to(ROOT).as_posix(),'sourceSize':old,'deliverySize':dimensions(out),'bytes':out.stat().st_size,'sha256':hashlib.sha256(out.read_bytes()).hexdigest()})
    (ROOT/'data/v6-brand-delivery.json').write_text(json.dumps(records,indent=2)+'\n')
    before=sum(w*h*4 for w,h in [r['sourceSize'] for r in records]);after=sum(w*h*4 for w,h in [r['deliverySize'] for r in records])
    print('PNG pixel buffers, estimated RGBA: %.1f MiB -> %.1f MiB. This is not a device-memory or FPS measurement.'%(before/1024**2,after/1024**2))

if __name__=='__main__':main()
