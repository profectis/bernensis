// Ortskern einer Ortskarte: Häuser, besondere Bauten und Wege, deterministisch aus
// Gelände und den Daten in src/data/places.js (settlement) erzeugt.
// In M2 wird daraus der Anfangsbestand an Gebäuden, den der Spieler erweitert.

import { BUILDINGS } from '../data/buildings.js';
import { hash2 } from '../map/noise.js';

/**
 * Stelle einer Sehenswürdigkeit (settlement.sights in places.js): Ausgehend von ihrer echten Lage
 * (LV95) rückt sie zum Ortskern hin, bis sie am Rand des Ortes liegt – der Ortskern im Spiel ist
 * kleiner als die echte Stadt, Richtung und Seite bleiben so erhalten. Danach die nächste freie
 * Stelle. isFree(x, y): Feld frei und bebaubar; isBuilt(x, y): Feld gehört zum Ort.
 */
export function sightSpot(map, place, sight, isFree, isBuilt) {
  const anchor = map.places.find((p) => p.id === place.id);
  if (!anchor || !map.origin || !sight.lv95) return null;
  const [w, h] = BUILDINGS[sight.type].size;
  const fx = (sight.lv95[0] - map.origin.e) / map.metersPerTile;
  const fy = (map.origin.n - sight.lv95[1]) / map.metersPerTile;
  const near = (x, y, r) => {
    for (let j = -r; j < h + r; j++) for (let i = -r; i < w + r; i++) if (map.inBounds(x + i, y + j) && isBuilt(x + i, y + j)) return true;
    return false;
  };
  const steps = Math.ceil(Math.hypot(anchor.x - fx, anchor.y - fy));
  let tx = Math.floor(fx);
  let ty = Math.floor(fy);
  for (let k = 0; k <= steps; k++) {
    const x = Math.floor(fx + ((anchor.x - fx) * k) / Math.max(1, steps));
    const y = Math.floor(fy + ((anchor.y - fy) * k) / Math.max(1, steps));
    tx = x;
    ty = y;
    if (near(x, y, 2)) break;
  }
  const fits = (x, y) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!isFree(x + i, y + j)) return false;
    return true;
  };
  let best = null;
  let bestD = Infinity;
  for (let r = 0; r <= 8 && !best; r++) {
    for (let y = ty - r; y <= ty + r; y++) {
      for (let x = tx - r; x <= tx + r; x++) {
        if (!fits(x, y)) continue;
        const d = Math.hypot(x - tx, y - ty);
        if (d < bestD) {
          bestD = d;
          best = [x, y];
        }
      }
    }
  }
  return best;
}

