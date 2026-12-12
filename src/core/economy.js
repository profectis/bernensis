// Wirtschaft des eigenen Ortes: Produktion, Verbrauch und Bevölkerung pro Wochen-Tick.
// Rechnet nur mit dem gespeicherten Zustand (Leistung und Äcker stehen an den Gebäuden),
// läuft also auch, während die Übersichtskarte offen ist.

import { BALANCE, RESOURCES } from '../data/balance.js';
import { BUILDINGS } from '../data/buildings.js';

const zero = () => Object.fromEntries(RESOURCES.map((r) => [r, 0]));

/** Kennzahlen des Ortes (Wohnraum, Arbeit, Produktion und Verbrauch pro Woche). */
export function townStats(state) {
  const pop = state.population;
  let housing = 0;
  let jobs = 0;
  let growthBonus = 0;
  const production = zero();
  const buildings = state.town?.buildings ?? [];

  for (const b of buildings) {
    const def = BUILDINGS[b.type];
    if (def.housing) housing += def.housing + (b.served ?? 0);
    if (def.workers) jobs += def.workers;
    if (def.growth) growthBonus += def.growth;
  }
  const workforce = Math.floor(pop * BALANCE.workforceShare);
  const employment = jobs ? Math.min(1, workforce / jobs) : 1;
  for (const b of buildings) {
    const def = BUILDINGS[b.type];
    if (!def.produces) continue;
    for (const [r, amount] of Object.entries(def.produces)) production[r] += amount * (b.eff ?? 1) * employment;
  }
  const consumption = zero();
  consumption.nahrung = pop * BALANCE.foodPerPerson;
  consumption.holz = pop * BALANCE.woodPerPerson;

  return { housing, jobs, workforce, employment, production, consumption, growthBonus };
}

/** Kann der Spieler sich die Kosten leisten? */
export function canAfford(state, cost = {}) {
  return Object.entries(cost).every(([r, n]) => state.resources[r] >= n);
}

export function pay(state, cost = {}, factor = 1) {
  for (const [r, n] of Object.entries(cost)) state.resources[r] -= Math.round(n * factor);
}

/**
 * Eine Woche weiterrechnen. Gibt Ereignisse zurück: [{ id, ... }] –
 * Texte dazu stehen in src/data/texts.js (TEXT.events).
 */
export function weekTick(state) {
  const events = [];
  const s = townStats(state);
  const res = state.resources;
  const hungry = res.nahrung + s.production.nahrung < s.consumption.nahrung;
  const cold = res.holz + s.production.holz < s.consumption.holz;

  for (const r of RESOURCES) res[r] = Math.max(0, res[r] + s.production[r] - s.consumption[r]);

  const warn = (id, active) => {
    if (active && !state.warnings[id]) events.push({ id });
    state.warnings[id] = active;
  };
  warn('hunger', hungry);
  warn('noWood', cold);

  const free = s.housing - state.population;
  const surplus = s.production.nahrung - s.consumption.nahrung;
  if (hungry) {
    state.population -= Math.max(1, Math.round(state.population * BALANCE.leaveShare));
    state.growthAcc = 0;
  } else if (free < 0) {
    // Zu wenig Wohnraum (z. B. nach dem Abreissen): ein Teil zieht weg
    state.population -= Math.ceil(-free * 0.25);
  } else if (free > 0 && !cold && surplus >= 0 && res.nahrung >= s.consumption.nahrung * BALANCE.foodReserveWeeks) {
    // Zuzug nur, solange die Höfe mehr erzeugen, als gegessen wird
    const rate = (BALANCE.growthBase + Math.min(free, BALANCE.growthFreeHomesMax) * BALANCE.growthPerFreeHome)
      * (1 + s.growthBonus);
    state.growthAcc += rate;
    const n = Math.min(free, Math.floor(state.growthAcc));
    state.growthAcc -= n;
    state.population += n;
  }
  state.population = Math.max(0, state.population);
  warn('full', state.population >= s.housing && s.housing > 0);

  state.week++;
  if (state.week % BALANCE.weeksPerYear === 0) events.push({ id: 'newYear' });
  return events;
}
