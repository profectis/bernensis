"""Lokaler Entwicklungsserver für Bernensis.

Wie `python -m http.server`, schickt aber `Cache-Control: no-cache`, damit der Browser
nach Änderungen immer die aktuellen ES-Module lädt (sonst hält er alte Fassungen fest).

    python tools/serve.py          # http://localhost:8000
    python tools/serve.py 8080     # anderer Port
"""

import functools
import http.server
import os
import sys


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".webmanifest": "application/manifest+json"}

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    handler = functools.partial(NoCacheHandler, directory=root)
    with http.server.ThreadingHTTPServer(("127.0.0.1", port), handler) as httpd:
        print(f"Bernensis läuft auf http://localhost:{port} (Strg+C beendet)")
        httpd.serve_forever()


if __name__ == "__main__":
    main()
