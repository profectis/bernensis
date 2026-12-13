// Rivalen im Kanton (Daten: src/data/rivals.js). Sie werben um fremde Orte, schliessen Burgrechte,
// kaufen dort Rechte und übernehmen die Orte – wie der Spieler, nur nach festen Regeln.
// Der Spieler kann ihnen Orte abwerben (Burgrecht teurer) und ihre Rechte zurückkaufen (teurer).
//
// state.realm.rivals      { rivalId: { target, progress, nextRight, warned } } – nur aktive Rivalen
// state.realm.rivalOwned  { placeId: rivalId }   Orte, die einem Rivalen gehören
// state.realm.rivalAllies { placeId: rivalId }   Burgrecht eines Rivalen
// state.realm.rivalRights { 'ort:recht': rivalId }

import { RIVALS, RIVALRY, RIVALRY_EXTRA, RIVAL_RULES } from '../data/rivals.js';
import { PLACES_BY_ID, cantonOf, placesOf } from '../data/places.js';
import { BURGRECHT } from '../data/balance.js';
import { START_DAY } from './time.js';
import { placeSize, rightsOf, rightPrice, heldRight, isOwned, isAlly, PFUND } from './realm.js';

export const RIVALS_BY_ID = Object.fromEntries(RIVALS.map((r) => [r.id, r]));
const key = (placeId, right) => `${placeId}:${right}`;
const WEEK = 7;

const pace = (state) => (RIVALRY[state.difficulty] ?? RIVALRY.normal).pace;
export const activeRivals = (state) => Object.keys(state.realm.rivals ?? {}).map((id) => RIVALS_BY_ID[id]).filter(Boolean);

/** Beim Spielbeginn (oder in älteren Ständen): Rivalen nach Spielweise mit ihren Stammorten. */
/** Rivalen, die in einem Kanton bei einer Spielweise mitspielen (Reihenfolge in rivals.js). */
export function rivalsFor(canton, mode) {
  const n = (RIVALRY[mode] ?? RIVALRY.normal).count + (RIVALRY_EXTRA[canton] ?? 0);
  return RIVALS.filter((q) => (q.canton ?? 'bern') === canton).slice(0, n);
}

export function initRivals(state) {
  const realm = state.realm;
  realm.rivals = {};
  realm.rivalOwned = {};
  realm.rivalAllies = {};
  realm.rivalRights = {};
  for (const r of rivalsFor(cantonOf(state.playerPlaceId), state.difficulty)) {
    const seats = r.seats.filter((seat) => PLACES_BY_ID[seat] && !isOwned(state, seat));
    if (!seats.length) continue; // Startort des Spielers war sein einziger Sitz
    realm.rivals[r.id] = { target: null, progress: 0, nextRight: null, warned: false };
    for (const seat of seats) {
      realm.rivalOwned[seat] = r.id;
      for (const right of rightsOf(PLACES_BY_ID[seat])) realm.rivalRights[key(seat, right)] = r.id;
    }
  }
}

/**
 * Rivalen ohne eigenen Ort und ohne Burgrecht sind besiegt: Sie verlassen den Kanton, ihre
 * übrigen Rechte fallen an die Herren zurück (zum gewöhnlichen Preis), dazu gibt es Ansehen.
 * Ereignis rivalDefeated { rival }. Wer nie einen Ort hatte (Startort war sein einziger Sitz),
 * verschwindet still.
 */
export function checkDefeats(state) {
  const realm = state.realm;
  const events = [];
  if (!realm.rivals) return events;
  const holds = (id) => Object.values(realm.rivalOwned).includes(id) || Object.values(realm.rivalAllies).includes(id);
  for (const id of Object.keys(realm.rivals)) {
    if (holds(id)) continue;
    delete realm.rivals[id];
    for (const [k, owner] of Object.entries(realm.rivalRights)) if (owner === id) delete realm.rivalRights[k];
    const rival = RIVALS_BY_ID[id];
    if (!rival?.seats.some((s) => s !== state.playerPlaceId)) continue;
    realm.rivalsBeaten = [...(realm.rivalsBeaten ?? []), id];
    if (state.story) state.story.influence = (state.story.influence ?? 0) + RIVAL_RULES.defeatInfluence;
    events.push({ id: 'rivalDefeated', rival: id, left: Object.keys(realm.rivals).length });
  }
  return events;
}

