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
// canton: Kanton (src/data/cantons.js), ohne Angabe Bern – jeder spielbare Kanton hat drei vorgeschlagene
//   Startorte (suggested); startbar ist jeder Ort, fehlende Werte setzt PLACE_DEFAULTS unten.
// alt: Höhe über Meer (Bergorte: rauheres Klima, siehe MOUNTAIN_CLIMATE); landmarks: besondere Bauten
//   des Ortskerns, wenn kein ganzes settlement angegeben ist.
// Neue Orte = neuer Eintrag hier (Bern zuerst: Regionen in den Karten zählen nach der Reihenfolge); Story-Texte (Einleitung, Ereignisse) in src/data/story.js.

export const PLACES = [
  {
    id: 'bern', name: 'Bern', kind: 'stadt', icon: 'bern',
    lord: 'Schultheiss und Rat',
    lv95: [2601000, 1199700], weight: 1.5,
    suggested: true, difficulty: 'leicht',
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
    suggested: true, difficulty: 'mittel',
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
    suggested: true, difficulty: 'schwer',
    localCenter: [2614000, 1171000], // Ortskarte: Hang der Stockhornkette und Talboden der Kander
    settlement: {
      layout: 'dorf', houses: 6,
      landmarks: [{ type: 'kapelle', name: 'Marien-Wallfahrtskapelle' }],
    },
    start: { population: 22, holz: 50, brennholz: 30, stein: 20, nahrung: 40, buildings: { hof: 1, holzfaeller: 1 } },
    // Nordhang der Stockhornkette: lange, harte Winter, Schnee von November bis März
    climate: { heating: 1.4, harvest: 0.85, snow: [1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1] },
  },

  // Weitere Orte – startbar mit den Vorgaben aus PLACE_DEFAULTS.
  { id: 'koeniz', name: 'Köniz', kind: 'dorf', icon: 'weiler', lv95: [2598200, 1196910], lord: 'Deutschordenshaus Köniz', rights: ['twing', 'zehnt', 'kirchensatz'] },
  { id: 'muri', name: 'Muri', gemeinde: 'Muri bei Bern', kind: 'dorf', icon: 'weiler', lv95: [2603680, 1197830], lord: 'Stadt Bern' },
  { id: 'bolligen', name: 'Bolligen', kind: 'dorf', icon: 'weiler', lv95: [2604460, 1202740], lord: 'Herren von Montenach (unter Berns Einfluss)' },
  { id: 'bremgarten', name: 'Bremgarten', gemeinde: 'Bremgarten bei Bern', kind: 'dorf', icon: 'weiler', lv95: [2600190, 1203020], lord: 'Herren von Bremgarten', rights: ['twing', 'zehnt', 'burg'] },
  { id: 'worb', name: 'Worb', kind: 'dorf', icon: 'weiler', lv95: [2609610, 1197510], lord: 'Freiherren von Kien', rights: ['twing', 'zehnt', 'burg'] },
  { id: 'belp', name: 'Belp', kind: 'dorf', icon: 'weiler', lv95: [2604620, 1193680], lord: 'Freiherren von Belp-Montenach', rights: ['twing', 'zehnt', 'burg'] },
  { id: 'muensingen', name: 'Münsingen', kind: 'dorf', icon: 'weiler', lv95: [2609450, 1191540], lord: 'Senn von Münsingen (Lehen der Kyburger)' },
  { id: 'konolfingen', name: 'Konolfingen', kind: 'dorf', icon: 'weiler', lv95: [2613910, 1192080], lord: 'Senn von Münsingen (Lehen der Kyburger)' },
  { id: 'wichtrach', name: 'Wichtrach', kind: 'dorf', icon: 'weiler', lv95: [2610520, 1188560], lord: 'Kloster Einsiedeln' },
  { id: 'gerzensee', name: 'Gerzensee', kind: 'dorf', icon: 'weiler', lv95: [2608050, 1187510], lord: 'Geteilte Herrschaft (Burg der Kramburg)' },
  { id: 'oberdiessbach', name: 'Oberdiessbach', kind: 'dorf', icon: 'weiler', lv95: [2613710, 1187580], lord: 'Senn von Münsingen (Lehen der Kyburger)' },
  { id: 'kiesen', name: 'Kiesen', kind: 'dorf', icon: 'weiler', lv95: [2611270, 1185500], lord: 'Kloster Interlaken' },
  { id: 'riggisberg', name: 'Riggisberg', kind: 'dorf', icon: 'weiler', lv95: [2603000, 1184380], alt: 763, lord: 'Herren von Burgistein' },
  { id: 'schwarzenburg', name: 'Schwarzenburg', kind: 'dorf', icon: 'weiler', lv95: [2592550, 1185300], alt: 792, lord: 'Reichsvogtei Grasburg (Habsburg)', rights: ['twing', 'zehnt', 'burg'] },
  { id: 'wattenwil', name: 'Wattenwil', kind: 'dorf', icon: 'weiler', lv95: [2605390, 1179920], lord: 'Grafen von Neuenburg-Nidau' },
  { id: 'blumenstein', name: 'Blumenstein', kind: 'dorf', icon: 'weiler', lv95: [2606250, 1176640], lord: 'Herren von Blumenstein', rights: ['twing', 'zehnt', 'burg'] },
  { id: 'uetendorf', name: 'Uetendorf', kind: 'dorf', icon: 'weiler', lv95: [2610090, 1180410], lord: 'Herren von Uetendorf' },
  { id: 'thierachern', name: 'Thierachern', kind: 'dorf', icon: 'weiler', lv95: [2610460, 1178090], lord: 'Freiherren von Strättligen' },
  { id: 'amsoldingen', name: 'Amsoldingen', kind: 'dorf', icon: 'weiler', lv95: [2610860, 1175170], lord: 'Chorherrenstift Amsoldingen', rights: ['twing', 'zehnt', 'kirchensatz'] },
  { id: 'steffisburg', name: 'Steffisburg', kind: 'dorf', icon: 'weiler', lv95: [2614870, 1180880], lord: 'Grafen von Kyburg', debt: true },
  { id: 'hilterfingen', name: 'Hilterfingen', kind: 'dorf', icon: 'weiler', lv95: [2616740, 1176080], lord: 'Chorherrenstift Amsoldingen', rights: ['twing', 'zehnt', 'fischenz'], start: { buildings: { fischer: 1 } } },
  { id: 'sigriswil', name: 'Sigriswil', kind: 'dorf', icon: 'weiler', lv95: [2621020, 1174060], alt: 800, lord: 'Grafen von Kyburg', rights: ['twing', 'zehnt', 'wald'] },
  { id: 'spiez', name: 'Spiez', kind: 'dorf', icon: 'weiler', lv95: [2618480, 1170590], lord: 'Thüring von Brandis (Reichslehen)', rights: ['twing', 'zehnt', 'burg', 'fischenz'], start: { buildings: { fischer: 1 } } },
  { id: 'wimmis', name: 'Wimmis', kind: 'dorf', icon: 'weiler', lv95: [2615320, 1169420], lord: 'Freiherren von Weissenburg', rights: ['twing', 'zehnt', 'burg', 'wald'] },

  // --- Seeland ---
  { id: 'biel', name: 'Biel', kind: 'stadt', icon: 'bern', lv95: [2585437, 1220654], lord: 'Fürstbischof von Basel', gemeinde: 'Biel/Bienne', rights: ['twing', 'zehnt', 'markt', 'fischenz'], start: { buildings: { fischer: 1 } }, landmarks: [{ type: 'kirche', name: 'Stadtkirche St. Benedikt' }, { type: 'markt', name: 'Ring' }] },
  { id: 'nidau', name: 'Nidau', kind: 'burg', icon: 'thun', lv95: [2585014, 1219744], lord: 'Grafen von Neuenburg-Nidau', rights: ['twing', 'markt', 'burg', 'fischenz'], start: { buildings: { fischer: 1 } }, landmarks: [{ type: 'schloss', name: 'Schloss Nidau' }] },
  { id: 'bueren', name: 'Büren', kind: 'burg', icon: 'thun', lv95: [2594970, 1220974], lord: 'Grafen von Neuenburg-Strassberg', gemeinde: 'Büren an der Aare', debt: true, landmarks: [{ type: 'schloss', name: 'Burg Büren' }] },
  { id: 'aarberg', name: 'Aarberg', kind: 'burg', icon: 'thun', lv95: [2587787, 1210502], lord: 'Grafen von Aarberg', debt: true, landmarks: [{ type: 'schloss', name: 'Burg Aarberg' }] },
  { id: 'erlach', name: 'Erlach', kind: 'burg', icon: 'thun', lv95: [2574057, 1210336], lord: 'Grafen von Neuenburg-Nidau', rights: ['twing', 'markt', 'burg', 'fischenz'], start: { buildings: { fischer: 1 } }, landmarks: [{ type: 'schloss', name: 'Schloss Erlach' }] },
  { id: 'ins', name: 'Ins', kind: 'dorf', icon: 'weiler', lv95: [2574714, 1206146], lord: 'Grafen von Neuenburg-Nidau' },
  { id: 'lyss', name: 'Lyss', kind: 'dorf', icon: 'weiler', lv95: [2589952, 1213672], lord: 'Grafen von Aarberg' },
  { id: 'twann', name: 'Twann', kind: 'dorf', icon: 'weiler', lv95: [2578588, 1216028], lord: 'Freiherren von Diesse', gemeinde: 'Twann-Tüscherz', rights: ['twing', 'zehnt', 'fischenz'], start: { buildings: { fischer: 1 } } },

  // --- Nördlich von Bern ---
  { id: 'muenchenbuchsee', name: 'Münchenbuchsee', kind: 'dorf', icon: 'weiler', lv95: [2600901, 1207850], lord: 'Johanniter-Kommende Buchsee', rights: ['twing', 'zehnt', 'kirchensatz'], landmarks: [{ type: 'kapelle', name: 'Kirche der Johanniter' }] },
  { id: 'jegenstorf', name: 'Jegenstorf', kind: 'dorf', icon: 'weiler', lv95: [2605208, 1211032], lord: 'Herren von Jegenstorf', rights: ['twing', 'zehnt', 'burg'] },
  { id: 'fraubrunnen', name: 'Fraubrunnen', kind: 'dorf', icon: 'weiler', lv95: [2606473, 1214831], lord: 'Zisterzienserinnenkloster Fraubrunnen', rights: ['twing', 'zehnt', 'kirchensatz'], landmarks: [{ type: 'kapelle', name: 'Klosterkirche Fraubrunnen' }] },
  { id: 'frienisberg', name: 'Frienisberg', kind: 'dorf', icon: 'weiler', lv95: [2591833, 1208467], lord: 'Zisterzienserkloster Frienisberg', gemeinde: 'Seedorf (BE)', rights: ['twing', 'zehnt', 'kirchensatz', 'wald'], landmarks: [{ type: 'kapelle', name: 'Klosterkirche Frienisberg' }] },
  { id: 'laupen', name: 'Laupen', kind: 'burg', icon: 'thun', lv95: [2584769, 1194796], lord: 'Reichsvogtei Laupen', debt: true, landmarks: [{ type: 'schloss', name: 'Schloss Laupen' }] },
  { id: 'utzenstorf', name: 'Utzenstorf', kind: 'dorf', icon: 'weiler', lv95: [2609093, 1219653], lord: 'Grafen von Kyburg (Burg Landshut)', rights: ['twing', 'zehnt', 'burg'] },

  // --- Emmental ---
  { id: 'burgdorf', name: 'Burgdorf', kind: 'stadt', icon: 'bern', lv95: [2613824, 1212085], lord: 'Grafen von Kyburg', debt: true, landmarks: [{ type: 'schloss', name: 'Schloss Burgdorf' }, { type: 'kirche', name: 'Stadtkirche' }, { type: 'markt', name: 'Kornhausmarkt' }] },
  { id: 'kirchberg', name: 'Kirchberg', kind: 'dorf', icon: 'weiler', lv95: [2611017, 1215126], lord: 'Herren von Thorberg (Vögte der Abtei Selz)', gemeinde: 'Kirchberg (BE)', rights: ['twing', 'zehnt', 'markt'] },
  { id: 'sumiswald', name: 'Sumiswald', kind: 'dorf', icon: 'weiler', lv95: [2623244, 1208694], alt: 700, lord: 'Deutschordenskommende Sumiswald', rights: ['twing', 'zehnt', 'kirchensatz'], landmarks: [{ type: 'kapelle', name: 'Kirche des Deutschen Ordens' }] },
  { id: 'langnau', name: 'Langnau', kind: 'dorf', icon: 'weiler', lv95: [2626339, 1198625], alt: 674, lord: 'Habsburg (Burg Spitzenberg)', gemeinde: 'Langnau im Emmental', rights: ['twing', 'zehnt', 'wald'] },
  { id: 'signau', name: 'Signau', kind: 'dorf', icon: 'weiler', lv95: [2621847, 1196729], alt: 686, lord: 'Freiherren von Signau', rights: ['twing', 'zehnt', 'burg'] },
  { id: 'trub', name: 'Trub', kind: 'dorf', icon: 'weiler', lv95: [2633312, 1199071], alt: 812, lord: 'Benediktinerkloster Trub', rights: ['twing', 'zehnt', 'kirchensatz', 'wald'], landmarks: [{ type: 'kapelle', name: 'Klosterkirche Trub' }] },

  // --- Oberaargau ---
  { id: 'langenthal', name: 'Langenthal', kind: 'dorf', icon: 'weiler', lv95: [2626666, 1229104], lord: 'Zisterzienserkloster St. Urban', rights: ['twing', 'zehnt', 'markt'] },
  { id: 'herzogenbuchsee', name: 'Herzogenbuchsee', kind: 'dorf', icon: 'weiler', lv95: [2620241, 1226365], lord: 'Grafen von Kyburg (Kastvögte)', rights: ['twing', 'zehnt', 'kirchensatz'], landmarks: [{ type: 'kapelle', name: 'Priorat St. Peter' }] },
  { id: 'wangen', name: 'Wangen', kind: 'burg', icon: 'thun', lv95: [2616359, 1231349], lord: 'Grafen von Kyburg', gemeinde: 'Wangen an der Aare', debt: true, landmarks: [] },
  { id: 'aarwangen', name: 'Aarwangen', kind: 'dorf', icon: 'weiler', lv95: [2625054, 1232190], lord: 'Herren von Aarwangen', rights: ['twing', 'zehnt', 'burg'] },
  { id: 'huttwil', name: 'Huttwil', kind: 'burg', icon: 'thun', lv95: [2630573, 1218242], lord: 'Grafen von Kyburg', debt: true, landmarks: [] },
  { id: 'wiedlisbach', name: 'Wiedlisbach', kind: 'burg', icon: 'thun', lv95: [2615532, 1233310], lord: 'Grafen von Neuenburg-Nidau', landmarks: [] },

  // --- Oberland ---
  { id: 'aarmuehle', name: 'Aarmühle', kind: 'dorf', icon: 'weiler', lv95: [2631765, 1170465], lord: 'Augustinerpropstei Interlaken', gemeinde: 'Interlaken', rights: ['twing', 'zehnt', 'kirchensatz', 'fischenz'], start: { buildings: { fischer: 1 } }, landmarks: [{ type: 'kapelle', name: 'Klosterkirche Interlaken' }] },
  { id: 'unterseen', name: 'Unterseen', kind: 'burg', icon: 'thun', lv95: [2631120, 1170635], lord: 'Freiherren von Eschenbach', debt: true, start: { buildings: { fischer: 1 } }, landmarks: [{ type: 'schloss', name: 'Burg Unterseen' }] },
  { id: 'brienz', name: 'Brienz', kind: 'dorf', icon: 'weiler', lv95: [2645222, 1178307], lord: 'Freiherren von Ringgenberg', gemeinde: 'Brienz (BE)', rights: ['twing', 'zehnt', 'fischenz'], start: { buildings: { fischer: 1 } } },
  { id: 'meiringen', name: 'Meiringen', kind: 'dorf', icon: 'weiler', lv95: [2657239, 1175461], alt: 599, lord: 'Reichsland Hasli (königlicher Amtmann)', rights: ['twing', 'zehnt', 'markt'] },
  { id: 'grindelwald', name: 'Grindelwald', kind: 'dorf', icon: 'weiler', lv95: [2645505, 1163869], alt: 1034, lord: 'Augustinerpropstei Interlaken', rights: ['twing', 'zehnt', 'wald'] },
  { id: 'lauterbrunnen', name: 'Lauterbrunnen', kind: 'dorf', icon: 'weiler', lv95: [2635862, 1160760], alt: 796, lord: 'Augustinerpropstei Interlaken', rights: ['twing', 'zehnt', 'wald'] },
  { id: 'frutigen', name: 'Frutigen', kind: 'dorf', icon: 'weiler', lv95: [2615834, 1159702], alt: 799, lord: 'Freiherren von Wädenswil', rights: ['twing', 'zehnt', 'burg'] },
  { id: 'adelboden', name: 'Adelboden', kind: 'dorf', icon: 'weiler', lv95: [2609249, 1149075], alt: 1350, lord: 'Freiherren von Wädenswil', rights: ['twing', 'zehnt', 'wald'] },
  { id: 'erlenbach', name: 'Erlenbach', kind: 'dorf', icon: 'weiler', lv95: [2608781, 1167765], alt: 707, lord: 'Freiherren von Weissenburg', gemeinde: 'Erlenbach im Simmental' },
  { id: 'zweisimmen', name: 'Zweisimmen', kind: 'dorf', icon: 'weiler', lv95: [2594849, 1155894], alt: 947, lord: 'Freiherren von Raron', rights: ['twing', 'zehnt', 'burg'] },
  { id: 'saanen', name: 'Saanen', kind: 'dorf', icon: 'weiler', lv95: [2586312, 1148688], alt: 1011, lord: 'Grafen von Greyerz', debt: true, rights: ['twing', 'zehnt', 'markt'] },
  { id: 'lenk', name: 'Lenk', kind: 'dorf', icon: 'weiler', lv95: [2600364, 1145133], alt: 1064, lord: 'Freiherren von Raron', rights: ['twing', 'zehnt', 'wald'] },

  // --- Berner Jura ---
  { id: 'laneuveville', name: 'La Neuveville', kind: 'burg', icon: 'thun', lv95: [2573565, 1212545], lord: 'Fürstbischof von Basel', rights: ['twing', 'zehnt', 'burg', 'fischenz'], start: { buildings: { fischer: 1 } }, landmarks: [{ type: 'schloss', name: 'Schlossberg' }] },
  { id: 'moutier', name: 'Moutier', kind: 'dorf', icon: 'weiler', lv95: [2595443, 1236719], lord: 'Chorherrenstift Moutier-Grandval', rights: ['twing', 'zehnt', 'kirchensatz'], landmarks: [{ type: 'kapelle', name: 'Stiftskirche Saint-Germain' }] },
  { id: 'saintimier', name: 'Saint-Imier', kind: 'dorf', icon: 'weiler', lv95: [2566999, 1222673], alt: 793, lord: 'Fürstbischof von Basel', rights: ['twing', 'zehnt', 'kirchensatz'], landmarks: [{ type: 'kapelle', name: 'Stiftskirche Saint-Imier' }] },
  { id: 'tavannes', name: 'Tavannes', kind: 'dorf', icon: 'weiler', lv95: [2581765, 1229971], alt: 754, lord: 'Chorherrenstift Moutier-Grandval' },
  { id: 'courtelary', name: 'Courtelary', kind: 'dorf', icon: 'weiler', lv95: [2571932, 1225093], alt: 701, lord: 'Fürstbischof von Basel' },
  { id: 'bellelay', name: 'Bellelay', kind: 'dorf', icon: 'weiler', lv95: [2579375, 1234654], alt: 931, lord: 'Prämonstratenserabtei Bellelay', gemeinde: 'Saicourt', rights: ['twing', 'zehnt', 'kirchensatz', 'wald'], landmarks: [{ type: 'kapelle', name: 'Abteikirche Bellelay' }] },

  // --- Jura (Fürstbistum Basel) ---
  { id: 'porrentruy', name: 'Porrentruy', kind: 'stadt', icon: 'bern', lv95: [2572796, 1251793], lord: 'Fürstbischof von Basel', landmarks: [{ type: 'schloss', name: 'Château de Porrentruy' }, { type: 'kirche', name: 'Église Saint-Germain' }, { type: 'markt', name: 'Marché' }] },
  { id: 'delemont', name: 'Delémont', kind: 'burg', icon: 'thun', lv95: [2593271, 1245755], lord: 'Fürstbischof von Basel', landmarks: [{ type: 'schloss', name: 'Burg der Bischöfe' }] },
  { id: 'saintursanne', name: 'Saint-Ursanne', kind: 'burg', icon: 'thun', lv95: [2578498, 1246022], lord: 'Chorherrenstift Saint-Ursanne', gemeinde: 'Clos du Doubs', rights: ['twing', 'zehnt', 'kirchensatz', 'fischenz'], landmarks: [] },
  { id: 'saignelegier', name: 'Saignelégier', kind: 'dorf', icon: 'weiler', lv95: [2566439, 1234008], alt: 981, lord: 'Fürstbischof von Basel', rights: ['twing', 'zehnt', 'wald'] },

  // --- Kanton Thurgau (Landgrafschaft der Habsburger) ---
  {
    id: 'frauenfeld', name: 'Frauenfeld', canton: 'thurgau', kind: 'stadt', icon: 'bern',
    lord: 'Herzöge von Habsburg',
    lv95: [2710116, 1268639],
    suggested: true, difficulty: 'leicht',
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
    suggested: true, difficulty: 'mittel',
    localCenter: [2749500, 1263750], // Ortskarte: Stadt am Ufer, dahinter Äcker
    settlement: {
      layout: 'burg', houses: 14,
      landmarks: [{ type: 'schloss', name: 'Schloss Arbon' }],
    },
    start: { population: 45, holz: 80, brennholz: 60, stein: 25, nahrung: 75, buildings: { hof: 1, fischer: 1, holzfaeller: 1 } }, // kein eigener Wald: dann Markt mit Holzhandel (START_EXTRA)
  },
  {
    id: 'tobel', name: 'Tobel', gemeinde: 'Tobel-Tägerschen', canton: 'thurgau', kind: 'dorf', icon: 'reutigen',
    lord: 'Johanniter-Kommende Tobel', rights: ['twing', 'zehnt', 'kirchensatz', 'wald'],
    lv95: [2720024, 1263937],
    suggested: true, difficulty: 'schwer',
    settlement: {
      layout: 'dorf', houses: 5,
      landmarks: [{ type: 'kapelle', name: 'Kirche der Johanniter-Kommende' }],
    },
    start: { population: 20, holz: 45, brennholz: 30, stein: 15, nahrung: 35, buildings: { hof: 1, holzfaeller: 1 } },
    // Hügelland im Hinterthurgau: magere Böden, kalte Winter
    climate: { heating: 1.3, harvest: 0.85, snow: [1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1] },
  },
  { id: 'weinfelden', name: 'Weinfelden', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2725341, 1269887], lord: 'Freiherren von Bussnang' },
  { id: 'bischofszell', name: 'Bischofszell', canton: 'thurgau', kind: 'stadt', icon: 'bern', lv95: [2735808, 1261747], lord: 'Bischof von Konstanz' },
  { id: 'diessenhofen', name: 'Diessenhofen', canton: 'thurgau', kind: 'stadt', icon: 'bern', lv95: [2698777, 1282790], lord: 'Herzöge von Habsburg', start: { buildings: { fischer: 1 } } },
  { id: 'steckborn', name: 'Steckborn', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2715810, 1280423], lord: 'Abtei Reichenau', rights: ['twing', 'zehnt', 'fischenz'], start: { buildings: { fischer: 1 } } },
  { id: 'kreuzlingen', name: 'Kreuzlingen', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2730385, 1279269], lord: 'Bischof von Konstanz (Vogtei Eggen)', rights: ['twing', 'zehnt', 'kirchensatz'], start: { buildings: { fischer: 1 } } },
  { id: 'romanshorn', name: 'Romanshorn', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2745970, 1270166], lord: 'Abtei St. Gallen', rights: ['twing', 'zehnt', 'fischenz'], start: { buildings: { fischer: 1 } } },
  { id: 'amriswil', name: 'Amriswil', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2740370, 1268233], lord: 'Bischof von Konstanz (Lehen)' },
  { id: 'sulgen', name: 'Sulgen', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2731461, 1266823], lord: 'Freiherren von Bürglen und Stift Kreuzlingen' },
  { id: 'buerglen', name: 'Bürglen', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2729047, 1268021], gemeinde: 'Bürglen (TG)', lord: 'Freiherren von Bürglen', rights: ['twing', 'zehnt', 'burg'] },
  { id: 'pfyn', name: 'Pfyn', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2714284, 1272870], lord: 'Domstift Konstanz' },
  { id: 'ittingen', name: 'Ittingen', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2707897, 1271330], gemeinde: 'Warth-Weiningen', lord: 'Chorherrenstift Ittingen', rights: ['twing', 'zehnt', 'kirchensatz'] },
  { id: 'matzingen', name: 'Matzingen', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2712571, 1264339], lord: 'Freiherren von Matzingen' },
  { id: 'stettfurt', name: 'Stettfurt', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2714185, 1264823], lord: 'Herren auf Burg Sonnenberg' },
  { id: 'thundorf', name: 'Thundorf', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2714784, 1267238], lord: 'Herzöge von Habsburg (Vogtei)' },
  { id: 'aadorf', name: 'Aadorf', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2710357, 1260824], lord: 'Abtei St. Gallen' },
  { id: 'waengi', name: 'Wängi', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2714075, 1261779], lord: 'Grafen von Toggenburg' },
  { id: 'sirnach', name: 'Sirnach', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2717892, 1258181], lord: 'Bischof von Konstanz (Amt Tannegg)' },
  { id: 'fischingen', name: 'Fischingen', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2715500, 1252768], lord: 'Kloster Fischingen', rights: ['twing', 'zehnt', 'kirchensatz', 'wald'] },
  { id: 'lommis', name: 'Lommis', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2717190, 1264153], lord: 'Herren von Lommis (Lehen)' },
  { id: 'bettwiesen', name: 'Bettwiesen', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2719365, 1262188], lord: 'Bischof von Konstanz (Amt Tannegg)' },
  { id: 'affeltrangen', name: 'Affeltrangen', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2719914, 1265265], lord: 'Johanniterkommende Tobel' },
  { id: 'wigoltingen', name: 'Wigoltingen', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2719745, 1273109], lord: 'Domkapitel Konstanz' },
  { id: 'muellheim', name: 'Müllheim', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2717565, 1273538], lord: 'Abtei Reichenau' },
  { id: 'herdern', name: 'Herdern', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2710638, 1273749], lord: 'Familie Bettler (Burg Herdern)' },
  { id: 'uesslingen', name: 'Uesslingen', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2704907, 1270868], lord: 'Chorherrenstift Ittingen', gemeinde: 'Uesslingen-Buch' },
  { id: 'basadingen', name: 'Basadingen', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2698099, 1280633], lord: 'Kloster St. Katharinental', gemeinde: 'Basadingen-Schlattingen' },
  { id: 'eschenz', name: 'Eschenz', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2707806, 1278513], lord: 'Kloster Einsiedeln', start: { buildings: { fischer: 1 } } },
  { id: 'mammern', name: 'Mammern', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2711031, 1278315], lord: 'Abtei St. Gallen', start: { buildings: { fischer: 1 } } },
  { id: 'ermatingen', name: 'Ermatingen', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2723737, 1281188], lord: 'Abtei Reichenau', rights: ['twing', 'zehnt', 'fischenz'], start: { buildings: { fischer: 1 } } },
  { id: 'taegerwilen', name: 'Tägerwilen', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2727329, 1279660], lord: 'Herren von Kastell (bischöfl. Lehen)' },
  { id: 'berg', name: 'Berg', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2730070, 1271528], lord: 'Bischof von Konstanz', gemeinde: 'Berg (TG)' },
  { id: 'altnau', name: 'Altnau', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2736695, 1274930], lord: 'Domkapitel Konstanz', start: { buildings: { fischer: 1 } } },
  { id: 'guettingen', name: 'Güttingen', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2738999, 1274209], lord: 'Freiherren von Güttingen', start: { buildings: { fischer: 1 } } },
  { id: 'uttwil', name: 'Uttwil', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2743015, 1272072], lord: 'Bischof von Konstanz, Kloster Münsterlingen', start: { buildings: { fischer: 1 } } },
  { id: 'erlen', name: 'Erlen', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2734659, 1268240], lord: 'Habsburg (Landgrafschaft Thurgau)' },
  { id: 'egnach', name: 'Egnach', canton: 'thurgau', kind: 'dorf', icon: 'weiler', lv95: [2745916, 1267788], lord: 'Bischof von Konstanz' },
  // --- Uri (seit 0.10.0): Talgemeinde, seit 1231 reichsfrei; Gotthardweg über die Schöllenen ---
  {
    id: 'altdorf', name: 'Altdorf', gemeinde: 'Altdorf (UR)', canton: 'uri', kind: 'stadt', icon: 'bern', alt: 458,
    lord: 'Talgemeinde Uri unter dem Reich', rights: ['twing', 'markt', 'kirchensatz'],
    lv95: [2691809, 1193068],
    suggested: true, difficulty: 'leicht',
    settlement: {
      layout: 'stadt', houses: 26,
      landmarks: [
        { type: 'kirche', name: 'Kirche St. Martin' },
        { type: 'markt', name: 'Markt im Flecken' },
      ],
    },
    start: { population: 80, holz: 70, brennholz: 60, stein: 35, nahrung: 100, buildings: { hof: 2, holzfaeller: 1, fischer: 1 } },
  },
  {
    id: 'silenen', name: 'Silenen', canton: 'uri', kind: 'burg', icon: 'thun', alt: 510,
    lord: 'Herren von Silenen (Meier des Fraumünsters)', rights: ['twing', 'zehnt', 'burg', 'markt'],
    lv95: [2693918, 1183121],
    suggested: true, difficulty: 'mittel',
    settlement: {
      layout: 'burg', houses: 12,
      landmarks: [{ type: 'schloss', name: 'Turm der Herren von Silenen' }],
    },
    start: { population: 40, holz: 60, brennholz: 50, stein: 35, nahrung: 60, buildings: { hof: 1, holzfaeller: 1, saeumerei: 1 } },
    climate: { heating: 1.2, harvest: 0.85, snow: [1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1] },
  },
  {
    id: 'andermatt', name: 'Andermatt', canton: 'uri', kind: 'dorf', icon: 'reutigen', alt: 1447,
    lord: 'Kloster Disentis (Tal Urseren)', rights: ['twing', 'zehnt', 'markt'],
    lv95: [2688734, 1165377],
    suggested: true, difficulty: 'schwer',
    settlement: {
      layout: 'dorf', houses: 6,
      landmarks: [{ type: 'kapelle', name: 'Kirche St. Kolumban' }],
    },
    start: { population: 22, holz: 60, brennholz: 45, stein: 20, nahrung: 45, buildings: { hof: 1, sennerei: 1, saeumerei: 1, holzfaeller: 1 } },
    climate: { heating: 1.6, harvest: 0.6, snow: [1, 1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1] },
  },
  { id: 'fluelen', name: 'Flüelen', canton: 'uri', kind: 'dorf', icon: 'weiler', alt: 435, lv95: [2690472, 1195029], lord: 'Fraumünsterabtei Zürich (Grundherr)', rights: ['twing', 'fischenz', 'markt'], start: { buildings: { fischer: 1 } } },
  { id: 'buerglen-ur', name: 'Bürglen', gemeinde: 'Bürglen (UR)', canton: 'uri', kind: 'dorf', icon: 'weiler', alt: 551, lv95: [2693357, 1192314], lord: 'Fraumünsterabtei Zürich (Meierhof)', rights: ['twing', 'zehnt', 'kirchensatz'] },
  { id: 'schattdorf', name: 'Schattdorf', canton: 'uri', kind: 'dorf', icon: 'weiler', alt: 481, lv95: [2692787, 1191162], lord: 'Kloster Wettingen (Turm und Güter)' },
  { id: 'attinghausen', name: 'Attinghausen', canton: 'uri', kind: 'burg', icon: 'thun', alt: 469, lv95: [2690909, 1190729], lord: 'Freiherren von Attinghausen' },
  { id: 'seedorf', name: 'Seedorf', gemeinde: 'Seedorf (UR)', canton: 'uri', kind: 'dorf', icon: 'weiler', alt: 452, lv95: [2689658, 1192941], lord: 'Lazariterhaus Seedorf', rights: ['twing', 'zehnt', 'kirchensatz'] },
  { id: 'erstfeld', name: 'Erstfeld', canton: 'uri', kind: 'dorf', icon: 'weiler', alt: 471, lv95: [2692536, 1186315], lord: 'Fraumünsterabtei Zürich (Meieramt)' },
  { id: 'unterschaechen', name: 'Unterschächen', canton: 'uri', kind: 'dorf', icon: 'weiler', alt: 1000, lv95: [2701548, 1191123], lord: 'Talgemeinde Uri', rights: ['twing', 'wald'] },
  { id: 'wassen', name: 'Wassen', canton: 'uri', kind: 'dorf', icon: 'weiler', alt: 916, lv95: [2688751, 1173400], lord: 'Kloster Wettingen und Herren von Wiler', rights: ['twing', 'wald'] },
  { id: 'hospental', name: 'Hospental', canton: 'uri', kind: 'burg', icon: 'thun', alt: 1456, lv95: [2686710, 1163826], lord: 'Herren von Hospental (Amtleute von Disentis)', rights: ['twing', 'markt', 'burg'] },

  // --- Schwyz: Talgemeinde mit dem Landammann; Marchenstreit mit Einsiedeln, Habsburg in Arth und Küssnacht ---
  {
    id: 'schwyz', name: 'Schwyz', canton: 'schwyz', kind: 'stadt', icon: 'bern', alt: 513,
    lord: 'Talgemeinde Schwyz unter dem Reich', rights: ['twing', 'markt', 'kirchensatz'],
    lv95: [2692221, 1208399],
    suggested: true, difficulty: 'leicht',
    settlement: {
      layout: 'stadt', houses: 26,
      landmarks: [
        { type: 'kirche', name: 'Kirche St. Martin' },
        { type: 'markt', name: 'Markt im Flecken' },
      ],
    },
    start: { population: 85, holz: 70, brennholz: 60, stein: 35, nahrung: 110, buildings: { hof: 2, holzfaeller: 1 } },
  },
  {
    id: 'arth', name: 'Arth', canton: 'schwyz', kind: 'dorf', icon: 'weiler', alt: 416,
    lord: 'Habsburger und Herren von Hünenberg', rights: ['twing', 'zehnt', 'fischenz', 'markt'],
    lv95: [2682321, 1213106],
    suggested: true, difficulty: 'mittel',
    settlement: {
      layout: 'dorf', houses: 10,
      landmarks: [{ type: 'kapelle', name: 'Kirche St. Georg' }],
    },
    start: { population: 40, holz: 55, brennholz: 45, stein: 25, nahrung: 65, buildings: { hof: 1, fischer: 1, holzfaeller: 1 } },
  },
  {
    id: 'muotathal', name: 'Muotathal', canton: 'schwyz', kind: 'dorf', icon: 'reutigen', alt: 610,
    lord: 'Talgemeinde Schwyz', rights: ['twing', 'zehnt', 'wald'],
    lv95: [2700794, 1203250],
    suggested: true, difficulty: 'schwer',
    settlement: {
      layout: 'dorf', houses: 5,
      landmarks: [{ type: 'kapelle', name: 'Kirche St. Sigismund' }],
    },
    start: { population: 20, holz: 50, brennholz: 35, stein: 20, nahrung: 40, buildings: { hof: 1, holzfaeller: 1, sennerei: 1 } },
    // enges Tal, lange Schatten: späte Ernte, harte Winter
    climate: { heating: 1.35, harvest: 0.8, snow: [1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1] },
  },
  { id: 'brunnen', name: 'Brunnen', gemeinde: 'Ingenbohl', canton: 'schwyz', kind: 'dorf', icon: 'weiler', alt: 435, lv95: [2688765, 1205453], lord: 'Talgemeinde Schwyz', rights: ['twing', 'fischenz', 'markt'], start: { buildings: { fischer: 1 } } },
  { id: 'steinen', name: 'Steinen', canton: 'schwyz', kind: 'dorf', icon: 'weiler', alt: 474, lv95: [2689246, 1211625], lord: 'Talgemeinde Schwyz' },
  { id: 'kuessnacht', name: 'Küssnacht', gemeinde: 'Küssnacht (SZ)', canton: 'schwyz', kind: 'burg', icon: 'thun', alt: 457, lv95: [2675627, 1215140], lord: 'Herren von Küssnacht unter Habsburg', rights: ['twing', 'zehnt', 'burg', 'fischenz'], start: { buildings: { fischer: 1 } } },
  { id: 'gersau', name: 'Gersau', canton: 'schwyz', kind: 'dorf', icon: 'weiler', alt: 436, lv95: [2682614, 1205043], lord: 'Habsburger (Hof des Klosters Muri)', rights: ['twing', 'fischenz'], start: { buildings: { fischer: 1 } } },
  { id: 'sattel', name: 'Sattel', canton: 'schwyz', kind: 'dorf', icon: 'weiler', alt: 828, lv95: [2691050, 1215483], lord: 'Talgemeinde Schwyz' },
  { id: 'einsiedeln', name: 'Einsiedeln', canton: 'schwyz', kind: 'burg', icon: 'thun', alt: 882, lv95: [2698984, 1220510], lord: 'Fürstabt von Einsiedeln', rights: ['twing', 'zehnt', 'markt', 'kirchensatz'], landmarks: [{ type: 'kirche', name: 'Klosterkirche Einsiedeln' }, { type: 'markt' }] },
  { id: 'pfaeffikon', name: 'Pfäffikon', gemeinde: 'Freienbach', canton: 'schwyz', kind: 'dorf', icon: 'weiler', alt: 416, lv95: [2701509, 1228718], lord: 'Kloster Einsiedeln (Hof Pfäffikon)', rights: ['twing', 'zehnt', 'fischenz'], start: { buildings: { fischer: 1 } } },
  { id: 'lachen', name: 'Lachen', canton: 'schwyz', kind: 'dorf', icon: 'weiler', alt: 407, lv95: [2707119, 1227800], lord: 'Habsburger (Erbe der Grafen von Rapperswil)', rights: ['twing', 'zehnt', 'fischenz'], start: { buildings: { fischer: 1 } } },
  { id: 'altendorf', name: 'Altendorf', canton: 'schwyz', kind: 'burg', icon: 'thun', alt: 421, lv95: [2705454, 1227767], lord: 'Habsburger (Erbe der Grafen von Rapperswil)' },

  // --- Unterwalden (Ob- und Nidwalden): Talgemeinden, Klöster Engelberg und Murbach, Habsburg ---
  {
    id: 'sarnen', name: 'Sarnen', canton: 'unterwalden', kind: 'stadt', icon: 'bern', alt: 472,
    lord: 'Habsburg (seit 1291), Kellner von Sarnen', rights: ['twing', 'markt', 'kirchensatz'],
    lv95: [2661506, 1194198],
    suggested: true, difficulty: 'leicht',
    settlement: {
      layout: 'stadt', houses: 24,
      landmarks: [
        { type: 'kirche', name: 'Kirche St. Peter und Paul' },
        { type: 'markt', name: 'Markt im Flecken' },
      ],
    },
    start: { population: 75, holz: 70, brennholz: 60, stein: 30, nahrung: 100, buildings: { hof: 2, holzfaeller: 1, fischer: 1 } },
  },
  {
    id: 'stans', name: 'Stans', canton: 'unterwalden', kind: 'stadt', icon: 'bern', alt: 450,
    lord: 'Habsburg (seit 1291), Meier von Stans', rights: ['twing', 'markt', 'kirchensatz'],
    lv95: [2670612, 1201116],
    suggested: true, difficulty: 'mittel',
    settlement: {
      layout: 'stadt', houses: 16,
      landmarks: [
        { type: 'kirche', name: 'Kirche St. Peter und Paul' },
        { type: 'markt', name: 'Markt im Flecken' },
      ],
    },
    start: { population: 50, holz: 55, brennholz: 45, stein: 25, nahrung: 70, buildings: { hof: 1, holzfaeller: 1 } },
  },
  {
    id: 'engelberg', name: 'Engelberg', canton: 'unterwalden', kind: 'dorf', icon: 'reutigen', alt: 1004,
    lord: 'Abt von Engelberg', rights: ['twing', 'zehnt', 'kirchensatz', 'wald'],
    lv95: [2673925, 1185884],
    suggested: true, difficulty: 'schwer',
    settlement: {
      layout: 'dorf', houses: 5,
      landmarks: [{ type: 'kapelle', name: 'Klosterkirche Engelberg' }],
    },
    start: { population: 20, holz: 50, brennholz: 40, stein: 20, nahrung: 40, buildings: { hof: 1, holzfaeller: 1, sennerei: 1 } },
  },
  { id: 'kerns', name: 'Kerns', canton: 'unterwalden', kind: 'dorf', icon: 'weiler', alt: 563, lv95: [2663763, 1194746], lord: 'Stift Beromünster (Hof und Kirche)' },
  { id: 'sachseln', name: 'Sachseln', canton: 'unterwalden', kind: 'dorf', icon: 'weiler', alt: 483, lv95: [2661056, 1191240], lord: 'Habsburg (seit 1291), Stift Beromünster', rights: ['twing', 'zehnt', 'fischenz'], start: { buildings: { fischer: 1 } } },
  { id: 'alpnach', name: 'Alpnach', canton: 'unterwalden', kind: 'dorf', icon: 'weiler', alt: 464, lv95: [2663431, 1199292], lord: 'Habsburg (Murbacher Hof seit 1291)', rights: ['twing', 'zehnt', 'fischenz'] },
  { id: 'giswil', name: 'Giswil', canton: 'unterwalden', kind: 'burg', icon: 'thun', alt: 484, lv95: [2657035, 1187621], lord: 'Habsburg (seit 1291), Herren von Rudenz' },
  { id: 'lungern', name: 'Lungern', canton: 'unterwalden', kind: 'dorf', icon: 'weiler', alt: 711, lv95: [2655064, 1181883], lord: 'Freiherren von Wolhusen', rights: ['twing', 'fischenz'], start: { buildings: { fischer: 1 } } },
  { id: 'buochs', name: 'Buochs', canton: 'unterwalden', kind: 'dorf', icon: 'weiler', alt: 445, lv95: [2674717, 1202991], lord: 'Kloster Engelberg (Hof Buochs)', rights: ['twing', 'zehnt', 'fischenz'], start: { buildings: { fischer: 1 } } },
  { id: 'beckenried', name: 'Beckenried', canton: 'unterwalden', kind: 'dorf', icon: 'weiler', alt: 436, lv95: [2678888, 1202298], lord: 'Kloster Engelberg und Habsburg', rights: ['twing', 'fischenz'], start: { buildings: { fischer: 1 } } },
  { id: 'stansstad', name: 'Stansstad', canton: 'unterwalden', kind: 'dorf', icon: 'weiler', alt: 435, lv95: [2668634, 1203270], lord: 'Habsburg (Murbacher Hof Stans)', rights: ['twing', 'fischenz'], start: { buildings: { fischer: 1 } } },
  { id: 'wolfenschiessen', name: 'Wolfenschiessen', canton: 'unterwalden', kind: 'dorf', icon: 'weiler', alt: 511, lv95: [2672946, 1195663], lord: 'Kloster Engelberg' },

  // --- Zug: habsburgische Stadt am See, Herren von Hünenberg, Einsiedeln im Ägerital ---
  {
    id: 'zug', name: 'Zug', canton: 'zug', kind: 'stadt', icon: 'bern', alt: 425,
    lord: 'Herzöge von Habsburg', rights: ['twing', 'markt', 'burg', 'fischenz'],
    lv95: [2681796, 1225446],
    suggested: true, difficulty: 'leicht',
    settlement: {
      layout: 'stadt', houses: 30,
      landmarks: [
        { type: 'schloss', name: 'Burg Zug' },
        { type: 'kirche', name: 'Kirche St. Michael' },
        { type: 'markt', name: 'Markt in der Stadt' },
      ],
    },
    start: { population: 90, holz: 70, brennholz: 65, stein: 35, nahrung: 120, buildings: { hof: 2, holzfaeller: 1, fischer: 1 } },
  },
  {
    id: 'huenenberg', name: 'Hünenberg', canton: 'zug', kind: 'burg', icon: 'thun', alt: 444,
    lord: 'Herren von Hünenberg', rights: ['twing', 'zehnt', 'burg', 'fischenz'],
    lv95: [2674852, 1225102],
    suggested: true, difficulty: 'mittel',
    settlement: {
      layout: 'burg', houses: 12,
      landmarks: [{ type: 'schloss', name: 'Burg Hünenberg' }],
    },
    start: { population: 40, holz: 60, brennholz: 50, stein: 30, nahrung: 65, buildings: { hof: 1, holzfaeller: 1 } },
  },
  {
    id: 'aegeri', name: 'Ägeri', gemeinde: 'Oberägeri', canton: 'zug', kind: 'dorf', icon: 'reutigen', alt: 736,
    lord: 'Kloster Einsiedeln (Hof Ägeri)', rights: ['twing', 'zehnt', 'fischenz'],
    lv95: [2689258, 1221035],
    suggested: true, difficulty: 'schwer',
    settlement: {
      layout: 'dorf', houses: 5,
      landmarks: [{ type: 'kapelle', name: 'Kirche St. Peter und Paul' }],
    },
    start: { population: 20, holz: 45, brennholz: 35, stein: 15, nahrung: 40, buildings: { hof: 1, holzfaeller: 1, fischer: 1 } },
  },
  { id: 'baar', name: 'Baar', canton: 'zug', kind: 'dorf', icon: 'weiler', alt: 443, lv95: [2682426, 1227747], lord: 'Habsburg (Vogtei), Kloster Kappel' },
  { id: 'cham', name: 'Cham', canton: 'zug', kind: 'dorf', icon: 'weiler', alt: 422, lv95: [2677352, 1226128], lord: 'Herren von Hünenberg (Lehen der Wolhuser)', rights: ['twing', 'zehnt', 'fischenz'], start: { buildings: { fischer: 1 } } },
  { id: 'steinhausen', name: 'Steinhausen', canton: 'zug', kind: 'dorf', icon: 'weiler', alt: 427, lv95: [2679340, 1227886], lord: 'Herren von Hünenberg (Lehen Habsburgs)' },
  { id: 'risch', name: 'Risch', canton: 'zug', kind: 'dorf', icon: 'weiler', alt: 440, lv95: [2677959, 1220915], lord: 'Herren von Hünenberg', rights: ['twing', 'zehnt', 'fischenz'], start: { buildings: { fischer: 1 } } },
  { id: 'menzingen', name: 'Menzingen', canton: 'zug', kind: 'dorf', icon: 'weiler', alt: 805, lv95: [2687324, 1225911], lord: 'Habsburg (Vogtei), Kloster Einsiedeln' },
  { id: 'walchwil', name: 'Walchwil', canton: 'zug', kind: 'dorf', icon: 'weiler', alt: 417, lv95: [2681534, 1217116], lord: 'Habsburg (Vogtei)', rights: ['twing', 'fischenz'], start: { buildings: { fischer: 1 } } },

  // --- Glarus: Land der Fürstäbtissin von Säckingen (St. Fridolin), Habsburg als Kastvogt und Meier ---
  // Heute nur drei Gemeinden (2011): Orte derselben Gemeinde teilen sie nach Nähe
  {
    id: 'glarus', name: 'Glarus', canton: 'glarus', kind: 'stadt', icon: 'bern', alt: 472,
    lord: 'Habsburg (Vogt und Meier für Säckingen)', rights: ['twing', 'markt', 'kirchensatz'],
    lv95: [2723873, 1211351],
    suggested: true, difficulty: 'leicht',
    settlement: {
      layout: 'stadt', houses: 22,
      landmarks: [
        { type: 'kirche', name: 'Kirche St. Fridolin und Hilarius' },
        { type: 'markt', name: 'Markt im Flecken' },
      ],
    },
    start: { population: 70, holz: 70, brennholz: 60, stein: 35, nahrung: 95, buildings: { hof: 2, holzfaeller: 1 } },
  },
  {
    id: 'naefels', name: 'Näfels', gemeinde: 'Glarus Nord', canton: 'glarus', kind: 'burg', icon: 'thun', alt: 437,
    lord: 'Habsburg (Burg Näfels, Meieramt)', rights: ['twing', 'zehnt', 'burg', 'markt'],
    lv95: [2723301, 1217784],
    suggested: true, difficulty: 'mittel',
    settlement: {
      layout: 'burg', houses: 12,
      landmarks: [{ type: 'schloss', name: 'Burg Näfels' }],
    },
    start: { population: 40, holz: 60, brennholz: 50, stein: 30, nahrung: 65, buildings: { hof: 1, holzfaeller: 1 } },
  },
  {
    id: 'elm', name: 'Elm', gemeinde: 'Glarus Süd', canton: 'glarus', kind: 'dorf', icon: 'reutigen', alt: 977,
    lord: 'Habsburg (Meieramt), Säckingen', rights: ['twing', 'zehnt', 'wald'],
    lv95: [2732066, 1197921],
    suggested: true, difficulty: 'schwer',
    settlement: {
      layout: 'dorf', houses: 5,
      landmarks: [{ type: 'kapelle', name: 'Kapelle im Sernftal' }],
    },
    start: { population: 20, holz: 50, brennholz: 40, stein: 20, nahrung: 40, buildings: { hof: 1, holzfaeller: 1, sennerei: 1 } },
  },
  { id: 'netstal', name: 'Netstal', gemeinde: 'Glarus', canton: 'glarus', kind: 'dorf', icon: 'weiler', alt: 464, lv95: [2722849, 1213926], lord: 'Habsburg (Meieramt), Säckingen' },
  { id: 'niederurnen', name: 'Niederurnen', gemeinde: 'Glarus Nord', canton: 'glarus', kind: 'burg', icon: 'thun', alt: 434, lv95: [2722492, 1220630], lord: 'Habsburg (Windegg), Stift Schänis' },
  { id: 'bilten', name: 'Bilten', gemeinde: 'Glarus Nord', canton: 'glarus', kind: 'dorf', icon: 'weiler', alt: 420, lv95: [2720542, 1223406], lord: 'Habsburg (Gaster), Stift Schänis' },
  { id: 'schwanden', name: 'Schwanden', gemeinde: 'Glarus Süd', canton: 'glarus', kind: 'dorf', icon: 'weiler', alt: 528, lv95: [2724425, 1206200], lord: 'Habsburg (Meieramt), Säckingen' },
  { id: 'matt', name: 'Matt', gemeinde: 'Glarus Süd', canton: 'glarus', kind: 'dorf', icon: 'weiler', alt: 831, lv95: [2731831, 1202574], lord: 'Habsburg (Meieramt), Säckingen' },
  { id: 'linthal', name: 'Linthal', gemeinde: 'Glarus Süd', canton: 'glarus', kind: 'dorf', icon: 'weiler', alt: 660, lv95: [2718754, 1197572], lord: 'Habsburg (Meieramt), Säckingen', rights: ['twing', 'wald'] },
  // --- Luzern (seit 0.11.0): habsburgische Stadt an der Reuss, ringsum Habsburg, Freiherren und Stifte ---
  {
    id: 'luzern', name: 'Luzern', canton: 'luzern', kind: 'stadt', icon: 'bern', alt: 436,
    lord: 'Herzöge von Habsburg', rights: ['twing', 'markt', 'zehnt', 'fischenz'],
    lv95: [2666100, 1211750], weight: 1.4,
    suggested: true, difficulty: 'leicht',
    settlement: {
      layout: 'stadt', houses: 34,
      landmarks: [
        { type: 'kirche', name: 'Klosterkirche im Hof' },
        { type: 'turm', name: 'Turm in der Reuss (später Wasserturm)' },
        { type: 'markt', name: 'Markt an der Reuss' },
      ],
    },
    start: { population: 95, holz: 70, brennholz: 65, stein: 35, nahrung: 125, buildings: { hof: 2, holzfaeller: 1, fischer: 1 } },
  },
  {
    id: 'sempach', name: 'Sempach', canton: 'luzern', kind: 'burg', icon: 'thun', alt: 511,
    lord: 'Herzöge von Habsburg', rights: ['twing', 'markt', 'burg', 'fischenz'],
    lv95: [2657177, 1220699],
    suggested: true, difficulty: 'mittel',
    settlement: {
      layout: 'burg', houses: 14,
      landmarks: [{ type: 'turm', name: 'Stadtmauer mit Torturm' }, { type: 'markt', name: 'Markt im Städtchen' }],
    },
    start: { population: 45, holz: 60, brennholz: 50, stein: 30, nahrung: 75, buildings: { hof: 1, holzfaeller: 1, fischer: 1 } },
  },
  {
    id: 'entlebuch', name: 'Entlebuch', canton: 'luzern', kind: 'dorf', icon: 'reutigen', alt: 683,
    lord: 'Herzöge von Habsburg', rights: ['twing', 'zehnt', 'wald'],
    lv95: [2647415, 1204823],
    suggested: true, difficulty: 'schwer',
    settlement: {
      layout: 'dorf', houses: 6,
      landmarks: [{ type: 'kapelle', name: 'Pfarrkirche' }],
    },
    start: { population: 22, holz: 50, brennholz: 35, stein: 20, nahrung: 40, buildings: { hof: 1, holzfaeller: 1, sennerei: 1 } },
    climate: { heating: 1.3, harvest: 0.85, snow: [1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1] },
  },
  { id: 'kriens', name: 'Kriens', canton: 'luzern', kind: 'dorf', icon: 'weiler', alt: 480, lv95: [2663747, 1209595], lord: 'Herzöge von Habsburg' },
  { id: 'horw', name: 'Horw', canton: 'luzern', kind: 'dorf', icon: 'weiler', alt: 444, lv95: [2665816, 1207020], lord: 'Herzöge von Habsburg', rights: ['twing', 'zehnt', 'fischenz'], start: { buildings: { fischer: 1 } } },
  { id: 'malters', name: 'Malters', canton: 'luzern', kind: 'dorf', icon: 'weiler', alt: 496, lv95: [2656672, 1209861], lord: 'Herzöge von Habsburg' },
  { id: 'emmen', name: 'Emmen', canton: 'luzern', kind: 'dorf', icon: 'weiler', alt: 428, lv95: [2665477, 1214365], lord: 'Herzöge von Habsburg' },
  { id: 'ebikon', name: 'Ebikon', canton: 'luzern', kind: 'dorf', icon: 'weiler', alt: 423, lv95: [2668897, 1215267], lord: 'Herren von Heidegg' },
  { id: 'root', name: 'Root', canton: 'luzern', kind: 'dorf', icon: 'weiler', alt: 421, lv95: [2672537, 1219175], lord: 'Herzöge von Habsburg' },
  { id: 'meggen', name: 'Meggen', canton: 'luzern', kind: 'dorf', icon: 'weiler', alt: 481, lv95: [2671041, 1211004], lord: 'Herzöge von Habsburg', rights: ['twing', 'zehnt', 'fischenz'], start: { buildings: { fischer: 1 } } },
  { id: 'weggis', name: 'Weggis', canton: 'luzern', kind: 'dorf', icon: 'weiler', alt: 435, lv95: [2675755, 1209533], lord: 'Kloster Pfäfers', rights: ['twing', 'zehnt', 'fischenz'], start: { buildings: { fischer: 1 } } },
  { id: 'vitznau', name: 'Vitznau', canton: 'luzern', kind: 'dorf', icon: 'weiler', alt: 435, lv95: [2679444, 1207096], lord: 'Kloster Pfäfers', rights: ['twing', 'fischenz'], start: { buildings: { fischer: 1 } } },
  { id: 'rothenburg', name: 'Rothenburg', canton: 'luzern', kind: 'burg', icon: 'thun', alt: 489, lv95: [2663242, 1216172], lord: 'Herzöge von Habsburg' },
  { id: 'sursee', name: 'Sursee', canton: 'luzern', kind: 'burg', icon: 'thun', alt: 502, lv95: [2651009, 1224746], lord: 'Herzöge von Habsburg', rights: ['twing', 'markt', 'burg', 'fischenz'], start: { buildings: { fischer: 1 } } },
  { id: 'beromuenster', name: 'Beromünster', canton: 'luzern', kind: 'dorf', icon: 'weiler', alt: 642, lv95: [2657127, 1228689], lord: 'Chorherrenstift Beromünster', rights: ['twing', 'zehnt', 'kirchensatz'] },
  { id: 'hochdorf', name: 'Hochdorf', canton: 'luzern', kind: 'dorf', icon: 'weiler', alt: 485, lv95: [2664551, 1224368], lord: 'Herzöge von Habsburg' },
  { id: 'hitzkirch', name: 'Hitzkirch', canton: 'luzern', kind: 'dorf', icon: 'weiler', alt: 498, lv95: [2662463, 1230795], lord: 'Deutscher Orden (Kommende Hitzkirch)', rights: ['twing', 'zehnt', 'fischenz'], start: { buildings: { fischer: 1 } } },
  { id: 'eschenbach-lu', name: 'Eschenbach', gemeinde: 'Eschenbach (LU)', canton: 'luzern', kind: 'dorf', icon: 'weiler', alt: 473, lv95: [2666881, 1220574], lord: 'Freiherren von Eschenbach' },
  { id: 'willisau', name: 'Willisau', canton: 'luzern', kind: 'burg', icon: 'thun', alt: 557, lv95: [2642046, 1219069], lord: 'Freiherren von Hasenburg' },
  { id: 'wolhusen', name: 'Wolhusen', canton: 'luzern', kind: 'burg', icon: 'thun', alt: 565, lv95: [2648725, 1211927], lord: 'Freiherren von Wolhusen' },
  { id: 'ruswil', name: 'Ruswil', canton: 'luzern', kind: 'dorf', icon: 'weiler', alt: 637, lv95: [2652234, 1215005], lord: 'Freiherren von Wolhusen' },
  { id: 'schuepfheim', name: 'Schüpfheim', canton: 'luzern', kind: 'dorf', icon: 'weiler', alt: 719, lv95: [2644185, 1200438], lord: 'Herzöge von Habsburg', rights: ['twing', 'wald'] },
  { id: 'escholzmatt', name: 'Escholzmatt', gemeinde: 'Escholzmatt-Marbach', canton: 'luzern', kind: 'dorf', icon: 'weiler', alt: 855, lv95: [2637753, 1196043], lord: 'Herzöge von Habsburg', rights: ['twing', 'wald'] },
  { id: 'st-urban', name: 'St. Urban', gemeinde: 'Pfaffnau', canton: 'luzern', kind: 'dorf', icon: 'weiler', alt: 447, lv95: [2630229, 1231359], lord: 'Zisterzienserkloster St. Urban', rights: ['twing', 'zehnt', 'kirchensatz'] },
  { id: 'reiden', name: 'Reiden', canton: 'luzern', kind: 'dorf', icon: 'weiler', alt: 457, lv95: [2640309, 1233062], lord: 'Johanniterkommende Reiden' },
  { id: 'ettiswil', name: 'Ettiswil', canton: 'luzern', kind: 'dorf', icon: 'weiler', alt: 517, lv95: [2643877, 1222234], lord: 'Freiherren von Wediswil' },
  { id: 'triengen', name: 'Triengen', canton: 'luzern', kind: 'dorf', icon: 'weiler', alt: 517, lv95: [2648243, 1231852], lord: 'Freiherren von Aarburg' },
  { id: 'buttisholz', name: 'Buttisholz', canton: 'luzern', kind: 'dorf', icon: 'weiler', alt: 565, lv95: [2649789, 1218366], lord: 'Herzöge von Habsburg' },
  { id: 'neuenkirch', name: 'Neuenkirch', canton: 'luzern', kind: 'dorf', icon: 'weiler', alt: 552, lv95: [2658053, 1216855], lord: 'Herzöge von Habsburg' },

  // --- Zürich (seit 0.11.0): Reichsstadt an der Limmat, ringsum das kyburgische Erbe der Habsburger ---
  {
    id: 'zuerich', name: 'Zürich', canton: 'zuerich', kind: 'stadt', icon: 'bern', alt: 408,
    lord: 'Rat der Reichsstadt (Fraumünsterabtei)', rights: ['twing', 'markt', 'zehnt', 'fischenz'],
    lv95: [2683300, 1247500], weight: 1.5,
    suggested: true, difficulty: 'leicht',
    settlement: {
      layout: 'stadt', houses: 50,
      landmarks: [
        { type: 'kirche', name: 'Grossmünster' },
        { type: 'kapelle', name: 'Fraumünster' },
        { type: 'markt', name: 'Markt an der Limmat' },
      ],
    },
    start: { population: 130, holz: 80, brennholz: 80, stein: 40, nahrung: 150, buildings: { hof: 3, holzfaeller: 1, fischer: 1 } },
  },
  {
    id: 'kyburg', name: 'Kyburg', gemeinde: 'Illnau-Effretikon', canton: 'zuerich', kind: 'burg', icon: 'thun', alt: 629,
    lord: 'Herzöge von Habsburg', rights: ['twing', 'zehnt', 'burg', 'wald'],
    lv95: [2698389, 1257070],
    suggested: true, difficulty: 'mittel',
    settlement: {
      layout: 'burg', houses: 10,
      landmarks: [{ type: 'schloss', name: 'Kyburg' }],
    },
    start: { population: 40, holz: 60, brennholz: 50, stein: 30, nahrung: 70, buildings: { hof: 1, holzfaeller: 1 } },
  },
  {
    id: 'fischenthal', name: 'Fischenthal', canton: 'zuerich', kind: 'dorf', icon: 'reutigen', alt: 746,
    lord: 'Herzöge von Habsburg', rights: ['twing', 'zehnt', 'wald'],
    lv95: [2711969, 1243348],
    suggested: true, difficulty: 'schwer',
    settlement: {
      layout: 'dorf', houses: 5,
      landmarks: [{ type: 'kapelle', name: 'Kirche' }],
    },
    start: { population: 20, holz: 50, brennholz: 35, stein: 20, nahrung: 40, buildings: { hof: 1, holzfaeller: 1 } },
  },
  { id: 'winterthur', name: 'Winterthur', canton: 'zuerich', kind: 'stadt', icon: 'bern', alt: 439, lv95: [2696844, 1261673], lord: 'Herzöge von Habsburg' },
  { id: 'toess', name: 'Töss', gemeinde: 'Winterthur', canton: 'zuerich', kind: 'dorf', icon: 'weiler', alt: 435, lv95: [2696061, 1260620], lord: 'Dominikanerinnenkloster Töss', rights: ['twing', 'zehnt', 'kirchensatz'] },
  { id: 'grueningen', name: 'Grüningen', canton: 'zuerich', kind: 'burg', icon: 'thun', alt: 491, lv95: [2700107, 1237753], lord: 'Herzöge von Habsburg' },
  { id: 'regensberg', name: 'Regensberg', canton: 'zuerich', kind: 'burg', icon: 'thun', alt: 593, lv95: [2675212, 1259550], lord: 'Freiherren von Regensberg' },
  { id: 'eglisau', name: 'Eglisau', canton: 'zuerich', kind: 'burg', icon: 'thun', alt: 355, lv95: [2681515, 1270072], lord: 'Freiherren von Tengen', rights: ['twing', 'markt', 'burg', 'fischenz'], start: { buildings: { fischer: 1 } } },
  { id: 'buelach', name: 'Bülach', canton: 'zuerich', kind: 'dorf', icon: 'weiler', alt: 419, lv95: [2682806, 1264308], lord: 'Freiherren von Tengen' },
  { id: 'kloten', name: 'Kloten', canton: 'zuerich', kind: 'dorf', icon: 'weiler', alt: 435, lv95: [2686232, 1256118], lord: 'Herzöge von Habsburg' },
  { id: 'embrach', name: 'Embrach', canton: 'zuerich', kind: 'dorf', icon: 'weiler', alt: 428, lv95: [2687104, 1261817], lord: 'Chorherrenstift Embrach', rights: ['twing', 'zehnt', 'kirchensatz'] },
  { id: 'greifensee', name: 'Greifensee', canton: 'zuerich', kind: 'burg', icon: 'thun', alt: 439, lv95: [2693624, 1246779], lord: 'Herren von Landenberg (Pfand)', rights: ['twing', 'burg', 'fischenz'], start: { buildings: { fischer: 1 } } },
  { id: 'uster', name: 'Uster', canton: 'zuerich', kind: 'burg', icon: 'thun', alt: 462, lv95: [2696664, 1244961], lord: 'Freiherren von Bonstetten' },
  { id: 'waedenswil', name: 'Wädenswil', canton: 'zuerich', kind: 'burg', icon: 'thun', alt: 408, lv95: [2693568, 1231739], lord: 'Johanniterkommende Wädenswil', rights: ['twing', 'zehnt', 'burg', 'fischenz'], start: { buildings: { fischer: 1 } } },
  { id: 'richterswil', name: 'Richterswil', canton: 'zuerich', kind: 'dorf', icon: 'weiler', alt: 417, lv95: [2696000, 1229448], lord: 'Johanniterkommende Wädenswil', rights: ['twing', 'zehnt', 'fischenz'], start: { buildings: { fischer: 1 } } },
  { id: 'horgen', name: 'Horgen', canton: 'zuerich', kind: 'dorf', icon: 'weiler', alt: 408, lv95: [2687626, 1235092], lord: 'Freiherren von Eschenbach-Schnabelburg', rights: ['twing', 'zehnt', 'fischenz'], start: { buildings: { fischer: 1 } } },
  { id: 'thalwil', name: 'Thalwil', canton: 'zuerich', kind: 'dorf', icon: 'weiler', alt: 408, lv95: [2685437, 1239019], lord: 'Herzöge von Habsburg', rights: ['twing', 'zehnt', 'fischenz'], start: { buildings: { fischer: 1 } } },
  { id: 'kuesnacht-zh', name: 'Küsnacht', gemeinde: 'Küsnacht (ZH)', canton: 'zuerich', kind: 'dorf', icon: 'weiler', alt: 415, lv95: [2686255, 1241489], lord: 'Zürcher Familie Mülner', rights: ['twing', 'zehnt', 'fischenz'], start: { buildings: { fischer: 1 } } },
  { id: 'meilen', name: 'Meilen', canton: 'zuerich', kind: 'dorf', icon: 'weiler', alt: 419, lv95: [2691259, 1236112], lord: 'Freiherren von Regensberg', rights: ['twing', 'zehnt', 'fischenz'], start: { buildings: { fischer: 1 } } },
  { id: 'maennedorf', name: 'Männedorf', canton: 'zuerich', kind: 'dorf', icon: 'weiler', alt: 419, lv95: [2695221, 1234340], lord: 'Abtei Pfäfers', rights: ['twing', 'zehnt', 'fischenz'], start: { buildings: { fischer: 1 } } },
  { id: 'staefa', name: 'Stäfa', canton: 'zuerich', kind: 'dorf', icon: 'weiler', alt: 413, lv95: [2697197, 1233044], lord: 'Kloster Einsiedeln', rights: ['twing', 'zehnt', 'fischenz'], start: { buildings: { fischer: 1 } } },
  { id: 'rueti-zh', name: 'Rüti', gemeinde: 'Rüti (ZH)', canton: 'zuerich', kind: 'dorf', icon: 'weiler', alt: 469, lv95: [2706725, 1235217], lord: 'Prämonstratenserkloster Rüti', rights: ['twing', 'zehnt', 'kirchensatz'] },
  { id: 'bubikon', name: 'Bubikon', canton: 'zuerich', kind: 'dorf', icon: 'weiler', alt: 527, lv95: [2704495, 1236190], lord: 'Johanniterkommende Bubikon', rights: ['twing', 'zehnt', 'kirchensatz'] },
  { id: 'wald-zh', name: 'Wald', gemeinde: 'Wald (ZH)', canton: 'zuerich', kind: 'dorf', icon: 'weiler', alt: 614, lv95: [2711575, 1237006], lord: 'Herzöge von Habsburg', rights: ['twing', 'wald'] },
  { id: 'hinwil', name: 'Hinwil', canton: 'zuerich', kind: 'dorf', icon: 'weiler', alt: 573, lv95: [2706253, 1239996], lord: 'Ritter von Hinwil (Hochgericht Habsburg)' },
  { id: 'wetzikon', name: 'Wetzikon', gemeinde: 'Wetzikon (ZH)', canton: 'zuerich', kind: 'dorf', icon: 'weiler', alt: 531, lv95: [2702349, 1241855], lord: 'Freiherren von Wetzikon' },
  { id: 'pfaeffikon-zh', name: 'Pfäffikon', gemeinde: 'Pfäffikon', canton: 'zuerich', kind: 'dorf', icon: 'weiler', alt: 547, lv95: [2701700, 1247001], lord: 'Herzöge von Habsburg', rights: ['twing', 'zehnt', 'fischenz'], start: { buildings: { fischer: 1 } } },
  { id: 'kappel', name: 'Kappel', gemeinde: 'Kappel am Albis', canton: 'zuerich', kind: 'dorf', icon: 'weiler', alt: 573, lv95: [2682455, 1231299], lord: 'Zisterzienserkloster Kappel', rights: ['twing', 'zehnt', 'kirchensatz'] },
  { id: 'affoltern-zh', name: 'Affoltern', gemeinde: 'Affoltern am Albis', canton: 'zuerich', kind: 'dorf', icon: 'weiler', alt: 491, lv95: [2676877, 1236828], lord: 'Herzöge von Habsburg' },
  { id: 'knonau', name: 'Knonau', canton: 'zuerich', kind: 'dorf', icon: 'weiler', alt: 431, lv95: [2677574, 1230837], lord: 'Frauenstift Schänis' },
  { id: 'birmensdorf', name: 'Birmensdorf', gemeinde: 'Birmensdorf (ZH)', canton: 'zuerich', kind: 'dorf', icon: 'weiler', alt: 467, lv95: [2675404, 1245162], lord: 'Kloster St. Blasien' },
  { id: 'dietikon', name: 'Dietikon', canton: 'zuerich', kind: 'dorf', icon: 'weiler', alt: 391, lv95: [2672787, 1250878], lord: 'Kloster Wettingen', rights: ['twing', 'zehnt', 'fischenz'] },
  { id: 'regensdorf', name: 'Regensdorf', canton: 'zuerich', kind: 'dorf', icon: 'weiler', alt: 443, lv95: [2677780, 1253646], lord: 'Freiherren von Regensberg' },
  { id: 'andelfingen', name: 'Andelfingen', canton: 'zuerich', kind: 'dorf', icon: 'weiler', alt: 380, lv95: [2693271, 1272298], lord: 'Herzöge von Habsburg' },
  { id: 'stammheim', name: 'Stammheim', canton: 'zuerich', kind: 'dorf', icon: 'weiler', alt: 445, lv95: [2702390, 1276587], lord: 'Abtei St. Gallen' },
  { id: 'rheinau', name: 'Rheinau', canton: 'zuerich', kind: 'dorf', icon: 'weiler', alt: 390, lv95: [2687336, 1277618], lord: 'Benediktinerkloster Rheinau', rights: ['twing', 'zehnt', 'kirchensatz', 'fischenz'], start: { buildings: { fischer: 1 } } },
  { id: 'elgg', name: 'Elgg', canton: 'zuerich', kind: 'dorf', icon: 'weiler', alt: 536, lv95: [2707772, 1260798], lord: 'Herzöge von Habsburg' },
  { id: 'turbenthal', name: 'Turbenthal', canton: 'zuerich', kind: 'dorf', icon: 'weiler', alt: 553, lv95: [2706164, 1255061], lord: 'Abtei St. Gallen' },
  // --- Freiburg (seit 0.12.0): habsburgische Zähringerstadt an der Saane, ringsum Savoyen, Greyerz und der Bischof von Lausanne ---
  {
    id: 'freiburg', name: 'Freiburg', gemeinde: 'Fribourg', canton: 'freiburg', kind: 'stadt', icon: 'bern', alt: 629,
    lord: 'Herzöge von Habsburg', rights: ['twing', 'markt', 'zehnt', 'fischenz'],
    lv95: [2578456, 1183752], weight: 1.4,
    suggested: true, difficulty: 'leicht',
    settlement: {
      layout: 'stadt', houses: 36,
      landmarks: [
        { type: 'kirche', name: 'Kirche St. Nikolaus' },
        { type: 'markt', name: 'Markt im Burgquartier' },
        { type: 'turm', name: 'Tor an der Saane' },
      ],
    },
    start: { population: 100, holz: 70, brennholz: 65, stein: 40, nahrung: 125, buildings: { hof: 2, holzfaeller: 1, fischer: 1 } },
  },
  {
    id: 'murten', name: 'Murten', canton: 'freiburg', kind: 'burg', icon: 'thun', alt: 454,
    lord: 'König Albrecht (Reichsgut)', rights: ['twing', 'markt', 'burg', 'fischenz'],
    lv95: [2575614, 1197607],
    suggested: true, difficulty: 'mittel',
    settlement: {
      layout: 'burg', houses: 16,
      landmarks: [{ type: 'turm', name: 'Stadtmauer mit Toren' }, { type: 'markt', name: 'Markt in der Hauptgasse' }],
    },
    start: { population: 45, holz: 55, brennholz: 50, stein: 30, nahrung: 75, buildings: { hof: 1, holzfaeller: 1, fischer: 1 } },
  },
  {
    id: 'jaun', name: 'Jaun', canton: 'freiburg', kind: 'dorf', icon: 'reutigen', alt: 1014,
    lord: 'Herren von Corbières (Linie Jaun)', rights: ['twing', 'zehnt', 'wald'],
    lv95: [2587481, 1162190],
    suggested: true, difficulty: 'schwer',
    settlement: {
      layout: 'dorf', houses: 5,
      landmarks: [{ type: 'kapelle', name: 'Kirche' }],
    },
    start: { population: 20, holz: 50, brennholz: 40, stein: 20, nahrung: 40, buildings: { hof: 1, holzfaeller: 1, sennerei: 1 } },
    climate: { heating: 1.35, harvest: 0.8, snow: [1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1] },
  },
  { id: 'greyerz', name: 'Greyerz', gemeinde: 'Gruyères', canton: 'freiburg', kind: 'burg', icon: 'thun', alt: 828, lv95: [2572659, 1159231], lord: 'Grafen von Greyerz' },
  { id: 'bulle', name: 'Bulle', canton: 'freiburg', kind: 'burg', icon: 'thun', alt: 763, lv95: [2570788, 1162981], lord: 'Bischof von Lausanne' },
  { id: 'romont', name: 'Romont', gemeinde: 'Romont (FR)', canton: 'freiburg', kind: 'burg', icon: 'thun', alt: 723, lv95: [2559734, 1171388], lord: 'Herren von Savoyen-Waadt' },
  { id: 'estavayer', name: 'Estavayer', canton: 'freiburg', kind: 'burg', icon: 'thun', alt: 451, lv95: [2554842, 1188797], lord: 'Herren von Estavayer', rights: ['twing', 'zehnt', 'fischenz'], start: { buildings: { fischer: 1 } } },
  { id: 'rue', name: 'Rue', canton: 'freiburg', kind: 'burg', icon: 'thun', alt: 657, lv95: [2552790, 1163262], lord: 'Grafen von Savoyen' },
  { id: 'chatel-st-denis', name: 'Châtel-Saint-Denis', canton: 'freiburg', kind: 'burg', icon: 'thun', alt: 809, lv95: [2558740, 1152990], lord: 'Grafen von Savoyen' },
  { id: 'hauterive', name: 'Hauterive', gemeinde: 'Hauterive (FR)', canton: 'freiburg', kind: 'dorf', icon: 'weiler', alt: 676, lv95: [2574599, 1179398], lord: 'Abtei Hauterive' },
  { id: 'kerzers', name: 'Kerzers', canton: 'freiburg', kind: 'dorf', icon: 'weiler', alt: 454, lv95: [2581499, 1202823], lord: 'Kloster Payerne' },
  { id: 'duedingen', name: 'Düdingen', canton: 'freiburg', kind: 'dorf', icon: 'weiler', alt: 582, lv95: [2581003, 1188771], lord: 'Herren von Düdingen' },
  { id: 'tafers', name: 'Tafers', canton: 'freiburg', kind: 'dorf', icon: 'weiler', alt: 651, lv95: [2582995, 1184992], lord: 'Herren von Maggenberg' },
  { id: 'plaffeien', name: 'Plaffeien', canton: 'freiburg', kind: 'dorf', icon: 'weiler', alt: 849, lv95: [2588538, 1176562], lord: 'Kloster Rüeggisberg (unsicher)' },
  { id: 'giffers', name: 'Giffers', canton: 'freiburg', kind: 'dorf', icon: 'weiler', alt: 761, lv95: [2582556, 1178915], lord: 'Abtei Hauterive' },
  { id: 'ueberstorf', name: 'Ueberstorf', canton: 'freiburg', kind: 'dorf', icon: 'weiler', alt: 651, lv95: [2590262, 1190430], lord: 'Grafen von Thierstein (unsicher)' },
  { id: 'boesingen', name: 'Bösingen', canton: 'freiburg', kind: 'dorf', icon: 'weiler', alt: 550, lv95: [2583997, 1193586], lord: 'Kloster Magerau und Spital Freiburg' },
  { id: 'gurmels', name: 'Gurmels', canton: 'freiburg', kind: 'dorf', icon: 'weiler', alt: 542, lv95: [2579680, 1193701], lord: 'Grafen von Thierstein' },
  { id: 'belfaux', name: 'Belfaux', canton: 'freiburg', kind: 'dorf', icon: 'weiler', alt: 584, lv95: [2574674, 1185678], lord: 'Herzöge von Habsburg' },
  { id: 'marly', name: 'Marly', canton: 'freiburg', kind: 'dorf', icon: 'weiler', alt: 627, lv95: [2578742, 1180673], lord: 'Herren von Marly' },
  { id: 'montagny', name: 'Montagny', gemeinde: 'Montagny (FR)', canton: 'freiburg', kind: 'burg', icon: 'thun', alt: 563, lv95: [2565790, 1184308], lord: 'Herren von Montagny' },
  { id: 'corbieres', name: 'Corbières', canton: 'freiburg', kind: 'burg', icon: 'thun', alt: 704, lv95: [2574167, 1167596], lord: 'Herren von Corbières' },
  { id: 'charmey', name: 'Charmey', gemeinde: 'Val-de-Charmey', canton: 'freiburg', kind: 'dorf', icon: 'weiler', alt: 887, lv95: [2578928, 1163143], lord: 'Herren von Corbières-Charmey' },
  { id: 'broc', name: 'Broc', canton: 'freiburg', kind: 'dorf', icon: 'weiler', alt: 718, lv95: [2573919, 1161377], lord: 'Grafen von Greyerz' },
  { id: 'grandvillard', name: 'Grandvillard', canton: 'freiburg', kind: 'dorf', icon: 'weiler', alt: 762, lv95: [2572946, 1154260], lord: 'Grafen von Greyerz' },
  { id: 'surpierre', name: 'Surpierre', canton: 'freiburg', kind: 'burg', icon: 'thun', alt: 618, lv95: [2555740, 1177238], lord: 'Herren von Cossonay' },
  { id: 'cheyres', name: 'Cheyres', gemeinde: 'Cheyres-Châbles', canton: 'freiburg', kind: 'dorf', icon: 'weiler', alt: 454, lv95: [2550340, 1185128], lord: 'Herrschaft Font (savoyisches Lehen)', rights: ['twing', 'zehnt', 'fischenz'], start: { buildings: { fischer: 1 } } },
  { id: 'pont-en-ogoz', name: 'Pont-en-Ogoz', canton: 'freiburg', kind: 'burg', icon: 'thun', alt: 781, lv95: [2573031, 1170603], lord: 'Herren von Pont' },
  { id: 'attalens', name: 'Attalens', canton: 'freiburg', kind: 'burg', icon: 'thun', alt: 777, lv95: [2554722, 1151164], lord: 'Herren von Oron' },
  { id: 'treyvaux', name: 'Treyvaux', canton: 'freiburg', kind: 'dorf', icon: 'weiler', alt: 770, lv95: [2577002, 1175149], lord: 'Niklaus von Englisberg' },
  { id: 'marsens', name: 'Marsens', canton: 'freiburg', kind: 'dorf', icon: 'weiler', alt: 722, lv95: [2571167, 1167285], lord: 'Herren von Vuippens' },
  { id: 'wuennewil', name: 'Wünnewil', gemeinde: 'Wünnewil-Flamatt', canton: 'freiburg', kind: 'dorf', icon: 'weiler', alt: 607, lv95: [2587936, 1191542], lord: 'Ortsadel im Sensebezirk (unsicher)' },
  { id: 'rechthalten', name: 'Rechthalten', canton: 'freiburg', kind: 'dorf', icon: 'weiler', alt: 881, lv95: [2584891, 1179652], lord: 'Ritter von Maggenberg' },
  { id: 'vully', name: 'Vully', gemeinde: 'Mont-Vully', canton: 'freiburg', kind: 'dorf', icon: 'weiler', alt: 507, lv95: [2571996, 1199969], lord: 'Savoyen und weitere Herren', rights: ['twing', 'zehnt', 'fischenz'], start: { buildings: { fischer: 1 } } },

  // --- Solothurn (seit 0.12.0): Reichsstadt an der Aare, ringsum Frohburg, Buchegg und Thierstein ---
  {
    id: 'solothurn', name: 'Solothurn', canton: 'solothurn', kind: 'stadt', icon: 'bern', alt: 432,
    lord: 'Schultheiss und Rat (Reichsstadt)', rights: ['twing', 'markt', 'zehnt', 'fischenz'],
    lv95: [2607872, 1228216], weight: 1.3,
    suggested: true, difficulty: 'leicht',
    settlement: {
      layout: 'stadt', houses: 30,
      landmarks: [
        { type: 'kirche', name: 'Stift St. Ursus' },
        { type: 'markt', name: 'Markt an der Aare' },
        { type: 'turm', name: 'Stadtturm am Markt' },
      ],
    },
    start: { population: 90, holz: 70, brennholz: 65, stein: 35, nahrung: 120, buildings: { hof: 2, holzfaeller: 1, fischer: 1 } },
  },
  {
    id: 'olten', name: 'Olten', canton: 'solothurn', kind: 'burg', icon: 'thun', alt: 396,
    lord: 'Frohburg, Lehen des Bischofs von Basel', rights: ['twing', 'markt', 'burg', 'fischenz'],
    lv95: [2635333, 1244676],
    suggested: true, difficulty: 'mittel',
    settlement: {
      layout: 'burg', houses: 12,
      landmarks: [{ type: 'turm', name: 'Brückentor an der Aare' }, { type: 'markt', name: 'Markt im Städtchen' }],
    },
    start: { population: 40, holz: 60, brennholz: 50, stein: 30, nahrung: 70, buildings: { hof: 1, holzfaeller: 1, fischer: 1 } },
  },
  {
    id: 'beinwil', name: 'Beinwil', gemeinde: 'Beinwil (SO)', canton: 'solothurn', kind: 'dorf', icon: 'reutigen', alt: 600,
    lord: 'Kloster Beinwil (Kastvogt: Thierstein)', rights: ['twing', 'zehnt', 'wald'],
    lv95: [2611205, 1245627],
    suggested: true, difficulty: 'schwer',
    settlement: {
      layout: 'dorf', houses: 5,
      landmarks: [{ type: 'kirche', name: 'Klosterkirche' }],
    },
    start: { population: 22, holz: 55, brennholz: 40, stein: 25, nahrung: 40, buildings: { hof: 1, holzfaeller: 1 } },
    climate: { heating: 1.25, harvest: 0.85, snow: [1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1] },
  },
  { id: 'grenchen', name: 'Grenchen', canton: 'solothurn', kind: 'dorf', icon: 'weiler', alt: 451, lv95: [2596738, 1226823], lord: 'Grafen von Strassberg' },
  { id: 'selzach', name: 'Selzach', canton: 'solothurn', kind: 'dorf', icon: 'weiler', alt: 446, lv95: [2601414, 1228016], lord: 'Grafen von Strassberg' },
  { id: 'bettlach', name: 'Bettlach', canton: 'solothurn', kind: 'dorf', icon: 'weiler', alt: 479, lv95: [2598865, 1228061], lord: 'Grafen von Strassberg' },
  { id: 'biberist', name: 'Biberist', canton: 'solothurn', kind: 'dorf', icon: 'weiler', alt: 457, lv95: [2609016, 1225665], lord: 'Stift St. Ursen (Vogt: Grafen von Buchegg)' },
  { id: 'kriegstetten', name: 'Kriegstetten', canton: 'solothurn', kind: 'dorf', icon: 'weiler', alt: 453, lv95: [2612080, 1224843], lord: 'Herren von Halten (Kyburger Gefolgsleute)' },
  { id: 'messen', name: 'Messen', canton: 'solothurn', kind: 'dorf', icon: 'weiler', alt: 499, lv95: [2600699, 1215637], lord: 'Grafen von Buchegg (Landgrafen)' },
  { id: 'buchegg', name: 'Buchegg', canton: 'solothurn', kind: 'burg', icon: 'thun', alt: 545, lv95: [2605167, 1221195], lord: 'Grafen von Buchegg' },
  { id: 'balsthal', name: 'Balsthal', canton: 'solothurn', kind: 'burg', icon: 'thun', alt: 484, lv95: [2619555, 1240672], lord: 'Herren von Bechburg und Falkenstein' },
  { id: 'oensingen', name: 'Oensingen', canton: 'solothurn', kind: 'dorf', icon: 'weiler', alt: 465, lv95: [2621547, 1237777], lord: 'Grafen von Frohburg' },
  { id: 'egerkingen', name: 'Egerkingen', canton: 'solothurn', kind: 'dorf', icon: 'weiler', alt: 440, lv95: [2626848, 1241279], lord: 'Herren von Falkenstein' },
  { id: 'haegendorf', name: 'Hägendorf', canton: 'solothurn', kind: 'dorf', icon: 'weiler', alt: 434, lv95: [2630355, 1242411], lord: 'Grafen von Frohburg' },
  { id: 'trimbach', name: 'Trimbach', canton: 'solothurn', kind: 'dorf', icon: 'weiler', alt: 419, lv95: [2634378, 1245952], lord: 'Grafen von Frohburg' },
  { id: 'schoenenwerd', name: 'Schönenwerd', canton: 'solothurn', kind: 'dorf', icon: 'weiler', alt: 386, lv95: [2642533, 1246954], lord: 'Chorherrenstift Schönenwerd' },
  { id: 'lostorf', name: 'Lostorf', canton: 'solothurn', kind: 'dorf', icon: 'weiler', alt: 443, lv95: [2638502, 1248277], lord: 'Freiherren von Wartenfels' },
  { id: 'kienberg', name: 'Kienberg', canton: 'solothurn', kind: 'dorf', icon: 'weiler', alt: 549, lv95: [2639752, 1254478], lord: 'Herren von Kienberg (habsburgisches Lehen)' },
  { id: 'wolfwil', name: 'Wolfwil', canton: 'solothurn', kind: 'dorf', icon: 'weiler', alt: 423, lv95: [2626778, 1235371], lord: 'Herren von Bechburg und Falkenstein' },
  { id: 'kestenholz', name: 'Kestenholz', canton: 'solothurn', kind: 'dorf', icon: 'weiler', alt: 449, lv95: [2623711, 1236873], lord: 'Grafen von Frohburg' },
  { id: 'fulenbach', name: 'Fulenbach', canton: 'solothurn', kind: 'dorf', icon: 'weiler', alt: 424, lv95: [2630067, 1236386], lord: 'Grafen von Frohburg' },
  { id: 'laupersdorf', name: 'Laupersdorf', canton: 'solothurn', kind: 'dorf', icon: 'weiler', alt: 493, lv95: [2615939, 1240724], lord: 'Herren von Falkenstein' },
  { id: 'matzendorf', name: 'Matzendorf', canton: 'solothurn', kind: 'dorf', icon: 'weiler', alt: 510, lv95: [2614335, 1239642], lord: 'Stift St. Ursen (Dinghof)' },
  { id: 'muemliswil', name: 'Mümliswil', gemeinde: 'Mümliswil-Ramiswil', canton: 'solothurn', kind: 'dorf', icon: 'weiler', alt: 556, lv95: [2619873, 1243479], lord: 'Bischof von Basel; Kloster Beinwil' },
  { id: 'welschenrohr', name: 'Welschenrohr', gemeinde: 'Welschenrohr-Gänsbrunnen', canton: 'solothurn', kind: 'dorf', icon: 'weiler', alt: 680, lv95: [2606376, 1236426], lord: 'Stift Moutier-Grandval' },
  { id: 'dornach', name: 'Dornach', canton: 'solothurn', kind: 'dorf', icon: 'weiler', alt: 338, lv95: [2613421, 1258708], lord: 'Grafen von Thierstein' },
  { id: 'buesserach', name: 'Büsserach', canton: 'solothurn', kind: 'burg', icon: 'thun', alt: 420, lv95: [2607632, 1248982], lord: 'Grafen von Thierstein' },
  { id: 'seewen', name: 'Seewen', canton: 'solothurn', kind: 'dorf', icon: 'weiler', alt: 544, lv95: [2616544, 1253864], lord: 'Kloster Beinwil' },
  { id: 'rodersdorf', name: 'Rodersdorf', canton: 'solothurn', kind: 'dorf', icon: 'weiler', alt: 391, lv95: [2601317, 1258929], lord: 'Ritter von Rotberg' },
  { id: 'kleinluetzel', name: 'Kleinlützel', canton: 'solothurn', kind: 'dorf', icon: 'weiler', alt: 420, lv95: [2598505, 1252710], lord: 'Herren von Biederthal-Blauenstein' },
  // --- basel (seit 0.13.0) ---
  {
    id: 'basel', name: 'Basel', canton: 'basel', kind: 'stadt', icon: 'bern', alt: 278,
    lord: 'Fürstbischof von Basel', rights: ['twing', 'markt', 'zehnt', 'fischenz'],
    lv95: [2611479, 1266497], weight: 1.5,
    suggested: true, difficulty: 'leicht',
    settlement: {
      layout: 'stadt', houses: 40,
      landmarks: [
        { type: 'kirche', name: 'Münster auf dem Münsterhügel' },
        { type: 'markt', name: 'Kornmarkt vor dem Rathaus' },
        { type: 'turm', name: 'Rheinbrücke' },
      ],
    },
    start: { population: 110, holz: 70, brennholz: 65, stein: 40, nahrung: 130, buildings: { hof: 2, holzfaeller: 1, fischer: 1 } },
  },
  {
    id: 'liestal', name: 'Liestal', canton: 'basel', kind: 'burg', icon: 'thun', alt: 329,
    lord: 'Grafen von Homberg', rights: ['twing', 'markt', 'burg', 'zehnt'],
    lv95: [2622435, 1259459],
    suggested: true, difficulty: 'mittel',
    settlement: {
      layout: 'burg', houses: 12,
      landmarks: [{ type: 'turm', name: 'Stadttor' }, { type: 'markt', name: 'Markt im Städtchen' }],
    },
    start: { population: 40, holz: 60, brennholz: 50, stein: 30, nahrung: 70, buildings: { hof: 1, holzfaeller: 1 } },
  },
  {
    id: 'langenbruck', name: 'Langenbruck', canton: 'basel', kind: 'dorf', icon: 'reutigen', alt: 708,
    lord: 'Grafen von Frohburg', rights: ['twing', 'zehnt', 'wald'],
    lv95: [2624839, 1244350],
    suggested: true, difficulty: 'schwer',
    settlement: {
      layout: 'dorf', houses: 5,
      landmarks: [{ type: 'kapelle', name: 'Kapelle am Passweg' }],
    },
    start: { population: 22, holz: 55, brennholz: 40, stein: 25, nahrung: 40, buildings: { hof: 1, holzfaeller: 1 } },
    climate: { heating: 1.25, harvest: 0.85, snow: [1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1] },
  },
  { id: 'waldenburg', name: 'Waldenburg', canton: 'basel', kind: 'burg', icon: 'thun', alt: 525, lv95: [2623403, 1248153], lord: 'Grafen von Frohburg' },
  { id: 'sissach', name: 'Sissach', canton: 'basel', kind: 'dorf', icon: 'weiler', alt: 372, lv95: [2628009, 1257141], lord: 'Grafen von Homberg' },
  { id: 'gelterkinden', name: 'Gelterkinden', canton: 'basel', kind: 'dorf', icon: 'weiler', alt: 403, lv95: [2631527, 1257318], lord: 'Grafen von Frohburg und von Thierstein' },
  { id: 'rothenfluh', name: 'Rothenfluh', canton: 'basel', kind: 'dorf', icon: 'weiler', alt: 471, lv95: [2635941, 1256672], lord: 'Thiersteiner und Münch, Lehen des Domstifts' },
  { id: 'oltingen', name: 'Oltingen', canton: 'basel', kind: 'dorf', icon: 'weiler', alt: 580, lv95: [2637450, 1253596], lord: 'Grafen von Thierstein' },
  { id: 'buus', name: 'Buus', canton: 'basel', kind: 'dorf', icon: 'weiler', alt: 440, lv95: [2632020, 1261743], lord: 'Grafen von Frohburg' },
  { id: 'maisprach', name: 'Maisprach', canton: 'basel', kind: 'dorf', icon: 'weiler', alt: 371, lv95: [2630691, 1263703], lord: 'Grafen von Thierstein' },
  { id: 'wintersingen', name: 'Wintersingen', canton: 'basel', kind: 'dorf', icon: 'weiler', alt: 430, lv95: [2629031, 1260430], lord: 'Grafen von Thierstein' },
  { id: 'ormalingen', name: 'Ormalingen', canton: 'basel', kind: 'dorf', icon: 'weiler', alt: 419, lv95: [2632937, 1257660], lord: 'Grafen von Homberg oder von Thierstein' },
  { id: 'laeufelfingen', name: 'Läufelfingen', canton: 'basel', kind: 'dorf', icon: 'weiler', alt: 566, lv95: [2631452, 1249550], lord: 'Grafen von Homberg' },
  { id: 'diegten', name: 'Diegten', canton: 'basel', kind: 'dorf', icon: 'weiler', alt: 470, lv95: [2628080, 1251446], lord: 'Herren von Diegten und von Eptingen' },
  { id: 'eptingen', name: 'Eptingen', canton: 'basel', kind: 'burg', icon: 'thun', alt: 558, lv95: [2628816, 1248391], lord: 'Herren von Eptingen' },
  { id: 'hoelstein', name: 'Hölstein', canton: 'basel', kind: 'dorf', icon: 'weiler', alt: 419, lv95: [2624932, 1252671], lord: 'Herren von Eptingen (Lehen von Payerne)' },
  { id: 'bubendorf', name: 'Bubendorf', canton: 'basel', kind: 'dorf', icon: 'weiler', alt: 371, lv95: [2622399, 1255351], lord: 'Dompropstei Basel' },
  { id: 'ziefen', name: 'Ziefen', canton: 'basel', kind: 'dorf', icon: 'weiler', alt: 423, lv95: [2620077, 1253437], lord: 'Grafen von Frohburg und Herren von Eptingen' },
  { id: 'reigoldswil', name: 'Reigoldswil', canton: 'basel', kind: 'dorf', icon: 'weiler', alt: 509, lv95: [2619073, 1249675], lord: 'Grafen von Frohburg' },
  { id: 'frenkendorf', name: 'Frenkendorf', canton: 'basel', kind: 'dorf', icon: 'weiler', alt: 333, lv95: [2620842, 1261352], lord: 'Herren von Schauenburg (Frohburger Lehen)' },
  { id: 'pratteln', name: 'Pratteln', canton: 'basel', kind: 'dorf', icon: 'weiler', alt: 296, lv95: [2619074, 1263579], lord: 'Herren von Eptingen' },
  { id: 'muttenz', name: 'Muttenz', canton: 'basel', kind: 'burg', icon: 'thun', alt: 286, lv95: [2615536, 1263596], lord: 'Grafen von Homberg' },
  { id: 'augst', name: 'Augst', canton: 'basel', kind: 'dorf', icon: 'weiler', alt: 270, lv95: [2621900, 1264100], lord: 'Landgrafen im Sisgau (Homberger)' },
  { id: 'muenchenstein', name: 'Münchenstein', canton: 'basel', kind: 'burg', icon: 'thun', alt: 299, lv95: [2613495, 1263616], lord: 'Münch von Münchenstein' },
  { id: 'arlesheim', name: 'Arlesheim', canton: 'basel', kind: 'dorf', icon: 'weiler', alt: 334, lv95: [2613728, 1260425], lord: 'Fürstbischof von Basel' },
  { id: 'reinach-bl', name: 'Reinach', gemeinde: 'Reinach (BL)', canton: 'basel', kind: 'dorf', icon: 'weiler', alt: 302, lv95: [2611335, 1260260], lord: 'Fürstbischof von Basel' },
  { id: 'aesch-bl', name: 'Aesch', gemeinde: 'Aesch (BL)', canton: 'basel', kind: 'dorf', icon: 'weiler', alt: 312, lv95: [2612006, 1257352], lord: 'Grafen von Thierstein (Lehen)' },
  { id: 'pfeffingen', name: 'Pfeffingen', canton: 'basel', kind: 'burg', icon: 'thun', alt: 389, lv95: [2611261, 1256498], lord: 'Grafen von Thierstein' },
  { id: 'therwil', name: 'Therwil', canton: 'basel', kind: 'dorf', icon: 'weiler', alt: 306, lv95: [2608635, 1260984], lord: 'Grafen von Thierstein (Lehen)' },
  { id: 'allschwil', name: 'Allschwil', canton: 'basel', kind: 'dorf', icon: 'weiler', alt: 285, lv95: [2607276, 1266668], lord: 'Fürstbischof von Basel' },
  { id: 'binningen', name: 'Binningen', canton: 'basel', kind: 'dorf', icon: 'weiler', alt: 302, lv95: [2609974, 1265265], lord: 'Fürstbischof von Basel' },
  { id: 'riehen', name: 'Riehen', canton: 'basel', kind: 'dorf', icon: 'weiler', alt: 283, lv95: [2615849, 1270479], lord: 'Fürstbischof von Basel' },
  { id: 'laufen', name: 'Laufen', canton: 'basel', kind: 'burg', icon: 'thun', alt: 351, lv95: [2604658, 1252564], lord: 'Fürstbischof von Basel' },
  { id: 'zwingen', name: 'Zwingen', canton: 'basel', kind: 'burg', icon: 'thun', alt: 341, lv95: [2606927, 1254126], lord: 'Freiherren von Ramstein' },
  { id: 'liesberg', name: 'Liesberg', canton: 'basel', kind: 'dorf', icon: 'weiler', alt: 521, lv95: [2599259, 1250359], lord: 'Fürstbischof von Basel' },
  // --- schaffhausen (seit 0.13.0) ---
  {
    id: 'schaffhausen', name: 'Schaffhausen', canton: 'schaffhausen', kind: 'stadt', icon: 'bern', alt: 403,
    lord: 'Reichsstadt, Schultheiss von Randenburg', rights: ['twing', 'markt', 'zehnt', 'fischenz'],
    lv95: [2689629, 1283706], weight: 1.3,
    suggested: true, difficulty: 'leicht',
    settlement: {
      layout: 'stadt', houses: 30,
      landmarks: [
        { type: 'kirche', name: 'Kloster Allerheiligen' },
        { type: 'markt', name: 'Markt beim Schiffsländeplatz' },
        { type: 'turm', name: 'Obertor' },
      ],
    },
    start: { population: 90, holz: 70, brennholz: 65, stein: 35, nahrung: 120, buildings: { hof: 2, holzfaeller: 1, fischer: 1 } },
  },
  {
    id: 'stein-am-rhein', name: 'Stein am Rhein', canton: 'schaffhausen', kind: 'burg', icon: 'thun', alt: 402,
    lord: 'Freiherren von Hohenklingen', rights: ['twing', 'markt', 'burg', 'fischenz'],
    lv95: [2706718, 1279731],
    suggested: true, difficulty: 'mittel',
    settlement: {
      layout: 'burg', houses: 12,
      landmarks: [{ type: 'kirche', name: 'Kloster St. Georgen' }, { type: 'schloss', name: 'Burg Hohenklingen' }],
    },
    start: { population: 40, holz: 60, brennholz: 50, stein: 30, nahrung: 70, buildings: { hof: 1, holzfaeller: 1, fischer: 1 } },
  },
  {
    id: 'merishausen', name: 'Merishausen', canton: 'schaffhausen', kind: 'dorf', icon: 'reutigen', alt: 533,
    lord: 'Kloster Allerheiligen', rights: ['twing', 'zehnt', 'wald'],
    lv95: [2687717, 1290762],
    suggested: true, difficulty: 'schwer',
    settlement: {
      layout: 'dorf', houses: 5,
      landmarks: [{ type: 'kapelle', name: 'Kirche' }],
    },
    start: { population: 22, holz: 55, brennholz: 40, stein: 25, nahrung: 40, buildings: { hof: 1, holzfaeller: 1 } },
    climate: { heating: 1.2, harvest: 0.85, snow: [1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1] },
  },
  { id: 'neunkirch', name: 'Neunkirch', canton: 'schaffhausen', kind: 'burg', icon: 'thun', alt: 429, lv95: [2679820, 1282745], lord: 'Bischof von Konstanz' },
  { id: 'hallau', name: 'Hallau', canton: 'schaffhausen', kind: 'dorf', icon: 'weiler', alt: 421, lv95: [2676468, 1283407], lord: 'Kloster Allerheiligen (Grundherr)' },
  { id: 'oberhallau', name: 'Oberhallau', canton: 'schaffhausen', kind: 'dorf', icon: 'weiler', alt: 430, lv95: [2677943, 1284230], lord: 'Kloster Allerheiligen (Grundherr)' },
  { id: 'wilchingen', name: 'Wilchingen', canton: 'schaffhausen', kind: 'dorf', icon: 'weiler', alt: 426, lv95: [2677354, 1280165], lord: 'Grafen von Habsburg-Laufenburg (Landgrafen)' },
  { id: 'trasadingen', name: 'Trasadingen', canton: 'schaffhausen', kind: 'dorf', icon: 'weiler', alt: 408, lv95: [2674492, 1280299], lord: 'Herren von Radegg (Niedergericht)' },
  { id: 'schleitheim', name: 'Schleitheim', canton: 'schaffhausen', kind: 'dorf', icon: 'weiler', alt: 475, lv95: [2678649, 1289352], lord: 'Abtei Reichenau' },
  { id: 'beggingen', name: 'Beggingen', canton: 'schaffhausen', kind: 'dorf', icon: 'weiler', alt: 545, lv95: [2682370, 1291223], lord: 'Abtei Reichenau' },
  { id: 'siblingen', name: 'Siblingen', canton: 'schaffhausen', kind: 'dorf', icon: 'weiler', alt: 508, lv95: [2681127, 1285438], lord: 'Herren von Randenburg (Vogtei)' },
  { id: 'gaechlingen', name: 'Gächlingen', canton: 'schaffhausen', kind: 'dorf', icon: 'weiler', alt: 448, lv95: [2679528, 1284012], lord: 'Herren von Randegg (Niedergericht)' },
  { id: 'loehningen', name: 'Löhningen', canton: 'schaffhausen', kind: 'dorf', icon: 'weiler', alt: 479, lv95: [2683652, 1284013], lord: 'Kloster Allerheiligen (Mundat)' },
  { id: 'beringen', name: 'Beringen', canton: 'schaffhausen', kind: 'dorf', icon: 'weiler', alt: 456, lv95: [2685072, 1283666], lord: 'Hün von Beringen' },
  { id: 'neuhausen', name: 'Neuhausen', gemeinde: 'Neuhausen am Rheinfall', canton: 'schaffhausen', kind: 'dorf', icon: 'weiler', alt: 440, lv95: [2688539, 1281982], lord: 'Herren von Randenburg' },
  { id: 'thayngen', name: 'Thayngen', canton: 'schaffhausen', kind: 'dorf', icon: 'weiler', alt: 437, lv95: [2695101, 1289195], lord: 'Herren von Stoffeln und von Blumenegg' },
  { id: 'ramsen', name: 'Ramsen', canton: 'schaffhausen', kind: 'dorf', icon: 'weiler', alt: 413, lv95: [2703079, 1284970], lord: 'Klöster und Adlige (Grundherren)' },
  { id: 'ruedlingen', name: 'Rüdlingen', canton: 'schaffhausen', kind: 'dorf', icon: 'weiler', alt: 367, lv95: [2685280, 1270406], lord: 'Kloster Rheinau (Lehen: Tengen)' },
  { id: 'doerflingen', name: 'Dörflingen', canton: 'schaffhausen', kind: 'dorf', icon: 'weiler', alt: 441, lv95: [2696438, 1284700], lord: 'Habsburg (Truchsessen von Diessenhofen)' },
  { id: 'bargen-sh', name: 'Bargen', gemeinde: 'Bargen (SH)', canton: 'schaffhausen', kind: 'dorf', icon: 'weiler', alt: 605, lv95: [2687760, 1293977], lord: 'Rote von Randenburg (Mundat Allerheiligen)' },
  { id: 'lohn-sh', name: 'Lohn', gemeinde: 'Lohn (SH)', canton: 'schaffhausen', kind: 'dorf', icon: 'weiler', alt: 636, lv95: [2692412, 1290284], lord: 'Kloster Paradies' },
  { id: 'hemishofen', name: 'Hemishofen', canton: 'schaffhausen', kind: 'dorf', icon: 'weiler', alt: 412, lv95: [2704661, 1281596], lord: 'Freiherren von Hohenklingen' },
  // --- appenzell (seit 0.13.0) ---
  {
    id: 'appenzell', name: 'Appenzell', canton: 'appenzell', kind: 'dorf', icon: 'thun', alt: 785,
    lord: 'Abt von St. Gallen', rights: ['twing', 'zehnt', 'markt'],
    lv95: [2749035, 1244088],
    suggested: true, difficulty: 'leicht',
    settlement: {
      layout: 'dorf', houses: 14,
      landmarks: [{ type: 'kirche', name: 'Kirche St. Mauritius' }, { type: 'schloss', name: 'Hof des Abts' }],
    },
    start: { population: 50, holz: 65, brennholz: 60, stein: 30, nahrung: 90, buildings: { hof: 2, holzfaeller: 1, sennerei: 1 } },
  },
  {
    id: 'herisau', name: 'Herisau', canton: 'appenzell', kind: 'dorf', icon: 'thun', alt: 770,
    lord: 'Herren von Rosenberg, Meier des Abts', rights: ['twing', 'zehnt', 'burg'],
    lv95: [2738867, 1250122],
    suggested: true, difficulty: 'mittel',
    settlement: {
      layout: 'dorf', houses: 9,
      landmarks: [{ type: 'kirche', name: 'Kirche' }, { type: 'schloss', name: 'Burg Rosenberg' }],
    },
    start: { population: 35, holz: 60, brennholz: 50, stein: 25, nahrung: 60, buildings: { hof: 1, holzfaeller: 1 } },
  },
  {
    id: 'urnaesch', name: 'Urnäsch', canton: 'appenzell', kind: 'dorf', icon: 'reutigen', alt: 832,
    lord: 'Abt von St. Gallen', rights: ['twing', 'zehnt', 'wald'],
    lv95: [2739455, 1242434],
    suggested: true, difficulty: 'schwer',
    settlement: {
      layout: 'dorf', houses: 5,
      landmarks: [],
    },
    start: { population: 20, holz: 50, brennholz: 40, stein: 20, nahrung: 40, buildings: { hof: 1, holzfaeller: 1, sennerei: 1 } },
    climate: { heating: 1.3, harvest: 0.8, snow: [1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1] },
  },
  { id: 'hundwil', name: 'Hundwil', canton: 'appenzell', kind: 'dorf', icon: 'weiler', alt: 787, lv95: [2742229, 1247757], lord: 'Abt von St. Gallen' },
  { id: 'teufen-ar', name: 'Teufen', gemeinde: 'Teufen (AR)', canton: 'appenzell', kind: 'dorf', icon: 'weiler', alt: 833, lv95: [2747261, 1250727], lord: 'Abt von St. Gallen' },
  { id: 'trogen', name: 'Trogen', canton: 'appenzell', kind: 'dorf', icon: 'weiler', alt: 903, lv95: [2752906, 1252716], lord: 'Abt von St. Gallen' },
  { id: 'gais', name: 'Gais', canton: 'appenzell', kind: 'dorf', icon: 'weiler', alt: 933, lv95: [2752021, 1247518], lord: 'Abt von St. Gallen' },
  { id: 'speicher', name: 'Speicher', canton: 'appenzell', kind: 'dorf', icon: 'weiler', alt: 910, lv95: [2751301, 1253044], lord: 'Abt von St. Gallen' },
  { id: 'schwellbrunn', name: 'Schwellbrunn', canton: 'appenzell', kind: 'dorf', icon: 'weiler', alt: 967, lv95: [2736798, 1246123], lord: 'Abt von St. Gallen' },
  { id: 'gonten', name: 'Gonten', canton: 'appenzell', kind: 'dorf', icon: 'weiler', alt: 902, lv95: [2744213, 1243765], lord: 'Abt von St. Gallen' },
  { id: 'schwende', name: 'Schwende', gemeinde: 'Schwende-Rüte', canton: 'appenzell', kind: 'dorf', icon: 'weiler', alt: 838, lv95: [2750960, 1240739], lord: 'Abt von St. Gallen' },
  // --- St. Gallen (seit 0.13.1) ---
  {
    id: 'st-gallen', name: 'St. Gallen', canton: 'stgallen', kind: 'stadt', icon: 'bern', alt: 670,
    lord: 'Abt von St. Gallen', rights: ['twing', 'markt', 'zehnt'],
    lv95: [2745837, 1254254], weight: 1.3,
    suggested: true, difficulty: 'leicht',
    settlement: {
      layout: 'stadt', houses: 30,
      landmarks: [
        { type: 'kirche', name: 'Klosterkirche St. Gallus' },
        { type: 'markt', name: 'Markt vor dem Kloster' },
        { type: 'turm', name: 'Klostermauer' },
      ],
    },
    start: { population: 90, holz: 70, brennholz: 65, stein: 35, nahrung: 120, buildings: { hof: 2, holzfaeller: 1 } },
  },
  {
    id: 'rapperswil', name: 'Rapperswil', gemeinde: 'Rapperswil-Jona', canton: 'stgallen', kind: 'burg', icon: 'thun', alt: 409,
    lord: 'Gräfin Elisabeth von Rapperswil', rights: ['twing', 'markt', 'burg', 'fischenz'],
    lv95: [2704509, 1231466],
    suggested: true, difficulty: 'mittel',
    settlement: {
      layout: 'burg', houses: 12,
      landmarks: [{ type: 'schloss', name: 'Burg Rapperswil' }, { type: 'turm', name: 'Ringmauer' }],
    },
    start: { population: 40, holz: 60, brennholz: 50, stein: 30, nahrung: 70, buildings: { hof: 1, holzfaeller: 1, fischer: 1 } },
  },
  {
    id: 'grabs', name: 'Grabs', canton: 'stgallen', kind: 'dorf', icon: 'reutigen', alt: 476,
    lord: 'Grafen von Werdenberg-Heiligenberg', rights: ['twing', 'zehnt', 'wald'],
    lv95: [2752059, 1227621],
    suggested: true, difficulty: 'schwer',
    settlement: {
      layout: 'dorf', houses: 5,
      landmarks: [{ type: 'kapelle', name: 'Kirche' }],
    },
    start: { population: 22, holz: 55, brennholz: 40, stein: 25, nahrung: 40, buildings: { hof: 1, holzfaeller: 1 } },
    climate: { heating: 1.1, harvest: 0.9 },
  },
  { id: 'wil-sg', name: 'Wil', gemeinde: 'Wil (SG)', canton: 'stgallen', kind: 'burg', icon: 'thun', alt: 571, lv95: [2720960, 1258318], lord: 'Habsburg, umstritten mit dem Abt' },
  { id: 'rorschach', name: 'Rorschach', canton: 'stgallen', kind: 'dorf', icon: 'weiler', alt: 398, lv95: [2754746, 1260651], lord: 'Abt von St. Gallen' },
  { id: 'altstaetten', name: 'Altstätten', canton: 'stgallen', kind: 'burg', icon: 'thun', alt: 465, lv95: [2758934, 1249727], lord: 'Abt von St. Gallen' },
  { id: 'rheineck', name: 'Rheineck', canton: 'stgallen', kind: 'burg', icon: 'thun', alt: 400, lv95: [2762044, 1259502], lord: 'Reichsvogtei Rheineck' },
  { id: 'berneck', name: 'Berneck', canton: 'stgallen', kind: 'dorf', icon: 'weiler', alt: 427, lv95: [2764059, 1255065], lord: 'Abt von St. Gallen' },
  { id: 'thal', name: 'Thal', canton: 'stgallen', kind: 'dorf', icon: 'weiler', alt: 418, lv95: [2760624, 1259289], lord: 'Reichsvogtei Rheineck' },
  { id: 'marbach-sg', name: 'Marbach', gemeinde: 'Marbach (SG)', canton: 'stgallen', kind: 'dorf', icon: 'weiler', alt: 427, lv95: [2760876, 1251273], lord: 'Abt von St. Gallen' },
  { id: 'oberriet', name: 'Oberriet', gemeinde: 'Oberriet (SG)', canton: 'stgallen', kind: 'dorf', icon: 'weiler', alt: 421, lv95: [2760881, 1243585], lord: 'Herren von Ramschwag (Pfand des Reichs)' },
  { id: 'sax', name: 'Sax', gemeinde: 'Sennwald', canton: 'stgallen', kind: 'burg', icon: 'thun', alt: 480, lv95: [2752822, 1233195], lord: 'Freiherren von Sax' },
  { id: 'gams', name: 'Gams', canton: 'stgallen', kind: 'dorf', icon: 'weiler', alt: 478, lv95: [2751722, 1230051], lord: 'Freiherren von Sax' },
  { id: 'buchs-sg', name: 'Buchs', gemeinde: 'Buchs (SG)', canton: 'stgallen', kind: 'dorf', icon: 'weiler', alt: 447, lv95: [2754638, 1226064], lord: 'Grafen von Werdenberg-Heiligenberg' },
  { id: 'sevelen', name: 'Sevelen', canton: 'stgallen', kind: 'dorf', icon: 'weiler', alt: 465, lv95: [2755411, 1221037], lord: 'Bischof von Chur' },
  { id: 'wartau', name: 'Wartau', canton: 'stgallen', kind: 'burg', icon: 'thun', alt: 495, lv95: [2754700, 1216524], lord: 'Freiherren von Wildenberg (unsicher)' },
  { id: 'sargans', name: 'Sargans', canton: 'stgallen', kind: 'burg', icon: 'thun', alt: 483, lv95: [2752114, 1212722], lord: 'Grafen von Werdenberg-Sargans' },
  { id: 'mels', name: 'Mels', canton: 'stgallen', kind: 'dorf', icon: 'weiler', alt: 497, lv95: [2750458, 1212561], lord: 'Grafen von Werdenberg-Sargans' },
  { id: 'flums', name: 'Flums', canton: 'stgallen', kind: 'dorf', icon: 'weiler', alt: 454, lv95: [2744542, 1217410], lord: 'Bischof von Chur' },
  { id: 'walenstadt', name: 'Walenstadt', canton: 'stgallen', kind: 'burg', icon: 'thun', alt: 427, lv95: [2742368, 1220982], lord: 'Habsburg (Herrschaft Windegg)' },
  { id: 'ragaz', name: 'Ragaz', gemeinde: 'Bad Ragaz', canton: 'stgallen', kind: 'dorf', icon: 'weiler', alt: 502, lv95: [2756850, 1207911], lord: 'Abt von Pfäfers' },
  { id: 'pfaefers', name: 'Pfäfers', canton: 'stgallen', kind: 'dorf', icon: 'weiler', alt: 820, lv95: [2756995, 1206387], lord: 'Abt von Pfäfers' },
  { id: 'lichtensteig', name: 'Lichtensteig', canton: 'stgallen', kind: 'burg', icon: 'thun', alt: 639, lv95: [2724642, 1242801], lord: 'Grafen von Toggenburg' },
  { id: 'wattwil', name: 'Wattwil', canton: 'stgallen', kind: 'dorf', icon: 'weiler', alt: 612, lv95: [2724756, 1240467], lord: 'Abt von St. Gallen' },
  { id: 'kirchberg-sg', name: 'Kirchberg', gemeinde: 'Kirchberg (SG)', canton: 'stgallen', kind: 'dorf', icon: 'weiler', alt: 735, lv95: [2720870, 1252410], lord: 'Grafen von Toggenburg' },
  { id: 'buetschwil', name: 'Bütschwil', gemeinde: 'Bütschwil-Ganterschwil', canton: 'stgallen', kind: 'dorf', icon: 'weiler', alt: 621, lv95: [2723462, 1246620], lord: 'Grafen von Werdenberg (Pfand)' },
  { id: 'mosnang', name: 'Mosnang', canton: 'stgallen', kind: 'dorf', icon: 'weiler', alt: 726, lv95: [2720957, 1246996], lord: 'Grafen von Toggenburg' },
  { id: 'nesslau', name: 'Nesslau', canton: 'stgallen', kind: 'dorf', icon: 'weiler', alt: 758, lv95: [2733300, 1232180], lord: 'Kloster St. Johann im Thurtal' },
  { id: 'alt-st-johann', name: 'St. Johann', gemeinde: 'Wildhaus-Alt St. Johann', canton: 'stgallen', kind: 'dorf', icon: 'weiler', alt: 891, lv95: [2739902, 1228626], lord: 'Abt von St. Johann im Thurtal' },
  { id: 'gossau-sg', name: 'Gossau', gemeinde: 'Gossau (SG)', canton: 'stgallen', kind: 'dorf', icon: 'weiler', alt: 633, lv95: [2736564, 1253218], lord: 'Abt von St. Gallen' },
  { id: 'flawil', name: 'Flawil', canton: 'stgallen', kind: 'dorf', icon: 'weiler', alt: 610, lv95: [2731930, 1252891], lord: 'Abt von St. Gallen' },
  { id: 'oberbueren', name: 'Oberbüren', canton: 'stgallen', kind: 'dorf', icon: 'weiler', alt: 501, lv95: [2729881, 1257075], lord: 'Schenken von Glattburg' },
  { id: 'niederbueren', name: 'Niederbüren', canton: 'stgallen', kind: 'dorf', icon: 'weiler', alt: 486, lv95: [2733058, 1258770], lord: 'Ritter von Lindenberg und Rätenberg' },
  { id: 'waldkirch', name: 'Waldkirch', canton: 'stgallen', kind: 'dorf', icon: 'weiler', alt: 621, lv95: [2739182, 1259160], lord: 'Herren von Ramschwag' },
  { id: 'wittenbach', name: 'Wittenbach', canton: 'stgallen', kind: 'dorf', icon: 'weiler', alt: 593, lv95: [2746900, 1258408], lord: 'Abt von St. Gallen' },
  { id: 'goldach', name: 'Goldach', canton: 'stgallen', kind: 'dorf', icon: 'weiler', alt: 449, lv95: [2752767, 1260020], lord: 'Abt von St. Gallen' },
  { id: 'steinach', name: 'Steinach', canton: 'stgallen', kind: 'dorf', icon: 'weiler', alt: 400, lv95: [2750912, 1263349], lord: 'Herren von Steinach' },
  { id: 'uznach', name: 'Uznach', canton: 'stgallen', kind: 'burg', icon: 'thun', alt: 416, lv95: [2717049, 1231566], lord: 'Grafen von Toggenburg' },
  { id: 'schaenis', name: 'Schänis', canton: 'stgallen', kind: 'dorf', icon: 'weiler', alt: 422, lv95: [2721800, 1224286], lord: 'Stift Schänis' },
  { id: 'weesen', name: 'Weesen', canton: 'stgallen', kind: 'burg', icon: 'thun', alt: 423, lv95: [2725914, 1221761], lord: 'Herzöge von Habsburg' },
  { id: 'kaltbrunn', name: 'Kaltbrunn', canton: 'stgallen', kind: 'dorf', icon: 'weiler', alt: 441, lv95: [2720152, 1230410], lord: 'Kloster Einsiedeln' },
  { id: 'benken-sg', name: 'Benken', gemeinde: 'Benken (SG)', canton: 'stgallen', kind: 'dorf', icon: 'weiler', alt: 415, lv95: [2718700, 1228700], lord: 'Stift Schänis' },
  { id: 'schmerikon', name: 'Schmerikon', canton: 'stgallen', kind: 'dorf', icon: 'weiler', alt: 408, lv95: [2714002, 1231670], lord: 'Grafen von Toggenburg' },
  { id: 'amden', name: 'Amden', canton: 'stgallen', kind: 'dorf', icon: 'weiler', alt: 908, lv95: [2729189, 1223444], lord: 'Herzöge von Habsburg' },
];

