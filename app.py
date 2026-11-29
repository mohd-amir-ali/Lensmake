#!/usr/bin/env python3
"""
Lensmake Local Multi-Threaded Preview Server
Serves the application on localhost and local Wi-Fi LAN for instant testing on Mac, tablets, and phones.
"""

import http.server
import os
import socket
import socketserver
import sys

PORT = int(os.environ.get("PORT", "8085"))
ROOT_DIR = os.path.dirname(os.path.abspath(__file__))


class ThreadingHTTPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


class LensmakeHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT_DIR, **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        super().end_headers()


def get_lan_ip():
    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        sock.connect(("8.8.8.8", 80))
        return sock.getsockname()[0]
    except OSError:
        return "127.0.0.1"
    finally:
        sock.close()


def main():
    lan_ip = get_lan_ip()
    server = ThreadingHTTPServer(("0.0.0.0", PORT), LensmakeHandler)
    print("============================================================")
    print("LENSMAKE EYEWEAR TECH STUDIO - LOCAL PREVIEW SERVER")
    print("============================================================")
    print(f"Desktop Presentation Shell : http://localhost:{PORT}/index.html")
    print(f"Standalone App (Local)     : http://localhost:{PORT}/app.html")
    print(f"Tablet / Phone (Same Wi-Fi): http://{lan_ip}:{PORT}/app.html")
    print("Press Ctrl+C to stop the server.")
    print("============================================================")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServer stopped.")
        server.server_close()
        sys.exit(0)


if __name__ == "__main__":
    main()
