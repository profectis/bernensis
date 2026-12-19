// Kartengenerator: Geografie-Quelle → Kartendateien im Spielformat (src/map/format.js).
// Läuft in Node (tools/build-maps.mjs) und im Browser (tools/build-maps.html).
//
// Aufbau wie beim späteren swisstopo-Import:
//   1. Quellmodell liefert pro Punkt (LV95): Höhe, Gewässer, Wald-Neigung, Gemeinde
//   2. classify() leitet daraus den Terrain-Typ ab (Wiese, Hang, Fels, Gebirge …)
//   3. Strassen (src/data/roads.js) werden auf der Übersicht durchs Gelände gelegt und auf den
//      Ortskarten in feinerer Auflösung nachgeführt
//   4. Ebenen werden kodiert und mit Regionen, Orten, Strassen, Beschriftungen gespeichert
// Für echte Daten wird nur Schritt 1 ausgetauscht (Strassen später z. B. aus dem IVS).

import { fbm } from '../../src/map/noise.js';
import { encodeLayer, MAP_FORMAT } from '../../src/map/format.js';
import { TERRAIN } from '../../src/data/terrain.js';
import { PLACES, PLACES_BY_ID, cantonOf } from '../../src/data/places.js';
import { CANTONS } from '../../src/data/cantons.js';
import { AREAS, LAND } from './areas.js';
import { ROADS } from '../../src/data/roads.js';
import { layNetwork, roadChains } from './roads.js';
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
      // Ufer leicht wellig, aber nie so stark, dass ein schmaler Fluss verschwindet
      if (near.d + Math.min(18, 0.3 * half) * fbm(e / 450, n / 450, 8, 2) < half) return 'fluss';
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
      const radius = 400 + 250 * s.w;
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

  /** Mittellinien der Flüsse (LV95), damit sie auf jeder Karte lückenlos gezeichnet werden. */
  const riverLines = () => rivers.map((r) => r.points.map((p) => [p[0], p[1]]));

  return { heightAt, waterAt, forestAt, regionAt, riverLines, attribution: geo.attribution, labels: geo.labels };
}

// ---------------------------------------------------------------------------
// Klassifikation (gleich für Platzhalter und echte Daten)

export function classify({ water, elev, slope, forest, rock = false, marsh = false }, slopes = { hang: 0.13, fels: 0.65 }) {
  if (water) return T[water];
  if (marsh && slope < slopes.hang) return T.sumpf;
  if (elev > 1950 || (elev > 1500 && slope > 0.8)) return T.gebirge;
  if (rock || slope > slopes.fels) return T.fels;
  if (forest) return T.wald;
  if (slope > slopes.hang) return T.hang;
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

/** Polylinie (LV95) als 4-verbundene Kette von Fluss-Tiles eintragen; Seen bleiben Seen. */
function burnLine(terrain, width, height, line, e0, n0, mpt) {
  const tileOf = ([e, n]) => [Math.floor((e - e0) / mpt), Math.floor((n0 - n) / mpt)];
  const mark = (x, y) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const i = y * width + x;
    if (terrain[i] !== T.see) terrain[i] = T.fluss;
  };
  let last = null;
  for (let k = 0; k + 1 < line.length; k++) {
    const [a, b] = [line[k], line[k + 1]];
    const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (mpt / 3)));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const [x, y] = tileOf([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      if (last && last[0] === x && last[1] === y) continue;
      // Diagonaler Schritt: Ecke füllen, damit der Fluss 4-verbunden bleibt
      if (last && last[0] !== x && last[1] !== y) mark(x, last[1]);
      mark(x, y);
      last = [x, y];
    }
  }
}

const toTileOf = ([e, n], e0, n0, mpt) => [Math.floor((e - e0) / mpt), Math.floor((n0 - n) / mpt)];

