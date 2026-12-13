"""Karten erzeugen ohne Node: führt tools/build-maps.html in Microsoft Edge (headless) aus
und schreibt die Ergebnisse nach src/data/maps/.

Voraussetzung: Der lokale Server läuft im Projektordner, z. B.
    python -m http.server 8000
Dann:
    python tools/build-maps-ohne-node.py

Mit Node geht es einfacher:  node tools/build-maps.mjs
"""
import html
import json
import os
import re
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8000/tools/build-maps.html"
EDGE_CANDIDATES = [
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
]

edge = next((p for p in EDGE_CANDIDATES if os.path.exists(p)), None)
if not edge:
    sys.exit("Microsoft Edge nicht gefunden.")

with tempfile.TemporaryDirectory() as profile:
    dom = subprocess.run(
        [edge, "--headless=new", "--disable-gpu", f"--user-data-dir={profile}",
         "--virtual-time-budget=1200000", "--dump-dom", URL],
        capture_output=True, text=True, encoding="utf-8", timeout=1800,
    ).stdout

err = re.search(r'<pre id="error">(.*?)</pre>', dom, re.S)
if err:
    sys.exit("Fehler beim Erzeugen der Karten:\n" + html.unescape(err.group(1)))

m = re.search(r'<script type="application/json" id="maps-output">(.*?)</script>', dom, re.S)
if not m:
    sys.exit("Keine Kartendaten erhalten – läuft der Server unter " + URL + "?")

for path, data in json.loads(m.group(1)).items():
    target = os.path.join(ROOT, "src", "data", "maps", *path.split("/"))
    os.makedirs(os.path.dirname(target), exist_ok=True)
    with open(target, "w", encoding="utf-8", newline="\n") as f:
        f.write(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n")
    print(f"geschrieben: src/data/maps/{path} ({os.path.getsize(target) // 1024} KB)")

stats = re.search(r'<pre id="stats">(.*?)</pre>', dom, re.S)
if stats:
    print("Terrain-Anteile in %:")
    print(stats.group(1))
