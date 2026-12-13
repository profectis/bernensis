// Wirtschaft des eigenen Ortes: Produktion, Verbrauch, Lager und Bevölkerung.
// Vorräte ändern sich täglich, die Bevölkerung wöchentlich. Gerechnet wird nur mit dem
// gespeicherten Zustand (Leistung und Äcker stehen an den Gebäuden), das Spiel läuft also
// auch weiter, während die Übersichtskarte offen ist.

import { BALANCE, RESOURCES, SEASONAL, INFLUENCE, DIFFICULTY, PATHS } from '../data/balance.js';
import { settings } from './settings.js';
import { BUILDINGS } from '../data/buildings.js';
import { PLACES_BY_ID } from '../data/places.js';
import { dateOf, DAYS_PER_MONTH } from './time.js';
import { theftRoll } from '../buildings/security.js';
import { stageOf } from './stages.js';
import { allBuildings } from './towns.js';
import { rightsYield, realmInfluence, weekTrade, realmWeek } from './realm.js';
import { chanceryWeek } from './chancery.js';
import { houseCapacity, housingWeek, housingInfluence, breadNeed } from './housing.js';

const zero = () => Object.fromEntries(RESOURCES.map((r) => [r, 0]));
const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
const SEASONAL_MEAN = Object.fromEntries(Object.entries(SEASONAL).map(([k, v]) => [k, mean(v)]));

/** Anteil Brennholz eines Holzfällers (am Gebäude einstellbar). */
export const firewoodShare = (b) => b.firewood ?? BUILDINGS[b.type].firewood?.default ?? 0;

/**
 * Kennzahlen des Ortes in einem Monat (Standard: aktueller Monat). Mengen pro Woche.
 * yearlyFood: Nahrung im Jahresmittel – entscheidet über Zuzug, damit der Ort im Sommer
 * nicht über das hinauswächst, was er durch den Winter bringt.
 */
export function townStats(state, month = dateOf(state.day).month) {
  const pop = state.population;
  const climate = PLACES_BY_ID[state.playerPlaceId]?.climate ?? {};
  let housing = 0;
  let jobs = 0;
  let growthBonus = 0;
  let capacity = BALANCE.storageBase;
  const production = zero();
  let yearlyFood = 0;
  const buildings = allBuildings(state);

  for (const b of buildings) {
    const def = BUILDINGS[b.type];
    if (def.housing) housing += houseCapacity(b);
    if (def.workers) jobs += def.workers;
    if (def.growth) growthBonus += def.growth;
    if (def.storage) capacity += def.storage;
  }
  growthBonus += stageOf(state).bonus?.growth ?? 0;
  const workforce = Math.floor(pop * BALANCE.workforceShare);
  const employment = jobs ? Math.min(1, workforce / jobs) : 1;

  // Mühlen versorgen je `mills` Bäckereien; ohne Mühle backt keine
  let millSlots = buildings.filter((b) => BUILDINGS[b.type].mills).reduce((n, b) => n + BUILDINGS[b.type].mills, 0);
  const idle = new Set();
  const input = zero();
  const output = zero();

  for (const b of buildings) {
    const def = BUILDINGS[b.type];
    if (!def.produces) continue;
    if (def.mill) {
      if (millSlots <= 0) {
        idle.add(b);
        continue;
      }
      millSlots--;
    }
    const local = def.season === 'ernte' ? climate.harvest ?? 1 : 1;
    const now = def.season ? SEASONAL[def.season][month] * local : 1;
    const avg = def.season ? SEASONAL_MEAN[def.season] * local : 1;
    // Betriebe ohne Weganschluss arbeiten schlechter (nur wenn Wege selbst gebaut werden)
    const linked = b.linked === false && settings.paths === 'manuell' ? PATHS.unlinkedFactor : 1;
    const base = (b.eff ?? 1) * employment * linked;
    for (const [r, n] of Object.entries(def.produces)) {
      if (def.firewood) {
        const fw = firewoodShare(b);
        production.holz += n * base * now * (1 - fw);
        production.brennholz += n * base * now * fw;
      } else {
        production[r] += n * base * now;
      }
      if (r === 'nahrung') yearlyFood += n * base * avg;
      if (def.consumes) output[r] += n * base * now;
    }
    for (const [r, n] of Object.entries(def.consumes ?? {})) input[r] += n * base * now;
  }

  // Erträge erworbener Rechte (Zehnt, Fischenz, Holzrecht) – das ganze Jahr gleich
  if (state.realm) {
    const fromRights = rightsYield(state).resources;
    for (const r of RESOURCES) {
      production[r] += fromRights[r];
      if (r === 'nahrung') yearlyFood += fromRights[r];
    }
  }

  const consumption = zero();
  const need = DIFFICULTY[state.difficulty]?.consumption ?? 1; // Spielweise
  consumption.nahrung = pop * BALANCE.foodPerPerson * need;
  const heating = BALANCE.heatingWood * SEASONAL.heizen[month] * (climate.heating ?? 1);
  consumption.brennholz = pop * (BALANCE.cookingWood + heating) * need;
  consumption.brot = breadNeed(state) * need; // Bürgerhäuser
  // Rohstoffe der Bäckereien (fallen weg, wenn sie nicht im Lager sind – siehe dayTick)
  for (const r of RESOURCES) consumption[r] += input[r];

  return {
    housing, jobs, workforce, employment, production, consumption, yearlyFood, capacity, growthBonus,
    convert: { input, output }, idle,
  };
}

