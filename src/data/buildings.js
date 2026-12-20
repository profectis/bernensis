// Gebäudetypen: Grösse, Kosten, Arbeit, Produktion und Platzierungsregeln.
// size: Ausdehnung in Tiles [Breite, Höhe] auf der Ortskarte.
// buildable: erscheint in der Bauleiste (Gruppen und Tasten: BUILD_GROUPS unten).
// unlock: erst baubar, wenn eine der Bedingungen erfüllt ist (danach bleibt es; src/core/unlocks.js):
//   { built: [Typen] } ein solches Gebäude steht · { level: n } ein Haus hat Stufe n erreicht ·
//   { population: n } · { stage: id } Siedlungsstufe erreicht · { fire: true } es hat schon gebrannt ·
//   { mountain: true } dir gehört ein Bergort (isMountain in places.js)
// saumer: Säumerei – Zoll und Fuhrlohn aus dem Passverkehr (SAUMER in balance.js)
// fire: Feuerwache – löscht Brände im Umkreis `radius` (FIRE in balance.js, src/buildings/fire.js)
// cost: Baukosten; workers: Arbeitsplätze; produces: Menge pro Woche bei voller Leistung.
// season: Jahresverlauf der Produktion (src/data/balance.js → SEASONAL).
// firewood: Holzfäller – Anteil Brennholz an der Produktion, pro Gebäude einstellbar (modes).
// growth: Zuzug-Bonus (Anteil) für den ganzen Ort.
// storage: zusätzlicher Lagerplatz je Ressource.
// serves: Umkreis `radius`, in dem das Gebäude Häuser versorgt (Wohnstufen, src/data/housing.js);
//   wird beim Bauen als Fläche angezeigt.
// consumes: verbraucht pro Woche bei voller Leistung (nur wenn genug im Lager ist)
// mill: Bäckerei braucht eine Mühle; mills: so viele Bäckereien versorgt eine Mühle
// housing: Häuser – Wohnraum je Stufe steht in src/data/housing.js
// guards: Wache – Vorräte in Lager- und Wohnhäusern im Umkreis `radius` sind vor Dieben geschützt;
//   `watchmen` Nachtwächter gehen nachts mit Laternen durch die Gassen (siehe THEFT in balance.js).
// chancery: Kanzlei – übernimmt selbst Orte im Kanton (CHANCERY in balance.js, src/core/chancery.js)
// influence: Einfluss-Punkte (statt der Punkte pro Gebäude, siehe INFLUENCE in balance.js).
// needs: Platzierungsregel, siehe src/buildings/placement.js
//   { terrain: [...] }              alle Tiles des Baus auf diesen Terrain-Arten
//   { near: { terrain: Gewicht }, radius, full }
//                                   Terrain im Umkreis; Leistung = Summe der Gewichte / full (max. 100 %)
//   { fields, radius, fieldTerrain: { terrain: Ertrag } }
//                                   beansprucht bis zu `fields` freie Tiles als Äcker; Leistung = Summe der Erträge / fields
//   { path: true }                  muss an einen Weg grenzen

