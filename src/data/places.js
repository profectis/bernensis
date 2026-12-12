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
// Neue Orte = neuer Eintrag hier; Story-Texte (Einleitung, Ereignisse) in src/data/story.js.

export const PLACES = [
  {
    id: 'bern', name: 'Bern', kind: 'stadt', icon: 'bern',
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
  { id: 'koeniz', name: 'Köniz', kind: 'dorf', icon: 'weiler', lv95: [2598100, 1197000] },
  { id: 'muri', name: 'Muri', kind: 'dorf', icon: 'weiler', lv95: [2603800, 1197700] },
  { id: 'bolligen', name: 'Bolligen', kind: 'dorf', icon: 'weiler', lv95: [2604500, 1202700] },
  { id: 'bremgarten', name: 'Bremgarten', kind: 'dorf', icon: 'weiler', lv95: [2598800, 1203500] },
  { id: 'worb', name: 'Worb', kind: 'dorf', icon: 'weiler', lv95: [2609400, 1197700] },
  { id: 'belp', name: 'Belp', kind: 'dorf', icon: 'weiler', lv95: [2604600, 1193300] },
  { id: 'muensingen', name: 'Münsingen', kind: 'dorf', icon: 'weiler', lv95: [2609300, 1191500] },
  { id: 'konolfingen', name: 'Konolfingen', kind: 'dorf', icon: 'weiler', lv95: [2613200, 1192300] },
  { id: 'wichtrach', name: 'Wichtrach', kind: 'dorf', icon: 'weiler', lv95: [2610500, 1188800] },
  { id: 'gerzensee', name: 'Gerzensee', kind: 'dorf', icon: 'weiler', lv95: [2608200, 1187700] },
  { id: 'oberdiessbach', name: 'Oberdiessbach', kind: 'dorf', icon: 'weiler', lv95: [2612900, 1187900] },
  { id: 'kiesen', name: 'Kiesen', kind: 'dorf', icon: 'weiler', lv95: [2611000, 1185300] },
  { id: 'riggisberg', name: 'Riggisberg', kind: 'dorf', icon: 'weiler', lv95: [2602500, 1184300] },
  { id: 'schwarzenburg', name: 'Schwarzenburg', kind: 'dorf', icon: 'weiler', lv95: [2592400, 1185200] },
  { id: 'wattenwil', name: 'Wattenwil', kind: 'dorf', icon: 'weiler', lv95: [2604700, 1179800] },
  { id: 'blumenstein', name: 'Blumenstein', kind: 'dorf', icon: 'weiler', lv95: [2605600, 1177200] },
  { id: 'uetendorf', name: 'Uetendorf', kind: 'dorf', icon: 'weiler', lv95: [2609600, 1180700] },
  { id: 'thierachern', name: 'Thierachern', kind: 'dorf', icon: 'weiler', lv95: [2609500, 1178100] },
  { id: 'amsoldingen', name: 'Amsoldingen', kind: 'dorf', icon: 'weiler', lv95: [2609900, 1175300] },
  { id: 'steffisburg', name: 'Steffisburg', kind: 'dorf', icon: 'weiler', lv95: [2614300, 1181200] },
  { id: 'hilterfingen', name: 'Hilterfingen', kind: 'dorf', icon: 'weiler', lv95: [2616800, 1176300] },
  { id: 'sigriswil', name: 'Sigriswil', kind: 'dorf', icon: 'weiler', lv95: [2620400, 1174600] },
  { id: 'spiez', name: 'Spiez', kind: 'dorf', icon: 'weiler', lv95: [2617700, 1170500] },
  { id: 'wimmis', name: 'Wimmis', kind: 'dorf', icon: 'weiler', lv95: [2614900, 1168300] },
];

export const PLACES_BY_ID = Object.fromEntries(PLACES.map((p) => [p.id, p]));
