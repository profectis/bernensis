// Spielzeit: ein Tick ist eine Woche. Die Uhr wandelt Echtzeit je nach Geschwindigkeit in Ticks um.

import { BALANCE } from '../data/balance.js';

const WEEKS_PER_MONTH = BALANCE.weeksPerYear / 12;

/** Kalenderdatum zu einer fortlaufenden Wochennummer (0 = erste Januarwoche des Startjahres). */
export function dateOf(week) {
  const year = BALANCE.startYear + Math.floor(week / BALANCE.weeksPerYear);
  const inYear = week % BALANCE.weeksPerYear;
  return { year, month: Math.floor(inYear / WEEKS_PER_MONTH), weekOfMonth: inYear % WEEKS_PER_MONTH };
}

export class Clock {
  constructor() {
    this.acc = 0;
  }

  /** Anzahl fälliger Wochen-Ticks für dt Sekunden bei Geschwindigkeitsstufe speed (Index in BALANCE.speeds). */
  update(dt, speed) {
    const factor = BALANCE.speeds[speed] ?? 1;
    if (!factor) return 0;
    this.acc += (dt * factor) / BALANCE.secondsPerWeek;
    const ticks = Math.floor(this.acc);
    this.acc -= ticks;
    return Math.min(ticks, 8); // nach langen Pausen (Tab im Hintergrund) nicht nachholen
  }
}
