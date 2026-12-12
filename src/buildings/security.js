// Sicherheit des eigenen Ortes: Welche Vorräte bewacht eine Wache (guards in buildings.js),
// und der wöchentliche Wurf, ob Diebe kommen (THEFT in balance.js).
// Alles wird aus den Gebäudepositionen berechnet – nichts davon steht im Spielstand.

import { BALANCE, RESOURCES, THEFT, DIFFICULTY } from '../data/balance.js';
import { BUILDINGS } from '../data/buildings.js';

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

/** Anteil der Vorräte (nach Lagerplatz), der im Umkreis einer Wache liegt: 0–1. */
export function coverage(buildings) {
  const guards = guardsOf(buildings);
  const sites = storageSites(buildings);
  const total = sites.reduce((s, x) => s + x.weight, 0);
  if (!total) return 1;
  const covered = sites.filter((x) => guards.some((g) => guardedBy(x.b, g))).reduce((s, x) => s + x.weight, 0);
  return covered / total;
}

/**
 * Wöchentlicher Wurf. employment: Anteil besetzter Arbeitsplätze (unterbesetzte Wachen fangen weniger).
 * Gibt ein Ereignis zurück ({ id: 'theft', resource, amount } oder { id: 'theftPrevented' }) oder null.
 */
export function theftRoll(state, employment, rnd = Math.random) {
  const buildings = state.town?.buildings ?? [];
  const size = Math.max(THEFT.sizeMin, Math.min(THEFT.sizeMax, state.population / THEFT.sizeRef));
  const factor = DIFFICULTY[state.difficulty]?.theft ?? 1; // Spielweise
  if (rnd() >= THEFT.weekly * size * factor) return null;

  // Ziel: eine Vorratsstelle, gewichtet nach Lagerplatz
  const sites = storageSites(buildings);
  const total = sites.reduce((s, x) => s + x.weight, 0);
  let pick = rnd() * total;
  const site = sites.find((x) => (pick -= x.weight) < 0) ?? sites[sites.length - 1];
  if (site && isGuarded(site.b, buildings) && rnd() < THEFT.catchChance * employment) {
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
