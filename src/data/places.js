// Orte auf der Kantonskarte.
// lv95: Schweizer Landeskoordinaten [E, N] in Metern (Näherung).
// weight: relative Grösse des Gemeindegebiets in der Platzhalterkarte.
// icon: Symbol auf der Übersichtskarte (src/render/sprites/places.js).
// settlement: Ortskern auf der Ortskarte (src/buildings/settlement.js) – layout 'stadt' | 'burg' | 'dorf',
//   Anzahl Häuser und besondere Bauten (Typen aus src/data/buildings.js).
// start: Anfangsbestand beim Spielbeginn – Einwohner, Vorräte und Betriebe, die
//   rund um den Ortskern an passenden Stellen angelegt werden.
// climate: Abweichungen vom Mittelland – heating (Faktor auf Brennholz im Winter),
//   harvest (Faktor auf die Ernte der Höfe), snow (Monate mit Schnee, Januar … Dezember).
// lord: Herr des Ortes um 1300 (vereinfacht); rights: Herrschaftsrechte (Typen aus rights.js,
//   sonst DEFAULT_RIGHTS nach kind); debt: verschuldeter Herr – löst Pfänder selten aus.
// Neue Orte = neuer Eintrag hier; Story-Texte (Einleitung, Ereignisse) in src/data/story.js.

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
    settlement: {
      layout: 'burg', houses: 16,
      landmarks: [{ type: 'schloss', name: 'Schloss Thun' }],
    },
    start: { population: 50, holz: 60, brennholz: 50, stein: 30, nahrung: 80, buildings: { hof: 1, fischer: 1, holzfaeller: 1 } },
  },
  {
    id: 'reutigen', name: 'Reutigen', kind: 'dorf', icon: 'reutigen',
    lord: 'Herren von Strättligen', rights: ['twing', 'zehnt', 'kirchensatz', 'wald'],
    lv95: [2613500, 1170300], weight: 1.0,
    playable: true, difficulty: 'schwer',
    localCenter: [2613600, 1170000],
    settlement: {
      layout: 'dorf', houses: 6,
      landmarks: [{ type: 'kapelle', name: 'Marien-Wallfahrtskapelle' }],
    },
    start: { population: 22, holz: 50, brennholz: 30, stein: 20, nahrung: 40, buildings: { hof: 1, holzfaeller: 1 } },
    // Nordhang der Stockhornkette: lange, harte Winter, Schnee von November bis März
    climate: { heating: 1.4, harvest: 0.85, snow: [1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1] },
  },

  // Weitere Orte – vorerst nicht spielbar, aber mit Gemeindegebiet.
  { id: 'koeniz', name: 'Köniz', kind: 'dorf', icon: 'weiler', lv95: [2598100, 1197000], lord: 'Deutschordenshaus Köniz', rights: ['twing', 'zehnt', 'kirchensatz'] },
  { id: 'muri', name: 'Muri', kind: 'dorf', icon: 'weiler', lv95: [2603800, 1197700] },
  { id: 'bolligen', name: 'Bolligen', kind: 'dorf', icon: 'weiler', lv95: [2604500, 1202700] },
  { id: 'bremgarten', name: 'Bremgarten', kind: 'dorf', icon: 'weiler', lv95: [2598800, 1203500], lord: 'Herren von Bremgarten', rights: ['twing', 'zehnt', 'burg'] },
  { id: 'worb', name: 'Worb', kind: 'dorf', icon: 'weiler', lv95: [2609400, 1197700], lord: 'Herren von Kien', rights: ['twing', 'zehnt', 'burg'] },
  { id: 'belp', name: 'Belp', kind: 'dorf', icon: 'weiler', lv95: [2604600, 1193300], lord: 'Herren von Belp-Montenach', rights: ['twing', 'zehnt', 'burg'] },
  { id: 'muensingen', name: 'Münsingen', kind: 'dorf', icon: 'weiler', lv95: [2609300, 1191500] },
  { id: 'konolfingen', name: 'Konolfingen', kind: 'dorf', icon: 'weiler', lv95: [2613200, 1192300] },
  { id: 'wichtrach', name: 'Wichtrach', kind: 'dorf', icon: 'weiler', lv95: [2610500, 1188800] },
  { id: 'gerzensee', name: 'Gerzensee', kind: 'dorf', icon: 'weiler', lv95: [2608200, 1187700] },
  { id: 'oberdiessbach', name: 'Oberdiessbach', kind: 'dorf', icon: 'weiler', lv95: [2612900, 1187900] },
  { id: 'kiesen', name: 'Kiesen', kind: 'dorf', icon: 'weiler', lv95: [2611000, 1185300] },
  { id: 'riggisberg', name: 'Riggisberg', kind: 'dorf', icon: 'weiler', lv95: [2602500, 1184300] },
  { id: 'schwarzenburg', name: 'Schwarzenburg', kind: 'dorf', icon: 'weiler', lv95: [2592400, 1185200], lord: 'Grafen von Savoyen (Grasburg)', rights: ['twing', 'zehnt', 'burg'] },
  { id: 'wattenwil', name: 'Wattenwil', kind: 'dorf', icon: 'weiler', lv95: [2604700, 1179800] },
  { id: 'blumenstein', name: 'Blumenstein', kind: 'dorf', icon: 'weiler', lv95: [2605600, 1177200], lord: 'Herren von Blumenstein', rights: ['twing', 'zehnt', 'burg'] },
  { id: 'uetendorf', name: 'Uetendorf', kind: 'dorf', icon: 'weiler', lv95: [2609600, 1180700] },
  { id: 'thierachern', name: 'Thierachern', kind: 'dorf', icon: 'weiler', lv95: [2609500, 1178100] },
  { id: 'amsoldingen', name: 'Amsoldingen', kind: 'dorf', icon: 'weiler', lv95: [2609900, 1175300], lord: 'Chorherrenstift Amsoldingen', rights: ['twing', 'zehnt', 'kirchensatz'] },
  { id: 'steffisburg', name: 'Steffisburg', kind: 'dorf', icon: 'weiler', lv95: [2614300, 1181200], lord: 'Grafen von Kyburg', debt: true },
  { id: 'hilterfingen', name: 'Hilterfingen', kind: 'dorf', icon: 'weiler', lv95: [2616800, 1176300], lord: 'Freiherren von Eschenbach', rights: ['twing', 'zehnt', 'fischenz'] },
  { id: 'sigriswil', name: 'Sigriswil', kind: 'dorf', icon: 'weiler', lv95: [2620400, 1174600], rights: ['twing', 'zehnt', 'wald'] },
  { id: 'spiez', name: 'Spiez', kind: 'dorf', icon: 'weiler', lv95: [2617700, 1170500], lord: 'Freiherren von Strättligen', rights: ['twing', 'zehnt', 'burg', 'fischenz'] },
  { id: 'wimmis', name: 'Wimmis', kind: 'dorf', icon: 'weiler', lv95: [2614900, 1168300], lord: 'Freiherren von Weissenburg', rights: ['twing', 'zehnt', 'burg', 'wald'] },
];

export const PLACES_BY_ID = Object.fromEntries(PLACES.map((p) => [p.id, p]));
