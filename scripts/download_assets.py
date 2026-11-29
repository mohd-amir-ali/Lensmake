#!/usr/bin/env python3
"""Vendor public Lensmake pack photographs for offline distribution."""
import hashlib
import json
from pathlib import Path
import urllib.request
from concurrent.futures import ThreadPoolExecutor
ROOT = Path(__file__).resolve().parent.parent

def fetch(item):
    target = ROOT / item['localPath']
    if not target.exists():
        request = urllib.request.Request(item['remoteUrl'], headers={'User-Agent': 'Lensmake-V6-Asset-Build/1.0'})
        with urllib.request.urlopen(request, timeout=30) as response:
            if not response.headers.get('Content-Type', '').startswith('image/'):
                raise ValueError('Expected an image for ' + item['productId'])
            data = response.read(8 * 1024 * 1024)
        if not (data.startswith(b'\xff\xd8') or data.startswith(b'RIFF') or data.startswith(b'\x89PNG')):
            raise ValueError('Invalid image bytes for ' + item['productId'])
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
    return item['remoteUrl'], item['localPath'], hashlib.sha256(target.read_bytes()).hexdigest()

def main():
    sources = json.loads((ROOT / 'data/image-sources.json').read_text())
    results, errors = [], []
    with ThreadPoolExecutor(max_workers=4) as pool:
        pending = [(item, pool.submit(fetch, item)) for item in sources]
        for item, future in pending:
            try:
                results.append(future.result())
            except Exception as exc:
                errors.append(item['productId'] + ': ' + str(exc))
    (ROOT / 'data/asset-map.js').write_text('window.LENSMAKE_ASSET_MAP = ' + json.dumps({url: path for url, path, _ in results}, indent=2) + ';\n')
    if errors:
        print('Contact photos not fully bundled. Online previews retain original public URLs.')
        print('\n'.join(errors))
        raise SystemExit(1)
    (ROOT / 'data/image-checksums.json').write_text(json.dumps({path: sha for _, path, sha in results}, indent=2) + '\n')
    print('Bundled ' + str(len(results)) + ' authentic product photographs.')
if __name__ == '__main__': main()