export function layoutSettlement(map, place) {
  const spec = place.settlement;
  const W = map.width;
  const N = W * map.height;
  const home = map.regionIndexOf(place.id);
  const occupied = new Int32Array(N).fill(-1); // Index in objects
  // Landstrassen (src/data/roads.js) gehören von Anfang an zum Wegnetz; Häuser reihen sich daran
  const path = Uint8Array.from(map.road, (r) => (r ? 1 : 0));
  const objects = [];
  const anchor = map.places.find((p) => p.id === place.id);
  if (!spec || !anchor) return { objects, occupied, path };
  const cx = anchor.x;
  const cy = anchor.y;
  const landmarkName = (type) => spec.landmarks?.find((l) => l.type === type)?.name;
  const hasLandmark = (type) => Boolean(spec.landmarks?.some((l) => l.type === type));

  const ground = (x, y) =>
    map.inBounds(x, y) && map.region[map.index(x, y)] === home && map.terrainAt(x, y).buildable;
  const free = (x, y, allowPath = false) =>
    ground(x, y) && occupied[map.index(x, y)] < 0 && (allowPath || !path[map.index(x, y)]);
  const freeRect = (x, y, w, h, allowPath = false) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!free(x + i, y + j, allowPath)) return false;
    return true;
  };

  // Hausvarianten (src/render/sprites/buildings.js): 0/2 Hütte, 1/3 Haus, 4/5 Bürgerhaus,
  // 6–9 Reihenhäuser. Fremde Orte zeigen eine Mischung; eigene Häuser richten sich nach ihrer
  // Wohnstufe (src/core/housing.js). Ziegeldächer gab es um 1300 fast nur in Städten.
  const houseVariants = { dorf: [0, 1, 2, 3], burg: [0, 1, 2, 3, 1, 4], stadt: [6, 7, 8] }[spec.layout] ?? [0, 1, 2, 3];
  const build = (type, x, y) => {
    const [w, h] = BUILDINGS[type].size;
    const variant = houseVariants[Math.floor(hash2(x, y, 71) * houseVariants.length)];
    const o = { type, x, y, w, h, variant, name: landmarkName(type) };
    const id = objects.length;
    objects.push(o);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) occupied[map.index(x + i, y + j)] = id;
    return o;
  };

  const markPath = (x, y) => {
    if (ground(x, y) && occupied[map.index(x, y)] < 0) path[map.index(x, y)] = 1;
  };

  /** 4-verbundene Linie (Treppenstufen statt Diagonalen). */
  const walk = (x0, y0, x1, y1, fn) => {
    let x = x0;
    let y = y0;
    fn(x, y);
    while (x !== x1 || y !== y1) {
      const dx = x1 - x;
      const dy = y1 - y;
      if (Math.abs(dx) > Math.abs(dy)) x += Math.sign(dx);
      else y += Math.sign(dy);
      fn(x, y);
    }
  };

  /** Beste freie Stelle für einen Bau im Umkreis r (score: höher = besser). */
  const bestSpot = (type, r, score) => {
    const [w, h] = BUILDINGS[type].size;
    let best = null;
    let bestScore = -Infinity;
    for (let y = cy - r; y <= cy + r; y++) {
      for (let x = cx - r; x <= cx + r; x++) {
        if (!freeRect(x, y, w, h)) continue;
        const s = score(x, y);
        if (s > bestScore) {
          bestScore = s;
          best = [x, y];
        }
      }
    }
    return best;
  };

  /** Häuser auf die besten Kandidaten verteilen (cost: kleiner = besser). */
  const placeHouses = (candidates, count, cost, spacing = 0) => {
    candidates.sort((a, b) => cost(a) - cost(b));
    let placed = 0;
    for (const [x, y] of candidates) {
      if (placed >= count) break;
      if (!free(x, y)) continue;
      if (spacing && hasNeighbour(x, y, spacing)) continue;
      build('haus', x, y);
      placed++;
    }
  };

  const hasNeighbour = (x, y, d) => {
    for (let j = -d; j <= d; j++) {
      for (let i = -d; i <= d; i++) {
        if (map.inBounds(x + i, y + j) && occupied[map.index(x + i, y + j)] >= 0) return true;
      }
    }
    return false;
  };

  const around = (r) => {
    const out = [];
    for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) if (free(x, y)) out.push([x, y]);
    return out;
  };

  const elev = (x, y) => (map.inBounds(x, y) ? map.elevationAt(x, y) : 0);
  const jitter = (x, y, k) => hash2(x, y, k);

  if (spec.layout === 'stadt') {
    // Hauptgasse West–Ost, zwei parallele Nebengassen, Häuserzeilen dazwischen
    let xa = cx;
    let xb = cx;
    while (xa - 1 >= cx - 18 && ground(xa - 1, cy)) xa--;
    while (xb + 1 <= cx + 18 && ground(xb + 1, cy)) xb++;
    for (let x = xa; x <= xb; x++) markPath(x, cy);
    for (const lane of [cy - 3, cy + 3]) for (let x = xa + 2; x <= xb - 2; x++) markPath(x, lane);
    if (hasLandmark('kirche')) {
      const spot = bestSpot('kirche', 8, (x, y) => -Math.abs(x - (cx + 3)) - Math.abs(y - (cy + 1)) * 2);
      if (spot) build('kirche', ...spot);
    }
    if (hasLandmark('turm')) {
      const tx = Math.max(xa, cx - 6);
      if (ground(tx, cy)) build('turm', tx, cy);
    }
    if (hasLandmark('schloss')) {
      // Burg am Westende der Gasse, möglichst erhöht (z. B. Frauenfeld über der Murg)
      const spot = bestSpot('schloss', 12, (x, y) => -Math.abs(x - (cx - 10)) - Math.abs(y - (cy - 2)) * 2 + elev(x, y) * 0.1);
      if (spot) build('schloss', ...spot);
    }
    if (hasLandmark('markt')) {
      // Marktplatz an der Hauptgasse, westlich der Kirche
      const spot = bestSpot('markt', 8, (x, y) => -Math.abs(x - (cx - 3)) - Math.abs(y - (cy + 1)) * 2);
      if (spot) build('markt', ...spot);
    }
    const rows = { [-1]: 0, 1: 0, [-2]: 0.5, 2: 0.5, [-4]: 2, 4: 2 };
    const cand = [];
    for (const dy of Object.keys(rows).map(Number)) {
      for (let x = xa; x <= xb; x++) if (free(x, cy + dy)) cand.push([x, cy + dy]);
    }
    placeHouses(cand, spec.houses, ([x, y]) => Math.abs(x - cx) * 0.6 + rows[y - cy] * 4 + jitter(x, y, 3) * 0.8);
  } else if (spec.layout === 'burg') {
    // Burg auf der höchsten Stelle, Gasse unterhalb, Häuser dicht entlang der Gasse
    const castle = hasLandmark('schloss')
      ? bestSpot('schloss', 6, (x, y) => elev(x, y) - Math.hypot(x - cx, y - cy) * 0.5)
      : null;
    const [bx, by] = castle ?? [cx, cy];
    if (castle) build('schloss', bx, by);
    const row = by + 3;
    for (let x = bx - 7; x <= bx + 9; x++) markPath(x, row);
    walk(bx + 1, by + 2, bx + 1, row, markPath);
    const nearPath = (x, y) =>
      [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => map.inBounds(x + dx, y + dy) && path[map.index(x + dx, y + dy)]);
    placeHouses(around(9), spec.houses, ([x, y]) =>
      Math.hypot(x - bx, y - row) * 0.5 + (nearPath(x, y) ? 0 : 4) + jitter(x, y, 4) * 2);
  } else {
    // Dorf: Kapelle etwas erhöht, Häuser locker verstreut, Wege zur Kapelle
    let chapel = null;
    if (hasLandmark('kapelle')) {
      const spot = bestSpot('kapelle', 5, (x, y) => elev(x, y) * 0.3 - Math.hypot(x - cx, y - cy));
      if (spot) chapel = build('kapelle', ...spot);
    }
    placeHouses(around(9), spec.houses, ([x, y]) => Math.hypot(x - cx, y - cy) + jitter(x, y, 5) * 5, 1);
    // Wegnetz als Baum: jedes Haus (nächstes zuerst) an den nächsten bestehenden Weg anschliessen
    const [gx, gy] = chapel ? [chapel.x, chapel.y + 1] : [cx, cy];
    markPath(gx, gy);
    const houses = objects.filter((o) => o.type === 'haus');
    houses.sort((a, b) => Math.hypot(a.x - gx, a.y - gy) - Math.hypot(b.x - gx, b.y - gy));
    for (const o of houses) {
      const [sx, sy] = [o.x, o.y + 1];
      let target = [gx, gy];
      let bestD = Math.hypot(sx - gx, sy - gy);
      for (let i = 0; i < N; i++) {
        if (!path[i]) continue;
        const px = i % W;
        const py = Math.floor(i / W);
        const d = Math.abs(px - sx) + Math.abs(py - sy);
        if (d < bestD) {
          bestD = d;
          target = [px, py];
        }
      }
      walk(sx, sy, target[0], target[1], markPath);
    }
  }

  // Sehenswürdigkeiten zuletzt, am Rand des fertigen Ortskerns
  for (const sight of spec.sights ?? []) {
    const spot = sightSpot(map, place, sight, (x, y) => free(x, y), (x, y) => occupied[map.index(x, y)] >= 0);
    if (!spot) continue;
    const o = build(sight.type, ...spot);
    if (sight.name) o.name = sight.name;
    else delete o.name;
  }

  tidyPaths(map, path, occupied, ground, walk);
  return { objects, occupied, path };
}

