// Wohnstufen (src/data/housing.js): Welche Bedürfnisse ein Haus erfüllt hat, wohin es auf- oder
// absteigt, wie viel Wohnraum, Marktzoll und Einfluss die Häuser bringen. Nähe und Schutz werden
// aus den Gebäudepositionen des jeweiligen Ortes berechnet, nicht gespeichert.
//
// Am Haus gespeichert: level (0 = Hütte), up/down (Wochen, die ein Wechsel schon ansteht).

import { HOUSE_LEVELS, NEEDS, HOUSING_RULES } from '../data/housing.js';
import { BUILDINGS } from '../data/buildings.js';
import { hash2 } from '../map/noise.js';
import { isGuarded } from '../buildings/security.js';
import { townList } from './towns.js';

export const levelOf = (b) => Math.min(b.level ?? 0, HOUSE_LEVELS.length - 1);
export const isHouse = (b) => Boolean(BUILDINGS[b.type]?.housing);
export const houseCapacity = (b) => HOUSE_LEVELS[levelOf(b)].housing;

const center = (b) => [b.x + b.w / 2, b.y + b.h / 2];

/** Ist ein Bedürfnis für dieses Haus erfüllt? buildings: Gebäude desselben Ortes. */
export function needMet(state, id, b, buildings) {
  const need = NEEDS[id];
  if (need.kind === 'resource') return [need.resource].flat().some((r) => (state.resources[r] ?? 0) >= 1);
  if (need.kind === 'guarded') return isGuarded(b, buildings);
  const [hx, hy] = center(b);
  return buildings.some((o) => {
    if (!need.types.includes(o.type)) return false;
    const [ox, oy] = center(o);
    return Math.hypot(ox - hx, oy - hy) <= need.radius;
  });
}

/** Höchste Stufe, deren Bedürfnisse (samt denen der Stufen darunter) erfüllt sind. */
export function targetLevel(state, b, buildings) {
  let level = 0;
  for (let l = 1; l < HOUSE_LEVELS.length; l++) {
    if (!HOUSE_LEVELS[l].needs.every((id) => needMet(state, id, b, buildings))) break;
    level = l;
  }
  return level;
}

/** Für Tooltips: Bedürfnisse der nächsten Stufe (und fehlende der jetzigen) mit Status. */
export function needsStatus(state, b, buildings) {
  const level = levelOf(b);
  const upto = Math.min(level + 1, HOUSE_LEVELS.length - 1);
  const out = [];
  for (let l = 1; l <= upto; l++) {
    for (const id of HOUSE_LEVELS[l].needs) out.push({ id, level: l, name: NEEDS[id].name, ok: needMet(state, id, b, buildings) });
  }
  return { level, next: level + 1 < HOUSE_LEVELS.length ? level + 1 : null, needs: out };
}

// Aussehen je Stufe (src/render/sprites/buildings.js): Hütte – Haus – Bürgerhaus; Reihenhäuser
// der Stadt: Schindeln – gemischt – Ziegel mit Laube
const LOOK = [[0, 2], [1, 3], [4, 5]];
const ROW_LOOK = [[7], [6, 7, 8], [9]];
function variantFor(town, b, level) {
  const pool = b.variant >= 6 ? ROW_LOOK[level] : LOOK[level];
  return pool[Math.floor(hash2(b.x, b.y, 71) * pool.length)];
}

/** Aussehen aller Häuser an ihre Stufe angleichen (beim Laden älterer Stände). */
export function refreshHouseLooks(state) {
  for (const town of townList(state)) {
    for (const b of town.buildings) if (isHouse(b)) b.variant = variantFor(town, b, levelOf(b));
  }
}

function setLevel(town, b, level) {
  b.level = level;
  b.variant = variantFor(town, b, level);
  b.up = 0;
  b.down = 0;
}

/**
 * Wöchentlich: Häuser steigen nach HOUSING_RULES.upWeeks auf bzw. nach downWeeks ab.
 * Ereignisse: { id: 'housesUp' | 'housesDown', n, level }.
 */
export function housingWeek(state) {
  const up = new Map();
  const down = new Map();
  for (const town of townList(state)) {
    for (const b of town.buildings) {
      if (!isHouse(b)) continue;
      const level = levelOf(b);
      const target = targetLevel(state, b, town.buildings);
      if (target > level) {
        b.down = 0;
        b.up = (b.up ?? 0) + 1;
        if (b.up >= HOUSING_RULES.upWeeks) {
          setLevel(town, b, level + 1);
          up.set(level + 1, (up.get(level + 1) ?? 0) + 1);
        }
      } else if (target < level) {
        b.up = 0;
        b.down = (b.down ?? 0) + 1;
        if (b.down >= HOUSING_RULES.downWeeks) {
          setLevel(town, b, level - 1);
          down.set(level - 1, (down.get(level - 1) ?? 0) + 1);
        }
      } else {
        b.up = 0;
        b.down = 0;
      }
    }
  }
  return [
    ...[...up].map(([level, n]) => ({ id: 'housesUp', n, level })),
    ...[...down].map(([level, n]) => ({ id: 'housesDown', n, level })),
  ];
}

/** Beim Spielbeginn (oder einer Übernahme): Stufen und Aussehen gleich setzen, ohne Wartezeit. */
export function settleHouses(state, towns = townList(state)) {
  for (const town of towns) {
    for (const b of town.buildings) {
      if (!isHouse(b)) continue;
      setLevel(town, b, targetLevel(state, b, town.buildings));
    }
  }
}

/** Häuser und Wohnraum je Stufe über alle eigenen Orte. */
export function levelCounts(state) {
  const counts = HOUSE_LEVELS.map(() => ({ houses: 0, housing: 0 }));
  for (const town of townList(state)) {
    for (const b of town.buildings) {
      if (!isHouse(b)) continue;
      const c = counts[levelOf(b)];
      c.houses++;
      c.housing += houseCapacity(b);
    }
  }
  return counts;
}

/** Anteil der Bewohner je Stufe (nach Wohnraum), für Brot und Marktzoll. */
export function levelShares(state) {
  const counts = levelCounts(state);
  const total = counts.reduce((s, c) => s + c.housing, 0);
  return counts.map((c) => (total ? c.housing / total : 0));
}

/** Marktzoll-Faktor: Bewohner höherer Stufen zahlen mehr. */
export const tollFactor = (state) => levelShares(state).reduce((s, share, l) => s + share * HOUSE_LEVELS[l].toll, 0) || 1;

/** Einfluss aus den Wohnstufen. */
export function housingInfluence(state) {
  let sum = 0;
  for (const town of townList(state)) for (const b of town.buildings) if (isHouse(b)) sum += HOUSE_LEVELS[levelOf(b)].influence;
  return sum;
}

export const breadNeed = (state) => state.population * (levelShares(state)[2] ?? 0) * HOUSING_RULES.breadPerPerson;
export const meatNeed = (state) => {
  const sh = levelShares(state);
  return state.population * ((sh[1] ?? 0) + (sh[2] ?? 0)) * HOUSING_RULES.meatPerPerson;
};
export const clothNeed = (state) => state.population * (levelShares(state)[2] ?? 0) * HOUSING_RULES.clothPerPerson;
