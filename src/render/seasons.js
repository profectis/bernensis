// Aussehen der Jahreszeiten: welche Farben sich tauschen, wie Bäume, Blumen und Äcker aussehen.
// Die Schneemonate stehen als Daten in balance.js (SEASONAL.schnee) bzw. im Ortsklima (places.js).

import { SEASONAL } from '../data/balance.js';

// Grüntöne (Rampe a–f) nach der Schattierung umfärben
const SNOW = { a: 'L', b: 'M', c: 'I', d: 'C', e: 'D', f: 'D' };
const LATE_AUTUMN = { c: 'b', d: 'c', e: 'n', f: 'o' };

// Herbstlaub: jede Farbreihe ersetzt die Grüntöne eines Laubbaums
export const LEAVES = {
  gold: { a: 'l', b: 'm', c: 'n', d: 'o', e: 'E', f: 'p' },
  orange: { a: 'l', b: 'm', c: 'G', d: 'F', e: 'E', f: 'E' },
  rost: { a: 'k', b: 'l', c: 'm', d: 'G', e: 'F', f: 'o' },
  gelbgruen: { d: 'e', e: 'f' },
  braun: { a: 'k', b: 'l', c: 'm', d: 'n', e: 'o', f: 'o' },
};

/**
 * id: Name des Aussehens. remap: Farbtausch für Boden, Gebäude, Büsche. snow: Dächer und Höfe verschneit.
 * trees: Laubbaum-Varianten ('kahl' = ohne Laub, sonst Farbtausch). blossom: Anteil blühender Bäume.
 * flowers: Schwelle für Blumenwiesen (höher = weniger, 1 = keine). shore: Farbe des Uferrands.
 */
export const LOOKS = {
  fruehling: { id: 'fruehling', remap: {}, snow: false, trees: [{}], blossom: 0.25, flowers: 0.55, shore: 'o' },
  sommer: { id: 'sommer', remap: {}, snow: false, trees: [{}], blossom: 0, flowers: 0.62, shore: 'o' },
  herbst: {
    id: 'herbst', remap: { e: 'o', f: 'p' }, snow: false,
    trees: [LEAVES.gold, LEAVES.gold, LEAVES.orange, LEAVES.rost, LEAVES.gelbgruen, LEAVES.gelbgruen, {}, {}],
    blossom: 0, flowers: 1, shore: 'o',
  },
  spaetherbst: {
    id: 'spaetherbst', remap: LATE_AUTUMN, snow: false, trees: ['kahl', 'kahl', LEAVES.braun], blossom: 0, flowers: 1, shore: 'o',
  },
  winter: { id: 'winter', remap: SNOW, snow: true, trees: ['kahl'], blossom: 0, flowers: 1, shore: 'M' },
};

// Aussehen je Monat ohne Schnee (Januar … Dezember)
const LOOK_OF_MONTH = [
  'spaetherbst', 'spaetherbst', 'fruehling', 'fruehling', 'fruehling', 'sommer',
  'sommer', 'sommer', 'herbst', 'herbst', 'spaetherbst', 'spaetherbst',
];

/** Liegt in diesem Monat Schnee? climate.snow (places.js) ersetzt die Vorgabe. */
export function snowyMonth(month, climate) {
  return !!(climate?.snow ?? SEASONAL.schnee)[month];
}

export function lookFor(month, climate) {
  return LOOKS[snowyMonth(month, climate) ? 'winter' : LOOK_OF_MONTH[month]];
}

// Äcker der drei Zelgen über das Jahr (Januar … Dezember). Winterkorn wird im Herbst gesät
// und im Juli geschnitten, Sommerkorn im Frühling gesät und im August; die Brache ist Weide.
export const FIELD_KINDS = ['brache', 'winterkorn', 'sommerkorn'];
const FIELD_STAGES = {
  brache: Array(12).fill('brache'),
  winterkorn: ['saat', 'saat', 'saat', 'gruen', 'hoch', 'gelb', 'reif', 'garben', 'stoppeln', 'gepfluegt', 'saat', 'saat'],
  sommerkorn: ['gepfluegt', 'gepfluegt', 'gepfluegt', 'saat', 'gruen', 'hoch', 'gelb', 'reif', 'garben', 'stoppeln', 'gepfluegt', 'gepfluegt'],
};

export function fieldStage(kind, month, climate) {
  return snowyMonth(month, climate) ? 'schnee' : FIELD_STAGES[FIELD_KINDS[kind]][month];
}