/**
 * Wegstücke ohne Anschluss aufräumen (z. B. eine Gasse, die ein Fluss abschneidet): Das Hauptnetz
 * sind die Teile an einer Landstrasse (ohne Strassen der grösste Teil). Andere Teile, an denen
 * Häuser stehen, werden auf kürzestem geradem Weg über Land angeschlossen; der Rest fällt weg.
 */
function tidyPaths(map, path, occupied, ground, walk) {
  const W = map.width;
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const label = new Int32Array(path.length).fill(-1);
  const parts = [];
  for (let s = 0; s < path.length; s++) {
    if (!path[s] || label[s] >= 0) continue;
    const tiles = [s];
    label[s] = parts.length;
    let road = false;
    let houses = false;
    for (let q = 0; q < tiles.length; q++) {
      const i = tiles[q];
      if (map.road[i]) road = true;
      const x = i % W;
      const y = Math.floor(i / W);
      for (const [dx, dy] of N4) {
        if (!map.inBounds(x + dx, y + dy)) continue;
        const j = map.index(x + dx, y + dy);
        if (occupied[j] >= 0) houses = true;
        if (path[j] && label[j] < 0) {
          label[j] = parts.length;
          tiles.push(j);
        }
      }
    }
    parts.push({ tiles, road, houses });
  }
  if (!parts.length) return;
  const anyRoad = parts.some((p) => p.road);
  const largest = parts.reduce((m, p) => (p.tiles.length > m.tiles.length ? p : m));
  const main = new Set();
  for (const p of parts) if (anyRoad ? p.road : p === largest) for (const i of p.tiles) main.add(i);

  const rest = parts.filter((p) => !p.tiles.some((i) => main.has(i))).sort((a, b) => b.tiles.length - a.tiles.length);
  for (const p of rest) {
    let link = null;
    if (p.houses) {
      // nächstes Paar (Teil, Hauptnetz), dessen Verbindung frei über Land führt
      const pairs = [];
      for (const a of p.tiles) {
        for (const b of main) {
          const d = Math.abs((a % W) - (b % W)) + Math.abs(Math.floor(a / W) - Math.floor(b / W));
          if (d <= 24) pairs.push([d, a, b]);
        }
      }
      pairs.sort((u, v) => u[0] - v[0]);
      for (const [, a, b] of pairs.slice(0, 40)) {
        const line = [];
        let ok = true;
        walk(a % W, Math.floor(a / W), b % W, Math.floor(b / W), (x, y) => {
          const i = map.index(x, y);
          if (!path[i] && !(ground(x, y) && occupied[i] < 0)) ok = false;
          line.push(i);
        });
        if (ok) {
          link = line;
          break;
        }
      }
    }
    if (link) {
      for (const i of [...link, ...p.tiles]) {
        path[i] = 1;
        main.add(i);
      }
    } else {
      for (const i of p.tiles) path[i] = 0;
    }
  }
}

/** Gebäude unter einem Tile oder null. */
export function objectAt(settlement, map, x, y) {
  if (!settlement || !map.inBounds(x, y)) return null;
  const id = settlement.occupied[map.index(x, y)];
  return id >= 0 ? settlement.objects[id] : null;
}
