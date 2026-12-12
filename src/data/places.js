// Orte auf der Kantonskarte.
// lv95: Schweizer Landeskoordinaten [E, N] in Metern – Dörfer nach den Ortsnamen in swissTLMRegio,
//       Bern (Nydegg) und Thun (Altstadt unter dem Schloss) von Hand.
// weight: relative Grösse des Gemeindegebiets in der Platzhalterkarte.
// gemeinde: Name der Gemeinde in swissBOUNDARIES3D, falls er vom Ortsnamen abweicht (echte Karte).
// icon: Symbol auf der Übersichtskarte (src/render/sprites/places.js).
// settlement: Ortskern auf der Ortskarte (src/buildings/settlement.js) – layout 'stadt' | 'burg' | 'dorf',
//   Anzahl Häuser und besondere Bauten (Typen aus src/data/buildings.js).
// start: Anfangsbestand beim Spielbeginn – Einwohner, Vorräte und Betriebe, die
//   rund um den Ortskern an passenden Stellen angelegt werden.
// climate: Abweichungen vom Mittelland – heating (Faktor auf Brennholz im Winter),
//   harvest (Faktor auf die Ernte der Höfe), snow (Monate mit Schnee, Januar … Dezember).
// lord: Herr des Ortes um 1300 (vereinfacht); rights: Herrschaftsrechte (Typen aus rights.js,
//   sonst DEFAULT_RIGHTS nach kind); debt: verschuldeter Herr – löst Pfänder selten aus.
// canton: Kanton (src/data/cantons.js), ohne Angabe Bern – jeder spielbare Kanton hat drei Startorte.
// Neue Orte = neuer Eintrag hier (Bern zuerst: Regionen in den Karten zählen nach der Reihenfolge); Story-Texte (Einleitung, Ereignisse) in src/data/story.js.