/**
 * Gemeindegebiete vereinfachen (Seen bleiben 0):
 *   1. Mehrheitsfilter: ein Tile wechselt zur Region, die mindestens 5 seiner 8 Nachbarn hat
 *   2. Öffnen mit Radius r: Zungen und Fortsätze schmaler als 2r + 1 Tiles fallen an den Nachbarn
 *   3. Exklaven: je Region bleibt nur das zusammenhängende Stück mit dem Ort (sonst das grösste)
 * Abgetrennte Tiles übernehmen die häufigste angrenzende Region.
 */
export function cleanRegions(region, terrain, width, height, anchors, r = 1) {
  const N = width * height;
  const fixed = (i) => terrain[i] === T.see;
  const neighbours8 = (i) => {
    const x = i % width;
    const y = (i - x) / width;
    const out = [];
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if ((dx || dy) && x + dx >= 0 && y + dy >= 0 && x + dx < width && y + dy < height) out.push(i + dy * width + dx);
      }
    }
    return out;
  };
  const anchorTiles = new Set(anchors.values());
  const majorityOf = (i, exclude) => {
    const count = new Map();
    for (const j of neighbours8(i)) {
      const v = region[j];
      if (v !== exclude && !fixed(j)) count.set(v, (count.get(v) ?? 0) + 1);
    }
    let best = null;
    let bestN = 0;
    for (const [v, n] of count) {
      if (n > bestN || (n === bestN && v !== 0 && best === 0)) {
        best = v;
        bestN = n;
      }
    }
    return [best, bestN];
  };

  // 1. Mehrheitsfilter
  for (let pass = 0; pass < 2; pass++) {
    const next = region.slice();
    for (let i = 0; i < N; i++) {
      if (fixed(i) || anchorTiles.has(i)) continue;
      const [v, n] = majorityOf(i, region[i]);
      if (v !== null && n >= 5) next[i] = v;
    }
    region.set(next);
  }

  // 2. Öffnen (Erosion, dann Dilatation) je Region
  const ids = [...new Set(region)].filter((v) => v);
  const cut = new Uint8Array(N);
  for (const id of ids) {
    const inside = (i) => region[i] === id || fixed(i); // Seeufer zählt nicht als Engstelle
    const core = new Uint8Array(N);
    for (let i = 0; i < N; i++) {
      if (region[i] !== id) continue;
      const x = i % width;
      const y = (i - x) / width;
      let ok = true;
      for (let dy = -r; dy <= r && ok; dy++) {
        for (let dx = -r; dx <= r && ok; dx++) {
          const xx = x + dx;
          const yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= width || yy >= height) continue; // Kartenrand schneidet nicht
          if (!inside(yy * width + xx)) ok = false;
        }
      }
      if (ok) core[i] = 1;
    }
    for (let i = 0; i < N; i++) {
      if (region[i] !== id || anchorTiles.has(i)) continue;
      const x = i % width;
      const y = (i - x) / width;
      let kept = false;
      for (let dy = -r; dy <= r && !kept; dy++) {
        for (let dx = -r; dx <= r && !kept; dx++) {
          const xx = x + dx;
          const yy = y + dy;
          if (xx >= 0 && yy >= 0 && xx < width && yy < height && core[yy * width + xx]) kept = true;
        }
      }
      if (!kept) cut[i] = 1;
    }
  }

  // 3. Exklaven: Zusammenhangskomponenten (4-verbunden) je Region
  for (let rep = 0; rep < 2; rep++) {
    const comp = new Int32Array(N).fill(-1);
    const comps = [];
    for (let s = 0; s < N; s++) {
      if (comp[s] >= 0 || !region[s] || cut[s]) continue;
      const id = region[s];
      const tiles = [s];
      comp[s] = comps.length;
      for (let k = 0; k < tiles.length; k++) {
        const i = tiles[k];
        const x = i % width;
        for (const j of [i - width, i + width, x > 0 ? i - 1 : -1, x < width - 1 ? i + 1 : -1]) {
          if (j >= 0 && j < N && comp[j] < 0 && region[j] === id && !cut[j]) {
            comp[j] = comps.length;
            tiles.push(j);
          }
        }
      }
      comps.push({ id, tiles });
    }
    const keep = new Map(); // Region → Index der behaltenen Komponente: die mit dem Ort, sonst die grösste
    comps.forEach((c, k) => {
      const prev = keep.get(c.id);
      if (prev === undefined || c.tiles.length > comps[prev].tiles.length) keep.set(c.id, k);
    });
    for (const [id, a] of anchors) if (comp[a] >= 0 && comps[comp[a]].id === id) keep.set(id, comp[a]);
    comps.forEach((c, k) => {
      if (keep.get(c.id) !== k) for (const i of c.tiles) cut[i] = 1;
    });

    // Abgetrennte Tiles von aussen nach innen an die angrenzende Region geben
    let open = [];
    for (let i = 0; i < N; i++) if (cut[i]) open.push(i);
    for (let round = 0; open.length && round < 200; round++) {
      const rest = [];
      const assign = [];
      for (const i of open) {
        const count = new Map();
        for (const j of neighbours8(i)) {
          if (cut[j] || fixed(j)) continue;
          const side = j === i - 1 || j === i + 1 || j === i - width || j === i + width; // Seiten zählen doppelt
          count.set(region[j], (count.get(region[j]) ?? 0) + (side ? 2 : 1));
        }
        if (!count.size) {
          rest.push(i);
          continue;
        }
        let best = 0;
        let bestN = -1;
        for (const [v, n] of count) {
          if (n > bestN || (n === bestN && v !== 0 && best === 0)) {
            best = v;
            bestN = n;
          }
        }
        assign.push([i, best]);
      }
      if (!assign.length) break;
      for (const [i, v] of assign) {
        region[i] = v;
        cut[i] = 0;
      }
      open = rest;
    }
  }
}

