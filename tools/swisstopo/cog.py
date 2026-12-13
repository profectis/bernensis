"""Ausschnitte aus dem swissALTIRegio-Höhenmodell (Cloud Optimized GeoTIFF) lesen.

Die Datei auf data.geo.admin.ch umfasst die ganze Schweiz in mehreren Auflösungen
(10, 40, 80, 160, 320, 640 m). Gelesen werden per HTTP-Range nur die 256×256-Kacheln, die ein
Ausschnitt braucht; sie landen in tools/raw/download/cog/ (nicht im Repo) und werden beim
nächsten Lauf von dort genommen.

    from cog import read_window
    grid, res = read_window(level, e0, n0, e1, n1)   # Liste von Zeilen (float, None = keine Daten)
"""

import array
import math
import os
import struct
import urllib.request

URL = 'https://data.geo.admin.ch/ch.swisstopo.swissaltiregio/swissaltiregio/swissaltiregio_2056_5728.tif'
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
CACHE = os.path.join(ROOT, 'tools', 'raw', 'download', 'cog')
INDEX_BYTES = 475000  # Kopf mit allen Kachel-Verzeichnissen
NODATA = 1e30

_levels = None


def _fetch(start, length):
    req = urllib.request.Request(URL, headers={'Range': f'bytes={start}-{start + length - 1}', 'User-Agent': 'bernensis-mapgen'})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def _index():
    global _levels
    if _levels is not None:
        return _levels
    os.makedirs(CACHE, exist_ok=True)
    path = os.path.join(CACHE, 'index.bin')
    if not os.path.exists(path):
        with open(path, 'wb') as f:
            f.write(_fetch(0, INDEX_BYTES))
    b = open(path, 'rb').read()
    if b[:2] != b'II' or struct.unpack_from('<H', b, 2)[0] != 43:
        raise SystemExit('swissALTIRegio: unerwartetes Dateiformat (BigTIFF erwartet)')
    origin = None
    res0 = None
    levels = []
    off = struct.unpack_from('<Q', b, 8)[0]
    while off:
        n = struct.unpack_from('<Q', b, off)[0]
        p = off + 8
        info = {}
        for _ in range(n):
            tag, typ, cnt = struct.unpack_from('<HHQ', b, p)
            v = p + 12
            if tag in (256, 257, 322, 323):
                info[tag] = struct.unpack_from('<H' if typ == 3 else '<I', b, v)[0]
            elif tag in (324, 325):
                ptr = struct.unpack_from('<Q', b, v)[0]
                fmt = '<' + ('Q' if typ == 16 else 'I') * cnt
                info[tag] = struct.unpack_from(fmt, b, ptr)
            elif tag == 33550:
                res0 = struct.unpack_from('<3d', b, struct.unpack_from('<Q', b, v)[0])[0]
            elif tag == 33922:
                origin = struct.unpack_from('<6d', b, struct.unpack_from('<Q', b, v)[0])[3:5]
            elif tag in (259, 317, 339):
                info[tag] = struct.unpack_from('<H', b, v)[0]
            p += 20
        levels.append(info)
        off = struct.unpack_from('<Q', b, p)[0]
    w0 = levels[0][256]
    for L in levels:
        L['res'] = res0 * w0 / L[256]
        L['origin'] = origin
        if L.get(259) != 5 or L.get(317, 1) != 1 or L.get(339) != 3:
            raise SystemExit('swissALTIRegio: erwartet LZW ohne Prädiktor, Float32')
    _levels = levels
    return levels


_decoded = {}  # entpackte Kacheln (Fenster teilen sich oft eine Kachel)


def _tile(level, row, col):
    if (level, row, col) in _decoded:
        return _decoded[(level, row, col)]
    L = _index()[level]
    tw, th = L[322], L[323]
    across = math.ceil(L[256] / tw)
    k = row * across + col
    path = os.path.join(CACHE, f'L{level}_{row}_{col}.bin')
    if os.path.exists(path):
        raw = open(path, 'rb').read()
    else:
        raw = _fetch(L[324][k], L[325][k])
        with open(path, 'wb') as f:
            f.write(raw)
    data = lzw_decode(raw)
    vals = array.array('f', data[: 4 * tw * th])  # Little Endian wie die Datei (Windows/x86)
    _decoded[(level, row, col)] = (vals, tw, th)
    return vals, tw, th


def lzw_decode(data):
    """TIFF-LZW (MSB zuerst, frühe Codelängen-Umstellung)."""
    out = bytearray()
    table = [bytes([i]) for i in range(256)] + [b'', b'']
    width = 9
    bits = 0
    nbits = 0
    prev = None
    pos = 0
    n = len(data)
    while True:
        while nbits < width:
            if pos >= n:
                return bytes(out)
            bits = (bits << 8) | data[pos]
            pos += 1
            nbits += 8
        nbits -= width
        code = (bits >> nbits) & ((1 << width) - 1)
        bits &= (1 << nbits) - 1
        if code == 256:  # Clear
            table = table[:258]
            width = 9
            prev = None
            continue
        if code == 257:  # Ende
            return bytes(out)
        if prev is None:
            entry = table[code]
        elif code < len(table):
            entry = table[code]
            table.append(prev + entry[:1])
        else:
            entry = prev + prev[:1]
            table.append(entry)
        out += entry
        prev = entry
        if len(table) + 1 >= (1 << width) and width < 12:
            width += 1


def tiles_for(level, e0, n0, e1, n1):
    """Kacheln (row, col) und Bytes, die ein Ausschnitt braucht."""
    L = _index()[level]
    oe, on = L['origin']
    res = L['res']
    tw, th = L[322], L[323]
    across = math.ceil(L[256] / tw)
    c0, c1 = int((e0 - oe) / res // tw), int((e1 - oe) / res // tw)
    r0, r1 = int((on - n0) / res // th), int((on - n1) / res // th)
    out = [(r, c) for r in range(r0, r1 + 1) for c in range(c0, c1 + 1)]
    return out, sum(L[325][r * across + c] for r, c in out)


def read_window(level, e0, n0, e1, n1):
    """Höhen im Ausschnitt (NW e0/n0, SO e1/n1) auf dem Raster der Stufe: grid[j][i] (Pixelmitten
    ab der NW-Ecke des ersten Pixels), dazu Pixelgrösse und NW-Ecke des Rasters."""
    L = _index()[level]
    oe, on = L['origin']
    res = L['res']
    i0, i1 = int((e0 - oe) // res), int((e1 - oe) // res)
    j0, j1 = int((on - n0) // res), int((on - n1) // res)
    tw, th = L[322], L[323]
    grid = [[None] * (i1 - i0 + 1) for _ in range(j1 - j0 + 1)]
    for r in range(j0 // th, j1 // th + 1):
        for c in range(i0 // tw, i1 // tw + 1):
            vals, _, _ = _tile(level, r, c)
            for jj in range(th):
                j = r * th + jj
                if j < j0 or j > j1:
                    continue
                row = grid[j - j0]
                base = jj * tw
                for ii in range(tw):
                    i = c * tw + ii
                    if i0 <= i <= i1:
                        v = vals[base + ii]
                        row[i - i0] = v if v < NODATA else None
    return grid, res, (oe + i0 * res, on - j0 * res)
