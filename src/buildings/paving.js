// Gepflasterte Gassen um die Häuser der höchsten Stufe (PAVING in src/data/housing.js).
// Reine Darstellung: Die Felder werden aus Gebäuden und Wegen berechnet, nichts davon steht im Spielstand.

import { HOUSE_LEVELS, PAVING } from '../data/housing.js';

const TOP = HOUSE_LEVELS.findIndex((l) => l.id === PAVING.level);
// Aussehen der Bürgerhäuser (src/core/housing.js: LOOK, ROW_LOOK) für Orte ohne gespeicherte Stufe
const TOP_VARIANTS = new Set([4, 5, 9]);

export const isTopHouse = (o) => o.type === 'haus' && (o.level !== undefined ? o.level >= TOP : TOP_VARIANTS.has(o.variant));

/**
 * Pflaster eines Ortes: 0 = nichts, 1 = gepflasterter Weg, 2 = gepflastertes Feld zwischen Haus und Gasse,
 * 3 = Grund unter dem Haus selbst (das Haus-Bild füllt sein Feld nicht ganz: so liegt die Gasse an der Wand).
 * settlement = { objects, occupied, path, field? }
 */
export function pavedTiles(map, settlement) {
  const W = map.width;
  const N = W * map.height;
  const paved = new Uint8Array(N);
  const { objects, occupied, path, field } = settlement;
  const free = (x, y) => {
    if (!map.inBounds(x, y)) return false;
    const i = y * W + x;
    const t = map.terrainAt(x, y);
    return occupied[i] < 0 && !path[i] && !field?.[i] && t.buildable && !t.water;
  };
  const R = PAVING.radius;
  const houses = objects.filter(isTopHouse);
  for (const o of houses) {
    for (let y = o.y - R; y < o.y + o.h + R; y++) {
      for (let x = o.x - R; x < o.x + o.w + R; x++) {
        if (!map.inBounds(x, y)) continue;
        const i = y * W + x;
        if (path[i] && !map.terrainAt(x, y).water) paved[i] = 1;
      }
    }
  }
  // Lücke von einem Feld zwischen Hauswand und gepflasterter Gasse schliessen
  for (const o of houses) {
    const sides = [];
    for (let k = 0; k < o.w; k++) sides.push([o.x + k, o.y - 1, 0, -1], [o.x + k, o.y + o.h, 0, 1]);
    for (let k = 0; k < o.h; k++) sides.push([o.x - 1, o.y + k, -1, 0], [o.x + o.w, o.y + k, 1, 0]);
    for (const [x, y, dx, dy] of sides) {
      if (!free(x, y) || !map.inBounds(x + dx, y + dy)) continue;
      if (paved[(y + dy) * W + x + dx] === 1) paved[y * W + x] = 2;
    }
  }
  // Grund unter den Häusern, die an Pflaster grenzen
  for (const o of houses) {
    const touches = [];
    for (let k = 0; k < o.w; k++) touches.push([o.x + k, o.y - 1], [o.x + k, o.y + o.h]);
    for (let k = 0; k < o.h; k++) touches.push([o.x - 1, o.y + k], [o.x + o.w, o.y + k]);
    if (!touches.some(([x, y]) => map.inBounds(x, y) && paved[y * W + x])) continue;
    for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) paved[(o.y + j) * W + o.x + i] = 3;
  }
  return paved;
}
