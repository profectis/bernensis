// Kartengebiete: je spielbarem Kanton eine Regionskarte (dazu die Ortskarten seiner Startorte)
// und darüber die Schweizer Karte. Die Rohdaten je Gebiet erzeugt tools/swisstopo/convert.py
// (AREAS dort: gleicher Ausschnitt, nach tools/raw/model/<gebiet>/).

import { GEO } from './placeholder-geo.js';

export const AREAS = [
  {
    id: 'bern',
    canton: 'bern',
    overview: { id: 'kanton-bern', name: 'Kanton Bern', mpt: 200, width: 200, height: 215, e0: 2588000, n0: 1206000 },
    labels: GEO.labels,
  },
  {
    id: 'thurgau',
    canton: 'thurgau',
    overview: { id: 'kanton-thurgau', name: 'Kanton Thurgau', mpt: 200, width: 340, height: 200, e0: 2690000, n0: 1286000 },
    // sanftes Hügelland: steile Molassehänge und Tobel gelten schon als Fels (Sandstein)
    slopes: { hang: 0.12, fels: 0.38 },
    labels: [
      { text: 'Bodensee', kind: 'wasser', lv95: [2743000, 1279000] },
      { text: 'Untersee', kind: 'wasser', lv95: [2716500, 1283600] },
      { text: 'Rhein', kind: 'wasser', lv95: [2701000, 1283000] },
      { text: 'Thur', kind: 'wasser', lv95: [2718000, 1270500] },
      { text: 'Murg', kind: 'wasser', lv95: [2713500, 1263000] },
      { text: 'Sitter', kind: 'wasser', lv95: [2737500, 1261500] },
      { text: 'Seerücken', kind: 'berg', lv95: [2716000, 1276800] },
      { text: 'Ottenberg', kind: 'berg', lv95: [2727792, 1271578] },
    ],
  },
];

// Schweizer Karte: Regionen sind die Kantone (src/data/cantons.js)
export const LAND = {
  area: 'schweiz',
  spec: { id: 'schweiz', level: 'land', name: 'Eidgenossenschaft', mpt: 3000, width: 120, height: 76, e0: 2480000, n0: 1300000 },
  labels: [
    { text: 'Genfersee', kind: 'wasser', lv95: [2527000, 1140000] },
    { text: 'Bodensee', kind: 'wasser', lv95: [2748000, 1276000] },
    { text: 'Rhein', kind: 'wasser', lv95: [2650000, 1270000] },
    { text: 'Rhone', river: 'Le Rhône', kind: 'wasser', lv95: [2590000, 1123000] },
    { text: 'Jura', kind: 'berg', lv95: [2548000, 1206000] },
    { text: 'Gotthard', kind: 'berg', lv95: [2688000, 1158000] },
  ],
};
