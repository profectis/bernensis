// Gepflasterte Gassen um die Häuser der höchsten Stufe (PAVING in src/data/housing.js).
// Reine Darstellung: Die Felder werden aus Gebäuden und Wegen berechnet, nichts davon steht im Spielstand.

import { HOUSE_LEVELS, PAVING } from '../data/housing.js';

const TOP = HOUSE_LEVELS.findIndex((l) => l.id === PAVING.level);
// Aussehen der Bürgerhäuser (src/core/housing.js: LOOK, ROW_LOOK) für Orte ohne gespeicherte Stufe
const TOP_VARIANTS = new Set([4, 5, 9]);

export const isTopHouse = (o) => o.type === 'haus' && (o.level !== undefined ? o.level >= TOP : TOP_VARIANTS.has(o.variant));

/**
 * Pflaster eines Ortes: 1 = gepflasterter Weg (Wege bis PAVING.radius Felder um ein Haus der höchsten Stufe).
 * settlement = { objects, path }
 */
export function pavedTiles(map, settlement) {
  const W = map.width;
  const paved = new Uint8Array(W * map.height);
  const { objects, path } = settlement;
  const R = PAVING.radius;
  for (const o of objects) {
    if (!isTopHouse(o)) continue;
    for (let y = o.y - R; y < o.y + o.h + R; y++) {
      for (let x = o.x - R; x < o.x + o.w + R; x++) {
        if (!map.inBounds(x, y)) continue;
        const i = y * W + x;
        if (path[i] && !map.terrainAt(x, y).water) paved[i] = 1;
      }
    }
  }
  return paved;
}
