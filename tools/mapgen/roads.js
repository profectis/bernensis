// Strassennetz auf einer Karte anlegen: Abschnitte suchen, zusammenführen und aufräumen.
//
// 1. Jeder Abschnitt (a → b) wird per A* gesucht. Vorhandene Strassen sind billig (sie werden
//    mitbenutzt), Felder direkt daneben teuer – so entstehen keine Parallelspuren. Brücken laufen
//    gerade über den Fluss, Seen bleiben gesperrt.
// 2. Aufräumen: Für jeden Abschnitt den kürzesten Weg im Netz suchen und nur behalten, was
//    gebraucht wird (keine Stummel, keine Umwege). 2×2-Klumpen werden ausgedünnt.
// 3. Kleine Ringe (eingeschlossene Flächen unter faceMax Tiles) werden aufgelöst: Die Seite, die
//    nicht zur wichtigeren Strasse gehört, wird verteuert und das Aufräumen wiederholt.
// 4. Stummel entfernen: Sackgassen enden nur an Orten (ends) oder am Kartenrand.

import { findPath, staircase } from '../../src/map/pathfind.js';

const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const N8 = [...N4, [1, 1], [1, -1], [-1, 1], [-1, -1]];

/**
 * base: Kosten je Tile (Infinity = gesperrt), water: Uint8Array (1 = nur auf geraden Brücken),
 * segments: [{ a, b, index }] (Tile-Indizes, index = Strassen-Nummer ab 1; Reihenfolge = Wichtigkeit).
 * Liefert die Strassen-Ebene (Strassen-Nummer je Tile, 0 = keine).
 */
export function layNetwork({ width, height, base, water, segments, ends = new Set(), merge = 0.3, near = 1.5, faceMax = 40 }) {
  const N = width * height;
  const isWater = (i) => water[i] === 1;

  // 1. Abschnitte suchen
  const road = new Uint8Array(N);
  const nearby = new Uint8Array(N);
  const mark = (i, index) => {
    if (!road[i]) road[i] = index;
    const x = i % width;
    const y = Math.floor(i / width);
    for (const [dx, dy] of N8) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx >= 0 && ny >= 0 && nx < width && ny < height) nearby[ny * width + nx] = 1;
    }
  };
  const live = [];
  for (const seg of segments) {
    if (seg.a === seg.b) continue;
    const cost = (i) => (road[i] ? merge : base[i] + (nearby[i] ? near : 0));
    const found = findPath(width, height, seg.a, seg.b, cost, N, true, isWater);
    if (!found) continue;
    for (const i of staircase(width, found, (i) => (isWater(i) ? Infinity : cost(i)))) mark(i, seg.index);
    live.push(seg);
  }

  // 2./3. Aufräumen, kleine Ringe auflösen
  const extra = new Float32Array(N);
  const terminals = new Set(live.flatMap((s) => [s.a, s.b]));
  let kept = null;
  for (let round = 0; round < 6; round++) {
    const { net, order } = prune(road, live, width, height, isWater, extra);
    thin(net, order, width, height, isWater, terminals);
    kept = net;
    const faces = smallFaces(net, width, height, faceMax);
    if (!faces.length) break;
    for (const face of faces) penalizeMinorSide(face, net, order, width, height, extra);
  }
  trimSpurs(kept, width, height, ends);
  return kept;
}

/** Sackgassen abtragen, die weder an einem Ort noch am Kartenrand enden. */
function trimSpurs(net, width, height, ends) {
  const degree = (i) => {
    const x = i % width;
    const y = Math.floor(i / width);
    let d = 0;
    for (const [dx, dy] of N4) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx >= 0 && ny >= 0 && nx < width && ny < height && net[ny * width + nx]) d++;
    }
    return d;
  };
  const fixed = (i) => {
    const x = i % width;
    const y = Math.floor(i / width);
    return ends.has(i) || x === 0 || y === 0 || x === width - 1 || y === height - 1;
  };
  let queue = [];
  for (let i = 0; i < net.length; i++) if (net[i] && !fixed(i) && degree(i) <= 1) queue.push(i);
  while (queue.length) {
    const next = [];
    for (const i of queue) {
      if (!net[i] || fixed(i) || degree(i) > 1) continue;
      net[i] = 0;
      const x = i % width;
      const y = Math.floor(i / width);
      for (const [dx, dy] of N4) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx >= 0 && ny >= 0 && nx < width && ny < height && net[ny * width + nx]) next.push(ny * width + nx);
      }
    }
    queue = next;
  }
}

/** Je Abschnitt den kürzesten Weg im Netz behalten; order[i] = erster Abschnitt, der i nutzt. */
function prune(road, segments, width, height, isWater, extra) {
  const N = width * height;
  const net = new Uint8Array(N);
  const order = new Int32Array(N).fill(-1);
  segments.forEach((seg, k) => {
    const cost = (i) => (road[i] ? (net[i] ? 0.4 : 1) + extra[i] : Infinity);
    const p = findPath(width, height, seg.a, seg.b, cost, N, false, isWater);
    if (!p) return;
    for (const i of p) {
      if (net[i]) continue;
      net[i] = seg.index;
      order[i] = k;
    }
  });
  return { net, order };
}

