// Aufträge und Bitten (Daten: src/data/quests.js). Angebot am Monatsanfang, Fortschritt und
// Fristen wöchentlich, Abgabe von Lieferungen per Knopf.
//
// state.quests = { active: [{ id, start, due, amounts, base }], seen: { id: Tag }, last, done, failed }
//   amounts: Liefermengen bzw. Ziel beim Annehmen (mit der Einwohnerzahl gewachsen)
//   base:    Stand beim Annehmen (Gebäude, Einwohner, Häuser) für build/population/houses

import { QUESTS, QUEST_RULES } from '../data/quests.js';
import { dateOf, DAYS_PER_MONTH, DAYS_PER_YEAR, START_DAY } from '../core/time.js';
import { townStats } from '../core/economy.js';
import { allBuildings, townList } from '../core/towns.js';
import { isHouse, levelOf } from '../core/housing.js';
import { whenMet, resolveEffects, applyEffects } from './events.js';
import { cantonOf } from '../data/places.js';

export const QUESTS_BY_ID = Object.fromEntries(QUESTS.map((q) => [q.id, q]));

export function questState() {
  return { active: [], seen: {}, last: null, done: 0, failed: 0 };
}

const round5 = (n) => Math.max(5, Math.round(n / 5) * 5);
const scale = (state, q) => (q.fixed ? 1 : 1 + state.population * QUEST_RULES.scalePerPerson);

const countType = (state, type) => allBuildings(state).filter((b) => b.type === type).length;
const housesAtLeast = (state, level) =>
  townList(state).reduce((n, t) => n + t.buildings.filter((b) => isHouse(b) && levelOf(b) >= level).length, 0);

/** Lohn mit der Einwohnerzahl (nur Münzen und Rohstoffe wachsen mit). */
export function rewardOf(state, q, k = scale(state, q)) {
  const r = { ...q.reward };
  if (r.money) r.money = Math.max(12, Math.round((r.money * k) / 12) * 12); // ganze Schilling
  if (r.resources) r.resources = Object.fromEntries(Object.entries(r.resources).map(([res, n]) => [res, round5(n * k)]));
  return r;
}

/** Ziel konkret für den jetzigen Stand: { amounts, base }. */
function concreteGoal(state, q) {
  const g = q.goal;
  const k = scale(state, q);
  if (g.deliver) {
    return { amounts: Object.fromEntries(Object.entries(g.deliver).map(([r, n]) => [r, r === 'money' ? Math.round(n * k) : round5(n * k)])) };
  }
  if (g.build) return { amounts: { ...g.build }, base: Object.fromEntries(Object.keys(g.build).map((t) => [t, countType(state, t)])) };
  if (g.population) return { amounts: { population: g.population }, base: { population: state.population } };
  if (g.houses) return { amounts: { houses: g.houses.count }, base: { houses: housesAtLeast(state, g.houses.level) } };
  return { amounts: {} };
}

/**
 * Stand eines laufenden Auftrags: [{ key, have, need }] und ob er erfüllt ist.
 * Bei Lieferungen ist `have` der Vorrat (abgegeben wird erst per Knopf).
 */
export function progressOf(state, a) {
  const q = QUESTS_BY_ID[a.id];
  const g = q.goal;
  const parts = [];
  if (g.deliver) {
    for (const [r, need] of Object.entries(a.amounts)) {
      const have = r === 'money' ? state.money ?? 0 : state.resources[r] ?? 0;
      parts.push({ key: r, have: Math.floor(have), need });
    }
  } else if (g.build) {
    for (const [t, need] of Object.entries(a.amounts)) parts.push({ key: t, have: Math.max(0, countType(state, t) - a.base[t]), need });
  } else if (g.population) {
    parts.push({ key: 'population', have: Math.max(0, state.population - a.base.population), need: a.amounts.population });
  } else if (g.houses) {
    parts.push({ key: 'houses', level: g.houses.level, have: Math.max(0, housesAtLeast(state, g.houses.level) - a.base.houses), need: a.amounts.houses });
  }
  return { parts, ready: parts.every((p) => p.have >= p.need), deliver: Boolean(g.deliver) };
}

/** Angebot mit allem, was der Dialog braucht: { quest, amounts, base, reward, months }. */
function offerOf(state, q) {
  return { quest: q, ...concreteGoal(state, q), reward: rewardOf(state, q), months: q.months };
}

