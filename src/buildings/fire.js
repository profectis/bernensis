// Brände (seit 0.9.0): Jede Woche kann in jedem eigenen Ort ein Feuer ausbrechen – je mehr
// Strohdächer, Backöfen und Gebäude, desto eher. Feuerwachen (fire in buildings.js) löschen im
// Umkreis, ein Brunnen hilft ein wenig. Sonst brennt das Gebäude ab und das Feuer springt auf
// Nachbarn über. Zahlen in FIRE (balance.js); die Abdeckung wird aus den Positionen berechnet.
//
// state.fires: [{ placeId, x, y, w, h, until }] – nur für die Flammen auf der Karte
// state.stats.fires: Brände bisher (schaltet die Feuerwache frei)

import { FIRE, RESOURCES, DIFFICULTY } from '../data/balance.js';
import { BUILDINGS } from '../data/buildings.js';
import { START_DAY } from '../core/time.js';
import { levelOf, isHouse } from '../core/housing.js';

const center = (b) => [b.x + b.w / 2, b.y + b.h / 2];
const dist = (a, b) => {
  const [ax, ay] = center(a);
  const [bx, by] = center(b);
  return Math.hypot(ax - bx, ay - by);
};

/** Brandlast eines Gebäudes (0 = brennt nicht: Steinbauten des Anfangsbestands, Brunnen). */
export function fireRisk(b) {
  const def = BUILDINGS[b.type];
  if (!def?.cost || !def.cost.holz) return 0;
  if (isHouse(b)) return FIRE.risk.roof[levelOf(b)] ?? FIRE.risk.other;
  return FIRE.risk[b.type] ?? FIRE.risk.other;
}

export const firewatchesOf = (buildings) => buildings.filter((b) => BUILDINGS[b.type].fire);
export const fireCovered = (b, buildings) =>
  firewatchesOf(buildings).some((f) => dist(b, f) <= BUILDINGS[f.type].fire.radius + 0.5);

/** Anteil der Brandlast eines Ortes im Umkreis einer Feuerwache (0–1). */
export function fireCoverage(buildings) {
  let all = 0;
  let safe = 0;
  for (const b of buildings) {
    const r = fireRisk(b);
    all += r;
    if (r && fireCovered(b, buildings)) safe += r;
  }
  return all ? safe / all : 1;
}

/** Wahrscheinlichkeit pro Woche, dass es in diesem Ort brennt. */
export function fireChance(state, buildings) {
  const load = buildings.reduce((s, b) => s + fireRisk(b), 0);
  const factor = DIFFICULTY[state.difficulty]?.badEvents ?? 1;
  return FIRE.weekly * Math.min(FIRE.loadMax, load / FIRE.loadRef) * factor;
}

/** Wird das Feuer an b gelöscht? */
function stopped(b, buildings, employment, rnd) {
  if (fireCovered(b, buildings) && rnd() < FIRE.stopChance * employment) return 'feuerwache';
  const well = buildings.some((o) => o.type === 'brunnen' && dist(o, b) <= FIRE.wellRadius + 0.5);
  if (well && rnd() < FIRE.wellChance) return 'brunnen';
  return null;
}

/**
 * Wöchentlicher Wurf für alle eigenen Orte. stats: townStats (Lagerplatz). Ereignisse:
 * { id: 'fire', placeId, burned: [type], by } – by: wer gelöscht hat (nur wenn nichts verbrannte)
 */
export function fireWeek(state, stats, rnd = Math.random) {
  const events = [];
  if (state.day - START_DAY < FIRE.firstWeeks * 7) return events;
  state.fires = (state.fires ?? []).filter((f) => f.until > state.day);
  for (const [placeId, town] of Object.entries(state.towns ?? {})) {
    const buildings = town.buildings;
    if (rnd() >= fireChance(state, buildings)) continue;
    const total = buildings.reduce((s, b) => s + fireRisk(b), 0);
    let pick = rnd() * total;
    const first = buildings.find((b) => (pick -= fireRisk(b)) < 0);
    if (!first) continue;
    state.stats.fires = (state.stats.fires ?? 0) + 1;
    const by = stopped(first, buildings, stats.employment, rnd);
    if (by) {
      events.push({ id: 'fire', placeId, burned: [], by, type: first.type });
      continue;
    }
    // Das Feuer springt über, solange es nicht gelöscht wird
    const burned = [first];
    for (let k = 0; k < burned.length && burned.length < FIRE.maxBuildings; k++) {
      for (const n of buildings) {
        if (burned.length >= FIRE.maxBuildings) break;
        if (burned.includes(n) || !fireRisk(n) || dist(n, burned[k]) > FIRE.spreadRadius + (n.w + n.h) / 4) continue;
        if (rnd() < FIRE.spread * fireRisk(n) && !stopped(n, buildings, stats.employment, rnd)) burned.push(n);
      }
    }
    // Verbrannte Lagerhäuser nehmen ihren Teil der Vorräte mit
    for (const b of burned) {
      const store = BUILDINGS[b.type].storage;
      if (!store) continue;
      for (const r of RESOURCES) state.resources[r] -= state.resources[r] * Math.min(1, store / stats.capacity);
    }
    town.buildings = buildings.filter((b) => !burned.includes(b));
    for (const b of burned) state.fires.push({ placeId, x: b.x, y: b.y, w: b.w, h: b.h, until: state.day + FIRE.burnDays });
    events.push({ id: 'fire', placeId, burned: burned.map((b) => b.type) });
  }
  return events;
}
