// Platzierungsregeln: Darf ein Gebäude hier stehen, und wie gut arbeitet es dort?
// Regeln stehen als Daten in src/data/buildings.js (needs). Gründe werden als IDs
// zurückgegeben; die Texte dazu liegen in src/data/texts.js (TEXT.reasons).

import { BUILDINGS } from '../data/buildings.js';

/** Abstand eines Tiles zum Rechteck des Gebäudes (0 = darin oder direkt daneben). */
function distToRect(x, y, r) {
  const dx = Math.max(r.x - x, 0, x - (r.x + r.w - 1));
  const dy = Math.max(r.y - y, 0, y - (r.y + r.h - 1));
  return Math.hypot(dx, dy);
}

/** Alle Tiles im Umkreis radius um das Rechteck (ohne das Rechteck selbst), nach Abstand sortiert. */
export function tilesAround(map, rect, radius) {
  const out = [];
  const R = Math.ceil(radius);
  for (let y = rect.y - R; y < rect.y + rect.h + R; y++) {
    for (let x = rect.x - R; x < rect.x + rect.w + R; x++) {
      if (!map.inBounds(x, y)) continue;
      if (x >= rect.x && y >= rect.y && x < rect.x + rect.w && y < rect.y + rect.h) continue;
      const d = distToRect(x, y, rect);
      if (d <= radius + 0.25) out.push({ i: map.index(x, y), d });
    }
  }
  out.sort((a, b) => a.d - b.d || a.i - b.i);
  return out;
}

/** Kann auf diesem Tile grundsätzlich gebaut werden (eigenes Gebiet, Terrain)? */
export function groundOk(map, idx, x, y) {
  return map.inBounds(x, y) && map.region[map.index(x, y)] === idx.home && map.terrainAt(x, y).buildable;
}

/** Begehbar für Wege: eigenes Gebiet und baubar – oder ein Fluss (Brücke). */
export function passable(map, idx, x, y) {
  if (!map.inBounds(x, y) || map.region[map.index(x, y)] !== idx.home) return false;
  const t = map.terrainAt(x, y);
  return t.buildable || t.id === 'fluss';
}

/** Ertrag eines Acker-Tiles (0 = kein Ackerland). */
const fieldYield = (map, needs, i) => needs.fieldTerrain[map.terrainAt(i % map.width, Math.floor(i / map.width)).id] ?? 0;

/** Freie Tiles, die ein Hof als Äcker nimmt – nahe und ertragreiche zuerst. */
export function claimFields(map, idx, rect, needs, taken) {
  const cand = [];
  for (const { i, d } of tilesAround(map, rect, needs.radius)) {
    const y = fieldYield(map, needs, i);
    if (!y || !groundOk(map, idx, i % map.width, Math.floor(i / map.width))) continue;
    if (idx.occupied[i] >= 0 || idx.path[i] || taken[i]) continue;
    cand.push({ i, cost: d + (1 - y) * 3 });
  }
  cand.sort((a, b) => a.cost - b.cost || a.i - b.i);
  return cand.slice(0, needs.fields).map(({ i }) => i);
}

/** Leistung eines Hofes aus seinen Äckern (0–1). */
export function fieldEfficiency(map, needs, fields) {
  return fields.reduce((sum, i) => sum + fieldYield(map, needs, i), 0) / needs.fields;
}

/** Passende Terrain-Tiles im Umkreis (z. B. Wald für den Holzfäller) und ihre gewichtete Summe. */
export function nearTiles(map, rect, needs) {
  const tiles = [];
  let score = 0;
  for (const { i } of tilesAround(map, rect, needs.radius)) {
    const w = needs.near[map.terrainAt(i % map.width, Math.floor(i / map.width)).id];
    if (!w) continue;
    tiles.push(i);
    score += w;
  }
  return { tiles, score };
}

/**
 * Platzierung prüfen. Ergebnis:
 * { ok, reason, eff (0–1 oder null), area: [Tile-Indizes für die Vorschau], rect }
 */
export function checkPlacement(map, idx, type, x, y) {
  const def = BUILDINGS[type];
  const [w, h] = def.size;
  const rect = { x, y, w, h };
  const needs = def.needs ?? {};
  const result = { ok: false, reason: null, eff: null, area: [], rect };

  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const tx = x + i;
      const ty = y + j;
      if (!map.inBounds(tx, ty) || map.region[map.index(tx, ty)] !== idx.home) return { ...result, reason: 'outside' };
      const t = map.terrainAt(tx, ty);
      if (!t.buildable) return { ...result, reason: t.water ? 'water' : 'terrain' };
      if (needs.terrain && !needs.terrain.includes(t.id)) return { ...result, reason: `terrain_${type}` };
      const k = map.index(tx, ty);
      if (idx.occupied[k] >= 0) return { ...result, reason: 'occupied' };
      if (idx.path[k]) return { ...result, reason: 'path' };
    }
  }

  if (needs.fields) {
    result.area = claimFields(map, idx, rect, needs, idx.field);
    result.eff = fieldEfficiency(map, needs, result.area);
    if (!result.area.length) return { ...result, reason: 'noFields' };
  }
  if (needs.near) {
    const near = nearTiles(map, rect, needs);
    result.area = near.tiles;
    result.eff = Math.min(1, near.score / needs.full);
    if (!result.area.length) return { ...result, reason: `near_${type}` };
  }
  // Erreichbar: mindestens ein Nachbar-Tile hängt über Land am Wegnetz
  const border = tilesAround(map, rect, 1).filter(({ d }) => d <= 1);
  if (idx.reach && !border.some(({ i }) => idx.reach[i])) return { ...result, reason: 'unreachable' };

  if (needs.path) {
    const touches = tilesAround(map, rect, 1).some(({ i, d }) => d <= 1 && idx.path[i]);
    if (!touches) return { ...result, reason: 'needsPath' };
  }
  const range = def.serves?.radius ?? def.guards?.radius ?? def.fire?.radius;
  if (range) result.area = tilesAround(map, rect, range).map(({ i }) => i);
  return { ...result, ok: true };
}