// ---------------------------------------------------------------------------
// Strassen

// Kosten je Tile für die Wegsuche: Wiesen bevorzugt, Brücken kurz, Seen umgehen
const ROAD_COST = { wiese: 1, hang: 2.2, wald: 2.5, sumpf: 4, fels: 6, gebirge: 16, fluss: 5, see: Infinity };

/** Erster Punkt auf der Strecke a (ausserhalb) → b (innerhalb), der in der Karte liegt. */
function edgePoint(a, b, inside) {
  let lo = 0;
  let hi = 1;
  for (let k = 0; k < 20; k++) {
    const t = (lo + hi) / 2;
    if (inside([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])) hi = t;
    else lo = t;
  }
  return [a[0] + (b[0] - a[0]) * hi, a[1] + (b[1] - a[1]) * hi];
}

/** Linienzug (Tile-Koordinaten) auf die Karte zuschneiden: Abschnitte innerhalb, mit Randpunkten. */
function clipRuns(pts, width, height) {
  const inside = ([x, y]) => x >= 0 && y >= 0 && x <= width - 1 && y <= height - 1;
  const runs = [];
  let run = null;
  for (let k = 0; k < pts.length; k++) {
    const p = pts[k];
    if (inside(p)) {
      if (!run) {
        run = k > 0 ? [edgePoint(pts[k - 1], p, inside)] : [];
        runs.push(run);
      }
      run.push(p);
    } else if (run) {
      run.push(edgePoint(p, pts[k - 1], inside));
      run = null;
    } else if (k > 0) {
      // Strecke schneidet die Karte, ohne dass ein Punkt darin liegt
      const a = pts[k - 1];
      const mid = [(a[0] + p[0]) / 2, (a[1] + p[1]) / 2];
      if (inside(mid)) runs.push([edgePoint(a, mid, inside), mid, edgePoint(p, mid, inside)]);
    }
  }
  const tile = ([x, y]) => [Math.round(Math.min(width - 1, Math.max(0, x))), Math.round(Math.min(height - 1, Math.max(0, y)))];
  return runs.map((r) => r.map(tile)).filter((r) => r.length >= 2);
}

