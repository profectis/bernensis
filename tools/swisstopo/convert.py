"""swisstopo-Rohdaten → Quellmodell für den Kartengenerator (tools/mapgen/swisstopo-model.js).

    python -I tools/swisstopo/convert.py

Liest aus tools/raw/download/ (nicht im Repo):
  swissaltiregio_*_2056_5728.xyz.zip          Höhenmodell, 10-m-Raster
  swisstlmregio_2026_2056.gpkg.zip           Gewässer, Wald, Fels
  swissboundaries3d_2026-01_2056_5728.gpkg.zip  Gemeindegrenzen

Schreibt nach tools/raw/model/ (ebenfalls nicht im Repo, nur die erzeugten Karten werden committet):
  elevation.u16   Höhe in Dezimetern, 20-m-Raster (Little Endian)
  cover.u8        0 nichts, 1 Wald, 2 Fels/Geröll, 3 See
  river.u8        Fluss (Index+1 in model.json → rivers), schon in Flussbreite gemalt
  gemeinde.u8     Gemeinde (Index+1 in model.json → gemeinden)
  model.json      Raster-Angaben, Flüsse als Linien, Gemeinden mit Mittelpunkt

Rasterzellen: Mitte von Zelle (i, j) = (E0 + (i + 0.5)·CELL, N0 − (j + 0.5)·CELL).

Für das Jahr 1300 werden moderne Eingriffe zurückgenommen (HISTORIC, Stauseen):
  Kanderdurchstich (1714): die Kander fliesst wieder durchs Glütschbachtal zur Aare.
  Wohlensee (Stausee 1920): wieder Aare, der Fluss läuft auf der Seeachse.
"""

import array
import json
import math
import os
import sys
import time
import zipfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gpkg import features, flatten  # noqa: E402

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
RAW = os.path.join(ROOT, 'tools', 'raw')
DOWNLOAD = os.path.join(RAW, 'download')
EXTRACT = os.path.join(RAW, 'extract')
OUT = os.path.join(RAW, 'model')

# Ausschnitt = Übersichtskarte (tools/mapgen/generate.js: 200 × 215 Tiles à 200 m)
E0, N0 = 2588000, 1206000
E1, N1 = 2628000, 1163000
CELL = 20
W = (E1 - E0) // CELL
H = (N0 - N1) // CELL
BBOX = (E0, N1, E1, N0)

TLM = 'swissTLMRegio_Product_LV95.gpkg'
BOUNDARIES = 'swissBOUNDARIES3D_1_5_LV95_LN02.gpkg'

# Flüsse: Name in swissTLMRegio → Breite (m, geschätzt) und ob er auf der Übersicht (200 m) erscheint.
RIVERS = {
    'Aare': (70, True),
    'Kander': (35, True),
    'Simme': (30, True),
    'Emme': (30, True),
    'Sense': (22, True),
    'Zulg': (12, True),
    'Schwarzwasser': (12, True),
    'Gürbe': (10, True),
    'Chiene': (10, False),
    'Chirel': (8, False),
    'Chise': (6, False),
    'Rotache': (6, False),
    'Glütschbach': (6, False),
    'Worble': (5, False),
}

# Moderne Eingriffe zurücknehmen (Stand um 1300)
HISTORIC = [
    # Kanderdurchstich 1714: Stollen und Delta in den Thunersee entfallen
    {'name': 'Kander', 'drop_north_of': 1172980},
    # Alter Kanderlauf: der untere Glütschbach (ab der Abzweigung) war die Kander
    {'name': 'Glütschbach', 'starts_near': (2614595, 1172689), 'rename': 'Kander'},
    # … und mündete unterhalb von Uttigen (heute Amletebach) in die Aare
    {'name': 'Amletebach', 'starts_near': (2610560, 1182077), 'rename': 'Kander'},
]
# Moderne Kanäle, die es um 1300 nicht gab
DROP_NAMES = {'Schifffahrtkanal'}

COVER = {'Wald': 1, 'Fels': 2, 'Geroell': 4}
LAKE = 3
SCREE = 4  # nur vorläufig: Geröll zählt erst ab SCREE_MIN_M als Fels, darunter sind es heutige Kiesgruben
SCREE_MIN_M = 1000


def log(*a):
    print(*a, flush=True)


