// Story-Ereignisse: Auswahl am Monatsanfang, Bedingungen und Folgen. Die Ereignisse selbst
// stehen als Daten in src/data/story.js.

import { EVENTS } from '../data/story.js';
import { STORY, DIFFICULTY, RESOURCES } from '../data/balance.js';
import { PLACES_BY_ID, cantonOf } from '../data/places.js';
import { dateOf, DAYS_PER_MONTH, DAYS_PER_YEAR, START_DAY } from '../core/time.js';
import { townStats } from '../core/economy.js';
import { allBuildings } from '../core/towns.js';

/** Story-Teil des Spielzustands. */
export function storyState() {
  return { seen: {}, last: null, influence: 0, flags: {} };
}

export const fillText = (text, state) => text.replaceAll('{ort}', PLACES_BY_ID[state.playerPlaceId].name);

const hasAny = (state, types) => allBuildings(state).some((b) => types.includes(b.type));

function eligible(ev, state, d, stats) {
  if (ev.places && !ev.places.includes(state.playerPlaceId)) return false;
  if (ev.canton && ev.canton !== cantonOf(state.playerPlaceId)) return false;
  const seen = state.story.seen[ev.id];
  if (seen !== undefined && (ev.once || state.day - seen < (ev.cooldownYears ?? 1) * DAYS_PER_YEAR)) return false;
  return whenMet(ev.when, state, d, stats);
}

/** Bedingungen `when` (Ereignisse und Aufträge): alle müssen gelten. */
export function whenMet(w = {}, state, d, stats) {
  if (w.months && !w.months.includes(d.month)) return false;
  if (w.minYear && d.year < w.minYear) return false;
  if (w.minPopulation && state.population < w.minPopulation) return false;
  if (w.maxPopulation && state.population > w.maxPopulation) return false;
  if (w.freeHousing && stats.housing - state.population < w.freeHousing) return false;
  if (w.buildings && !w.buildings.every((g) => hasAny(state, g))) return false;
  if (w.flag && !state.story.flags[w.flag]) return false;
  if (w.notFlag && state.story.flags[w.notFlag]) return false;
  if (w.lacking && hasAny(state, w.lacking)) return false;
  if (w.hasMoney && !hasAny(state, ['markt'])) return false;
  if (w.minThefts && (state.stats.thefts ?? 0) < w.minThefts) return false;
  return true;
}

/** Alle Ereignisse, die jetzt eintreten könnten (für Tests und die Fehlersuche). */
export function eligibleEvents(state) {
  const d = dateOf(state.day);
  const stats = townStats(state, d.month);
  return EVENTS.filter((ev) => eligible(ev, state, d, stats));
}

/** Am Monatsanfang vielleicht ein Ereignis auslösen. Gibt das Ereignis oder null zurück. */
export function storyTick(state, rnd = Math.random) {
  const d = dateOf(state.day);
  if (d.dayOfMonth !== 1) return null;
  const story = state.story;
  if ((state.day - START_DAY) / DAYS_PER_MONTH < STORY.firstMonth) return null;
  if (story.last !== null && state.day - story.last < STORY.minGapMonths * DAYS_PER_MONTH) return null;
  if (rnd() >= STORY.monthlyChance) return null;
  const pool = eligibleEvents(state);
  if (!pool.length) return null;
  const bad = DIFFICULTY[state.difficulty]?.badEvents ?? 1;
  const weights = pool.map((ev) => (ev.weight ?? 1) * (ev.bad ? bad : 1));
  let r = rnd() * weights.reduce((a, b) => a + b, 0);
  let ev = pool[pool.length - 1];
  for (let k = 0; k < pool.length; k++) {
    r -= weights[k];
    if (r < 0) {
      ev = pool[k];
      break;
    }
  }
  story.seen[ev.id] = state.day;
  story.last = state.day;
  return ev;
}

export const canChoose = (state, choice) =>
  Object.entries(choice.cost ?? {}).every(([r, n]) => (r === 'money' ? state.money ?? 0 : state.resources[r]) >= n);

/**
 * Konkrete Folgen einer Wahl (oder eines Ereignisses ohne Wahl) beim jetzigen Stand:
 * { resources: { r: ±n }, population, influence, flag }.
 */
export function resolveEffects(state, effects = {}, cost = {}) {
  const res = {};
  const add = (r, n) => {
    res[r] = (res[r] ?? 0) + n;
  };
  let money = (effects.money ?? 0) - (cost.money ?? 0); // Pfennig
  for (const [r, n] of Object.entries(cost)) if (r !== 'money') add(r, -n);
  for (const [r, n] of Object.entries(effects.resources ?? {})) add(r, n);
  for (const [r, f] of Object.entries(effects.share ?? {})) add(r, Math.round(state.resources[r] * f));
  for (const [type, gains] of Object.entries(effects.perBuilding ?? {})) {
    const k = allBuildings(state).filter((b) => b.type === type).length;
    for (const [r, n] of Object.entries(gains)) add(r, n * k);
  }
  let population = effects.population ?? 0;
  const f = effects.populationShare;
  if (f && state.population > 0) population += Math.sign(f) * Math.max(1, Math.round(Math.abs(f) * state.population));
  const resources = {};
  for (const r of RESOURCES) {
    if (!res[r]) continue;
    resources[r] = Math.max(-Math.floor(state.resources[r]), res[r]); // nicht mehr verlieren, als da ist
    if (!resources[r]) delete resources[r];
  }
  if (money < 0) money = Math.max(money, -Math.floor(state.money ?? 0));
  return { resources, population, money, influence: effects.influence ?? 0, flag: effects.flag ?? null };
}

export function applyEffects(state, delta) {
  for (const [r, n] of Object.entries(delta.resources)) state.resources[r] = Math.max(0, state.resources[r] + n);
  state.population = Math.max(0, state.population + delta.population);
  if (delta.money) state.money = Math.max(0, (state.money ?? 0) + delta.money);
  state.story.influence += delta.influence;
  if (delta.flag) state.story.flags[delta.flag] = true;
}
