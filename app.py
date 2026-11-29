#!/usr/bin/env python3
import argparse
import http.server
import os
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT=Path(__file__).resolve().parent/'dist'

class LensmakeHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=str(ROOT),**kwargs)
    def send_head(self):
        parts=Path(unquote(urlsplit(self.path).path)).parts
        if any(part.startswith('.') for part in parts):
            self.send_error(404);return None
        target=Path(self.translate_path(self.path)).resolve()
        if not target.is_relative_to(ROOT.resolve()):
            self.send_error(404);return None
        return super().send_head()
    def list_directory(self,path):
        self.send_error(404);return None
    def end_headers(self):
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('Referrer-Policy','strict-origin-when-cross-origin')
        self.send_header('Cache-Control','no-cache')
        super().end_headers()

def main():
    parser=argparse.ArgumentParser(description='Serve the built Lensmake website.')
    parser.add_argument('--port',type=int,default=int(os.environ.get('PORT','8085')))
    parser.add_argument('--lan',action='store_true')
    args=parser.parse_args()
    if not (ROOT/'index.html').exists():raise SystemExit('Run npm run build first.')
    host='0.0.0.0' if args.lan else '127.0.0.1'
    server=http.server.ThreadingHTTPServer((host,args.port),LensmakeHandler)
    print('Lensmake: http://localhost:'+str(args.port))
    print('Direct application: http://localhost:'+str(args.port)+'/app.html')
    if args.lan:print('LAN preview enabled on port '+str(args.port)+'.')
    try:server.serve_forever()
    except KeyboardInterrupt:pass
    finally:server.server_close()
if __name__=='__main__':main()
