// Siegbedingung „Vorherrschaft" (seit 0.10.0): Nicht mehr jeder Ort des Kantons muss dem Spieler
// gehören. Gewonnen ist, wenn …
//   1. er einen Anteil des Kantons (nach Ortsgrösse gewichtet, VICTORY.share) eine Zeit lang hält
//      (VICTORY.years) – fällt der Anteil darunter, beginnt die Frist von vorn;
//   2. oder alle Rivalen des Kantons besiegt sind und ihm die Hauptorte gehören
//      (keyPlaces in cantons.js, sonst die Städte und vorgeschlagenen Startorte);
//   3. oder ihm ohnehin jeder Ort gehört.
// Zustand: state.realm.dominance = { since: Tag | null }, state.realm.won = 'anteil' | 'rivalen' | 'alle'.

import { VICTORY } from '../data/balance.js';
import { CANTONS_BY_ID } from '../data/cantons.js';
import { placesOf, cantonOf } from '../data/places.js';
import { DAYS_PER_YEAR } from './time.js';
import { placeSize } from './realm.js';

const isOwned = (state, id) => state.ownedPlaceIds.has(id);

/** Hauptorte des eigenen Kantons. */
export function keyPlaces(state) {
  const canton = cantonOf(state.playerPlaceId);
  const ids = CANTONS_BY_ID[canton]?.keyPlaces;
  if (ids) return ids;
  return placesOf(canton).filter((p) => p.kind === 'stadt' || p.suggested).map((p) => p.id);
}

/** Anteil des Kantons (0–1) nach Grösse der Orte. */
export function ownedShare(state) {
  const places = placesOf(cantonOf(state.playerPlaceId));
  const total = places.reduce((s, p) => s + placeSize(p), 0);
  const own = places.filter((p) => isOwned(state, p.id)).reduce((s, p) => s + placeSize(p), 0);
  return total ? own / total : 0;
}

/** Stand der Vorherrschaft für Anzeige und Prüfung. */
export function dominance(state) {
  const share = ownedShare(state);
  const since = state.realm.dominance?.since ?? null;
  const need = VICTORY.years * DAYS_PER_YEAR;
  const keys = keyPlaces(state);
  const rivalsLeft = Object.keys(state.realm.rivals ?? {}).length;
  return {
    share,
    goal: VICTORY.share,
    since,
    daysLeft: since === null ? need : Math.max(0, since + need - state.day),
    keys,
    keysHeld: keys.filter((id) => isOwned(state, id)).length,
    rivalsLeft,
  };
}

/**
 * Wöchentlich (aus realmWeek, nach den Übernahmen): Frist führen und Sieg prüfen.
 * Ereignisse: { id: 'dominanceStart' }, { id: 'dominanceLost' }, { id: 'victory', reason }.
 */
export function victoryWeek(state) {
  const events = [];
  const realm = state.realm;
  realm.dominance ??= { since: null };
  const d = dominance(state);
  if (d.share >= d.goal) {
    if (realm.dominance.since === null) {
      realm.dominance.since = state.day;
      if (!realm.won) events.push({ id: 'dominanceStart', years: VICTORY.years });
    }
  } else if (realm.dominance.since !== null) {
    realm.dominance.since = null;
    if (!realm.won) events.push({ id: 'dominanceLost' });
  }
  if (realm.won) return events;
  const all = placesOf(cantonOf(state.playerPlaceId)).every((p) => isOwned(state, p.id));
  const held = realm.dominance.since !== null && state.day - realm.dominance.since >= VICTORY.years * DAYS_PER_YEAR;
  const rivals = d.rivalsLeft === 0 && (realm.rivalsBeaten ?? []).length > 0 && d.keysHeld === d.keys.length;
  const reason = all ? 'alle' : held ? 'anteil' : rivals ? 'rivalen' : null;
  if (reason) {
    realm.won = reason;
    events.push({ id: 'victory', reason });
  }
  return events;
}
