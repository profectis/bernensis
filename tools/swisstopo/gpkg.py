"""Minimaler GeoPackage-Leser ohne Zusatzbibliotheken (nur sqlite3 und struct).

Liest Geometrien (WKB mit GeoPackage-Kopf, auch 3D) als Listen von Koordinaten:
  Linie   → [(e, n), …]
  Polygon → [Ring, Ring, …] (erster Ring aussen, weitere Löcher)
Multi-Geometrien werden zu Listen ihrer Teile.
"""

import sqlite3
import struct

ENVELOPE_BYTES = {0: 0, 1: 32, 2: 48, 3: 48, 4: 64}


def _read_wkb(buf, off):
    order = '<' if buf[off] == 1 else '>'
    off += 1
    (gtype,) = struct.unpack_from(order + 'I', buf, off)
    off += 4
    has_z = bool(gtype & 0x80000000) or 1000 <= (gtype & 0xFFFF) < 2000 or 3000 <= (gtype & 0xFFFF) < 4000
    has_m = bool(gtype & 0x40000000) or 2000 <= (gtype & 0xFFFF) < 4000
    base = (gtype & 0xFFFF) % 1000
    dims = 2 + has_z + has_m
    pt = struct.Struct(order + 'd' * dims)

    def points(off):
        (n,) = struct.unpack_from(order + 'I', buf, off)
        off += 4
        out = []
        for _ in range(n):
            v = pt.unpack_from(buf, off)
            out.append((v[0], v[1]))
            off += pt.size
        return out, off

    if base == 1:
        v = pt.unpack_from(buf, off)
        return ('point', (v[0], v[1])), off + pt.size
    if base == 2:
        line, off = points(off)
        return ('line', line), off
    if base == 3:
        (nr,) = struct.unpack_from(order + 'I', buf, off)
        off += 4
        rings = []
        for _ in range(nr):
            ring, off = points(off)
            rings.append(ring)
        return ('polygon', rings), off
    if base in (4, 5, 6, 7):
        (n,) = struct.unpack_from(order + 'I', buf, off)
        off += 4
        parts = []
        for _ in range(n):
            g, off = _read_wkb(buf, off)
            parts.append(g)
        return ('multi', parts), off
    raise ValueError(f'WKB-Typ {gtype} nicht unterstützt')


def parse_geometry(blob):
    """GeoPackage-Geometrie → ('line'|'polygon'|'point'|'multi', Daten)."""
    if blob is None:
        return None
    buf = bytes(blob)
    if buf[:2] != b'GP':
        raise ValueError('kein GeoPackage-Geometrie-Kopf')
    flags = buf[3]
    if flags & 0x10:  # leere Geometrie
        return None
    env = ENVELOPE_BYTES[(flags >> 1) & 0x07]
    g, _ = _read_wkb(buf, 8 + env)
    return g


def flatten(g, kind):
    """Alle Teile einer Art ('line' oder 'polygon') aus einer (Multi-)Geometrie."""
    if g is None:
        return []
    if g[0] == kind:
        return [g[1]]
    if g[0] == 'multi':
        out = []
        for part in g[1]:
            out.extend(flatten(part, kind))
        return out
    return []


def features(path, table, columns, bbox=None, where=None):
    """Zeilen einer Tabelle mit geparster Geometrie: (dict der Spalten, Geometrie).

    bbox (minE, minN, maxE, maxN) nutzt den R-Baum der Tabelle.
    """
    con = sqlite3.connect(f'file:{path}?mode=ro', uri=True)
    cols = ', '.join(f't.{c}' for c in columns)
    sql = f'SELECT {cols}, t.geom FROM {table} t'
    args = []
    if bbox:
        sql += f' JOIN rtree_{table}_geom r ON r.id = t.id WHERE r.maxx >= ? AND r.minx <= ? AND r.maxy >= ? AND r.miny <= ?'
        args = [bbox[0], bbox[2], bbox[1], bbox[3]]
    if where:
        sql += (' AND ' if bbox else ' WHERE ') + where
    for row in con.execute(sql, args):
        yield dict(zip(columns, row[:-1])), parse_geometry(row[-1])
    con.close()