export const BUILDINGS = {
  haus: {
    name: 'Wohnhaus', size: [1, 1], buildable: true,
    cost: { holz: 10 }, housing: true,
    info: 'Beginnt als Hütte für 5 Leute. Mit Markt, Kirche, Brunnen, Brot und Schutz steigt es zum Haus und Bürgerhaus auf.',
  },
  hof: {
    name: 'Hof', size: [2, 2], buildable: true,
    cost: { holz: 20 }, workers: 4, produces: { nahrung: 8 }, season: 'ernte',
    needs: { terrain: ['wiese', 'hang'], fields: 8, radius: 3, fieldTerrain: { wiese: 1, hang: 0.5 } },
    info: 'Bestellt bis zu 8 Äcker in der Nähe. Die Ernte kommt vor allem im Spätsommer, im Winter ruhen die Felder. Äcker am Hang bringen nur halb so viel.',
  },
  fischer: {
    name: 'Fischerhütte', size: [1, 1], buildable: true,
    cost: { holz: 10 }, workers: 2, produces: { nahrung: 3 }, season: 'fischfang',
    needs: { near: { fluss: 1, see: 1 }, radius: 2, full: 5 },
    info: 'Fängt weniger als ein Hof, aber das ganze Jahr – auch im Winter. Muss am Wasser stehen.',
  },
  holzfaeller: {
    name: 'Holzfäller', size: [1, 1], buildable: true,
    cost: { holz: 12 }, workers: 2, produces: { holz: 5 },
    firewood: { modes: [0, 0.5, 1], default: 0.5 },
    needs: { near: { wald: 1 }, radius: 4, full: 14 },
    info: 'Schlägt Bauholz und Brennholz – das Verhältnis stellst du per Klick auf das Gebäude ein. Braucht Wald in der Nähe.',
  },
  steinbruch: {
    name: 'Steinbruch', size: [1, 1], buildable: true,
    cost: { holz: 15 }, workers: 3, produces: { stein: 3 },
    // Fels liefert am meisten; Sandstein an Hängen und Bollensteine am Flussufer weniger
    needs: { near: { fels: 1, gebirge: 1, hang: 0.2, fluss: 0.15 }, radius: 3, full: 6 },
    info: 'Braucht Fels, einen Hang (Sandstein) oder ein Flussufer (Bollensteine) in der Nähe. Fels ergibt am meisten.',
  },
  lagerhaus: {
    name: 'Lagerhaus', size: [2, 1], buildable: true,
    cost: { holz: 30 }, storage: 250,
    info: 'Mehr Platz für Vorräte: +250 für jede Ressource. Was nicht ins Lager passt, verdirbt.',
  },
  wache: {
    name: 'Wachthaus', size: [1, 1], buildable: true,
    cost: { holz: 20, stein: 10 }, workers: 2, guards: { radius: 9, watchmen: 2 },
    info: 'Nachtwächter ziehen mit Laternen durch die Gassen und schützen Lagerhäuser und Wohnhäuser im Umkreis von 9 Feldern vor Dieben.',
  },
  markt: {
    name: 'Markt', size: [2, 2], buildable: true,
    cost: { holz: 30, stein: 20 }, workers: 2, serves: { radius: 12 }, influence: 20,
    needs: { path: true },
    info: 'Verkauft Überschuss gegen Münzen und erhebt Marktzoll. Häuser im Umkreis von 12 Feldern können zum Haus aufsteigen. Muss an einem Weg liegen.',
  },
  kapelle: {
    name: 'Kapelle', size: [2, 1], buildable: true,
    cost: { holz: 30, stein: 40 }, growth: 0.25, influence: 25, serves: { radius: 16 },
    info: 'Zieht Leute an: mehr Zuzug und mehr Einfluss. Häuser im Umkreis von 16 Feldern können zum Haus aufsteigen.',
  },
  brunnen: {
    name: 'Brunnen', size: [1, 1], buildable: true,
    cost: { stein: 15 }, serves: { radius: 6 },
    info: 'Frisches Wasser: Häuser im Umkreis von 6 Feldern können zum Bürgerhaus aufsteigen.',
  },
  muehle: {
    name: 'Mühle', size: [1, 1], buildable: true, unlock: { level: 1 },
    cost: { holz: 25, stein: 15 }, workers: 1, mills: 3,
    needs: { near: { fluss: 1 }, radius: 1, full: 1 },
    info: 'Wassermühle: mahlt Korn für bis zu 3 Bäckereien. Muss an einem Fluss stehen.',
  },
  baeckerei: {
    name: 'Bäckerei', size: [1, 1], buildable: true, unlock: { level: 1 },
    cost: { holz: 15, stein: 10 }, workers: 2, produces: { brot: 6 }, consumes: { nahrung: 6, brennholz: 1 }, mill: true,
    info: 'Backt aus Korn Brot – Bürgerhäuser brauchen es. Braucht eine Mühle im Ort.',
  },

  sennerei: {
    name: 'Sennhütte', size: [2, 1], buildable: true, unlock: { mountain: true },
    cost: { holz: 20 }, workers: 2, produces: { kaese: 4, nahrung: 2 }, season: 'alp',
    needs: { terrain: ['wiese', 'hang'], near: { hang: 1, gebirge: 1, wiese: 0.25 }, radius: 5, full: 28 },
    info: 'Im Sommer ziehen die Sennen mit dem Vieh auf die Alp und machen Käse – im Winter ruht sie. Käse hält sich lange, ersetzt den Häusern das Fleisch und bringt am Markt gutes Geld. Braucht Hänge und Weiden ringsum.',
  },
  saeumerei: {
    name: 'Säumerei', size: [2, 1], buildable: true, unlock: { mountain: true },
    cost: { holz: 25, stein: 10 }, workers: 3, consumes: { nahrung: 2 }, saumer: true,
    needs: { path: true },
    info: 'Säumer führen Saumzüge mit Wein, Salz und Tuch über den Pass und nehmen Zoll und Fuhrlohn – im Passort am meisten, im Winter weniger. Die Maultiere fressen Nahrung. Muss an einem Weg liegen.',
  },

  kanzlei: {
    name: 'Kanzlei', size: [2, 1], buildable: true, unlock: { stage: 'marktflecken', allies: 1 },
    cost: { holz: 30, stein: 40 }, workers: 2, influence: 15, chancery: true,
    needs: { path: true },
    info: 'Der Stadtschreiber verhandelt für dich: Er schliesst Burgrechte mit Orten in der Nähe und kauft ihre Rechte, sobald Einfluss und Geld reichen. Wie viel er ausgeben darf, stellst du per Klick ein. Jede Kanzlei verwaltet zudem 6 übernommene Orte.',
  },
  jagd: {
    name: 'Jagdhütte', size: [1, 1], buildable: true, unlock: { built: ['markt'] },
    cost: { holz: 15 }, workers: 2, produces: { fleisch: 3 }, season: 'jagd',
    needs: { near: { wald: 1 }, radius: 5, full: 18 },
    info: 'Jäger bringen Wild aus den Wäldern – am meisten im Herbst. Häuser brauchen Fleisch, um zum Haus aufzusteigen. Braucht viel Wald in der Nähe.',
  },
  schaeferei: {
    name: 'Schäferei', size: [2, 1], buildable: true, unlock: { level: 1 },
    cost: { holz: 20 }, workers: 2, produces: { wolle: 4 }, season: 'schur',
    needs: { terrain: ['wiese', 'hang'], near: { wiese: 1, hang: 1 }, radius: 4, full: 30 },
    info: 'Schafe weiden auf Wiesen und Hängen; die Schur bringt Wolle, vor allem im Frühsommer. Braucht viel offenes Land.',
  },
  weberei: {
    name: 'Weberei', size: [1, 1], buildable: true, unlock: { level: 1 },
    cost: { holz: 15, stein: 10 }, workers: 2, produces: { tuch: 3 }, consumes: { wolle: 4 },
    info: 'Webt aus Wolle Tuch – Bürgerhäuser brauchen es, und am Markt bringt es viel.',
  },
  feuerwache: {
    name: 'Feuerwache', size: [1, 1], buildable: true, unlock: { population: 120, fire: true },
    cost: { holz: 20, stein: 10 }, workers: 3, fire: { radius: 9 },
    info: 'Feuerknechte mit Ledereimern, Leitern und Feuerhaken löschen Brände im Umkreis von 9 Feldern. Bürgerhäuser wollen eine in der Nähe.',
  },

  // Nur als Anfangsbestand, nicht baubar
  turm: { name: 'Wehrturm', size: [1, 1], influence: 10, guards: { radius: 6, watchmen: 1 } },
  kirche: { name: 'Kirche', size: [3, 2], growth: 0.4, influence: 40, serves: { radius: 16 } },
  schloss: { name: 'Burg', size: [2, 2], growth: 0.2, influence: 50, guards: { radius: 10, watchmen: 2 } },
  // Sehenswürdigkeiten (sights in places.js): fest im Ortskern, weder bau- noch abreissbar
  baerengraben: {
    name: 'Bärengraben', size: [2, 2], influence: 15, sight: true,
    info: 'Ein Vorgriff: Die erste Nachricht von einem Bärengraben in Bern stammt von 1441 – er lag im Stadtgraben vor dem Käfigturm, wo heute der Bärenplatz ist. Der Sage nach ist die Stadt nach einem Bären benannt, den ihr Gründer erlegt haben soll.',
  },
};

// Bauleiste in Gruppen (Namen in texts.js → buildGroups): Die Taste wählt das erste Gebäude der
// Gruppe, nochmals drücken das nächste. Eine Gruppe mit nur einem freien Gebäude ist ein Knopf.
export const BUILD_GROUPS = [
  { id: 'wohnen', key: '1', items: ['haus'] },
  { id: 'nahrung', key: '2', items: ['hof', 'fischer', 'jagd', 'sennerei', 'muehle', 'baeckerei'] },
  { id: 'rohstoffe', key: '3', items: ['holzfaeller', 'steinbruch', 'schaeferei', 'weberei'] },
  { id: 'lager', key: '4', items: ['lagerhaus', 'markt', 'saeumerei'] },
  { id: 'gemeinwesen', key: '5', items: ['kapelle', 'brunnen', 'wache', 'feuerwache'] },
  { id: 'herrschaft', key: '6', items: ['kanzlei'] },
];
export const BUILD_ORDER = BUILD_GROUPS.flatMap((g) => g.items);
export const GROUP_OF = Object.fromEntries(BUILD_GROUPS.flatMap((g) => g.items.map((t) => [t, g])));