/** 2×2-Klumpen ausdünnen, ohne das Netz zu trennen. */
function thin(net, order, width, height, isWater, terminals) {
  const at = (x, y) => x >= 0 && y >= 0 && x < width && y < height && net[y * width + x] > 0;
  let changed = true;
  while (changed) {
    changed = false;
    for (let i = 0; i < net.length; i++) {
      if (!net[i] || terminals.has(i) || isWater(i)) continue;
      const x = i % width;
      const y = Math.floor(i / width);
      const block = [[0, 0], [-1, 0], [0, -1], [-1, -1]].some(([ox, oy]) =>
        at(x + ox, y + oy) && at(x + ox + 1, y + oy) && at(x + ox, y + oy + 1) && at(x + ox + 1, y + oy + 1));
      if (!block || !locallyConnected(at, x, y)) continue;
      net[i] = 0;
      order[i] = -1;
      changed = true;
    }
  }
}

/** Bleiben die Wege rund um (x, y) ohne dieses Feld im 3×3-Fenster verbunden? */
function locallyConnected(at, x, y) {
  const ring = [];
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && at(x + dx, y + dy)) ring.push([dx, dy]);
  const targets = N4.filter(([dx, dy]) => at(x + dx, y + dy));
  if (!targets.length) return true;
  const key = ([dx, dy]) => `${dx},${dy}`;
  const inRing = new Set(ring.map(key));
  const seen = new Set([key(targets[0])]);
  const queue = [targets[0]];
  while (queue.length) {
    const [cx, cy] = queue.pop();
    for (const [dx, dy] of N4) {
      const n = [cx + dx, cy + dy];
      const k = key(n);
      if (inRing.has(k) && !seen.has(k)) {
        seen.add(k);
        queue.push(n);
      }
    }
  }
  return targets.every((t) => seen.has(key(t)));
}

/** Eingeschlossene Flächen (4-verbunden, ohne Kartenrand) mit weniger als max Tiles. */
function smallFaces(net, width, height, max) {
  const N = width * height;
  const label = new Int32Array(N).fill(-1);
  const faces = [];
  for (let s = 0; s < N; s++) {
    if (net[s] || label[s] >= 0) continue;
    const tiles = [s];
    label[s] = s;
    let open = false;
    for (let q = 0; q < tiles.length; q++) {
      const i = tiles[q];
      const x = i % width;
      const y = Math.floor(i / width);
      if (x === 0 || y === 0 || x === width - 1 || y === height - 1) open = true;
      for (const [dx, dy] of N4) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
        const j = ny * width + nx;
        if (net[j] || label[j] >= 0) continue;
        label[j] = s;
        tiles.push(j);
      }
    }
    if (!open && tiles.length < max) faces.push(tiles);
  }
  return faces;
}

/** Rand eines kleinen Rings: die Felder, die nicht zur wichtigsten Strasse daran gehören, verteuern. */
function penalizeMinorSide(face, net, order, width, height, extra) {
  const rim = new Set();
  for (const i of face) {
    const x = i % width;
    const y = Math.floor(i / width);
    for (const [dx, dy] of N8) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
      const j = ny * width + nx;
      if (net[j]) rim.add(j);
    }
  }
  const main = Math.min(...[...rim].map((j) => order[j]).filter((o) => o >= 0));
  for (const j of rim) if (order[j] !== main) extra[j] += 4;
}

/** Strassen als Graph: Ketten von Knoten (Enden, Abzweigungen, Pflicht-Tiles) zu Knoten. */
export function roadChains(net, width, height, keep = new Set()) {
  const N = width * height;
  const nbrs = (i) => {
    const x = i % width;
    const y = Math.floor(i / width);
    const out = [];
    for (const [dx, dy] of N4) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx >= 0 && ny >= 0 && nx < width && ny < height && net[ny * width + nx]) out.push(ny * width + nx);
    }
    return out;
  };
  const isNode = (i) => keep.has(i) || nbrs(i).length !== 2;
  const used = new Set();
  const edgeKey = (a, b) => (a < b ? `${a}:${b}` : `${b}:${a}`);
  const chains = [];
  const walkFrom = (start, next) => {
    const tiles = [start];
    let prev = start;
    let cur = next;
    used.add(edgeKey(prev, cur));
    while (true) {
      tiles.push(cur);
      if (isNode(cur) || cur === start) break;
      const nxt = nbrs(cur).find((j) => j !== prev);
      if (nxt === undefined || used.has(edgeKey(cur, nxt))) break;
      used.add(edgeKey(cur, nxt));
      prev = cur;
      cur = nxt;
    }
    chains.push(tiles);
  };
  for (let i = 0; i < N; i++) {
    if (!net[i] || !isNode(i)) continue;
    for (const j of nbrs(i)) if (!used.has(edgeKey(i, j))) walkFrom(i, j);
  }
  // reine Ringe ohne Knoten
  for (let i = 0; i < N; i++) {
    if (!net[i]) continue;
    for (const j of nbrs(i)) if (!used.has(edgeKey(i, j))) walkFrom(i, j);
  }
  return chains;
}
