// Verwaltung und Treue (seit 0.9.0): Übernommene Orte brauchen Vögte (kosten Münzen) und bleiben
// nur treu, wenn die Abgaben tragbar sind, die Verwaltung nicht überlastet ist und es dem Land gut
// geht. Untreue Orte bringen weniger, ganz untreue sagen sich los. Zahlen: ADMIN, LOYALTY, TAXES
// (balance.js).
//
// state.realm.loyalty { placeId: 0–100 } · state.realm.taxes 'milde' | 'ueblich' | 'streng'
// state.realm.feasts  { placeId: Tag des letzten Festes } · state.realm.lastAdmin { cost, paid }

import { ADMIN, LOYALTY, TAXES } from '../data/balance.js';
import { BUILDINGS } from '../data/buildings.js';
import { PLACES_BY_ID } from '../data/places.js';
import { allBuildings } from './towns.js';
import { placeSize, rightsOf, PFUND } from './realm.js';
import { activeRivals, RIVALS_BY_ID } from './rivals.js';

const key = (placeId, right) => `${placeId}:${right}`;
const km = (a, b) => Math.hypot(a.lv95[0] - b.lv95[0], a.lv95[1] - b.lv95[1]) / 1000;

export const taxesOf = (state) => TAXES[state.realm?.taxes] ? state.realm.taxes : 'ueblich';
export const taxIncome = (state) => TAXES[taxesOf(state)].income;

/** Übernommene Orte ausser dem Startort (die einen Vogt brauchen). */
export const governedPlaces = (state) =>
  [...state.ownedPlaceIds].filter((id) => id !== state.playerPlaceId && PLACES_BY_ID[id]);

/** Wie viele Orte die Verwaltung tragen kann: Startort plus Kanzleien. */
export function adminCapacity(state) {
  const chanceries = allBuildings(state).filter((b) => BUILDINGS[b.type].chancery).length;
  return ADMIN.base + chanceries * ADMIN.perChancery;
}

/** Kosten der Vögte pro Woche in Pfennig. */
export function adminCost(state) {
  const places = governedPlaces(state);
  const k = 1 + places.length / ADMIN.scale;
  return places.reduce((s, id) => s + ADMIN.vogt * placeSize(PLACES_BY_ID[id]) * k, 0);
}

export const loyaltyOf = (state, placeId) => state.realm?.loyalty?.[placeId] ?? LOYALTY.initial;

/** Hat der Ort eigene Leute (Ortskarte bebaut)? Solche Orte sagen sich nicht los. */
const hasTown = (state, placeId) => Boolean(state.towns?.[placeId]);

/** Ziel der Treue eines Ortes mit seinen Teilen (für Tooltips). */
export function loyaltyTarget(state, placeId) {
  const place = PLACES_BY_ID[placeId];
  const towns = Object.keys(state.towns ?? {}).map((id) => PLACES_BY_ID[id]).filter(Boolean);
  const dist = towns.length ? Math.min(...towns.map((t) => km(t, place))) : 0;
  const over = Math.max(0, governedPlaces(state).length - adminCapacity(state));
  const parts = {
    grund: LOYALTY.base,
    abgaben: TAXES[taxesOf(state)].loyalty,
    weg: -Math.round(Math.max(0, dist - LOYALTY.freeKm) * LOYALTY.perKm),
    verwaltung: -Math.min(ADMIN.overloadMax, over * ADMIN.overload),
    not: state.warnings?.hunger || state.warnings?.cold ? -LOYALTY.need : 0,
    leute: hasTown(state, placeId) ? LOYALTY.ownPeople : 0,
  };
  const total = Math.max(0, Math.min(100, Object.values(parts).reduce((a, b) => a + b, 0)));
  return { total, parts };
}

/** Faktor auf die Erträge der Rechte eines Ortes: Abgaben, bei übernommenen Orten auch Treue. */
export function yieldFactor(state, placeId) {
  let k = taxIncome(state);
  if (state.ownedPlaceIds.has(placeId) && placeId !== state.playerPlaceId) {
    const l = loyaltyOf(state, placeId);
    if (l < LOYALTY.low) k *= Math.max(LOYALTY.lowYieldMin, l / LOYALTY.low);
  }
  return k;
}

