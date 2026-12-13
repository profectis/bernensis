// Kartengebiete: je spielbarem Kanton eine Regionskarte (dazu die Ortskarten seiner Startorte)
// und darüber die Schweizer Karte. Die Rohdaten je Gebiet erzeugt tools/swisstopo/convert.py
// (AREAS dort: gleicher Ausschnitt, nach tools/raw/model/<gebiet>/).

import { GEO } from './placeholder-geo.js';

export const AREAS = [
  {
    id: 'bern',
    canton: 'bern',
    // ganzer Kanton mit dem Jura (Kanton Jura bis 1979 bernisch)
    overview: { id: 'kanton-bern', name: 'Kanton Bern', mpt: 200, width: 640, height: 670, e0: 2552000, n0: 1262000 },
    labels: [
      ...GEO.labels,
      { text: 'Bielersee', kind: 'wasser', lv95: [2581500, 1217500] },
      { text: 'Neuenburgersee', kind: 'wasser', lv95: [2559000, 1199000] },
      { text: 'Murtensee', kind: 'wasser', lv95: [2573500, 1198000] },
      { text: 'Brienzersee', kind: 'wasser', lv95: [2640000, 1175000] },
      { text: 'Zihl', kind: 'wasser', lv95: [2588500, 1219500] },
      { text: 'Emme', kind: 'wasser', lv95: [2614500, 1205000] },
      { text: 'Saane', river: 'La Sarine', kind: 'wasser', lv95: [2585500, 1190000] },
      { text: 'Doubs', river: 'Le Doubs', kind: 'wasser', lv95: [2569000, 1243500] },
      { text: 'Birs', kind: 'wasser', lv95: [2596000, 1239000] },
      { text: 'Lütschine', kind: 'wasser', lv95: [2635500, 1166000] },
      { text: 'St. Petersinsel', kind: 'wald', lv95: [2577300, 1213300] },
      { text: 'Grosses Moos', kind: 'wald', lv95: [2580000, 1204500] },
      { text: 'Chasseral', kind: 'berg', lv95: [2571000, 1220500] },
      { text: 'Freiberge', kind: 'berg', lv95: [2566500, 1231000] },
      { text: 'Napf', kind: 'berg', lv95: [2638500, 1209000] },
      { text: 'Eiger', kind: 'berg', lv95: [2642400, 1158400] },
      { text: 'Jungfrau', kind: 'berg', lv95: [2641500, 1155400] },
      { text: 'Grimsel', kind: 'berg', lv95: [2668500, 1157500] },
      { text: 'Wildstrubel', kind: 'berg', lv95: [2604000, 1137000] },
      { text: 'Brünig', kind: 'berg', lv95: [2654800, 1179200] },
    ],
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