/** Kann der Spieler sich die Kosten leisten? */
export function canAfford(state, cost = {}) {
  return Object.entries(cost).every(([r, n]) => state.resources[r] >= n);
}

export function pay(state, cost = {}, factor = 1) {
  for (const [r, n] of Object.entries(cost)) state.resources[r] -= Math.round(n * factor);
}

/**
 * Einen Tag weiterrechnen. Gibt Ereignisse zurück: [{ id, ... }] –
 * Texte dazu stehen in src/data/texts.js (TEXT.events).
 */
export function dayTick(state) {
  const events = [];
  const before = dateOf(state.day);
  const s = townStats(state, before.month);
  const res = state.resources;
  const k = 1 / BALANCE.daysPerWeek;

  // Verarbeitung nur, wenn die Rohstoffe für heute im Lager sind
  const { input, output } = s.convert;
  if (RESOURCES.some((r) => input[r] > 0 && res[r] < input[r] * k)) {
    for (const r of RESOURCES) {
      s.consumption[r] -= input[r];
      s.production[r] -= output[r];
    }
  }

  for (const r of RESOURCES) {
    const next = res[r] + (s.production[r] - s.consumption[r]) * k;
    res[r] = Math.max(0, Math.min(Math.max(s.capacity, res[r]), next));
  }
  if (res.nahrung <= 0 && s.consumption.nahrung > s.production.nahrung) state.shortage.hunger = true;
  if (res.brennholz <= 0 && s.consumption.brennholz > s.production.brennholz) state.shortage.cold = true;
  if (before.season === 'winter' && (state.shortage.hunger || state.shortage.cold)) state.stats.winterTrouble = true;

  state.day++;
  const now = dateOf(state.day);
  if (state.day % BALANCE.daysPerWeek === 0) weekStep(state, s, events);
  if (now.dayOfMonth === 1) {
    if (now.month === 0) events.push({ id: 'newYear', year: now.year });
    if (now.season !== before.season) events.push({ id: `season_${now.season}` });
    if (now.season === 'fruehling' && before.season === 'winter') {
      if (!state.stats.winterTrouble) {
        state.stats.goodWinters++;
        events.push({ id: 'goodWinter' });
      }
      state.stats.winterTrouble = false;
    }
  }
  return events;
}

