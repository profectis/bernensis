// Spielzustand. Alles hier ist serialisierbar (siehe save.js); Laufzeit-Indizes
// wie Belegungs-Arrays werden daraus abgeleitet und nicht gespeichert.

import { PLACES_BY_ID } from '../data/places.js';
import { RESOURCES } from '../data/balance.js';
import { START_DAY } from './time.js';
import { storyState } from '../story/events.js';
import { realmState } from './realm.js';
import { questState } from '../story/quests.js';
import { MONEY, START_STOCK } from '../data/balance.js';

/** Neuer Spielstand; difficulty: Spielweise (DIFFICULTY in balance.js). */
export function createState(placeId, difficulty = 'normal') {
  const start = PLACES_BY_ID[placeId].start;
  return {
    day: START_DAY,
    speed: 1, // Index in BALANCE.speeds
    difficulty,
    stage: null, // Siedlungsstufe (src/core/stages.js); null = beim Spielbeginn bestimmen
    story: storyState(), // gesehene Ereignisse, Ansehen, Merker (src/story/events.js)
    introSeen: false,
    playerPlaceId: placeId,
    ownedPlaceIds: new Set([placeId]),
    resources: Object.fromEntries(RESOURCES.map((r) => [r, start[r] ?? START_STOCK[r] ?? 0])),
    population: start.population,
    growthAcc: 0,
    // Bebaubare Orte des Spielers { placeId: town }; der Startort wird beim Spielbeginn angelegt
    // (src/buildings/town.js), übernommene Orte mit Ortskarte kommen dazu (src/core/realm.js)
    towns: {},
    money: MONEY.start, // Pfennig
    realm: realmState(), // Burgrecht, Rechte, Pfänder
    quests: questState(), // Aufträge und Bitten (src/story/quests.js)
    warnings: {}, // zuletzt gemeldete Engpässe, damit Meldungen nicht dauernd erscheinen
    shortage: {}, // Engpässe der laufenden Woche (hunger, cold)
    stats: { goodWinters: 0, winterTrouble: false, thefts: 0, theftsPrevented: 0, fires: 0 },
    fires: [], // brennende Stellen (nur Darstellung, src/buildings/fire.js)
    unlocked: null, // freigeschaltete Gebäude (src/core/unlocks.js); null = beim Start bestimmen
  };
}