// Jeder Ort ist startbar (seit 0.8.0). Was ein Eintrag nicht selbst angibt, folgt aus seiner Art
// (kind) und Höhe (alt, Meter): Ortskern, Anfangsbestand, Schwierigkeit und Klima.
// Die Startorte mit eigenen Werten (suggested) sind nur Vorschläge auf dem Startbildschirm.
export const PLACE_DEFAULTS = {
  stadt: {
    difficulty: 'leicht',
    settlement: { layout: 'stadt', houses: 30, landmarks: [{ type: 'kirche' }, { type: 'markt' }] },
    start: { population: 90, holz: 70, brennholz: 70, stein: 35, nahrung: 120, buildings: { hof: 2, holzfaeller: 1 } },
  },
  burg: {
    difficulty: 'mittel',
    settlement: { layout: 'burg', houses: 14, landmarks: [{ type: 'schloss' }] },
    start: { population: 45, holz: 60, brennholz: 50, stein: 30, nahrung: 75, buildings: { hof: 1, holzfaeller: 1 } },
  },
  dorf: {
    difficulty: 'schwer',
    settlement: { layout: 'dorf', houses: 7, landmarks: [{ type: 'kapelle' }] },
    start: { population: 24, holz: 50, brennholz: 35, stein: 20, nahrung: 45, buildings: { hof: 1, holzfaeller: 1 } },
  },
};
// Bergorte: ab `alt` Metern rauheres Klima; ab 900 m eine Stufe schwerer
export const MOUNTAIN_CLIMATE = [
  // Hochtäler: dazu eine Sennhütte beim Start (Käse im Alpsommer)
  { alt: 900, harder: true, climate: { heating: 1.4, harvest: 0.8, snow: [1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1] }, buildings: { sennerei: 1 } },
  { alt: 700, harder: false, climate: { heating: 1.2, harvest: 0.9, snow: [1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1] } },
];
const HARDER = { leicht: 'mittel', mittel: 'schwer', schwer: 'schwer' };

