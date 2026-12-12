// Spielzeit: ein Tick ist ein Tag. 7 Tage = 1 Woche, 4 Wochen = 1 Monat, 12 Monate = 1 Jahr.
// Die Uhr wandelt Echtzeit je nach Geschwindigkeit in Tages-Ticks um.

import { BALANCE, DAY_CYCLE, SEASON_OF_MONTH } from '../data/balance.js';

export const DAYS_PER_MONTH = BALANCE.daysPerWeek * BALANCE.weeksPerMonth;
export const DAYS_PER_YEAR = DAYS_PER_MONTH * 12;
/** Erster Spieltag (Tag 0 = 1. Januar des Startjahres). */
export const START_DAY = BALANCE.startMonth * DAYS_PER_MONTH;

/** Kalenderdatum zu einer fortlaufenden Tagesnummer. */
export function dateOf(day) {
  const inYear = day % DAYS_PER_YEAR;
  const month = Math.floor(inYear / DAYS_PER_MONTH);
  return {
    year: BALANCE.startYear + Math.floor(day / DAYS_PER_YEAR),
    month,
    dayOfMonth: (inYear % DAYS_PER_MONTH) + 1,
    season: SEASON_OF_MONTH[month],
    yearsPlayed: Math.floor((day - START_DAY) / DAYS_PER_YEAR),
  };
}

export class Clock {
  constructor() {
    this.acc = 0;
    // Tageslauf für Licht und Stimmung (0 = Sonnenaufgang), läuft in Echtzeit, ruht in der Pause
    this.dayPhase = DAY_CYCLE.startPhase;
  }

  /** Anzahl fälliger Tages-Ticks für dt Sekunden bei Geschwindigkeitsstufe speed (Index in BALANCE.speeds). */
  update(dt, speed) {
    const factor = BALANCE.speeds[speed] ?? 1;
    if (!factor) return 0;
    this.dayPhase = (this.dayPhase + dt / DAY_CYCLE.seconds) % 1;
    this.acc += (dt * factor * DAYS_PER_MONTH) / BALANCE.secondsPerMonth;
    const ticks = Math.floor(this.acc);
    this.acc -= ticks;
    return Math.min(ticks, 30); // nach langen Pausen (Tab im Hintergrund) nicht nachholen
  }
}