export const PLACES = [
  {
    id: 'bern', name: 'Bern', kind: 'stadt', icon: 'bern',
    lord: 'Schultheiss und Rat',
    lv95: [2601000, 1199700], weight: 1.5,
    playable: true, difficulty: 'leicht',
    settlement: {
      layout: 'stadt', houses: 60,
      landmarks: [
        { type: 'kirche', name: 'Leutkirche St. Vinzenz' },
        { type: 'turm', name: 'Wehrturm (später Zytglogge)' },
        { type: 'markt', name: 'Markt an der Marktgasse' },
      ],
    },
    start: { population: 140, holz: 80, brennholz: 80, stein: 40, nahrung: 150, buildings: { hof: 3, holzfaeller: 2 } },
  },
  {
    id: 'thun', name: 'Thun', kind: 'burg', icon: 'thun',
    lord: 'Grafen von Kyburg', debt: true, rights: ['twing', 'markt', 'burg', 'fischenz'],
    lv95: [2614550, 1178750], weight: 1.35,
    playable: true, difficulty: 'mittel',
    localCenter: [2615100, 1177900], // Ortskarte mit dem Ausfluss der Aare aus dem Thunersee
    settlement: {
      layout: 'burg', houses: 16,
      landmarks: [{ type: 'schloss', name: 'Schloss Thun' }],
    },
    start: { population: 50, holz: 60, brennholz: 50, stein: 30, nahrung: 80, buildings: { hof: 1, fischer: 1, holzfaeller: 1 } },
  },
  {
    id: 'reutigen', name: 'Reutigen', kind: 'dorf', icon: 'reutigen',
    lord: 'Herren von Strättligen', rights: ['twing', 'zehnt', 'kirchensatz', 'wald'],
    lv95: [2613880, 1171450], weight: 1.0,
    playable: true, difficulty: 'schwer',
    localCenter: [2614000, 1171000], // Ortskarte: Hang der Stockhornkette und Talboden der Kander
    settlement: {
      layout: 'dorf', houses: 6,
      landmarks: [{ type: 'kapelle', name: 'Marien-Wallfahrtskapelle' }],
    },
    start: { population: 22, holz: 50, brennholz: 30, stein: 20, nahrung: 40, buildings: { hof: 1, holzfaeller: 1 } },
    // Nordhang der Stockhornkette: lange, harte Winter, Schnee von November bis März
    climate: { heating: 1.4, harvest: 0.85, snow: [1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1] },
  },

  // Weitere Orte – vorerst nicht spielbar, aber mit Gemeindegebiet.
  { id: 'koeniz', name: 'Köniz', kind: 'dorf', icon: 'weiler', lv95: [2598200, 1196910], lord: 'Deutschordenshaus Köniz', rights: ['twing', 'zehnt', 'kirchensatz'] },
  { id: 'muri', name: 'Muri', gemeinde: 'Muri bei Bern', kind: 'dorf', icon: 'weiler', lv95: [2603680, 1197830] },
  { id: 'bolligen', name: 'Bolligen', kind: 'dorf', icon: 'weiler', lv95: [2604460, 1202740] },
  { id: 'bremgarten', name: 'Bremgarten', gemeinde: 'Bremgarten bei Bern', kind: 'dorf', icon: 'weiler', lv95: [2600190, 1203020], lord: 'Herren von Bremgarten', rights: ['twing', 'zehnt', 'burg'] },
  { id: 'worb', name: 'Worb', kind: 'dorf', icon: 'weiler', lv95: [2609610, 1197510], lord: 'Herren von Kien', rights: ['twing', 'zehnt', 'burg'] },
  { id: 'belp', name: 'Belp', kind: 'dorf', icon: 'weiler', lv95: [2604620, 1193680], lord: 'Herren von Belp-Montenach', rights: ['twing', 'zehnt', 'burg'] },
  { id: 'muensingen', name: 'Münsingen', kind: 'dorf', icon: 'weiler', lv95: [2609450, 1191540] },
  { id: 'konolfingen', name: 'Konolfingen', kind: 'dorf', icon: 'weiler', lv95: [2613910, 1192080] },
  { id: 'wichtrach', name: 'Wichtrach', kind: 'dorf', icon: 'weiler', lv95: [2610520, 1188560] },
  { id: 'gerzensee', name: 'Gerzensee', kind: 'dorf', icon: 'weiler', lv95: [2608050, 1187510] },
  { id: 'oberdiessbach', name: 'Oberdiessbach', kind: 'dorf', icon: 'weiler', lv95: [2613710, 1187580] },
  { id: 'kiesen', name: 'Kiesen', kind: 'dorf', icon: 'weiler', lv95: [2611270, 1185500] },
  { id: 'riggisberg', name: 'Riggisberg', kind: 'dorf', icon: 'weiler', lv95: [2603000, 1184380] },
  { id: 'schwarzenburg', name: 'Schwarzenburg', kind: 'dorf', icon: 'weiler', lv95: [2592550, 1185300], lord: 'Grafen von Savoyen (Grasburg)', rights: ['twing', 'zehnt', 'burg'] },
  { id: 'wattenwil', name: 'Wattenwil', kind: 'dorf', icon: 'weiler', lv95: [2605390, 1179920] },
  { id: 'blumenstein', name: 'Blumenstein', kind: 'dorf', icon: 'weiler', lv95: [2606250, 1176640], lord: 'Herren von Blumenstein', rights: ['twing', 'zehnt', 'burg'] },
  { id: 'uetendorf', name: 'Uetendorf', kind: 'dorf', icon: 'weiler', lv95: [2610090, 1180410] },
  { id: 'thierachern', name: 'Thierachern', kind: 'dorf', icon: 'weiler', lv95: [2610460, 1178090] },
  { id: 'amsoldingen', name: 'Amsoldingen', kind: 'dorf', icon: 'weiler', lv95: [2610860, 1175170], lord: 'Chorherrenstift Amsoldingen', rights: ['twing', 'zehnt', 'kirchensatz'] },
  { id: 'steffisburg', name: 'Steffisburg', kind: 'dorf', icon: 'weiler', lv95: [2614870, 1180880], lord: 'Grafen von Kyburg', debt: true },
  { id: 'hilterfingen', name: 'Hilterfingen', kind: 'dorf', icon: 'weiler', lv95: [2616740, 1176080], lord: 'Freiherren von Eschenbach', rights: ['twing', 'zehnt', 'fischenz'] },
  { id: 'sigriswil', name: 'Sigriswil', kind: 'dorf', icon: 'weiler', lv95: [2621020, 1174060], rights: ['twing', 'zehnt', 'wald'] },
  { id: 'spiez', name: 'Spiez', kind: 'dorf', icon: 'weiler', lv95: [2618480, 1170590], lord: 'Freiherren von Strättligen', rights: ['twing', 'zehnt', 'burg', 'fischenz'] },
  { id: 'wimmis', name: 'Wimmis', kind: 'dorf', icon: 'weiler', lv95: [2615320, 1169420], lord: 'Freiherren von Weissenburg', rights: ['twing', 'zehnt', 'burg', 'wald'] },

  // --- Kanton Thurgau (Landgrafschaft der Habsburger) ---
  {
    id: 'frauenfeld', name: 'Frauenfeld', canton: 'thurgau', kind: 'stadt', icon: 'bern',
    lord: 'Schultheiss und Rat unter Habsburg',
    lv95: [2710116, 1268639],
    playable: true, difficulty: 'leicht',
    settlement: {
      layout: 'stadt', houses: 36,
      landmarks: [
        { type: 'schloss', name: 'Schloss Frauenfeld' },
        { type: 'kirche', name: 'Kirche St. Nikolaus' },
        { type: 'markt', name: 'Markt in der Stadt' },
      ],
    },
    start: { population: 110, holz: 70, brennholz: 70, stein: 35, nahrung: 130, buildings: { hof: 3, holzfaeller: 2 } },
  },
  {
    id: 'arbon', name: 'Arbon', canton: 'thurgau', kind: 'burg', icon: 'thun',
    lord: 'Bischof von Konstanz', rights: ['twing', 'markt', 'burg', 'fischenz'],
    lv95: [2750447, 1264579],
    playable: true, difficulty: 'mittel',
    localCenter: [2749500, 1263750], // Ortskarte: Stadt am Ufer, dahinter Äcker
    settlement: {
      layout: 'burg', houses: 14,
      landmarks: [{ type: 'schloss', name: 'Schloss Arbon' }],
    },
    start: { population: 45, holz: 80, brennholz: 60, stein: 25, nahrung: 75, buildings: { hof: 1, fischer: 1 } }, // Wald erst am Kartenrand
  },
  {
    id: 'tobel', name: 'Tobel', gemeinde: 'Tobel-Tägerschen', canton: 'thurgau', kind: 'dorf', icon: 'reutigen',
    lord: 'Johanniter-Kommende Tobel', rights: ['twing', 'zehnt', 'kirchensatz', 'wald'],
    lv95: [2720024, 1263937],
    playable: true, difficulty: 'schwer',
    settlement: {
      layout: 'dorf', houses: 5,
      landmarks: [{ type: 'kapelle', name: 'Kirche der Johanniter-Kommende' }],
    },
    start: { population: 20, holz: 45, brennholz: 30, stein: 15, nahrung: 35, buildings: { hof: 1, holzfaeller: 1 } },
    // Hügelland im Hinterthurgau: magere Böden, kalte Winter
    climate: { heating: 1.3, harvest: 0.85, snow: [1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1] },
  },
  { id: 'weinfelden', name: 'Weinfelden', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2725341, 1269887] },
  { id: 'bischofszell', name: 'Bischofszell', canton: 'thurgau', icon: 'weiler', lv95: [2735808, 1261747], kind: 'stadt', lord: 'Bischof von Konstanz' },
  { id: 'diessenhofen', name: 'Diessenhofen', canton: 'thurgau', icon: 'weiler', lv95: [2698777, 1282790], kind: 'stadt', lord: 'Herzöge von Habsburg' },
  { id: 'steckborn', name: 'Steckborn', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2715810, 1280423], lord: 'Abtei Reichenau', rights: ['twing', 'zehnt', 'fischenz'] },
  { id: 'kreuzlingen', name: 'Kreuzlingen', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2730385, 1279269], lord: 'Chorherrenstift Kreuzlingen', rights: ['twing', 'zehnt', 'kirchensatz'] },
  { id: 'romanshorn', name: 'Romanshorn', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2745970, 1270166], lord: 'Abtei St. Gallen', rights: ['twing', 'zehnt', 'fischenz'] },
  { id: 'amriswil', name: 'Amriswil', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2740370, 1268233] },
  { id: 'sulgen', name: 'Sulgen', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2731461, 1266823] },
  { id: 'buerglen', name: 'Bürglen', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2729047, 1268021], gemeinde: 'Bürglen (TG)', lord: 'Freiherren von Bürglen', rights: ['twing', 'zehnt', 'burg'] },
  { id: 'pfyn', name: 'Pfyn', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2714284, 1272870] },
  { id: 'ittingen', name: 'Ittingen', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2707897, 1271330], gemeinde: 'Warth-Weiningen', lord: 'Chorherrenstift Ittingen', rights: ['twing', 'zehnt', 'kirchensatz'] },
  { id: 'matzingen', name: 'Matzingen', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2712571, 1264339] },
  { id: 'stettfurt', name: 'Stettfurt', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2714185, 1264823] },
  { id: 'thundorf', name: 'Thundorf', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2714784, 1267238] },
  { id: 'aadorf', name: 'Aadorf', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2710357, 1260824] },
  { id: 'waengi', name: 'Wängi', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2714075, 1261779] },
  { id: 'sirnach', name: 'Sirnach', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2717892, 1258181] },
  { id: 'fischingen', name: 'Fischingen', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2715500, 1252768], lord: 'Kloster Fischingen', rights: ['twing', 'zehnt', 'kirchensatz', 'wald'] },
  { id: 'lommis', name: 'Lommis', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2717190, 1264153] },
  { id: 'bettwiesen', name: 'Bettwiesen', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2719365, 1262188] },
  { id: 'affeltrangen', name: 'Affeltrangen', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2719914, 1265265] },
  { id: 'wigoltingen', name: 'Wigoltingen', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2719745, 1273109] },
  { id: 'muellheim', name: 'Müllheim', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2717565, 1273538] },
  { id: 'herdern', name: 'Herdern', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2710638, 1273749] },
  { id: 'uesslingen', name: 'Uesslingen', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2704907, 1270868], gemeinde: 'Uesslingen-Buch' },
  { id: 'basadingen', name: 'Basadingen', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2698099, 1280633], gemeinde: 'Basadingen-Schlattingen' },
  { id: 'eschenz', name: 'Eschenz', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2707806, 1278513] },
  { id: 'mammern', name: 'Mammern', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2711031, 1278315] },
  { id: 'ermatingen', name: 'Ermatingen', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2723737, 1281188], lord: 'Abtei Reichenau', rights: ['twing', 'zehnt', 'fischenz'] },
  { id: 'taegerwilen', name: 'Tägerwilen', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2727329, 1279660] },
  { id: 'berg', name: 'Berg', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2730070, 1271528], gemeinde: 'Berg (TG)' },
  { id: 'altnau', name: 'Altnau', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2736695, 1274930] },
  { id: 'guettingen', name: 'Güttingen', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2738999, 1274209] },
  { id: 'uttwil', name: 'Uttwil', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2743015, 1272072] },
  { id: 'erlen', name: 'Erlen', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2734659, 1268240] },
  { id: 'egnach', name: 'Egnach', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2745916, 1267788] },
];

export const PLACES_BY_ID = Object.fromEntries(PLACES.map((p) => [p.id, p]));

/** Kanton eines Ortes (ohne Angabe: Bern). */
export const cantonOf = (placeOrId) => (typeof placeOrId === 'string' ? PLACES_BY_ID[placeOrId] : placeOrId)?.canton ?? 'bern';
/** Orte eines Kantons in der Reihenfolge oben. */
export const placesOf = (cantonId) => PLACES.filter((p) => cantonOf(p) === cantonId);
