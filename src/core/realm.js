// Herrschaft (seit M5): Münzen aus dem Markthandel, Burgrecht mit fremden Orten, Rechte kaufen
// oder als Pfand nehmen, Übernahme ganzer Orte und Sieg. Zahlen in balance.js (TRADE,
// BURGRECHT, PLEDGE, REALM_INFLUENCE), Rechte in rights.js, Herren und Rechte je Ort in places.js.
//
// state.realm = { allies: [placeId], rights: { 'ort:recht': { held: 'kauf' | 'pfand', paid, until } },
//                 won: false, lastTrade: { sold: { r: n }, income: { … } },
//                 rivals, rivalOwned, rivalAllies, rivalRights (Rivalen: src/core/rivals.js) }
// state.money: Pfennig (Gleitkomma, angezeigt abgerundet)

import { victoryWeek } from './victory.js';
import { PLACES_BY_ID, cantonOf, placesOf, LANDSCAPES } from '../data/places.js';
import { RIGHTS, DEFAULT_RIGHTS, PLACE_SIZE } from '../data/rights.js';
import { RESOURCES, TRADE, BURGRECHT, PLEDGE, REALM_INFLUENCE, MONEY, SAUMER } from '../data/balance.js';
import { DAYS_PER_YEAR, dateOf } from './time.js';
import { allBuildings, townList } from './towns.js';
import { BUILDINGS } from '../data/buildings.js';
import { tollFactor } from './housing.js';
import { contestFactor, releaseToPlayer, rivalRight, clearRivalPlace, rivalsWeek, checkDefeats } from './rivals.js';
import { yieldFactor, taxIncome, startLoyalty } from './governance.js';

export const PFUND = MONEY.pfennigPerSchilling * MONEY.schillingPerPfund;

export function realmState() {
  return { allies: [], rights: {}, won: false, lastTrade: null, loyalty: {}, taxes: 'ueblich', feasts: {} };
}

export const placeSize = (p) => PLACE_SIZE[p.kind] ?? 1;
export const rightsOf = (p) => p.rights ?? DEFAULT_RIGHTS[p.kind] ?? DEFAULT_RIGHTS.dorf;
const key = (placeId, right) => `${placeId}:${right}`;
export const heldRight = (state, placeId, right) => state.realm.rights[key(placeId, right)] ?? null;

export const isOwned = (state, placeId) => state.ownedPlaceIds.has(placeId);
export const isAlly = (state, placeId) => state.realm.allies.includes(placeId);

/** Status eines Ortes: 'eigen' | 'burgrecht' | 'fremd'. */
export function statusOf(state, placeId) {
  if (isOwned(state, placeId)) return 'eigen';
  return isAlly(state, placeId) ? 'burgrecht' : 'fremd';
}

/** Entfernung in km vom nächsten eigenen Ort. */
export function distanceKm(state, place) {
  let best = Infinity;
  for (const id of state.ownedPlaceIds) {
    const o = PLACES_BY_ID[id];
    if (o) best = Math.min(best, Math.hypot(o.lv95[0] - place.lv95[0], o.lv95[1] - place.lv95[1]) / 1000);
  }
  return best;
}

/**
 * Bedingungen für ein Burgrecht: { influence, gift (Pfennig), km, contest }.
 * contest > 1: Ein Rivale hält den Ort oder ist mit ihm verbündet – dann teurer.
 */
export function burgrechtNeeds(state, place) {
  const size = placeSize(place);
  const km = distanceKm(state, place);
  const contest = contestFactor(state, place.id);
  return {
    km,
    contest,
    influence: Math.round(((BURGRECHT.influenceBase + BURGRECHT.perSize * size + BURGRECHT.perKm * km
      + BURGRECHT.perOwned * Math.max(0, state.ownedPlaceIds.size - 1)) * contest) / 10) * 10,
    gift: Math.round((BURGRECHT.giftBase + BURGRECHT.giftPerSize * size) * contest) * PFUND,
  };
}

export function makeBurgrecht(state, placeId, influenceTotal) {
  const place = PLACES_BY_ID[placeId];
  const need = burgrechtNeeds(state, place);
  if (statusOf(state, placeId) !== 'fremd' || influenceTotal < need.influence || state.money < need.gift) return false;
  state.money -= need.gift;
  state.realm.allies.push(placeId);
  releaseToPlayer(state, placeId); // ein Rivale verliert sein Bündnis bzw. sein Werben
  return true;
}

