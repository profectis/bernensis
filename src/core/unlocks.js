// Freischalten (seit 0.9.0): Gebäude mit `unlock` (src/data/buildings.js) erscheinen erst in der
// Bauleiste, wenn sie gebraucht werden. Freigeschaltet bleibt freigeschaltet (state.unlocked).
// Steht ein Gebäude schon (ältere Stände, übernommene Orte), gilt es als frei.

import { BUILDINGS, BUILD_ORDER } from '../data/buildings.js';
import { LATE_RESOURCES, STAGES } from '../data/balance.js';
import { allBuildings } from './towns.js';
import { stageIndex } from './stages.js';
import { levelOf, isHouse } from './housing.js';
import { isMountain } from '../data/places.js';

export const isUnlocked = (state, type) => !BUILDINGS[type].unlock || Boolean(state?.unlocked?.includes(type));

/** Ressource schon im Spiel (Brot immer, Fleisch/Wolle/Tuch erst mit ihren Gebäuden)? */
export const resourceShown = (state, r) => !LATE_RESOURCES[r] || isUnlocked(state, LATE_RESOURCES[r]) || (state?.resources[r] ?? 0) >= 1;

function met(state, cond, buildings) {
  if (cond.built?.some((t) => buildings.some((b) => b.type === t))) return true;
  if (cond.level !== undefined && buildings.some((b) => isHouse(b) && levelOf(b) >= cond.level)) return true;
  if (cond.population !== undefined && state.population >= cond.population) return true;
  if (cond.stage && stageIndex(state) >= STAGES.findIndex((s) => s.id === cond.stage)) return true;
  if (cond.allies !== undefined && (state.realm?.allies.length ?? 0) + state.ownedPlaceIds.size - 1 >= cond.allies) return true;
  if (cond.fire && (state.stats?.fires ?? 0) > 0) return true;
  if (cond.mountain && [...state.ownedPlaceIds].some((id) => isMountain(id))) return true;
  return false;
}

/** Neu freigeschaltete Gebäude eintragen; gibt ihre Typen zurück. */
export function checkUnlocks(state) {
  state.unlocked ??= [];
  const buildings = allBuildings(state);
  const fresh = [];
  for (const type of BUILD_ORDER) {
    const def = BUILDINGS[type];
    if (!def.unlock || state.unlocked.includes(type)) continue;
    if (buildings.some((b) => b.type === type) || met(state, def.unlock, buildings)) {
      state.unlocked.push(type);
      fresh.push(type);
    }
  }
  return fresh;
}