/** Wöchentlich: Zuzug und Wegzug, Warnungen. */
function weekStep(state, s, events) {
  const res = state.resources;
  const { hunger = false, cold = false } = state.shortage;
  const warn = (id, active) => {
    if (active && !state.warnings[id]) events.push({ id });
    state.warnings[id] = active;
  };
  warn('hunger', hunger);
  warn('cold', cold);

  const free = s.housing - state.population;
  if (hunger) {
    state.population -= Math.max(1, Math.round(state.population * BALANCE.hungerLeaveShare));
    state.growthAcc = 0;
  } else if (cold) {
    state.population -= Math.max(1, Math.round(state.population * BALANCE.coldLeaveShare));
    state.growthAcc = 0;
  } else if (free < 0) {
    // Zu wenig Wohnraum (z. B. nach dem Abreissen): ein Teil zieht weg
    state.population -= Math.ceil(-free * 0.25);
  } else if (free > 0 && res.brennholz > 0
    && s.yearlyFood >= s.consumption.nahrung * BALANCE.growthFoodMargin
    && res.nahrung >= s.consumption.nahrung * BALANCE.foodReserveWeeks) {
    const rate = (BALANCE.growthBase + Math.min(free, BALANCE.growthFreeHomesMax) * BALANCE.growthPerFreeHome)
      * (1 + s.growthBonus);
    state.growthAcc += rate;
    const n = Math.min(free, Math.floor(state.growthAcc));
    state.growthAcc -= n;
    state.population += n;
  }
  state.population = Math.max(0, state.population);
  warn('full', state.population >= s.housing && s.housing > 0);
  warn('storageFull', RESOURCES.some((r) => res[r] >= s.capacity && s.production[r] > s.consumption[r]));
  state.shortage = {};

  // Diebe (src/buildings/security.js)
  const theft = theftRoll(state, s.employment);
  if (theft) {
    const key = theft.id === 'theft' ? 'thefts' : 'theftsPrevented';
    state.stats[key] = (state.stats[key] ?? 0) + 1;
    events.push(theft);
  }

  // Wohnstufen (src/core/housing.js)
  events.push(...housingWeek(state));

  // Markthandel und Herrschaft (src/core/realm.js)
  if (state.realm) {
    weekTrade(state, s);
    events.push(...chanceryWeek(state, influence(state).total)); // Kanzlei (src/core/chancery.js)
    events.push(...realmWeek(state));
  }
}

/**
 * Vorschau ohne Zuzug: In welchem Monat gehen Nahrung bzw. Brennholz aus?
 * Ergebnis je Ressource: { month, year } oder null (reicht mindestens ein Jahr).
 */
export function forecast(state) {
  const d = dateOf(state.day);
  const res = { ...state.resources };
  const out = { nahrung: null, brennholz: null };
  for (let i = 0; i < 12; i++) {
    const m = d.month + i;
    const s = townStats(state, m % 12);
    const weeks = i === 0 ? (DAYS_PER_MONTH - d.dayOfMonth + 1) / BALANCE.daysPerWeek : BALANCE.weeksPerMonth;
    for (const r of Object.keys(out)) {
      if (out[r]) continue;
      res[r] = Math.min(s.capacity, res[r] + (s.production[r] - s.consumption[r]) * weeks);
      if (res[r] <= 0) out[r] = { month: m % 12, year: d.year + Math.floor(m / 12) };
    }
  }
  return out;
}

/** Einfluss-Index und seine Teile. */
export function influence(state) {
  let buildings = 0;
  for (const b of allBuildings(state)) buildings += BUILDINGS[b.type].influence ?? INFLUENCE.perBuilding;
  const parts = {
    einwohner: state.population * INFLUENCE.perPerson,
    gebaeude: buildings,
    jahre: Math.max(0, dateOf(state.day).yearsPlayed) * INFLUENCE.perYear,
    winter: state.stats.goodWinters * INFLUENCE.perGoodWinter,
    stufe: stageOf(state).bonus?.influence ?? 0,
    ansehen: state.story?.influence ?? 0,
    wohnstufen: housingInfluence(state),
    ...realmInfluence(state),
  };
  return { total: Math.max(0, Object.values(parts).reduce((a, b) => a + b, 0)), parts };
}