/** Douglas-Peucker: Linienzug vereinfachen (Toleranz in Koordinaten-Einheiten). */
function simplify(pts, tol) {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts[pts.length - 1]];
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  let worst = 0;
  let at = 0;
  for (let k = 1; k < pts.length - 1; k++) {
    const p = pts[k];
    const d = Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / len;
    if (d > worst) {
      worst = d;
      at = k;
    }
  }
  if (worst <= tol) return [a, b];
  return [...simplify(pts.slice(0, at + 1), tol).slice(0, -1), ...simplify(pts.slice(at), tol)];
}

/** Abschnitte der Übersicht: aufeinanderfolgende Orte jeder Strasse (Reihenfolge = Wichtigkeit). */
function overviewSegments(tileOf, canton) {
  // via: Orte (id) oder Wegpunkte [e, n] in LV95, z. B. eine Passhöhe
  const at = (r, v) => {
    const lv95 = typeof v === 'string' ? PLACES_BY_ID[v]?.lv95 : v;
    if (!lv95) throw new Error(`Strasse ${r.id}: unbekannter Ort ${v}`);
    return tileOf(lv95);
  };
  return ROADS.flatMap((r, k) => (cantonOf(r.via[0]) !== canton ? [] : r.via.slice(1).map((v, s) => (
    { a: at(r, r.via[s]), b: at(r, v), index: k + 1 }
  ))));
}

// ---------------------------------------------------------------------------
// Karte erzeugen

/**
 * roadLines: Strassen als Linienzüge in LV95 ([{ index, pts }]); auf der Übersicht null –
 * dann werden sie aus src/data/roads.js zwischen den Orten gesucht. out.roadLines erhält
 * die gefundenen Strassen der Übersicht für die Ortskarten.
 */