/** Nach einer Übernahme: Treue beginnt tief. */
export function startLoyalty(state, placeId) {
  state.realm.loyalty ??= {};
  state.realm.loyalty[placeId] = hasTown(state, placeId) ? Math.max(LOYALTY.start, LOYALTY.initial - 10) : LOYALTY.start;
}

export const feastCost = (place) => LOYALTY.feast.pfund * placeSize(place) * PFUND;
export function feastReady(state, placeId) {
  const last = state.realm.feasts?.[placeId];
  return last === undefined || state.day - last >= LOYALTY.feast.cooldownDays;
}

/** Fest im Ort ausrichten: kostet Münzen, hebt die Treue sofort. */
export function holdFeast(state, placeId) {
  const cost = feastCost(PLACES_BY_ID[placeId]);
  if (!state.ownedPlaceIds.has(placeId) || !feastReady(state, placeId) || state.money < cost) return false;
  state.money -= cost;
  state.realm.loyalty ??= {};
  state.realm.loyalty[placeId] = Math.min(100, loyaltyOf(state, placeId) + LOYALTY.feast.gain);
  state.realm.feasts = { ...(state.realm.feasts ?? {}), [placeId]: state.day };
  return true;
}

/** Ein Ort sagt sich los: Rechte zurück an den Herrn oder an den nächsten Rivalen. */
function revolt(state, placeId) {
  const realm = state.realm;
  const place = PLACES_BY_ID[placeId];
  state.ownedPlaceIds.delete(placeId);
  for (const right of rightsOf(place)) delete realm.rights[key(placeId, right)];
  delete realm.loyalty[placeId];
  // Ein Rivale im Land nimmt den Ort gerne unter seinen Schutz (Burgrecht)
  let rival = null;
  let best = Infinity;
  for (const r of activeRivals(state)) {
    const seats = Object.keys(realm.rivalOwned ?? {}).filter((p) => realm.rivalOwned[p] === r.id).map((p) => PLACES_BY_ID[p]);
    for (const s of seats) {
      const d = km(s, place);
      if (d < best) [best, rival] = [d, r];
    }
  }
  if (rival) realm.rivalAllies[placeId] = rival.id;
  return rival?.id ?? null;
}

/**
 * Wöchentlich: Vögte bezahlen, Treue nachführen, Unruhe melden, Lossagen.
 * Ereignisse: { id: 'unrest', placeId } · { id: 'revolt', placeId, rival } · { id: 'vogtUnpaid' }
 */
export function governanceWeek(state, rnd = Math.random) {
  const realm = state.realm;
  const events = [];
  realm.loyalty ??= {};
  const cost = adminCost(state);
  const paid = Math.min(cost, Math.max(0, state.money));
  state.money -= paid;
  const unpaid = cost - paid > 1;
  realm.lastAdmin = { cost, paid };
  if (unpaid && !state.warnings.vogtUnpaid) events.push({ id: 'vogtUnpaid' });
  state.warnings.vogtUnpaid = unpaid;

  for (const placeId of governedPlaces(state)) {
    const before = loyaltyOf(state, placeId);
    let target = loyaltyTarget(state, placeId).total;
    if (unpaid) target -= LOYALTY.need; // unbezahlte Vögte pressen die Leute aus
    const step = Math.sign(target - before) * Math.min(LOYALTY.rate, Math.abs(target - before));
    const now = Math.max(hasTown(state, placeId) ? LOYALTY.revolt : 0, before + step);
    realm.loyalty[placeId] = now;
    if (now < LOYALTY.warn && before >= LOYALTY.warn) events.push({ id: 'unrest', placeId });
    if (now < LOYALTY.revolt && !hasTown(state, placeId) && rnd() < LOYALTY.revoltChance) {
      events.push({ id: 'revolt', placeId, rival: revolt(state, placeId) });
    }
  }
  return events;
}

/**
 * Orte, um die man sich kümmern sollte (Liste „Herrschaft"): Treue schon kritisch oder unter `low`
 * ohne Aussicht auf Besserung. Unruhigste zuerst.
 */
export const restlessPlaces = (state) =>
  governedPlaces(state).map((id) => ({ id, loyalty: loyaltyOf(state, id), target: loyaltyTarget(state, id).total }))
    .filter((p) => p.loyalty < LOYALTY.warn || (p.loyalty < LOYALTY.low && p.target < LOYALTY.low))
    .sort((a, b) => a.loyalty - b.loyalty);

export const rivalName = (id) => RIVALS_BY_ID[id]?.name ?? '';