for (const p of PLACES) {
  const d = PLACE_DEFAULTS[p.kind] ?? PLACE_DEFAULTS.dorf;
  const mountain = MOUNTAIN_CLIMATE.find((m) => (p.alt ?? 0) >= m.alt);
  p.playable = true;
  p.difficulty ??= mountain?.harder ? HARDER[d.difficulty] : d.difficulty;
  p.climate ??= mountain ? { ...mountain.climate } : undefined;
  p.settlement ??= { ...d.settlement, landmarks: p.landmarks ?? d.settlement.landmarks };
  if (!p.start?.population) p.start = { ...d.start, ...p.start, buildings: { ...d.start.buildings, ...mountain?.buildings, ...p.start?.buildings } };
  if (p.climate === undefined) delete p.climate;
}

export const PLACES_BY_ID = Object.fromEntries(PLACES.map((p) => [p.id, p]));

// Landschaften: Ereignisse und Aufträge mit `tags` gelten in allen Orten mit einem dieser Merkmale
// (src/data/story.js, quests.js) – so teilen sich Orte am See, im Gebirge oder im Jura ihre Geschichten.
export const LANDSCAPES = {
  aare: ['solothurn', 'olten', 'wolfwil', 'fulenbach', 'schoenenwerd', 'bern', 'thun', 'muri', 'belp', 'muensingen', 'wichtrach', 'kiesen', 'uetendorf', 'bremgarten', 'aarberg', 'bueren', 'wangen', 'aarwangen', 'unterseen', 'aarmuehle', 'meiringen'],
  thunersee: ['thun', 'hilterfingen', 'sigriswil', 'spiez', 'unterseen', 'aarmuehle'],
  brienzersee: ['brienz', 'aarmuehle', 'unterseen'],
  bielersee: ['biel', 'nidau', 'twann', 'erlach', 'laneuveville'],
  bodensee: ['arbon', 'romanshorn', 'uttwil', 'guettingen', 'altnau', 'kreuzlingen', 'egnach', 'steckborn', 'ermatingen', 'mammern', 'eschenz', 'taegerwilen', 'rorschach', 'goldach', 'steinach'],
  seeland: ['ins', 'erlach', 'lyss', 'aarberg', 'bueren', 'nidau'],
  berg: ['grindelwald', 'lauterbrunnen', 'adelboden', 'frutigen', 'zweisimmen', 'saanen', 'lenk', 'meiringen', 'brienz', 'erlenbach', 'wimmis', 'reutigen',
    'silenen', 'unterschaechen', 'wassen', 'andermatt', 'hospental', 'muotathal', 'engelberg', 'linthal', 'matt', 'elm',
    'entlebuch', 'schuepfheim', 'escholzmatt', 'fischenthal', 'jaun', 'charmey', 'grandvillard',
    'appenzell', 'urnaesch', 'gonten', 'schwende', 'hundwil', 'gais', 'alt-st-johann', 'nesslau', 'pfaefers', 'amden'],
  pass: ['meiringen', 'frutigen', 'lenk', 'saanen', 'zweisimmen', 'grindelwald',
    'fluelen', 'silenen', 'wassen', 'andermatt', 'hospental', 'unterschaechen', 'linthal', 'lungern', 'jaun',
    'langenbruck', 'laeufelfingen', 'alt-st-johann'],
  // Urschweiz (seit 0.10.0)
  vierwaldstaettersee: ['fluelen', 'brunnen', 'gersau', 'kuessnacht', 'buochs', 'beckenried', 'stansstad', 'alpnach',
    'luzern', 'horw', 'meggen', 'weggis', 'vitznau'],
  zugersee: ['zug', 'cham', 'risch', 'walchwil', 'arth', 'huenenberg'],
  zuerichsee: ['pfaeffikon', 'lachen', 'altendorf',
    'zuerich', 'kuesnacht-zh', 'meilen', 'maennedorf', 'staefa', 'thalwil', 'horgen', 'waedenswil', 'richterswil', 'rapperswil', 'schmerikon'],
  // Luzern und Zürich (seit 0.11.0): kleine Seen im Mittelland
  mittellandsee: ['sempach', 'sursee', 'hitzkirch', 'greifensee', 'pfaeffikon-zh'],
  bergsee: ['sarnen', 'sachseln', 'giswil', 'lungern', 'aegeri'],
  // Freiburg und Solothurn (seit 0.12.0)
  murtensee: ['murten', 'vully'],
  neuenburgersee: ['estavayer', 'cheyres'],
  // St. Gallen (seit 0.13.1)
  walensee: ['walenstadt', 'weesen', 'amden'],
  jura: ['laneuveville', 'moutier', 'saintimier', 'tavannes', 'courtelary', 'bellelay', 'porrentruy', 'delemont', 'saintursanne', 'saignelegier',
    'beinwil', 'balsthal', 'muemliswil', 'welschenrohr', 'laupersdorf', 'matzendorf', 'seewen', 'kleinluetzel', 'buesserach', 'kienberg', 'dornach',
    'langenbruck', 'waldenburg', 'eptingen', 'diegten', 'laeufelfingen', 'oltingen', 'reigoldswil', 'liesberg', 'laufen', 'zwingen', 'pfeffingen'],
  emmental: ['burgdorf', 'kirchberg', 'sumiswald', 'langnau', 'signau', 'trub', 'utzenstorf'],
  wein: ['twann', 'laneuveville', 'erlach', 'biel', 'spiez', 'hilterfingen', 'sigriswil', 'weinfelden', 'ermatingen', 'steckborn', 'herdern', 'uesslingen', 'ittingen',
    'meilen', 'staefa', 'maennedorf', 'kuesnacht-zh', 'andelfingen', 'stammheim', 'eglisau', 'rheinau', 'vully',
    'hallau', 'oberhallau', 'wilchingen', 'trasadingen', 'buus', 'aesch-bl'],
  rhein: ['basel', 'augst', 'schaffhausen', 'stein-am-rhein', 'neuhausen', 'ruedlingen', 'hemishofen',
    'rheineck', 'berneck', 'marbach-sg', 'oberriet', 'sax', 'buchs-sg', 'sevelen', 'wartau', 'ragaz'],
  kloster: ['amsoldingen', 'muenchenbuchsee', 'fraubrunnen', 'frienisberg', 'trub', 'sumiswald', 'aarmuehle', 'bellelay', 'moutier', 'saintimier', 'saintursanne', 'koeniz', 'ittingen', 'fischingen', 'kreuzlingen', 'tobel',
    'seedorf', 'einsiedeln', 'engelberg', 'muotathal',
    'beromuenster', 'st-urban', 'hitzkirch', 'eschenbach-lu', 'rueti-zh', 'bubikon', 'kappel', 'rheinau', 'toess', 'embrach',
    'hauterive', 'marsens', 'beinwil', 'schoenenwerd',
    'schaffhausen', 'stein-am-rhein', 'st-gallen', 'pfaefers', 'alt-st-johann', 'schaenis'],
};
LANDSCAPES.see = [...new Set([...LANDSCAPES.thunersee, ...LANDSCAPES.brienzersee, ...LANDSCAPES.bielersee, ...LANDSCAPES.bodensee,
  ...LANDSCAPES.vierwaldstaettersee, ...LANDSCAPES.zugersee, ...LANDSCAPES.zuerichsee, ...LANDSCAPES.bergsee, ...LANDSCAPES.mittellandsee,
  ...LANDSCAPES.murtensee, ...LANDSCAPES.neuenburgersee, ...LANDSCAPES.walensee])];

