// Ein Ort des Spielers: Gebäude und Wege (serialisierbar, liegt in state.towns[placeId]) plus
// ein Laufzeit-Index für schnelle Abfragen (Belegung, Wege, Äcker), der nicht gespeichert wird.
//
// town = { placeId, layout, buildings: [{ type, x, y, w, h, variant, name?, eff?, fields?, linked?, level?, up?, down? }],
//          paths: [Tile-Index, …] }  – Wege des Ortes; Landstrassen kommen aus der Karte (map.road)

import { BUILDINGS } from '../data/buildings.js';
import { START_EXTRA, START_MIN_EFF } from '../data/balance.js';
import { hash2 } from '../map/noise.js';
import { layoutSettlement, sightSpot } from './settlement.js';
import { checkPlacement, claimFields, fieldEfficiency, nearTiles, tilesAround, passable, groundOk } from './placement.js';
import { findPath } from '../map/pathfind.js';

/**
 * Neuen Ort aus dem Ortskern-Layout und dem Anfangsbestand (places.js → start) anlegen.
 * withStart = false: nur der bestehende Ortskern (bei einer Übernahme).
 */
export function createTown(map, place, withStart = true) {
  const layout = layoutSettlement(map, place);
  const town = {
    placeId: place.id,
    layout: place.settlement?.layout ?? 'dorf',
    buildings: layout.objects.map(({ type, x, y, w, h, variant, name }) => ({ type, x, y, w, h, variant, ...(name ? { name } : {}) })),
    paths: [],
  };
  layout.path.forEach((v, i) => v && !map.road[i] && town.paths.push(i)); // Strassen liefert die Karte

  // Betriebe des Anfangsbestands an guten Stellen nahe beim Ortskern anlegen
  const anchor = map.places.find((p) => p.id === place.id);
  const startBuildings = { ...(withStart ? place.start?.buildings ?? {} : {}) };
  const rules = withStart ? START_EXTRA : [];
  for (const rule of rules) {
    if (!rule.ifBuilt || !town.buildings.some((b) => b.type === rule.ifBuilt)) continue;
    for (const [t, n] of Object.entries(rule.add)) startBuildings[t] = Math.max(startBuildings[t] ?? 0, n);
  }
  const place1 = (type, count) => {
    for (let n = 0; n < count; n++) {
      const idx = indexTown(map, town);
      const spot = bestSpot(map, idx, type, anchor.x, anchor.y, 40, START_MIN_EFF) ?? bestSpot(map, idx, type, anchor.x, anchor.y, 90, START_MIN_EFF);
      if (spot) addBuilding(map, town, type, spot[0], spot[1]);
    }
  };
  for (const [type, count] of Object.entries(startBuildings)) place1(type, count);
  // Ersatz für Startbetriebe ohne Platz (z. B. Markt mit Holzhandel, wo kein Wald ist)
  for (const rule of rules) {
    if (!rule.ifLacking || !startBuildings[rule.ifLacking] || town.buildings.some((b) => b.type === rule.ifLacking)) continue;
    for (const [t, n] of Object.entries(rule.add)) place1(t, Math.max(0, n - town.buildings.filter((b) => b.type === t).length));
  }
  refreshTown(map, town);
  return town;
}

/**
 * Ort auf einer erneuerten Ortskarte neu anlegen (z. B. nach dem Wechsel auf echte swisstopo-Daten):
 * Der Ortskern entsteht neu aus der Karte, alle übrigen Gebäude des alten Stands werden an guten
 * Stellen nahe beim Ort wieder aufgestellt. Liefert { town, lost } (Gebäude ohne Platz).
 */