/** Kaufpreis eines Rechts in Pfennig. */
export const rightPrice = (place, right) => Math.round(RIGHTS[right].price * placeSize(place)) * PFUND;
export const pledgeSum = (place, right) => Math.round(rightPrice(place, right) * PLEDGE.share / 12) * 12;

export function buyRight(state, placeId, right) {
  const place = PLACES_BY_ID[placeId];
  const price = rightPrice(place, right);
  if (!isAlly(state, placeId) || heldRight(state, placeId, right) || rivalRight(state, placeId, right) || state.money < price) return false;
  state.money -= price;
  state.realm.rights[key(placeId, right)] = { held: 'kauf', paid: price };
  return true;
}

export function pledgeRight(state, placeId, right) {
  const place = PLACES_BY_ID[placeId];
  const sum = pledgeSum(place, right);
  if (!isAlly(state, placeId) || heldRight(state, placeId, right) || rivalRight(state, placeId, right) || state.money < sum) return false;
  state.money -= sum;
  state.realm.rights[key(placeId, right)] = { held: 'pfand', paid: sum, until: state.day + PLEDGE.years * DAYS_PER_YEAR };
  return true;
}

/** Ein Pfand vorzeitig in einen Kauf umwandeln: Rest des Kaufpreises zahlen. */
export const pledgeBuyout = (place, right, held) => Math.max(0, rightPrice(place, right) - held.paid);
export function buyOutPledge(state, placeId, right) {
  const place = PLACES_BY_ID[placeId];
  const held = heldRight(state, placeId, right);
  if (held?.held !== 'pfand') return false;
  const rest = pledgeBuyout(place, right, held);
  if (state.money < rest) return false;
  state.money -= rest;
  state.realm.rights[key(placeId, right)] = { held: 'kauf', paid: held.paid + rest };
  return true;
}

/** Erträge aller gehaltenen Rechte pro Woche: { resources, money, influence }. */
export function rightsYield(state) {
  const resources = Object.fromEntries(RESOURCES.map((r) => [r, 0]));
  let money = 0;
  let influence = 0;
  for (const [k, held] of Object.entries(state.realm?.rights ?? {})) {
    const [placeId, right] = k.split(':');
    const place = PLACES_BY_ID[placeId];
    const def = RIGHTS[right];
    if (!place || !def || !held) continue;
    const size = placeSize(place) * yieldFactor(state, placeId); // Abgaben und Treue (governance.js)
    for (const [r, n] of Object.entries(def.yields ?? {})) resources[r] += n * size;
    money += (def.money ?? 0) * size;
    if (held.held === 'kauf') influence += (def.influence ?? 0) * placeSize(place);
  }
  return { resources, money, influence };
}

/** Einfluss aus der Herrschaft: Bündnisse, übernommene Orte, eigene Rechte. */
export function realmInfluence(state) {
  if (!state.realm) return { buendnisse: 0, orte: 0, rechte: 0 };
  let orte = 0;
  for (const id of state.ownedPlaceIds) {
    if (id !== state.playerPlaceId && PLACES_BY_ID[id]) orte += REALM_INFLUENCE.perPlace * placeSize(PLACES_BY_ID[id]);
  }
  return {
    buendnisse: state.realm.allies.length * REALM_INFLUENCE.perAlly,
    orte,
    rechte: rightsYield(state).influence,
  };
}

/**
 * Markthandel einer Woche (ändert die Vorräte): Märkte verkaufen Überschuss, dazu Marktzoll.
 * Gibt { sold: { r: n }, income: { markt, zoll, buendnis, rechte }, total } zurück.
 */
