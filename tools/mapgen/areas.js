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
  // --- Urschweiz (seit 0.10.0) ---
  {
    id: 'uri',
    canton: 'uri',
    overview: { id: 'kanton-uri', name: 'Land Uri', mpt: 200, width: 245, height: 295, e0: 2670000, n0: 1209000 },
    labels: [
      { text: 'Urnersee', kind: 'wasser', lv95: [2688500, 1199500] },
      { text: 'Reuss', kind: 'wasser', lv95: [2692300, 1188500] },
      { text: 'Schöllenen', kind: 'berg', lv95: [2688400, 1167800] },
      { text: 'Gotthard', kind: 'berg', lv95: [2686500, 1157000] },
      { text: 'Urserental', kind: 'berg', lv95: [2683500, 1162800] },
      { text: 'Klausen', kind: 'berg', lv95: [2708000, 1191800] },
      { text: 'Schächental', kind: 'berg', lv95: [2697500, 1192300] },
      { text: 'Maderanertal', kind: 'berg', lv95: [2700500, 1181500] },
      { text: 'Uri-Rotstock', kind: 'berg', lv95: [2682500, 1191500] },
      { text: 'Rütli', kind: 'wald', lv95: [2687826, 1202794] },
    ],
  },
  {
    id: 'schwyz',
    canton: 'schwyz',
    overview: { id: 'kanton-schwyz', name: 'Land Schwyz', mpt: 200, width: 265, height: 220, e0: 2669000, n0: 1234000 },
    labels: [
      { text: 'Vierwaldstättersee', kind: 'wasser', lv95: [2681000, 1206500] },
      { text: 'Zugersee', kind: 'wasser', lv95: [2679500, 1217500] },
      { text: 'Lauerzersee', kind: 'wasser', lv95: [2687900, 1210500] },
      { text: 'Zürichsee', kind: 'wasser', lv95: [2700000, 1231500] },
      { text: 'Muota', kind: 'wasser', lv95: [2696500, 1205000] },
      { text: 'Sihl', kind: 'wasser', lv95: [2702500, 1221500] },
      { text: 'Linthebene', kind: 'wald', lv95: [2715000, 1227500] },
      { text: 'Rigi', kind: 'berg', lv95: [2679519, 1212281] },
      { text: 'Mythen', kind: 'berg', lv95: [2694000, 1211500] },
      { text: 'Morgarten', kind: 'berg', lv95: [2692381, 1217260] },
      { text: 'Pragel', kind: 'berg', lv95: [2709500, 1207000] },
    ],
  },
  {
    id: 'unterwalden',
    canton: 'unterwalden',
    overview: { id: 'kanton-unterwalden', name: 'Land Unterwalden', mpt: 200, width: 235, height: 180, e0: 2643000, n0: 1211000 },
    labels: [
      { text: 'Vierwaldstättersee', kind: 'wasser', lv95: [2676000, 1205000] },
      { text: 'Alpnachersee', kind: 'wasser', lv95: [2665500, 1201300] },
      { text: 'Sarnersee', kind: 'wasser', lv95: [2659500, 1191300] },
      { text: 'Lungernsee', kind: 'wasser', lv95: [2654500, 1183300] },
      { text: 'Engelberger Aa', kind: 'wasser', lv95: [2672200, 1193500] },
      { text: 'Kernwald', kind: 'wald', lv95: [2664800, 1197500] },
      { text: 'Pilatus', kind: 'berg', lv95: [2661900, 1203300] },
      { text: 'Stanserhorn', kind: 'berg', lv95: [2669600, 1198600] },
      { text: 'Titlis', kind: 'berg', lv95: [2675300, 1180200] },
      { text: 'Brünig', kind: 'berg', lv95: [2654800, 1179200] },
    ],
  },
  {
    id: 'zug',
    canton: 'zug',
    overview: { id: 'kanton-zug', name: 'Amt Zug', mpt: 200, width: 150, height: 125, e0: 2669000, n0: 1237000 },
    labels: [
      { text: 'Zugersee', kind: 'wasser', lv95: [2679500, 1221000] },
      { text: 'Ägerisee', kind: 'wasser', lv95: [2688500, 1219600] },
      { text: 'Lorze', kind: 'wasser', lv95: [2685500, 1229500] },
      { text: 'Reuss', kind: 'wasser', lv95: [2672000, 1229000] },
      { text: 'Zugerberg', kind: 'berg', lv95: [2684500, 1222500] },
      { text: 'Rossberg', kind: 'berg', lv95: [2686000, 1214500] },
    ],
  },
  {
    id: 'glarus',
    canton: 'glarus',
    overview: { id: 'kanton-glarus', name: 'Land Glarus', mpt: 200, width: 175, height: 250, e0: 2706000, n0: 1230000 },
    labels: [
      { text: 'Walensee', kind: 'wasser', lv95: [2731500, 1221300] },
      { text: 'Klöntalersee', kind: 'wasser', lv95: [2716500, 1209500] },
      { text: 'Linth', kind: 'wasser', lv95: [2722300, 1203000] },
      { text: 'Sernf', kind: 'wasser', lv95: [2728500, 1201500] },
      { text: 'Linthebene', kind: 'wald', lv95: [2717500, 1226500] },
      { text: 'Glärnisch', kind: 'berg', lv95: [2717000, 1205000] },
      { text: 'Tödi', kind: 'berg', lv95: [2710500, 1188000] },
      { text: 'Klausen', kind: 'berg', lv95: [2708000, 1191800] },
      { text: 'Kerenzerberg', kind: 'berg', lv95: [2728500, 1218500] },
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