export function rebuildTown(map, place, old) {
  const town = createTown(map, place, false);
  const core = {};
  for (const b of town.buildings) core[b.type] = (core[b.type] ?? 0) + 1;
  const anchor = map.places.find((p) => p.id === place.id);
  let lost = 0;
  for (const b of old.buildings) {
    if (core[b.type] > 0) {
      core[b.type]--;
      continue;
    }
    const spot = bestSpot(map, indexTown(map, town), b.type, anchor.x, anchor.y, 60);
    if (!spot) {
      lost++;
      continue;
    }
    const { building } = addBuilding(map, town, b.type, spot[0], spot[1]);
    if (b.firewood !== undefined) building.firewood = b.firewood;
  }
  refreshTown(map, town);
  return { town, lost };
}

/**
 * Sehenswürdigkeiten des Ortes (settlement.sights), die im Spielstand noch fehlen, nachträglich
 * aufstellen (ältere Spielstände). true, wenn etwas dazukam.
 */
export function addMissingSights(map, town, place) {
  const missing = (place?.settlement?.sights ?? []).filter((s) => !town.buildings.some((b) => b.type === s.type));
  let added = false;
  for (const sight of missing) {
    const idx = indexTown(map, town);
    const at = (x, y) => map.index(x, y);
    const free = (x, y) => groundOk(map, idx, x, y) && idx.occupied[at(x, y)] < 0 && !idx.path[at(x, y)] && !idx.field[at(x, y)];
    const spot = sightSpot(map, place, sight, free, (x, y) => idx.occupied[at(x, y)] >= 0);
    if (!spot) continue;
    const [w, h] = BUILDINGS[sight.type].size;
    town.buildings.push({ type: sight.type, x: spot[0], y: spot[1], w, h, variant: 0, ...(sight.name ? { name: sight.name } : {}) });
    added = true;
  }
  if (added) refreshTown(map, town);
  return added;
}

function bestSpot(map, idx, type, cx, cy, r, minEff = 0) {
  let best = null;
  let bestScore = -Infinity;
  for (let y = cy - r; y <= cy + r; y++) {
    for (let x = cx - r; x <= cx + r; x++) {
      const p = checkPlacement(map, idx, type, x, y);
      if (!p.ok || (p.eff ?? 1) < minEff) continue;
      const score = p.eff * 10 - Math.hypot(x - cx, y - cy) * 0.25 + hash2(x, y, 17) * 0.1;
      if (score > bestScore) {
        bestScore = score;
        best = [x, y];
      }
    }
  }
  return best;
}

/**
 * Laufzeit-Index: occupied (Gebäude-Index oder -1), path, field (1 = Acker),
 * reach (1 = vom Wegnetz aus über freies, eigenes Land erreichbar).
 */
export function indexTown(map, town) {
  const N = map.width * map.height;
  const idx = {
    home: map.regionIndexOf(town.placeId),
    occupied: new Int32Array(N).fill(-1),
    path: new Uint8Array(N),
    field: new Uint8Array(N),
  };
  town.buildings.forEach((b, id) => {
    for (let j = 0; j < b.h; j++) for (let i = 0; i < b.w; i++) idx.occupied[map.index(b.x + i, b.y + j)] = id;
    for (const f of b.fields ?? []) idx.field[f] = 1;
  });
  for (const i of town.paths) idx.path[i] = 1;
  // Landstrassen der Karte zählen als Wege (ältere Spielstände: nur, wo nichts darauf steht)
  const starts = [...town.paths];
  for (let i = 0; i < N; i++) {
    if (map.road[i] && idx.occupied[i] < 0) {
      idx.path[i] = 1;
      starts.push(i);
    }
  }
  idx.reach = reachable(map, idx, starts);
  return idx;
}

/** Flutfüllung ab den Wegen über begehbares Land (eigenes Gebiet, baubar, unbebaut; Flüsse per Brücke). */
function reachable(map, idx, starts) {
  const W = map.width;
  const reach = new Uint8Array(W * map.height);
  const queue = [];
  for (const i of starts) {
    if (!reach[i]) {
      reach[i] = 1;
      queue.push(i);
    }
  }
  for (let q = 0; q < queue.length; q++) {
    const i = queue[q];
    const x = i % W;
    const y = Math.floor(i / W);
    for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {
      const nx = x + dx;
      const ny = y + dy;
      if (!passable(map, idx, nx, ny)) continue;
      const j = map.index(nx, ny);
      if (reach[j] || idx.occupied[j] >= 0) continue;
      reach[j] = 1;
      queue.push(j);
    }
  }
  return reach;
}

