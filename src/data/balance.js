// Spielzahlen (Balancing). Ein Tick ist ein Tag; 7 Tage sind eine Woche, 4 Wochen ein Monat,
// 12 Monate ein Jahr. Mengen in Gebäudedaten und Texten gelten pro Woche.

export const RESOURCES = ['holz', 'brennholz', 'stein', 'nahrung', 'brot'];

export const BALANCE = {
  startYear: 1300,
  startMonth: 2, // März: Zeit, um vor dem ersten Winter Vorräte anzulegen
  daysPerWeek: 7,
  weeksPerMonth: 4,
  secondsPerMonth: 60, // Echtzeit bei Geschwindigkeit 1× → ein Jahr dauert 12 Minuten
  speeds: [0, 1, 3, 8],

  workforceShare: 0.5, // Anteil der Einwohner, die arbeiten (ohne Kinder und Alte)
  foodPerPerson: 0.1, // Nahrung pro Einwohner und Woche
  cookingWood: 0.01, // Brennholz zum Kochen pro Einwohner und Woche (ganzjährig)
  heatingWood: 0.05, // Brennholz zum Heizen pro Einwohner und Woche im tiefsten Winter

  storageBase: 200, // Lagerplatz je Ressource ohne Lagerhaus (Keller, Dachböden)

  growthBase: 0.4, // Zuzug pro Woche, wenn Wohnraum, Nahrung und Brennholz reichen
  growthPerFreeHome: 0.04, // zusätzlicher Zuzug pro freiem Wohnplatz (höchstens 30 zählen)
  growthFreeHomesMax: 30,
  growthFoodMargin: 1.05, // Jahresmittel der Nahrung muss den Verbrauch so weit übersteigen
  foodReserveWeeks: 2, // so viele Wochen Vorrat braucht es für Zuzug
  hungerLeaveShare: 0.03, // Anteil, der bei Hunger pro Woche wegzieht
  coldLeaveShare: 0.02, // Anteil, der wegzieht, wenn im Winter das Brennholz fehlt
  demolishRefund: 0.5, // Anteil der Baukosten beim Abreissen

  autosaveSeconds: 60,
};

// Monat (0 = Januar) → Jahreszeit
export const SEASON_OF_MONTH = [
  'winter', 'winter', 'fruehling', 'fruehling', 'fruehling', 'sommer',
  'sommer', 'sommer', 'herbst', 'herbst', 'herbst', 'winter',
];

// Jahresverlauf je Monat (Januar … Dezember) als Faktor auf Produktion bzw. Verbrauch
export const SEASONAL = {
  ernte: [0, 0, 0.3, 0.6, 1, 1.2, 1.4, 1.6, 1.4, 0.8, 0.3, 0], // Höfe: im Winter ruhen die Felder
  fischfang: [0.7, 0.7, 0.9, 1, 1, 1, 1, 1, 1, 1, 0.9, 0.7], // Fischer: auch im Winter, etwas weniger
  heizen: [1, 0.9, 0.6, 0.3, 0.1, 0, 0, 0, 0.1, 0.4, 0.7, 1],
  schnee: [1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1], // Schnee liegt (nur Aussehen; Ortsklima kann abweichen)
};

// Tag und Nacht (nur Stimmung, unabhängig von den Tages-Ticks): ein Tageslauf in Echtzeit-Sekunden.
// Der helle Teil ist im Sommer länger als im Winter; das Spiel beginnt am Morgen.
export const DAY_CYCLE = {
  seconds: 150,
  daylightSummer: 0.75, // Anteil des Tageslaufs mit Tageslicht im Juni/Juli
  daylightWinter: 0.6, // … im Dezember/Januar (Nächte lang, aber nicht ermüdend)
  startPhase: 0.08,
};

// Diebe: jede Woche versuchen sie es mit dieser Wahrscheinlichkeit (mal Grössenfaktor) bei einer
// Vorratsstelle (Lagerhaus oder Wohnhaus, gewichtet nach Lagerplatz). Liegt sie im Umkreis einer
// Wache, werden sie mit `catchChance` (mal Anteil besetzter Arbeitsplätze) vertrieben, sonst
// stehlen sie einen Anteil `share` einer Ressource.
export const THEFT = {
  weekly: 0.06,
  sizeRef: 120, // bei so vielen Einwohnern gilt die volle Wahrscheinlichkeit
  sizeMin: 0.25, // auch kleine Dörfer haben ab und zu Besuch
  sizeMax: 2,
  catchChance: 0.9,
  share: [0.08, 0.16],
  minStock: 5, // weniger lohnt sich nicht
};

// Einfluss: Index für Grösse und Beständigkeit des Ortes – später Grundlage, um Rechte
// anderer Orte zu erwerben. Punkte je Einheit.
export const INFLUENCE = {
  perPerson: 1,
  perBuilding: 2, // jedes Gebäude ohne eigenen Wert (besondere Bauten: influence in buildings.js)
  perYear: 10, // jedes vollendete Jahr
  perGoodWinter: 20, // jeder Winter ohne Hunger und Kälte
};

