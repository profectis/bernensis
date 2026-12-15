// Spielzahlen (Balancing). Ein Tick ist ein Tag; 7 Tage sind eine Woche, 4 Wochen ein Monat,
// 12 Monate ein Jahr. Mengen in Gebäudedaten und Texten gelten pro Woche.

export const RESOURCES = ['holz', 'brennholz', 'stein', 'nahrung', 'brot', 'fleisch', 'kaese', 'wolle', 'tuch'];
// Anfangsbestand, wo der Ort (start in places.js) nichts angibt
export const START_STOCK = { fleisch: 60 };
// Startbetriebe nur dort, wo sie mindestens so viel leisten (sonst greift ifLacking, z. B. Markt mit Holzhandel)
export const START_MIN_EFF = 0.3;
// Betriebe, die ein Ort beim Start zusätzlich erhält, wenn sein Ortskern ein bestimmtes Gebäude hat
// (z. B. Jagdhütte, wo ein Markt steht – sonst steigen die Häuser mangels Fleisch gleich ab)
// ifLacking: findet dieser Startbetrieb keinen Platz (kein Wald auf der Ortskarte), kommt dafür `add`
export const START_EXTRA = [
  { ifBuilt: 'markt', add: { jagd: 1 } },
  { ifLacking: 'holzfaeller', add: { markt: 1 } },
];
// Ressourcen, die erst mit ihren Gebäuden im HUD erscheinen (src/core/unlocks.js)
export const LATE_RESOURCES = { brot: 'baeckerei', fleisch: 'jagd', kaese: 'sennerei', wolle: 'schaeferei', tuch: 'schaeferei' };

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
  jagd: [0.6, 0.6, 0.6, 0.7, 0.9, 1, 1, 1.1, 1.3, 1.5, 1.3, 0.8], // Jäger: im Herbst am meisten
  schur: [0.4, 0.4, 0.8, 1.2, 1.6, 1.6, 1, 0.8, 1, 1, 0.8, 0.4], // Schafe: Schur im Frühsommer
  alp: [0, 0, 0, 0.2, 0.8, 1.8, 2.2, 2.2, 1.6, 0.6, 0, 0], // Sennen: Käse nur im Alpsommer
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
  prices: { holz: 6, brennholz: 4, stein: 8, nahrung: 5, brot: 12, fleisch: 10, kaese: 14, wolle: 7, tuch: 22 },
  perMarket: 30,
  keepShare: 0.5,
  tollPerPerson: 1,
  allyToll: 12,
  // Einkauf (seit 0.10.0): Reicht der Vorrat nicht mehr für `weeks` Wochen (mindestens `min`), kauft
  // jeder Markt bis zu perMarket davon zu – zum Preis mal markup, solange die Kasse reicht. So überleben
  // Orte ohne Wald (Holz kam per Floss) und Bergtäler ohne Äcker (Korn aus dem Mittelland).
  imports: { brennholz: { weeks: 4, min: 15 }, nahrung: { weeks: 4, min: 20 }, holz: { weeks: 2, min: 10 } },
  importMarkup: 1.6,
};

// Säumerei (seit 0.10.0): Säumer führen Saumzüge über die Pässe. Jede Säumerei bringt bei voller
// Besetzung `toll` Pfennig Zoll und Fuhrlohn pro Woche – in Passorten (LANDSCAPES.pass) voll,
// anderswo nur `offPass` davon. Im Winter (Schnee auf dem Pass) ruht der Verkehr zum Teil.
export const SAUMER = { toll: 45, offPass: 0.3, winter: 0.35 };

// Sieg „Vorherrschaft" (src/core/victory.js): Anteil des Kantons (nach Ortsgrösse) so viele Jahre halten
export const VICTORY = { share: 0.6, years: 2 };