def extract(zip_name, member):
    target = os.path.join(EXTRACT, member)
    if not os.path.exists(target):
        os.makedirs(EXTRACT, exist_ok=True)
        zipfile.ZipFile(os.path.join(DOWNLOAD, zip_name)).extract(member, EXTRACT)
    return target


# ---------------------------------------------------------------------------
# Höhenmodell: 10-m-Punkte zu 20-m-Zellen mitteln

def elevation():
    total = array.array('d', bytes(8 * W * H))
    count = array.array('H', bytes(2 * W * H))
    files = sorted(f for f in os.listdir(DOWNLOAD) if f.startswith('swissaltiregio_') and f.endswith('.xyz.zip'))
    for k, name in enumerate(files):
        z = zipfile.ZipFile(os.path.join(DOWNLOAD, name))
        member = z.namelist()[0]
        data = z.read(member).split()
        # erste drei Tokens sind die Kopfzeile „x y z"
        for t in range(3, len(data) - 2, 3):
            x = int(data[t])
            y = int(data[t + 1])
            if x < E0 or x >= E1 or y >= N0 or y < N1:
                continue
            i = (x - E0) // CELL
            j = (N0 - y) // CELL
            c = j * W + i
            total[c] += float(data[t + 2])
            count[c] += 1
        log(f'  Höhen {k + 1}/{len(files)}: {name}')
    out = array.array('H', bytes(2 * W * H))
    missing = 0
    for c in range(W * H):
        if count[c]:
            out[c] = int(round(total[c] / count[c] * 10))
        else:
            missing += 1
    if missing:
        # Lücken (fehlende Kacheln) senkrecht aus der nächsten Zeile mit Daten auffüllen
        log(f'  Warnung: {missing} Zellen ohne Höhe – aus der nächsten Zeile aufgefüllt')
        for i in range(W):
            col = [j for j in range(H) if count[j * W + i]]
            if not col:
                continue
            for j in range(H):
                if not count[j * W + i]:
                    near = min(col, key=lambda k: abs(k - j))
                    out[j * W + i] = out[near * W + i]
    return out


# ---------------------------------------------------------------------------
# Rasterisieren

