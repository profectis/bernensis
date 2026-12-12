// Spielzustand. Alles hier ist serialisierbar (siehe save.js); Laufzeit-Indizes
// wie Belegungs-Arrays werden daraus abgeleitet und nicht gespeichert.

import { PLACES_BY_ID } from '../data/places.js';
import { RESOURCES } from '../data/balance.js';
import { START_DAY } from './time.js';

export function createState(placeId) {
  const start = PLACES_BY_ID[placeId].start;
  return {
    day: START_DAY,
    speed: 1, // Index in BALANCE.speeds
    playerPlaceId: placeId,
    ownedPlaceIds: new Set([placeId]),
    resources: Object.fromEntries(RESOURCES.map((r) => [r, start[r] ?? 0])),
    population: start.population,
    growthAcc: 0,
    // Ort des Spielers: wird beim Spielbeginn angelegt (src/buildings/town.js)
    town: null,
    warnings: {}, // zuletzt gemeldete Engpässe, damit Meldungen nicht dauernd erscheinen
    shortage: {}, // Engpässe der laufenden Woche (hunger, cold)
    stats: { goodWinters: 0, winterTrouble: false, thefts: 0, theftsPrevented: 0 },
  };
}