/** Wegnetz: Wege, die mit einer Landstrasse verbunden sind (ohne Landstrasse: alle Wege). */
function network(map, idx) {
  const W = map.width;
  const N = W * map.height;
  const net = new Uint8Array(N);
  const queue = [];
  for (let i = 0; i < N; i++) if (idx.path[i] && map.road[i]) queue.push(i);
  if (!queue.length) for (let i = 0; i < N; i++) if (idx.path[i]) queue.push(i);
  for (const i of queue) net[i] = 1;
  for (let q = 0; q < queue.length; q++) {
    const i = queue[q];
    const x = i % W;
    const y = Math.floor(i / W);
    for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {
      if (!map.inBounds(x + dx, y + dy)) continue;
      const j = i + dy * W + dx;
      if (idx.path[j] && !net[j]) {
        net[j] = 1;
        queue.push(j);
      }
    }
  }
  return net;
}

/** Äcker, Leistung, Weganschluss und Marktnähe aller Gebäude neu berechnen; gibt den neuen Index zurück. */
export function refreshTown(map, town) {
  for (const b of town.buildings) delete b.fields;
  const idx = indexTown(map, town);
  const net = network(map, idx);
  for (const b of town.buildings) {
    b.linked = tilesAround(map, b, 1).some(({ i, d }) => d <= 1 && net[i]);
  }
  for (const b of town.buildings) {
    const def = BUILDINGS[b.type];
    const needs = def.needs ?? {};
    if (needs.fields) {
      b.fields = claimFields(map, idx, b, needs, idx.field);
      for (const f of b.fields) idx.field[f] = 1;
      b.eff = fieldEfficiency(map, needs, b.fields);
    } else if (needs.near) {
      b.eff = Math.min(1, nearTiles(map, b, needs).score / needs.full);
    }
  }
  for (const b of town.buildings) delete b.served; // früher: Wohnraum-Bonus des Marktes, jetzt Wohnstufen
  return idx;
}

// Hausvarianten (src/render/sprites/buildings.js): 0/2 Hütte, 1/3 Haus, 4/5 Bürgerhaus, 6–9 Reihenhäuser.
function houseVariant(map, town, idx, x, y) {
  const h = hash2(x, y, 71);
  if (town.layout === 'stadt') {
    const nb = (dx) => {
      const id = map.inBounds(x + dx, y) ? idx.occupied[map.index(x + dx, y)] : -1;
      return id >= 0 && town.buildings[id].type === 'haus';
    };
    if (nb(-1) || nb(1)) return 7; // Reihenhaus (Aussehen je Stufe: src/core/housing.js)
  }
  const pool = [0, 2]; // neue Häuser beginnen als Hütte mit Strohdach (src/core/housing.js)
  return pool[Math.floor(h * pool.length)];
}

/**
 * Gebäude ohne Prüfung einfügen, an das Wegnetz anschliessen (connect = false: Wege baut der
 * Spieler selbst) und den Ort neu berechnen.
 */
export function addBuilding(map, town, type, x, y, connect = true) {
  const [w, h] = BUILDINGS[type].size;
  let idx = indexTown(map, town);
  const variant = type === 'haus' ? houseVariant(map, town, idx, x, y) : 0;
  const b = { type, x, y, w, h, variant };
  town.buildings.push(b);
  if (connect) {
    idx = indexTown(map, town);
    connectToPaths(map, town, idx, b);
  }
  return { building: b, idx: refreshTown(map, town) };
}

/** Feld für einen Weg: begehbar (eigenes Land oder Fluss als Brücke) und unbebaut. */
export function pathTileOk(map, idx, i) {
  const x = i % map.width;
  const y = Math.floor(i / map.width);
  return passable(map, idx, x, y) && idx.occupied[i] < 0;
}