export function weekTrade(state, stats, apply = true) {
  const markets = allBuildings(state).filter((b) => b.type === 'markt').length;
  const sold = {};
  let markt = 0;
  let volume = markets * TRADE.perMarket * stats.employment;
  if (volume > 0) {
    const keep = stats.capacity * TRADE.keepShare;
    const excess = RESOURCES.map((r) => [r, state.resources[r] - keep]).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
    for (const [r, n] of excess) {
      const k = Math.floor(Math.min(n, volume));
      if (k <= 0) continue;
      sold[r] = k;
      markt += k * TRADE.prices[r];
      volume -= k;
      if (apply) state.resources[r] -= k;
    }
  }
  // Einkauf, was knapp wird (TRADE.imports)
  const bought = {};
  let spent = 0;
  if (markets) {
    let room = markets * TRADE.perMarket;
    let cash = state.money + markt;
    for (const [r, rule] of Object.entries(TRADE.imports)) {
      const need = Math.max(rule.min, (stats.consumption[r] - stats.production[r]) * rule.weeks);
      const price = TRADE.prices[r] * TRADE.importMarkup;
      const k = Math.floor(Math.min(need - state.resources[r], room, stats.capacity - state.resources[r], cash / price));
      if (k <= 0 || sold[r]) continue;
      bought[r] = k;
      spent += Math.ceil(k * price);
      cash -= k * price;
      room -= k;
      if (apply) state.resources[r] += k;
    }
  }
  // Säumereien: Zoll und Fuhrlohn aus dem Passverkehr (SAUMER), im Winter weniger
  const winter = dateOf(state.day).season === 'winter' ? SAUMER.winter : 1;
  let saumer = 0;
  for (const town of townList(state)) {
    const n = town.buildings.filter((b) => BUILDINGS[b.type].saumer).length;
    if (n) saumer += n * SAUMER.toll * (LANDSCAPES.pass.includes(town.placeId) ? 1 : SAUMER.offPass);
  }
  saumer *= winter * stats.employment * taxIncome(state);
  const income = {
    saumer,
    markt,
    zoll: markets ? state.population * TRADE.tollPerPerson * tollFactor(state) * taxIncome(state) : 0,
    buendnis: markets ? state.realm.allies.length * TRADE.allyToll : 0,
    rechte: rightsYield(state).money,
  };
  const total = Object.values(income).reduce((a, b) => a + b, 0) - spent;
  if (apply) {
    state.money += total;
    state.realm.lastTrade = { sold, bought, spent, income, total };
  }
  return { sold, bought, spent, income, total };
}

/** Sind alle Rechte eines Ortes gekauft (nicht nur verpfändet)? */
export const allRightsBought = (state, place) => rightsOf(place).every((r) => heldRight(state, place.id, r)?.held === 'kauf');

/**
 * Wöchentlich: fällige Pfänder (auslösen oder verfallen lassen) und Übernahmen.
 * Ereignisse: { id: 'pledgeRedeemed' | 'pledgeFallen', placeId, right, paid } und { id: 'takeover', placeId },
 * zuletzt evtl. { id: 'victory' }.
 */
export function realmWeek(state, rnd = Math.random) {
  const events = [];
  for (const [k, held] of Object.entries(state.realm.rights)) {
    if (held.held !== 'pfand' || state.day < held.until) continue;
    const [placeId, right] = k.split(':');
    const place = PLACES_BY_ID[placeId];
    const chance = place?.debt ? PLEDGE.redeemChanceDebt : PLEDGE.redeemChance;
    if (rnd() < chance) {
      delete state.realm.rights[k];
      state.money += held.paid;
      events.push({ id: 'pledgeRedeemed', placeId, right, paid: held.paid });
    } else {
      state.realm.rights[k] = { held: 'kauf', paid: held.paid };
      events.push({ id: 'pledgeFallen', placeId, right });
    }
  }
  if (state.realm.rivals) events.push(...rivalsWeek(state, rnd));
  events.push(...checkTakeovers(state));
  events.push(...victoryWeek(state));
  return events;
}

/** Orte übernehmen, deren Rechte alle gekauft sind. */
export function checkTakeovers(state) {
  const events = [];
  const places = placesOf(cantonOf(state.playerPlaceId));
  for (const place of places) {
    if (isOwned(state, place.id) || !isAlly(state, place.id) || !allRightsBought(state, place)) continue;
    state.ownedPlaceIds.add(place.id);
    state.realm.allies = state.realm.allies.filter((id) => id !== place.id);
    clearRivalPlace(state, place.id);
    startLoyalty(state, place.id);
    events.push({ id: 'takeover', placeId: place.id });
  }
  events.push(...checkDefeats(state));
  return events;
}