/** Alle Aufträge, die jetzt angeboten werden könnten (für Tests). */
export function eligibleQuests(state) {
  const d = dateOf(state.day);
  const stats = townStats(state, d.month);
  const qs = state.quests;
  return QUESTS.filter((q) => {
    if (q.places && !q.places.includes(state.playerPlaceId)) return false;
    if (q.canton && q.canton !== cantonOf(state.playerPlaceId)) return false;
    if (qs.active.some((a) => a.id === q.id)) return false;
    const seen = qs.seen[q.id];
    if (seen !== undefined && (q.once || state.day - seen < (q.cooldownYears ?? 1) * DAYS_PER_YEAR)) return false;
    return whenMet(q.when, state, d, stats);
  });
}

/** Am Monatsanfang vielleicht einen Auftrag anbieten. Gibt das Angebot oder null zurück. */
export function questTick(state, rnd = Math.random) {
  const d = dateOf(state.day);
  if (d.dayOfMonth !== 1) return null;
  const qs = state.quests;
  if (qs.active.length >= QUEST_RULES.maxActive) return null;
  if ((state.day - START_DAY) / DAYS_PER_MONTH < QUEST_RULES.firstMonth) return null;
  if (qs.last !== null && state.day - qs.last < QUEST_RULES.gapMonths * DAYS_PER_MONTH) return null;
  if (rnd() >= QUEST_RULES.monthlyChance) return null;
  const pool = eligibleQuests(state);
  if (!pool.length) return null;
  let r = rnd() * pool.reduce((s, q) => s + (q.weight ?? 1), 0);
  let q = pool[pool.length - 1];
  for (const c of pool) {
    r -= c.weight ?? 1;
    if (r < 0) {
      q = c;
      break;
    }
  }
  qs.seen[q.id] = state.day;
  qs.last = state.day;
  return offerOf(state, q);
}

/** Ein Angebot für die Fehlersuche, ohne Bedingungen: bernensis.showQuest('rat_brunnen'). */
export const forceOffer = (state, id) => offerOf(state, QUESTS_BY_ID[id]);

export function acceptQuest(state, offer) {
  state.quests.active.push({
    id: offer.quest.id,
    start: state.day,
    due: state.day + offer.months * DAYS_PER_MONTH,
    amounts: offer.amounts,
    ...(offer.base ? { base: offer.base } : {}),
    reward: offer.reward,
  });
}

/** Ablehnen: kostet etwas Ansehen. Gibt die Folgen zurück. */
export function refuseQuest(state, offer) {
  const delta = resolveEffects(state, { influence: QUEST_RULES.refuseInfluence, ...offer.quest.refuse });
  applyEffects(state, delta);
  return delta;
}

function finish(state, a) {
  state.quests.active = state.quests.active.filter((x) => x !== a);
  state.quests.done++;
  const delta = resolveEffects(state, a.reward);
  applyEffects(state, delta);
  return { id: 'questDone', quest: QUESTS_BY_ID[a.id], delta };
}

/** Lieferung abgeben (Knopf). Gibt das Ereignis zurück oder null, wenn noch etwas fehlt. */
export function deliverQuest(state, a) {
  if (!progressOf(state, a).ready) return null;
  for (const [r, n] of Object.entries(a.amounts)) {
    if (r === 'money') state.money -= n;
    else state.resources[r] -= n;
  }
  return finish(state, a);
}

/**
 * Wöchentlich: erfüllte Bau-, Einwohner- und Häuser-Aufträge abschliessen, verpasste Fristen
 * ahnden. Gibt Ereignisse zurück: questDone { quest, delta } · questFailed { quest, delta }.
 */
export function questWeek(state) {
  const events = [];
  for (const a of [...state.quests.active]) {
    const p = progressOf(state, a);
    if (!p.deliver && p.ready) {
      events.push(finish(state, a));
    } else if (state.day >= a.due) {
      const q = QUESTS_BY_ID[a.id];
      state.quests.active = state.quests.active.filter((x) => x !== a);
      state.quests.failed++;
      const delta = resolveEffects(state, { influence: QUEST_RULES.failInfluence, ...q.penalty });
      applyEffects(state, delta);
      events.push({ id: 'questFailed', quest: q, delta });
    }
  }
  return events;
}