export function generateMap(model, spec, roadLines = null, out = {}) {
  const { id, level, name, width, height, mpt, e0, n0, placeId, canton } = spec;
  const land = level === 'land'; // Schweizer Karte: Regionen = Kantone, keine Orte und Strassen
  const placeList = land ? [] : PLACES;
  const N = width * height;
  const terrain = new Uint8Array(N);
  const elevation = new Uint16Array(N);
  const region = new Uint16Array(N);
  // Schrittweite für die Hangneigung (m): beim Platzhalter fest, bei echten Höhen je nach Auflösung
  const S = model.slopeStep?.(mpt) ?? 40;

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
        forest = model.forestAt(e, n, elev, slope, mpt);
      }
      const rock = !water && (model.rockAt?.(e, n, mpt) ?? false);
      const marsh = !water && (model.marshAt?.(e, n, mpt) ?? false);
      terrain[i] = classify({ water, elev, slope, forest, rock, marsh }, model.slopes);
      elevation[i] = Math.round(elev);
      region[i] = water === 'see' ? 0 : model.regionAt(e, n);
    }
  }

  // Flüsse lückenlos: Mittellinie als 4-verbundene Tile-Kette einbrennen (sonst können schmale
  // Flüsse auf feinen Karten zwischen den Tile-Mittelpunkten durchfallen)
  for (const line of model.riverLines?.(mpt) ?? []) burnLine(terrain, width, height, line, e0, n0, mpt);

  smoothTerrain(terrain, width, height);

  // Gemeindegebiete aufräumen: Grenzen glätten, schmale Zungen abschneiden, Exklaven auflösen
  const anchors = new Map();
  const anchorPoints = land ? [...(model.regionAnchors ?? new Map())] : PLACES.map((p, i) => [i + 1, p.lv95]);
  for (const [r, lv95] of anchorPoints) {
    const [x, y] = toTileOf(lv95, e0, n0, mpt);
    if (x >= 0 && y >= 0 && x < width && y < height) anchors.set(r, y * width + x);
  }
  cleanRegions(region, terrain, width, height, anchors, land ? 0 : level === 'local' ? 2 : 1);

  const toTile = ([e, n]) => [Math.floor((e - e0) / mpt), Math.floor((n0 - n) / mpt)];
  const inside = ([x, y]) => x >= 0 && y >= 0 && x < width && y < height;

  // Strassen (tools/mapgen/roads.js): auf der Übersicht zwischen den Orten aus roads.js,
  // auf den Ortskarten entlang der Übersichts-Strassen in feiner Auflösung
  const lv95ToTile = ([e, n]) => [(e - e0) / mpt - 0.5, (n0 - n) / mpt - 0.5];
  const tileToLv95 = (i) => [e0 + ((i % width) + 0.5) * mpt, n0 - (Math.floor(i / width) + 0.5) * mpt];
  const base = new Float32Array(N);
  const water = new Uint8Array(N);
  for (let i = 0; i < N; i++) {
    const t = TERRAIN_IDS[terrain[i]];
    base[i] = ROAD_COST[t] ?? 2;
    water[i] = t === 'fluss' ? 1 : 0;
  }
  let segments;
  if (land) segments = [];
  else if (roadLines) {
    segments = [];
    for (const l of roadLines) {
      for (const run of clipRuns(l.pts.map(lv95ToTile), width, height)) {
        for (let k = 1; k < run.length; k++) {
          segments.push({ a: run[k - 1][1] * width + run[k - 1][0], b: run[k][1] * width + run[k][0], index: l.index });
        }
      }
    }
  } else {
    const tileOf = (lv) => {
      const [x, y] = toTile(lv);
      return y * width + x;
    };
    segments = overviewSegments(tileOf, canton);
  }
  const ends = new Set(); // Strassen dürfen nur an Orten enden (oder am Kartenrand)
  for (const p of placeList) {
    const [x, y] = toTile(p.lv95);
    if (inside([x, y])) ends.add(y * width + x);
  }
  const road = land ? new Uint8Array(N) : layNetwork({ width, height, base, water, segments, ends, faceMax: roadLines ? 300 : 40 });
  if (!roadLines && !land) {
    // Für die Ortskarten: das Netz als Ketten zwischen Orten und Abzweigungen, vereinfacht
    const placeAt = new Map();
    for (const p of PLACES) {
      const [x, y] = toTile(p.lv95);
      if (inside([x, y])) placeAt.set(y * width + x, p.lv95);
    }
    out.roadLines = roadChains(road, width, height, new Set(placeAt.keys()))
      .map((tiles) => {
        const pts = simplify(tiles.map(tileToLv95), mpt * 0.8);
        pts[0] = placeAt.get(tiles[0]) ?? pts[0];
        pts[pts.length - 1] = placeAt.get(tiles[tiles.length - 1]) ?? pts[pts.length - 1];
        return { index: road[tiles[Math.floor(tiles.length / 2)]], pts };
      })
      .sort((p, q) => p.index - q.index);
  }

  const places = [];
  for (const p of placeList) {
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
      road: encodeLayer(road, 'rle8'),
    },
    regions: land ? landRegions(region, width, height) : PLACES.map((p) => ({ id: p.id, name: p.name })),
    roads: ROADS.map((r) => ({ id: r.id, name: r.name })), // Index im Layer = Position + 1
    places,
    labels,
  };
  if (placeId) map.placeId = placeId;
  return map;
}

/** Alle Karten erzeugen. Schlüssel = Pfad relativ zu src/data/maps/. */
/**
 * Alle Karten: je Gebiet (areas.js) mit Quellmodell die Regionskarte und die Ortskarten seiner
 * Startorte, mit `land` dazu die Schweizer Karte. models: { bern: model, thurgau: model, … }
 */