/** Landschaften eines Ortes (siehe LANDSCAPES). */
export const tagsOf = (placeId) => Object.keys(LANDSCAPES).filter((t) => LANDSCAPES[t].includes(placeId));
/** Gilt ein Ereignis oder Auftrag (places, tags, canton) für den Ort? */
export const appliesTo = (item, placeId) =>
  (!item.places || item.places.includes(placeId)) &&
  (!item.tags || item.tags.some((t) => LANDSCAPES[t]?.includes(placeId))) &&
  (!item.canton || item.canton === cantonOf(placeId));

/** Bergort: hoch gelegen (MOUNTAIN_ALT) oder in den Landschaften berg/pass (Sennerei, Säumerei). */
export const MOUNTAIN_ALT = 700;
export const isMountain = (placeOrId) => {
  const p = typeof placeOrId === 'string' ? PLACES_BY_ID[placeOrId] : placeOrId;
  return Boolean(p) && ((p.alt ?? 0) >= MOUNTAIN_ALT || LANDSCAPES.berg.includes(p.id) || LANDSCAPES.pass.includes(p.id));
};

/** Kanton eines Ortes (ohne Angabe: Bern). */
export const cantonOf = (placeOrId) => (typeof placeOrId === 'string' ? PLACES_BY_ID[placeOrId] : placeOrId)?.canton ?? 'bern';
/** Orte eines Kantons in der Reihenfolge oben. */
export const placesOf = (cantonId) => PLACES.filter((p) => cantonOf(p) === cantonId);
