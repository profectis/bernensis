// Kartengenerator: Geografie-Quelle → Kartendateien im Spielformat (src/map/format.js).
// Läuft in Node (tools/build-maps.mjs) und im Browser (tools/build-maps.html).
//
// Aufbau wie beim späteren swisstopo-Import:
//   1. Quellmodell liefert pro Punkt (LV95): Höhe, Gewässer, Wald-Neigung, Gemeinde
//   2. classify() leitet daraus den Terrain-Typ ab (Wiese, Hang, Fels, Gebirge …)
//   3. Ebenen werden kodiert und mit Regionen, Orten, Beschriftungen gespeichert
// Für echte Daten wird nur Schritt 1 ausgetauscht.

import { fbm } from '../../src/map/noise.js';
import { encodeLayer, MAP_FORMAT } from '../../src/map/format.js';
import { TERRAIN } from '../../src/data/terrain.js';
import { PLACES } from '../../src/data/places.js';
import { GEO } from './placeholder-geo.js';

const TERRAIN_IDS = TERRAIN.map((t) => t.id);
const T = Object.fromEntries(TERRAIN_IDS.map((id, i) => [id, i]));

// ---------------------------------------------------------------------------
// Geometrie

function smoothstep(a, b, x) {
  if (b <= a) return x < a ? 0 : 1;
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

/** Nächster Punkt auf einer Polylinie: Distanz, Segment i, Anteil u. */
function nearestOnPolyline(points, e, n) {
  if (points.length === 1) {
    return { d: Math.hypot(e - points[0][0], n - points[0][1]), i: 0, u: 0 };
  }
  let best = { d: Infinity, i: 0, u: 0 };
  for (let i = 0; i < points.length - 1; i++) {
    const [ax, ay] = points[i];
    const [bx, by] = points[i + 1];
    const dx = bx - ax;
    const dy = by - ay;
    const l2 = dx * dx + dy * dy;
    const u = l2 ? Math.min(1, Math.max(0, ((e - ax) * dx + (n - ay) * dy) / l2)) : 0;
    const d = Math.hypot(e - (ax + u * dx), n - (ay + u * dy));
    if (d < best.d) best = { d, i, u };
  }
  return best;
}

/** Attribut k entlang der Polylinie interpolieren. */
function attr(points, near, k) {
  const a = points[near.i][k];
  const b = points[Math.min(near.i + 1, points.length - 1)][k];
  return a + (b - a) * near.u;
}

/** Fehlende Punkt-Attribute vom vorherigen Punkt übernehmen. */
function fillForward(points, size) {
  const out = [];
  let prev = [];
  for (const p of points) {
    const q = [];
    for (let k = 0; k < size; k++) q[k] = p[k] ?? prev[k];
    out.push(q);
    prev = q;
  }
  return out;
}

function pointInPolygon(pts, e, n) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    if ((yi > n) !== (yj > n) && e < ((xj - xi) * (n - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function distToPolygon(pts, e, n) {
  return nearestOnPolyline([...pts, pts[0]], e, n).d;
}

// ---------------------------------------------------------------------------
// Gewässernetz prüfen

/**
 * Prüft, dass jeder Fluss dort beginnt bzw. mündet, wo `from` / `to` es angeben:
 * Der End- oder Anfangspunkt muss deutlich im See liegen bzw. im Bett des Zielflusses.
 * Liefert eine Liste von Fehlermeldungen (leer = alles verbunden).
 */
export function checkHydrology(geo) {
  const errors = [];
  const lakes = Object.fromEntries(geo.lakes.map((l) => [l.id, l]));
  const rivers = Object.fromEntries(geo.rivers.map((r) => [r.id, r]));
  const MARGIN = 120; // m: muss auch mit dem welligen Ufer (bis ±90 m) noch im Wasser liegen

  const check = (river, which, targetId) => {
    if (!targetId) return;
    const [e, n] = which === 'from' ? river.points[0] : river.points[river.points.length - 1];
    const label = which === 'from' ? 'Anfang' : 'Mündung';
    if (lakes[targetId]) {
      const lake = lakes[targetId];
      const inside = pointInPolygon(lake.points, e, n);
      const depth = distToPolygon(lake.points, e, n);
      if (!inside || depth < MARGIN) {
        errors.push(`${river.name}: ${label} liegt nicht im ${lake.name} (${inside ? `nur ${Math.round(depth)} m vom Ufer` : 'ausserhalb'})`);
      }
    } else if (rivers[targetId]) {
      const target = rivers[targetId];
      const d = nearestOnPolyline(target.points, e, n).d;
      if (d > target.width / 2) {
        errors.push(`${river.name}: ${label} liegt ${Math.round(d)} m neben der ${target.name}`);
      }
    } else {
      errors.push(`${river.name}: unbekanntes Gewässer „${targetId}"`);
    }
  };

  for (const r of geo.rivers) {
    check(r, 'from', r.from);
    check(r, 'to', r.to);
  }
  return errors;
}

// ---------------------------------------------------------------------------
// Quellmodell (Platzhalter)

export function createPlaceholderModel(geo = GEO, places = PLACES) {
  const problems = checkHydrology(geo);
  if (problems.length) throw new Error(`Gewässernetz nicht verbunden:\n${problems.join('\n')}`);

  const rivers = geo.rivers.map((r) => ({ ...r, points: fillForward(r.points, 5) }));
  const lakes = geo.lakes.map((l) => {
    const es = l.points.map((p) => p[0]);
    const ns = l.points.map((p) => p[1]);
    const pad = l.shore;
    return { ...l, bbox: [Math.min(...es) - pad, Math.min(...ns) - pad, Math.max(...es) + pad, Math.max(...ns) + pad] };
  });
  const sites = places.map((p, i) => ({ e: p.lv95[0], n: p.lv95[1], w: p.weight ?? 1, seed: 40 + i }));

  function inBox(b, e, n) {
    return e >= b[0] && n >= b[1] && e <= b[2] && n <= b[3];
  }

  function heightAt(e, n) {
    let h = 560 + 110 * fbm(e / 7000, n / 7000, 1, 4) + 30 * fbm(e / 1300, n / 1300, 2, 3);
    h += Math.max(0, 1182000 - n) * 0.011; // Anstieg Richtung Voralpen

    for (const [he, hn, hh, hr] of geo.hills) {
      const dx = e - he;
      const dy = n - hn;
      h += hh * Math.exp(-(dx * dx + dy * dy) / (2 * hr * hr));
    }

    for (const r of geo.ridges) {
      const near = nearestOnPolyline(r.points, e, n);
      if (near.d > r.halfWidth * 1.3) continue;
      const peak = attr(r.points, near, 2);
      const jitter = 0.22 * r.halfWidth * fbm(e / 900, n / 900, 3, 3);
      const t = Math.max(0, 1 - (near.d + jitter) / r.halfWidth);
      if (t > 0) h += peak * Math.pow(t, 1.5) * (1 + 0.12 * fbm(e / 600, n / 600, 4, 2));
    }

    for (const r of rivers) {
      const near = nearestOnPolyline(r.points, e, n);
      const valley = attr(r.points, near, 4);
      if (near.d >= valley) continue;
      const z = attr(r.points, near, 2);
      const floor = attr(r.points, near, 3);
      if (h > z) h = z + (h - z) * smoothstep(floor, valley, near.d);
    }

    for (const l of lakes) {
      if (!inBox(l.bbox, e, n)) continue;
      if (pointInPolygon(l.points, e, n)) return l.level;
      const d = distToPolygon(l.points, e, n);
      if (h > l.level) h = l.level + (h - l.level) * smoothstep(0, l.shore, d);
    }
    return Math.max(300, h);
  }

  function waterAt(e, n, metersPerTile) {
    for (const l of lakes) {
      if (!inBox(l.bbox, e, n)) continue;
      const inside = pointInPolygon(l.points, e, n);
      const d = distToPolygon(l.points, e, n);
      // Welliges Ufer: Buchten im 100-m-Bereich, feine Kanten im 20-m-Bereich
      const wobble = 70 * fbm(e / 700, n / 700, 7, 2) + 20 * fbm(e / 140, n / 140, 9, 2);
      if ((inside ? -d : d) + wobble < 0) return 'see';
    }
    for (const r of rivers) {
      const near = nearestOnPolyline(r.points, e, n);
      const half = Math.max(r.width / 2, 0.71 * metersPerTile);
      if (near.d + 18 * fbm(e / 450, n / 450, 8, 2) < half) return 'fluss';
    }
    return null;
  }

  function forestAt(e, n, elev, slope) {
    let f = 0.75 * fbm(e / 2400, n / 2400, 11, 4) + 0.3 * fbm(e / 380, n / 380, 12, 2);
    f += Math.min(slope, 0.7) * 1.3;
    for (const [fe, fn, rx, ry] of geo.forests) {
      const r2 = ((e - fe) / rx) ** 2 + ((n - fn) / ry) ** 2;
      if (r2 < 1) f += 0.3 + (1 - r2);
    }
    for (const s of sites) {
      // Rodungen um die Siedlungen – grössere Orte haben mehr Ackerland
      const radius = 900 * s.w * s.w;
      const d = Math.hypot(e - s.e, n - s.n);
      if (d < radius) f -= 0.8 * (1 - d / radius);
    }
    if (elev > 1550) f -= (elev - 1550) / 120; // Waldgrenze
    return f > 0.2;
  }

  /** Gemeindegebiet: gewichtetes Voronoi mit welligen Grenzen. 0 = keines. */
  function regionAt(e, n) {
    let best = 0;
    let bestD = Infinity;
    for (let i = 0; i < sites.length; i++) {
      const s = sites[i];
      const d = Math.hypot(e - s.e, n - s.n) / s.w + 380 * fbm(e / 2500, n / 2500, s.seed, 2);
      if (d < bestD) {
        bestD = d;
        best = i + 1;
      }
    }
    return bestD < 9000 ? best : 0;
  }

  return { heightAt, waterAt, forestAt, regionAt, attribution: geo.attribution, labels: geo.labels };
}

// ---------------------------------------------------------------------------
// Klassifikation (gleich für Platzhalter und echte Daten)

export function classify({ water, elev, slope, forest }) {
  if (water) return T[water];
  if (elev > 1950 || (elev > 1500 && slope > 0.8)) return T.gebirge;
  if (slope > 0.65) return T.fels;
  if (forest) return T.wald;
  if (slope > 0.13) return T.hang;
  return T.wiese;
}

/**
 * Vereinzelte Land-Tiles entfernen: Hat ein Tile höchstens einen gleichartigen Nachbarn,
 * übernimmt es den häufigsten Land-Typ der Umgebung. Wasser bleibt unverändert.
 */
export function smoothTerrain(terrain, width, height, passes = 2) {
  const isWater = (t) => t === T.fluss || t === T.see;
  for (let pass = 0; pass < passes; pass++) {
    const src = terrain.slice();
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const t = src[y * width + x];
        if (isWater(t)) continue;
        const counts = new Map();
        let same = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (!dx && !dy) continue;
            const nx = x + dx;
            const ny = y + dy;
            if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
            const n = src[ny * width + nx];
            if (n === t) same++;
            if (!isWater(n)) counts.set(n, (counts.get(n) ?? 0) + 1);
          }
        }
        if (same > 1) continue;
        let best = t;
        let bestCount = 0;
        for (const [n, c] of counts) {
          if (c > bestCount) {
            best = n;
            bestCount = c;
          }
        }
        terrain[y * width + x] = best;
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Karte erzeugen

export function generateMap(model, spec) {
  const { id, level, name, width, height, mpt, e0, n0, placeId } = spec;
  const N = width * height;
  const terrain = new Uint8Array(N);
  const elevation = new Uint16Array(N);
  const region = new Uint16Array(N);
  const S = 40; // Schrittweite für die Hangneigung (m), unabhängig von der Auflösung

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const e = e0 + (x + 0.5) * mpt;
      const n = n0 - (y + 0.5) * mpt;
      const elev = model.heightAt(e, n);
      const water = model.waterAt(e, n, mpt);
      let slope = 0;
      let forest = false;
      if (!water) {
        const gx = (model.heightAt(e + S, n) - model.heightAt(e - S, n)) / (2 * S);
        const gy = (model.heightAt(e, n + S) - model.heightAt(e, n - S)) / (2 * S);
        slope = Math.hypot(gx, gy);
        forest = model.forestAt(e, n, elev, slope);
      }
      terrain[i] = classify({ water, elev, slope, forest });
      elevation[i] = Math.round(elev);
      region[i] = water === 'see' ? 0 : model.regionAt(e, n);
    }
  }

  smoothTerrain(terrain, width, height);

  const toTile = ([e, n]) => [Math.floor((e - e0) / mpt), Math.floor((n0 - n) / mpt)];
  const inside = ([x, y]) => x >= 0 && y >= 0 && x < width && y < height;

  const places = [];
  for (const p of PLACES) {
    const t = toTile(p.lv95);
    if (inside(t)) places.push({ id: p.id, x: t[0], y: t[1] });
  }
  const labels = [];
  for (const l of model.labels ?? []) {
    const t = toTile(l.lv95);
    if (inside(t)) labels.push({ text: l.text, kind: l.kind, x: t[0], y: t[1] });
  }

  const map = {
    format: MAP_FORMAT,
    id,
    level,
    name,
    width,
    height,
    metersPerTile: mpt,
    origin: { crs: 'LV95', e: e0, n: n0 },
    attribution: model.attribution,
    terrainTypes: TERRAIN_IDS,
    layers: {
      terrain: encodeLayer(terrain, 'rle8'),
      elevation: encodeLayer(elevation, 'u16le'),
      region: encodeLayer(region, 'rle16'),
    },
    regions: PLACES.map((p) => ({ id: p.id, name: p.name })),
    places,
    labels,
  };
  if (placeId) map.placeId = placeId;
  return map;
}

/** Alle Karten erzeugen. Schlüssel = Pfad relativ zu src/data/maps/. */
export function buildAllMaps() {
  const model = createPlaceholderModel();
  const files = {};

  files['kanton-bern.json'] = generateMap(model, {
    id: 'kanton-bern', level: 'overview', name: 'Kanton Bern',
    mpt: 200, width: 200, height: 215, e0: 2588000, n0: 1206000,
  });

  const local = {};
  for (const p of PLACES.filter((q) => q.playable)) {
    const [ce, cn] = p.localCenter ?? p.lv95;
    const mpt = 20;
    const size = 160;
    const path = `orte/${p.id}.json`;
    files[path] = generateMap(model, {
      id: `ort-${p.id}`, level: 'local', name: p.name, placeId: p.id,
      mpt, width: size, height: size,
      e0: Math.round(ce - (size * mpt) / 2), n0: Math.round(cn + (size * mpt) / 2),
    });
    local[p.id] = path;
  }

  files['manifest.json'] = { format: MAP_FORMAT, overview: 'kanton-bern.json', local };
  return files;
}

/** Kurze Statistik zur Kontrolle: Anteil je Terrain-Typ. */
export function terrainStats(files) {
  const out = {};
  for (const [path, map] of Object.entries(files)) {
    if (!map.layers) continue;
    const s = atob(map.layers.terrain.data);
    const counts = new Array(TERRAIN_IDS.length).fill(0);
    for (let i = 0; i < s.length; i += 2) counts[s.charCodeAt(i + 1)] += s.charCodeAt(i);
    const total = map.width * map.height;
    out[path] = Object.fromEntries(TERRAIN_IDS.map((id, i) => [id, Math.round((counts[i] / total) * 1000) / 10]));
  }
  return out;
}