// Siedlungsstufen: Eine Stufe gilt als erreicht, sobald alle Bedingungen erfüllt sind (danach
// bleibt sie, auch wenn der Ort wieder schrumpft). buildings: Gruppen, aus jeder mindestens ein
// Gebäude. places: so viele Orte müssen dem Spieler gehören (Übernahme ab M5).
// bonus: growth (Faktor auf den Zuzug), influence (Einfluss-Punkte).
export const STAGES = [
  { id: 'dorf' },
  {
    id: 'marktflecken',
    needs: { population: 100, influence: 200, buildings: [['markt']] },
    bonus: { growth: 0.1, influence: 50 },
  },
  {
    id: 'stadt',
    needs: {
      population: 250, influence: 500,
      buildings: [['markt'], ['lagerhaus'], ['kirche', 'kapelle'], ['wache', 'turm', 'schloss']],
    },
    bonus: { growth: 0.2, influence: 150 },
  },
  {
    id: 'region',
    needs: { population: 450, influence: 900, places: 2 },
    bonus: { growth: 0.25, influence: 300 },
  },
];

// Spielweise (Startbildschirm): Faktoren auf Verbrauch von Nahrung und Brennholz, Diebe und Unglück
export const DIFFICULTY = {
  gemuetlich: { consumption: 0.85, theft: 0.5, badEvents: 0.5 },
  normal: { consumption: 1, theft: 1, badEvents: 1 },
  rau: { consumption: 1.15, theft: 1.5, badEvents: 1.6 },
};
export const DIFFICULTY_ORDER = ['gemuetlich', 'normal', 'rau'];

// Story-Ereignisse (src/data/story.js): Am Monatsanfang tritt mit dieser Wahrscheinlichkeit eines
// ein, frühestens `minGapMonths` nach dem letzten und nicht vor `firstMonth` Monaten Spielzeit.
export const STORY = {
  monthlyChance: 0.45,
  minGapMonths: 2,
  firstMonth: 2,
};

// Wege: Land kostet nichts, Brücken Bauholz pro Feld. Betriebe ohne Anschluss ans Wegnetz
// arbeiten mit unlinkedFactor (nur relevant, wenn Wege selbst gebaut werden).
export const PATHS = { bridgeCost: { holz: 3 }, unlinkedFactor: 0.5 };

// Münzen (seit M5): Berner Pfennig, gerechnet in Pfund und Schilling. Intern zählt alles in Pfennig.
export const MONEY = { pfennigPerSchilling: 12, schillingPerPfund: 20, start: 0 };

// Markthandel: Jeder Markt verkauft pro Woche bis `perMarket` Einheiten von dem, was über
// `keepShare` des Lagerplatzes liegt (mal Anteil besetzter Arbeitsplätze). Dazu Marktzoll je
// Einwohner und Zoll von den Bauern der verbündeten Orte. Preise in Pfennig je Einheit.
export const TRADE = {
  prices: { holz: 6, brennholz: 4, stein: 8, nahrung: 5, brot: 12 },
  perMarket: 30,
  keepShare: 0.5,
  tollPerPerson: 1,
  allyToll: 12,
};

// Burgrecht: nötiger Einfluss = influenceBase + perSize × Grösse des Ortes + perKm × Entfernung
// (in km zum nächsten eigenen Ort); dazu ein Geschenk in Pfund.
export const BURGRECHT = { influenceBase: 120, perSize: 90, perKm: 10, giftBase: 2, giftPerSize: 3 };

// Pfand: Man leiht dem Herrn `share` des Kaufpreises und hält das Recht `years` Jahre. Danach
// löst er es mit `redeemChance` aus (Geld zurück), sonst fällt es an den Spieler.
// Verschuldete Herren (debt in places.js) lösen seltener aus.
export const PLEDGE = { share: 0.6, years: 2, redeemChance: 0.35, redeemChanceDebt: 0.12 };

// Einfluss aus der Herrschaft: je verbündetem Ort und je übernommenem Ort (mal Grösse)
export const REALM_INFLUENCE = { perAlly: 10, perPlace: 40 };

// Kanzlei (seit 0.8.3): Der Stadtschreiber schliesst selbst Burgrechte und kauft Rechte im eigenen
// Kanton, sobald Einfluss und Geld reichen. Je Kanzlei ein Schritt pro Woche (höchstens maxActions),
// nur für Orte bis maxKm vom nächsten eigenen Ort. spend: Anteil der Kasse, den ein Schritt
// höchstens kosten darf (0 = die Kanzlei ruht).
export const CHANCERY = {
  maxActions: 2,
  maxKm: 25,
  defaultMode: 'vorsichtig',
  modes: { ruht: { spend: 0 }, vorsichtig: { spend: 0.5 }, eifrig: { spend: 1 } },
};