def fill_polygon(raster, rings, value, only_empty=False):
    """Polygon (mit Löchern, gerade-ungerade-Regel) in das Raster malen (Zellmittelpunkte)."""
    edges = []
    for ring in rings:
        for a, b in zip(ring, ring[1:] + ring[:1]):
            if a[1] != b[1]:
                edges.append((a[0], a[1], b[0], b[1]))
    if not edges:
        return
    ns = [p[1] for r in rings for p in r]
    j0 = max(0, int((N0 - max(ns)) // CELL))
    j1 = min(H - 1, int((N0 - min(ns)) // CELL))
    for j in range(j0, j1 + 1):
        n = N0 - (j + 0.5) * CELL
        xs = []
        for (ae, an, be, bn) in edges:
            if (an <= n) != (bn <= n):
                xs.append(ae + (n - an) * (be - ae) / (bn - an))
        xs.sort()
        row = j * W
        for k in range(0, len(xs) - 1, 2):
            i0 = max(0, math.ceil((xs[k] - E0) / CELL - 0.5))
            i1 = min(W - 1, math.floor((xs[k + 1] - E0) / CELL - 0.5))
            for i in range(i0, i1 + 1):
                if not only_empty or not raster[row + i]:
                    raster[row + i] = value


def paint_line(raster, line, half, value):
    """Fluss in seiner Breite malen: alle Zellen, deren Mitte näher als `half` an der Linie liegt."""
    for (ae, an), (be, bn) in zip(line, line[1:]):
        de, dn = be - ae, bn - an
        ll = de * de + dn * dn
        i0 = max(0, int((min(ae, be) - half - E0) // CELL))
        i1 = min(W - 1, int((max(ae, be) + half - E0) // CELL))
        j0 = max(0, int((N0 - max(an, bn) - half) // CELL))
        j1 = min(H - 1, int((N0 - min(an, bn) + half) // CELL))
        for j in range(j0, j1 + 1):
            n = N0 - (j + 0.5) * CELL
            for i in range(i0, i1 + 1):
                e = E0 + (i + 0.5) * CELL
                t = 0 if ll == 0 else max(0, min(1, ((e - ae) * de + (n - an) * dn) / ll))
                if math.hypot(e - (ae + t * de), n - (an + t * dn)) < half:
                    raster[j * W + i] = value


def simplify(pts, tol):
    """Douglas-Peucker."""
    if len(pts) < 3:
        return pts
    keep = [False] * len(pts)
    keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        (ae, an), (be, bn) = pts[a], pts[b]
        de, dn = be - ae, bn - an
        ll = math.hypot(de, dn) or 1
        best, idx = 0, None
        for k in range(a + 1, b):
            d = abs(de * (pts[k][1] - an) - dn * (pts[k][0] - ae)) / ll
            if d > best:
                best, idx = d, k
        if idx is not None and best > tol:
            keep[idx] = True
            stack += [(a, idx), (idx, b)]
    return [p for p, k in zip(pts, keep) if k]


def dist_to_line(p, line):
    best = math.inf
    for (ae, an), (be, bn) in zip(line, line[1:]):
        de, dn = be - ae, bn - an
        ll = de * de + dn * dn
        t = 0 if ll == 0 else max(0, min(1, ((p[0] - ae) * de + (p[1] - an) * dn) / ll))
        best = min(best, math.hypot(p[0] - (ae + t * de), p[1] - (an + t * dn)))
    return best


def point_in_rings(rings, e, n):
    inside = False
    for ring in rings:
        for (ae, an), (be, bn) in zip(ring, ring[1:] + ring[:1]):
            if (an > n) != (bn > n) and e < ae + (n - an) * (be - ae) / (bn - an):
                inside = not inside
    return inside


def clip_line(line):
    """Teile einer Linie innerhalb des Ausschnitts (mit kleinem Rand)."""
    pad = 500
    out, cur = [], []
    for p in line:
        if E0 - pad <= p[0] <= E1 + pad and N1 - pad <= p[1] <= N0 + pad:
            cur.append(p)
        else:
            if len(cur) > 1:
                out.append(cur)
            cur = []
    if len(cur) > 1:
        out.append(cur)
    return out


# ---------------------------------------------------------------------------

def main():
    t0 = time.time()
    os.makedirs(OUT, exist_ok=True)
    tlm = extract('swisstlmregio_2026_2056.gpkg.zip', TLM)
    bnd = extract('swissboundaries3d_2026-01_2056_5728.gpkg.zip', BOUNDARIES)

    log('Höhenmodell …')
    elev = elevation()
    with open(os.path.join(OUT, 'elevation.u16'), 'wb') as f:
        elev.tofile(f)

    log('Wald, Fels, Seen …')
    cover = bytearray(W * H)
    for a, g in features(tlm, 'tlmregio_landcover_landcover', ['objval'], BBOX):
        v = COVER.get(a['objval'])
        if v:
            for poly in flatten(g, 'polygon'):
                fill_polygon(cover, poly, v)
    for c in range(W * H):
        if cover[c] == SCREE:
            cover[c] = 2 if elev[c] >= SCREE_MIN_M * 10 else 0
    lakes = []
    reservoirs = []
    for a, g in features(tlm, 'tlmregio_hydrography_lake', ['objval'], BBOX):
        for poly in flatten(g, 'polygon'):
            if a['objval'] == 'Stausee':
                reservoirs.append(poly)  # um 1300 gab es keine Stauseen
            else:
                fill_polygon(cover, poly, LAKE)
                lakes.append(poly)
    with open(os.path.join(OUT, 'cover.u8'), 'wb') as f:
        f.write(cover)

    log('Flüsse …')
    rivers = []  # { name, width, overview, line }
    for a, g in features(tlm, 'tlmregio_hydrography_flowingwater', ['namn', 'objval'], BBOX):
        name = a['namn']
        if name in DROP_NAMES:
            continue
        for line in flatten(g, 'line'):
            if a['objval'] == 'Seeachse':
                # Seeachse nur in (heutigen) Stauseen: dort floss der Fluss
                mid = line[len(line) // 2]
                if not any(point_in_rings(r, mid[0], mid[1]) for r in reservoirs):
                    continue
            nm = name
            drop = False
            for rule in HISTORIC:
                if rule['name'] != name:
                    continue
                if 'drop_north_of' in rule and max(p[1] for p in line) > rule['drop_north_of']:
                    drop = True
                if 'starts_near' in rule and math.dist(line[0], rule['starts_near']) < 50:
                    nm = rule['rename']
            if drop or nm not in RIVERS:
                continue
            for part in clip_line(line):
                rivers.append({'name': nm, 'line': simplify(part, 8)})
    river_ids = sorted({r['name'] for r in rivers}, key=lambda nm: -RIVERS[nm][0])
    river_raster = bytearray(W * H)
    for r in sorted(rivers, key=lambda r: RIVERS[r['name']][0]):
        width, _ = RIVERS[r['name']]
        half = max(width / 2, 0.71 * CELL)
        paint_line(river_raster, r['line'], half, river_ids.index(r['name']) + 1)
    with open(os.path.join(OUT, 'river.u8'), 'wb') as f:
        f.write(river_raster)

    # Anschluss prüfen: swissTLMRegio digitalisiert in Fliessrichtung, das letzte Linienende ist
    # also die Mündung – sie muss an einem anderen Fluss, in (oder an) einem See oder am Rand liegen
    loose = []
    for r in rivers:
        end = r['line'][-1]
        if not (E0 + 300 < end[0] < E1 - 300 and N1 + 300 < end[1] < N0 - 300):
            continue
        joined = any(o is not r and dist_to_line(end, o['line']) < 40 for o in rivers)
        in_lake = any(point_in_rings(l, end[0], end[1]) or min(dist_to_line(end, ring + ring[:1]) for ring in l) < 40 for l in lakes)
        if not joined and not in_lake:
            loose.append((r['name'], [round(end[0]), round(end[1])]))

    log('Gemeinden …')
    gemeinden = []
    gem_raster = bytearray(W * H)
    for a, g in features(bnd, 'tlm_hoheitsgebiet', ['name', 'kantonsnummer', 'objektart'], BBOX):
        polys = flatten(g, 'polygon')
        if not polys:
            continue
        idx = len(gemeinden) + 1
        if idx > 255:
            raise SystemExit('Mehr als 255 Gemeinden im Ausschnitt – Raster auf u16 umstellen')
        se = sn = sa = 0.0
        for poly in polys:
            fill_polygon(gem_raster, poly, idx)
            ring = poly[0]
            ar = 0.0
            ce = cn = 0.0
            for (ae, an), (be, bn) in zip(ring, ring[1:] + ring[:1]):
                cr = ae * bn - be * an
                ar += cr
                ce += (ae + be) * cr
                cn += (an + bn) * cr
            if ar:
                se += ce / 3
                sn += cn / 3
                sa += ar
        gemeinden.append({
            'name': a['name'],
            'kanton': a['kantonsnummer'],
            'lv95': [round(se / sa), round(sn / sa)] if sa else None,
        })
    with open(os.path.join(OUT, 'gemeinde.u8'), 'wb') as f:
        f.write(gem_raster)

    model = {
        'format': 1,
        'origin': {'crs': 'LV95', 'e': E0, 'n': N0},
        'cell': CELL,
        'width': W,
        'height': H,
        'cover': {'wald': 1, 'fels': 2, 'see': LAKE},
        'sources': ['swissALTIRegio', 'swissTLMRegio 2026', 'swissBOUNDARIES3D 2026-01'],
        'rivers': [
            {'id': i + 1, 'name': nm, 'width': RIVERS[nm][0], 'overview': RIVERS[nm][1],
             'lines': [[[round(p[0]), round(p[1])] for p in r['line']] for r in rivers if r['name'] == nm]}
            for i, nm in enumerate(river_ids)
        ],
        'gemeinden': gemeinden,
        'looseEnds': loose,
    }
    with open(os.path.join(OUT, 'model.json'), 'w', encoding='utf-8') as f:
        json.dump(model, f, ensure_ascii=False)

    share = lambda raster, v: round(100 * sum(1 for x in raster if x == v) / (W * H), 1)  # noqa: E731
    log(f'Fertig in {time.time() - t0:.0f} s: {W}×{H} Zellen à {CELL} m')
    log(f'  Wald {share(cover, 1)} %, Fels {share(cover, 2)} %, See {share(cover, LAKE)} %')
    log(f'  Flüsse: {", ".join(river_ids)}; {len(gemeinden)} Gemeinden')
    if loose:
        log(f'  Warnung: Mündungen ohne Anschluss: {loose}')


if __name__ == '__main__':
    main()