/** Wer hält dieses Recht? Rivalen-id oder null. */
export const rivalRight = (state, placeId, right) => state.realm.rivalRights?.[key(placeId, right)] ?? null;

/** Nötiges Werben eines Rivalen um einen Ort. */
export const courtNeed = (place) =>
  Math.round(((BURGRECHT.influenceBase + BURGRECHT.perSize * placeSize(place)) * RIVAL_RULES.courtFactor) / 10) * 10;

/**
 * Rivale an einem Ort: { rival, kind: 'owned' | 'ally' | 'courting', share } oder null.
 * share: Anteil des Werbens (nur courting).
 */
export function rivalAt(state, placeId) {
  const realm = state.realm;
  if (!realm.rivals) return null;
  if (realm.rivalOwned[placeId]) return { rival: RIVALS_BY_ID[realm.rivalOwned[placeId]], kind: 'owned' };
  if (realm.rivalAllies[placeId]) return { rival: RIVALS_BY_ID[realm.rivalAllies[placeId]], kind: 'ally' };
  for (const [id, r] of Object.entries(realm.rivals)) {
    if (r.target === placeId && r.progress > 0) {
      return { rival: RIVALS_BY_ID[id], kind: 'courting', share: Math.min(1, r.progress / courtNeed(PLACES_BY_ID[placeId])) };
    }
  }
  return null;
}

/** Faktor auf das Burgrecht des Spielers: teurer, wenn ein Rivale den Ort hält oder verbündet ist. */
export function contestFactor(state, placeId) {
  const at = rivalAt(state, placeId);
  return at && at.kind !== 'courting' ? RIVAL_RULES.contestFactor : 1;
}

export const buyBackPrice = (place, right) => Math.round((rightPrice(place, right) * RIVAL_RULES.buyBackFactor) / PFUND) * PFUND;

/** Der Spieler kauft einem Rivalen ein Recht ab (nur mit Burgrecht). */
export function buyBackRight(state, placeId, right) {
  const place = PLACES_BY_ID[placeId];
  const price = buyBackPrice(place, right);
  if (!isAlly(state, placeId) || !rivalRight(state, placeId, right) || state.money < price) return false;
  state.money -= price;
  delete state.realm.rivalRights[key(placeId, right)];
  state.realm.rights[key(placeId, right)] = { held: 'kauf', paid: price };
  return true;
}

/** Der Spieler schliesst ein Burgrecht: Ein Rivale verliert dort sein Bündnis und sein Werben. */
export function releaseToPlayer(state, placeId) {
  const realm = state.realm;
  if (!realm.rivals) return null;
  const lost = realm.rivalAllies[placeId] ?? null;
  delete realm.rivalAllies[placeId];
  for (const r of Object.values(realm.rivals)) {
    if (r.target === placeId) Object.assign(r, { target: null, progress: 0, warned: false });
  }
  return lost;
}

/** Nach einer Übernahme durch den Spieler: Spuren der Rivalen am Ort löschen. */
export function clearRivalPlace(state, placeId) {
  const realm = state.realm;
  if (!realm.rivals) return;
  delete realm.rivalOwned[placeId];
  delete realm.rivalAllies[placeId];
  for (const k of Object.keys(realm.rivalRights)) if (k.startsWith(`${placeId}:`)) delete realm.rivalRights[k];
}

const dist = (a, b) => Math.hypot(a.lv95[0] - b.lv95[0], a.lv95[1] - b.lv95[1]);

