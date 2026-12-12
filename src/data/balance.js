// Spielzahlen (Balancing). Ein Tick ist eine Woche; 48 Wochen sind ein Jahr.

export const RESOURCES = ['holz', 'stein', 'nahrung'];

export const BALANCE = {
  startYear: 1300,
  weeksPerYear: 48,
  secondsPerWeek: 1, // bei Geschwindigkeit 1×
  speeds: [0, 1, 2, 4],

  workforceShare: 0.5, // Anteil der Einwohner, die arbeiten (ohne Kinder und Alte)
  foodPerPerson: 0.1, // Nahrung pro Einwohner und Woche
  woodPerPerson: 0.02, // Holz zum Kochen pro Einwohner und Woche (Heizen im Winter folgt in M3)

  growthBase: 0.4, // Zuzug pro Woche, wenn Wohnraum und Nahrung reichen
  growthPerFreeHome: 0.04, // zusätzlicher Zuzug pro freiem Wohnplatz (höchstens 30 zählen)
  growthFreeHomesMax: 30,
  foodReserveWeeks: 2, // so viele Wochen Vorrat braucht es für Zuzug
  leaveShare: 0.03, // Anteil, der bei Hunger pro Woche wegzieht
  demolishRefund: 0.5, // Anteil der Baukosten beim Abreissen

  autosaveSeconds: 60,
};
