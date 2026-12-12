// Spielzustand. Alles hier ist serialisierbar (siehe save.js); Laufzeit-Indizes
// wie Belegungs-Arrays werden daraus abgeleitet und nicht gespeichert.

import { PLACES_BY_ID } from '../data/places.js';

export function createState(placeId) {
  const start = PLACES_BY_ID[placeId].start;
  return {
    week: 0,
    speed: 1, // Index in BALANCE.speeds
    playerPlaceId: placeId,
    ownedPlaceIds: new Set([placeId]),
    resources: { holz: start.holz, stein: start.stein, nahrung: start.nahrung },
    population: start.population,
    growthAcc: 0,
    // Ort des Spielers: wird beim ersten Öffnen der Ortskarte angelegt (src/buildings/town.js)
    town: null,
    warnings: {}, // zuletzt gemeldete Engpässe, damit Meldungen nicht jede Woche erscheinen
  };
}
