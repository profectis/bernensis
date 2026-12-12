// Sicherheit des eigenen Ortes: Welche Vorräte bewacht eine Wache (guards in buildings.js),
// und der wöchentliche Wurf, ob Diebe kommen (THEFT in balance.js).
// Alles wird aus den Gebäudepositionen berechnet – nichts davon steht im Spielstand.

import { BALANCE, RESOURCES, THEFT, DIFFICULTY } from '../data/balance.js';
import { BUILDINGS } from '../data/buildings.js';
import { townList } from '../core/towns.js';

const center = (b) => [b.x + b.w / 2, b.y + b.h / 2];

/** Liegt Gebäude b im Umkreis der Wache g? */
export function guardedBy(b, g) {
  const [bx, by] = center(b);
  const [gx, gy] = center(g);
  return Math.hypot(bx - gx, by - gy) <= BUILDINGS[g.type].guards.radius + 0.5;
}

export const guardsOf = (buildings) => buildings.filter((b) => BUILDINGS[b.type].guards);

export function isGuarded(b, buildings) {
  return guardsOf(buildings).some((g) => guardedBy(b, g));
}

/**
 * Vorratsstellen mit Gewicht (Lagerplatz): Lagerhäuser mit ihrem Platz, Wohnhäuser teilen sich
 * den Grundplatz (Keller, Dachböden).
 */
export function storageSites(buildings) {
  const houses = buildings.filter((b) => BUILDINGS[b.type].housing);
  const sites = [];
  for (const b of buildings) {
    const def = BUILDINGS[b.type];
    if (def.storage) sites.push({ b, weight: def.storage });
    else if (def.housing) sites.push({ b, weight: BALANCE.storageBase / houses.length });
  }
  return sites;
}

/** Vorratsstellen aller eigenen Orte, mit Angabe, ob sie bewacht sind. */
function allSites(state) {
  const groups = townList(state).map((t) => t.buildings);
  const houses = groups.flat().filter((b) => BUILDINGS[b.type].housing).length;
  const sites = [];
  for (const buildings of groups) {
    const guards = guardsOf(buildings);
    for (const b of buildings) {
      const def = BUILDINGS[b.type];
      const weight = def.storage ?? (def.housing ? BALANCE.storageBase / houses : 0);
      if (weight) sites.push({ b, weight, guarded: guards.some((g) => guardedBy(b, g)) });
    }
  }
  return sites;
}

/** Anteil der Vorräte (nach Lagerplatz) aller eigenen Orte, der im Umkreis einer Wache liegt: 0–1. */
export function coverage(state) {
  const sites = allSites(state);
  const total = sites.reduce((s, x) => s + x.weight, 0);
  if (!total) return 1;
  return sites.filter((x) => x.guarded).reduce((s, x) => s + x.weight, 0) / total;
}

/**
 * Wöchentlicher Wurf. employment: Anteil besetzter Arbeitsplätze (unterbesetzte Wachen fangen weniger).
 * Gibt ein Ereignis zurück ({ id: 'theft', resource, amount } oder { id: 'theftPrevented' }) oder null.
 */
export function theftRoll(state, employment, rnd = Math.random) {
  const size = Math.max(THEFT.sizeMin, Math.min(THEFT.sizeMax, state.population / THEFT.sizeRef));
  const factor = DIFFICULTY[state.difficulty]?.theft ?? 1; // Spielweise
  if (rnd() >= THEFT.weekly * size * factor) return null;

  // Ziel: eine Vorratsstelle, gewichtet nach Lagerplatz
  const sites = allSites(state);
  const total = sites.reduce((s, x) => s + x.weight, 0);
  let pick = rnd() * total;
  const site = sites.find((x) => (pick -= x.weight) < 0) ?? sites[sites.length - 1];
  if (site?.guarded && rnd() < THEFT.catchChance * employment) {
    return { id: 'theftPrevented' };
  }

  // Beute: eine Ressource, eher die, von der viel da ist
  const res = state.resources;
  const stock = RESOURCES.reduce((s, r) => s + res[r], 0);
  if (stock < THEFT.minStock) return null;
  let r = rnd() * stock;
  const resource = RESOURCES.find((k) => (r -= res[k]) < 0) ?? RESOURCES[0];
  if (res[resource] < THEFT.minStock) return null;
  const [lo, hi] = THEFT.share;
  const amount = Math.max(1, Math.round(res[resource] * (lo + rnd() * (hi - lo))));
  res[resource] -= amount;
  return { id: 'theft', resource, amount };
}