// Burgrecht: nötiger Einfluss = influenceBase + perSize × Grösse des Ortes + perKm × Entfernung
// (in km zum nächsten eigenen Ort); dazu ein Geschenk in Pfund.
// perOwned: je eigenem Ort mehr Einfluss nötig (die Herren trauen einem grossen Nachbarn weniger)
export const BURGRECHT = { influenceBase: 120, perSize: 90, perKm: 10, perOwned: 12, giftBase: 2, giftPerSize: 3 };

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

// Unterhalt (seit 0.9.0): Gebäude brauchen jede Woche diesen Anteil ihrer Baukosten (Bauholz,
// Stein). Fehlt etwas davon im Lager, verfallen sie: Betriebe arbeiten mit `neglectFactor`.
export const UPKEEP = { share: 0.005, neglectFactor: 0.75 };

// Verwaltung (seit 0.9.0): Jeder übernommene Ort braucht einen Vogt, der `vogt` Pfennig je Grösse
// und Woche kostet, mal (1 + Anzahl Orte / scale) – ein grosses Land ist teurer zu führen. Ohne Kanzlei verwaltet der Startort `base` Orte, jede Kanzlei `perChancery`
// mehr (bei vollen Arbeitsplätzen). Darüber hinaus sinkt die Treue überall (`overload` je Ort zu viel).
export const ADMIN = { vogt: 6, scale: 15, base: 4, perChancery: 6, overload: 6, overloadMax: 40 };

// Treue der übernommenen Orte (0–100, seit 0.9.0). Wöchentlich nähert sie sich dem Ziel um `rate`.
// Ziel = base + Abgaben − Entfernung (perKm über freeKm) − Überlastung − Not (Hunger/Kälte)
// + eigene Leute (Orte mit Ortskarte). Unter `low` bringen die Rechte des Ortes weniger, unter
// `revolt` kann er sich mit `revoltChance` pro Woche lossagen (Orte mit Ortskarte nicht).
// Ein Fest hebt die Treue sofort um `feast.gain` (Kosten in Pfund je Grösse, einmal im Jahr).
export const LOYALTY = {
  start: 45, initial: 65, base: 70, rate: 2,
  perKm: 0.8, freeKm: 12, need: 15, ownPeople: 15,
  low: 50, lowYieldMin: 0.3, revolt: 20, revoltChance: 0.08, warn: 30,
  feast: { pfund: 2, gain: 15, cooldownDays: 336 },
};
// Abgaben (Einstellung in der Liste „Herrschaft"): Faktor auf Erträge der Rechte und Marktzoll,
// dazu Treue-Änderung in allen übernommenen Orten
export const TAXES = {
  order: ['milde', 'ueblich', 'streng'],
  milde: { income: 0.7, loyalty: 15 },
  ueblich: { income: 1, loyalty: 0 },
  streng: { income: 1.35, loyalty: -20 },
};

// Brände (seit 0.9.0): jede Woche je Ort mit dieser Wahrscheinlichkeit (mal Grössenfaktor nach der
// Brandlast) ein Feuer in einem Gebäude, gewichtet nach `risk`. Im Umkreis einer Feuerwache wird es
// meist gelöscht (`stopChance` mal besetzte Arbeitsplätze), ein Brunnen in `wellRadius` hilft auch
// ohne Feuerwache ein wenig. Sonst brennt das Gebäude ab und das Feuer springt mit `spread` auf
// Nachbarn im Abstand `spreadRadius` über (höchstens `maxBuildings`).
export const FIRE = {
  weekly: 0.015,
  loadRef: 40, // so viel Brandlast (Summe von risk) gibt die volle Wahrscheinlichkeit
  loadMax: 3,
  firstWeeks: 20, // so lange brennt es am Anfang nicht
  risk: { roof: [1, 0.6, 0.25], baeckerei: 1.6, schmiede: 1.6, other: 0.4 },
  stopChance: 0.9,
  wellChance: 0.3,
  wellRadius: 6,
  spread: 0.22,
  spreadRadius: 1.5,
  maxBuildings: 4,
  burnDays: 4, // so lange sieht man Flammen und Rauch
};
