// Herrschaft im Überblick und Kanzlei (seit 0.8.3).
// realmOptions: alle nächsten Schritte im eigenen Kanton (Burgrecht schliessen, Rechte kaufen,
// zurückkaufen oder Pfänder auslösen) mit der Angabe, ob Einfluss und Geld reichen – für die
// Herrschafts-Liste links, die Hinweise und die Marken auf der Regionskarte.
// chanceryWeek: Steht eine Kanzlei, erledigt sie jede Woche die ersten erschwinglichen Schritte
// selbst (CHANCERY in balance.js). Einstellung in state.realm.chancery ('ruht' | 'vorsichtig' | 'eifrig').

import { cantonOf, placesOf } from '../data/places.js';
import { CHANCERY } from '../data/balance.js';
import { allBuildings } from './towns.js';
import {
  statusOf, distanceKm, burgrechtNeeds, makeBurgrecht, rightsOf, heldRight, rightPrice,
  buyRight, pledgeBuyout, buyOutPledge,
} from './realm.js';
import { rivalRight, buyBackPrice, buyBackRight, rivalAt } from './rivals.js';
import { adminCapacity, governedPlaces } from './governance.js';

const ORDER = { buy: 0, buyback: 1, buyout: 2, burgrecht: 3 };

/**
 * Nächste Schritte, sortiert: zuerst Rechte in Orten, denen am wenigsten zur Übernahme fehlt,
 * dann Burgrechte nach nötigem Einfluss.
 * [{ kind: 'burgrecht' | 'buy' | 'buyback' | 'buyout', placeId, right?, cost (Pfennig),
 *    influence?, km, left?, okInfluence, okMoney, ok }]
 */
export function realmOptions(state, influenceTotal) {
  if (!state?.realm || state.realm.won) return [];
  const opts = [];
  for (const p of placesOf(cantonOf(state.playerPlaceId))) {
    const status = statusOf(state, p.id);
    if (status === 'eigen') continue;
    const km = distanceKm(state, p);
    if (status === 'fremd') {
      const need = burgrechtNeeds(state, p);
      opts.push({ kind: 'burgrecht', placeId: p.id, cost: need.gift, influence: need.influence, km, okInfluence: influenceTotal >= need.influence });
      continue;
    }
    const rights = rightsOf(p);
    const left = rights.filter((r) => heldRight(state, p.id, r)?.held !== 'kauf').length;
    for (const r of rights) {
      const held = heldRight(state, p.id, r);
      if (held?.held === 'kauf') continue;
      const rival = rivalRight(state, p.id, r);
      const kind = held ? 'buyout' : rival ? 'buyback' : 'buy';
      const cost = held ? pledgeBuyout(p, r, held) : rival ? buyBackPrice(p, r) : rightPrice(p, r);
      opts.push({ kind, placeId: p.id, right: r, cost, km, left, okInfluence: true });
    }
  }
  for (const o of opts) {
    o.okMoney = state.money >= o.cost;
    o.ok = o.okInfluence && o.okMoney;
  }
  return opts.sort((a, b) => (a.kind === 'burgrecht') - (b.kind === 'burgrecht')
    || (a.left ?? 0) - (b.left ?? 0)
    || ORDER[a.kind] - ORDER[b.kind]
    || (a.influence ?? 0) - (b.influence ?? 0)
    || a.cost - b.cost);
}

export const chanceryCount = (state) => allBuildings(state).filter((b) => b.type === 'kanzlei').length;
export const chanceryMode = (state) => state.realm?.chancery ?? CHANCERY.defaultMode;

/** Einen Schritt ausführen (wie die Knöpfe im Orts-Fenster). */
export function doOption(state, o, influenceTotal) {
  if (o.kind === 'burgrecht') return makeBurgrecht(state, o.placeId, influenceTotal);
  if (o.kind === 'buy') return buyRight(state, o.placeId, o.right);
  if (o.kind === 'buyback') return buyBackRight(state, o.placeId, o.right);
  return buyOutPledge(state, o.placeId, o.right);
}

/**
 * Wöchentlich (vor realmWeek, damit Übernahmen in derselben Woche greifen).
 * Ereignisse: { id: 'chancery', kind, placeId, right?, cost, rival? } – rival: Rivale, der dabei
 * sein Werben oder Bündnis verloren hat.
 */
export function chanceryWeek(state, influenceTotal) {
  const n = Math.min(CHANCERY.maxActions, chanceryCount(state));
  const spend = CHANCERY.modes[chanceryMode(state)]?.spend ?? 0;
  if (!n || !spend || !state.realm || state.realm.won) return [];
  const events = [];
  for (let k = 0; k < n; k++) {
    const budget = state.money * spend;
    // Vorsichtig: keine neuen Burgrechte, wenn die Verwaltung schon voll ist (governance.js)
    const full = chanceryMode(state) === 'vorsichtig'
      && governedPlaces(state).length + state.realm.allies.length >= adminCapacity(state);
    const o = realmOptions(state, influenceTotal)
      .find((x) => x.ok && x.cost <= budget && x.km <= CHANCERY.maxKm && !(full && x.kind === 'burgrecht'));
    if (!o) break;
    const before = o.kind === 'burgrecht' ? rivalAt(state, o.placeId) : null;
    if (!doOption(state, o, influenceTotal)) break;
    const ev = { id: 'chancery', kind: o.kind, placeId: o.placeId, right: o.right, cost: o.cost };
    if (before) ev.rival = before.rival.id;
    state.realm.chanceryLast = { ...ev, day: state.day };
    events.push(ev);
  }
  return events;
}