/**
 * Wegverlauf von a nach b (Tile-Indizes) über begehbares Land; bestehende Wege werden bevorzugt,
 * Flüsse nur auf geraden Brücken gequert. null, wenn es keinen gibt.
 */
export function routePath(map, idx, a, b) {
  if (!pathTileOk(map, idx, a) || !pathTileOk(map, idx, b)) return null;
  const isWater = (i) => map.terrainAt(i % map.width, Math.floor(i / map.width)).water;
  const cost = (i) => (!pathTileOk(map, idx, i) ? Infinity : isWater(i) ? 4 : idx.path[i] ? 0.8 : 1);
  return findPath(map.width, map.height, a, b, cost, 20000, false, isWater);
}

/** Neue Weg-Felder anlegen (Landstrassen und vorhandene Wege bleiben, wie sie sind). */
export function addPaths(map, town, tiles) {
  const have = new Set(town.paths);
  for (const i of tiles) if (!have.has(i) && !map.road[i]) town.paths.push(i);
  return refreshTown(map, town);
}

export function removePath(map, town, i) {
  town.paths = town.paths.filter((k) => k !== i);
  return refreshTown(map, town);
}

export function removeBuilding(map, town, b) {
  town.buildings.splice(town.buildings.indexOf(b), 1);
  return refreshTown(map, town);
}

export function buildingAt(map, town, idx, x, y) {
  if (!map.inBounds(x, y)) return null;
  const id = idx.occupied[map.index(x, y)];
  return id >= 0 ? town.buildings[id] : null;
}

/**
 * Kürzesten Weg vom Gebäude zum bestehenden Wegnetz suchen (Breitensuche über freies,
 * eigenes Land; Flüsse werden auf Brücken gequert) und als Weg anlegen. Die Südseite wird
 * bevorzugt (Eingang).
 */
function connectToPaths(map, town, idx, b, maxCost = 60) {
  const W = map.width;
  const N = W * map.height;
  const border = tilesAround(map, b, 1).filter(({ d }) => d <= 1).map(({ i }) => i);
  border.sort((p, q) => Math.floor(q / W) - Math.floor(p / W)); // Süden zuerst
  if (border.some((i) => idx.path[i])) return;

  // Dijkstra mit Eimern: Land kostet 1, Wasser 5 – Brücken bleiben kurz und laufen gerade
  const isWater = (i) => map.terrainAt(i % W, Math.floor(i / W)).water;
  const step = (i) => (isWater(i) ? 5 : 1);
  const walkable = (i) => passable(map, idx, i % W, Math.floor(i / W)) && idx.occupied[i] < 0;
  const prev = new Int32Array(N).fill(-2);
  const cost = new Float64Array(N).fill(Infinity);
  const buckets = [[]];
  for (const i of border) {
    if (!walkable(i)) continue;
    prev[i] = -1;
    cost[i] = step(i) - 1;
    (buckets[cost[i]] ??= []).push(i);
  }
  for (let c = 0; c < buckets.length && c <= maxCost; c++) {
    for (const i of buckets[c] ?? []) {
      if (cost[i] !== c) continue; // veralteter Eintrag
      const x = i % W;
      const y = Math.floor(i / W);
      for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {
        if (!map.inBounds(x + dx, y + dy)) continue;
        const j = map.index(x + dx, y + dy);
        if (isWater(i) && prev[i] >= 0 && j - i !== i - prev[i]) continue; // auf der Brücke geradeaus
        if (idx.path[j]) {
          // Ziel erreicht: Weg zurückverfolgen
          for (let k = i; k !== -1; k = prev[k]) town.paths.push(k);
          return;
        }
        if (!walkable(j)) continue;
        const nc = c + step(j);
        if (nc >= cost[j]) continue;
        cost[j] = nc;
        prev[j] = i;
        (buckets[nc] ??= []).push(j);
      }
    }
  }
}