export function buildAllMaps(models = { bern: createPlaceholderModel() }, land = null) {
  const files = {};
  const overviews = {};
  const local = {};
  for (const area of AREAS) {
    const model = models[area.id];
    if (!model) continue;
    const overview = {};
    const file = `${area.overview.id}.json`;
    files[file] = generateMap(model, { ...area.overview, level: 'overview', canton: area.canton }, null, overview);
    overviews[area.canton] = file;
    // jeder Ort ist startbar: Ortskarte aus dem feinen Fenster um ihn (convert.py)
    for (const p of PLACES.filter((q) => cantonOf(q) === area.canton)) {
      const [ce, cn] = p.localCenter ?? p.lv95;
      const mpt = 20;
      const size = 160;
      const path = `orte/${p.id}.json`;
      files[path] = generateMap(model.local?.(p.id) ?? model, {
        id: `ort-${p.id}`, level: 'local', name: p.name, placeId: p.id, canton: area.canton,
        mpt, width: size, height: size,
        e0: Math.round(ce - (size * mpt) / 2), n0: Math.round(cn + (size * mpt) / 2),
      }, overview.roadLines);
      local[p.id] = path;
    }
  }
  if (land) files['schweiz.json'] = generateMap(land, LAND.spec);

  // edition: steigt, wenn sich die Karten grundlegend ändern – ältere Spielstände stellen ihre
  // Orte dann neu auf (src/buildings/town.js, rebuildTown). 1 = Platzhalter, 2 = swisstopo,
  // 3 = ganzer Kanton Bern mit Jura, Seeland vor der Juragewässerkorrektion
  const edition = models.bern?.attribution?.includes('swisstopo') ? 3 : 1;
  files['manifest.json'] = {
    format: MAP_FORMAT, edition, overview: overviews.bern, overviews, local,
    ...(land ? { land: 'schweiz.json' } : {}),
  };
  return files;
}

/**
 * Regionen der Schweizer Karte: die Kantone, mit dem Punkt, der am weitesten von ihrer Grenze
 * entfernt liegt (dort stehen Wappen und Name).
 */
function landRegions(region, width, height) {
  const N = width * height;
  const dist = new Float32Array(N).fill(Infinity);
  for (let i = 0; i < N; i++) {
    const x = i % width;
    const y = (i - x) / width;
    if (!region[i] || x === 0 || y === 0 || x === width - 1 || y === height - 1) dist[i] = 0;
    else if (region[i - 1] !== region[i] || region[i + 1] !== region[i] || region[i - width] !== region[i] || region[i + width] !== region[i]) dist[i] = 1;
  }
  // Chamfer-Abstand (zwei Durchgänge)
  for (let i = 0; i < N; i++) {
    const x = i % width;
    if (x > 0) dist[i] = Math.min(dist[i], dist[i - 1] + 1);
    if (i >= width) dist[i] = Math.min(dist[i], dist[i - width] + 1, x > 0 ? dist[i - width - 1] + 1.4 : Infinity, x < width - 1 ? dist[i - width + 1] + 1.4 : Infinity);
  }
  for (let i = N - 1; i >= 0; i--) {
    const x = i % width;
    if (x < width - 1) dist[i] = Math.min(dist[i], dist[i + 1] + 1);
    if (i + width < N) dist[i] = Math.min(dist[i], dist[i + width] + 1, x > 0 ? dist[i + width - 1] + 1.4 : Infinity, x < width - 1 ? dist[i + width + 1] + 1.4 : Infinity);
  }
  const best = CANTONS.map(() => ({ d: -1, i: -1, n: 0 }));
  for (let i = 0; i < N; i++) {
    const r = region[i];
    if (!r) continue;
    const b = best[r - 1];
    b.n++;
    // bei gleichem Abstand näher an der Mitte der Karte (ruhiger)
    if (dist[i] > b.d) {
      b.d = dist[i];
      b.i = i;
    }
  }
  return CANTONS.map((c, k) => ({
    id: c.id, name: c.name,
    ...(best[k].i >= 0 ? { x: best[k].i % width, y: Math.floor(best[k].i / width), r: Math.round(best[k].d * 10) / 10, tiles: best[k].n } : {}),
  }));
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