/** Weder dem Spieler noch einem Rivalen gehörend oder verbunden. */
function claimable(state, placeId) {
  const realm = state.realm;
  if (isOwned(state, placeId) || isAlly(state, placeId)) return false;
  return !realm.rivalOwned[placeId] && !realm.rivalAllies[placeId];
}

/** Frei für einen neuen Rivalen: dazu noch von keinem umworben. */
const free = (state, placeId) => claimable(state, placeId) && !Object.values(state.realm.rivals).some((r) => r.target === placeId);

/** Nächstes Ziel: der nächste freie Ort zu einem eigenen Ort des Rivalen. */
function pickTarget(state, rivalId, rnd) {
  const realm = state.realm;
  const places = placesOf(cantonOf(state.playerPlaceId));
  const own = places.filter((p) => realm.rivalOwned[p.id] === rivalId || realm.rivalAllies[p.id] === rivalId);
  if (!own.length) return null;
  const options = places.filter((p) => free(state, p.id))
    .map((p) => ({ p, d: Math.min(...own.map((o) => dist(o, p))) * (0.85 + rnd() * 0.3) }))
    .sort((a, b) => a.d - b.d);
  return options[0]?.p.id ?? null;
}

/**
 * Wöchentlich: Rivalen werben, schliessen Burgrechte, kaufen Rechte und übernehmen Orte.
 * Ereignisse: rivalCourting · rivalBurgrecht · rivalRight · rivalTakeover
 * (jeweils { rival, placeId, right? }).
 */
export function rivalsWeek(state, rnd = Math.random) {
  const realm = state.realm;
  const events = [];
  if (!realm.rivals || state.day - START_DAY < RIVAL_RULES.firstWeeks * WEEK) return events;
  const k = pace(state);
  for (const [id, r] of Object.entries(realm.rivals)) {
    // Verbündete Orte: Rechte kaufen, bis der Ort dem Rivalen gehört
    if (r.nextRight === null) r.nextRight = state.day + Math.round((RIVAL_RULES.rightWeeks * WEEK) / k);
    if (state.day >= r.nextRight) {
      r.nextRight = state.day + Math.round((RIVAL_RULES.rightWeeks * WEEK) / k);
      const allies = Object.keys(realm.rivalAllies).filter((p) => realm.rivalAllies[p] === id);
      for (const placeId of allies) {
        const place = PLACES_BY_ID[placeId];
        const open = rightsOf(place).filter((right) => !heldRight(state, placeId, right) && !rivalRight(state, placeId, right));
        if (open.length) {
          const right = open[Math.floor(rnd() * open.length)];
          realm.rivalRights[key(placeId, right)] = id;
          events.push({ id: 'rivalRight', rival: id, placeId, right });
          if (open.length === 1) {
            // letztes Recht: der Ort gehört nun dem Rivalen
            delete realm.rivalAllies[placeId];
            realm.rivalOwned[placeId] = id;
            events.push({ id: 'rivalTakeover', rival: id, placeId });
          }
          break; // ein Recht pro Runde
        }
      }
    }

    // Werben um das nächste Ziel
    if (r.target && !claimable(state, r.target)) Object.assign(r, { target: null, progress: 0, warned: false });
    if (!r.target) {
      r.target = pickTarget(state, id, rnd);
      r.progress = 0;
      r.warned = false;
      if (!r.target) continue;
    }
    const place = PLACES_BY_ID[r.target];
    r.progress += RIVAL_RULES.courtPerWeek * k;
    const need = courtNeed(place);
    if (!r.warned && r.progress >= need * RIVAL_RULES.warnShare) {
      r.warned = true;
      events.push({ id: 'rivalCourting', rival: id, placeId: r.target });
    }
    if (r.progress >= need) {
      realm.rivalAllies[r.target] = id;
      events.push({ id: 'rivalBurgrecht', rival: id, placeId: r.target });
      Object.assign(r, { target: null, progress: 0, warned: false });
    }
  }
  return events;
}
