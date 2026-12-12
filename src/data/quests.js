// Aufträge und Bitten: Der Rat, die Kirche, Händler oder der Landesherr wünschen etwas bis zu
// einer Frist. Annehmen bringt nach Erfüllung Lohn, Ablehnen oder Verfehlen kostet Ansehen.
// Nur Daten – ausgewertet in src/story/quests.js. {ort} wird durch den eigenen Ort ersetzt.
//
// Auftrag:
//   id, giver (GIVERS), title, text (2–3 Sätze), thanks (Text bei Erfüllung)
//   places, when, weight, cooldownYears   wie bei den Ereignissen (src/data/story.js); dazu
//     when.lacking [typ, …]                nur, wenn keines dieser Gebäude steht
//     when.hasMoney                        nur mit einem Markt (Münzen verdienen)
//     when.minThefts                       erst nach so vielen Diebstählen
//   goal (genau eines):
//     deliver { brennholz: 30, money: 240 }   abgeben, solange die Frist läuft (Knopf „Abgeben")
//     build { brunnen: 1 }                    so viele neue Gebäude dieses Typs
//     population 15                           so viele Einwohner mehr als beim Annehmen
//     houses { level: 1, count: 4 }           so viele Häuser mehr auf dieser Wohnstufe oder höher
//   months                Frist in Monaten
//   reward                Lohn: { money, influence, resources, population } wie effects bei Ereignissen
//   penalty               bei verpasster Frist (Standard: QUEST_RULES.failInfluence)
//   refuse                beim Ablehnen (Standard: QUEST_RULES.refuseInfluence)
//   fixed                 Mengen nicht mit der Einwohnerzahl wachsen lassen

export const QUEST_RULES = {
  firstMonth: 3, // frühestens so viele Monate nach Spielbeginn
  gapMonths: 2, // Mindestabstand zwischen zwei Angeboten
  monthlyChance: 0.5, // Chance auf ein Angebot am Monatsanfang (wenn keine Story kam)
  maxActive: 2, // so viele Aufträge gleichzeitig
  scalePerPerson: 0.005, // Liefermengen und Geldlohn wachsen mit den Einwohnern (+0.5 % je Einwohner)
  refuseInfluence: -2,
  failInfluence: -6,
};

export const GIVERS = {
  rat: { name: 'Der Rat' },
  kirche: { name: 'Die Kirche' },
  haendler: { name: 'Die Händler' },
  herr: { name: 'Der Landesherr' },
};

const AUTUMN = [7, 8];

export const QUESTS = [
  // --- überall ---
  {
    id: 'spital_brennholz',
    giver: 'rat',
    title: 'Holz für das Spital',
    text: 'Der Rat sorgt sich um die Armen und Kranken im Spital von {ort}. Bevor der Winter kommt, soll ihr Holzschopf voll sein.',
    thanks: 'Im Spital brennt das Feuer warm. Der Rat dankt dir vor der ganzen Gemeinde.',
    when: { months: AUTUMN, minPopulation: 20 },
    cooldownYears: 1,
    goal: { deliver: { brennholz: 30 } },
    months: 3,
    reward: { money: 180, influence: 8 },
  },
  {
    id: 'kloster_korn',
    giver: 'kirche',
    title: 'Korn für das Kloster',
    text: 'Die Augustiner von Interlaken klagen über eine schlechte Ernte. Der Propst bittet {ort} um Korn – er wird es nicht vergessen.',
    canton: 'bern',
    thanks: 'Die Chorherren beten für {ort}, und der Propst lobt deine Mildtätigkeit bis ins Oberland.',
    when: { months: [8, 9, 10], minPopulation: 25 },
    cooldownYears: 2,
    goal: { deliver: { nahrung: 40 } },
    months: 3,
    reward: { influence: 14, money: 60 },
  },
  {
    id: 'haendler_stein',
    giver: 'haendler',
    title: 'Ein steinernes Lagerhaus',
    text: 'Fernhändler wollen in {ort} ein Gewölbe für ihre Ware bauen lassen und suchen guten Stein. Sie zahlen in bar.',
    thanks: 'Die Händler zahlen wie versprochen – und erzählen auf den Märkten von {ort}.',
    when: { minPopulation: 30, minYear: 1301 },
    cooldownYears: 2,
    goal: { deliver: { stein: 35 } },
    months: 4,
    reward: { money: 420, influence: 4 },
  },
  {
    id: 'haendler_bauholz',
    giver: 'haendler',
    title: 'Bauholz für Karren',
    text: 'Ein Säumerzug hat auf dem Weg nach {ort} zwei Karren zerbrochen. Die Händler kaufen Bauholz, wenn es rasch geht.',
    thanks: 'Die Karren sind geflickt, die Händler zahlen und ziehen weiter.',
    when: { months: [3, 4, 5, 6, 7], minPopulation: 15 },
    cooldownYears: 1,
    goal: { deliver: { holz: 25 } },
    months: 2,
    reward: { money: 220 },
    refuse: { influence: 0 },
  },
  {
    id: 'rat_brunnen',
    giver: 'rat',
    title: 'Ein Brunnen für die Gasse',
    text: 'Die Frauen von {ort} tragen das Wasser weit vom Fluss herauf. Der Rat wünscht sich einen Brunnen mitten im Ort.',
    thanks: 'Am neuen Brunnen trifft sich halb {ort}. Der Rat ist zufrieden.',
    when: { minPopulation: 25, lacking: ['brunnen'] },
    cooldownYears: 2,
    goal: { build: { brunnen: 1 } },
    months: 4,
    reward: { influence: 10, resources: { stein: 10 } },
  },
  {
    id: 'pfarrer_kapelle',
    giver: 'kirche',
    title: 'Ein Gotteshaus',
    text: 'Der Leutpriester muss für jede Messe über Land ziehen. Er bittet {ort} um eine eigene Kapelle.',
    thanks: 'Die Glocke der neuen Kapelle läutet zum ersten Mal. Von weit her kommen Leute zur Weihe.',
    when: { minPopulation: 20, lacking: ['kapelle', 'kirche'] },
    once: true,
    goal: { build: { kapelle: 1 } },
    months: 6,
    reward: { influence: 15, population: 5 },
  },
  {
    id: 'rat_wache',
    giver: 'rat',
    title: 'Schutz vor Dieben',
    text: 'Immer wieder fehlen in {ort} Säcke und Werkzeug. Der Rat verlangt eine Wache, die nachts durch die Gassen geht.',
    thanks: 'Seit die Nachtwächter mit ihren Laternen umgehen, schlafen die Leute ruhiger.',
    when: { minPopulation: 35, lacking: ['wache'], minThefts: 1 },
    cooldownYears: 3,
    goal: { build: { wache: 1 } },
    months: 4,
    reward: { influence: 8, money: 120 },
  },
  {
    id: 'rat_zuzug',
    giver: 'rat',
    title: 'Mehr Hände',
    text: 'Für die Ernte und die Werkstätten fehlen Leute. Der Rat möchte, dass {ort} wächst, und verspricht Unterstützung.',
    thanks: '{ort} ist gewachsen. Der Rat gibt einen Zuschuss aus der Stadtkasse.',
    when: { months: [2, 3, 4], minPopulation: 20, freeHousing: 5 },
    cooldownYears: 2,
    goal: { population: 12 },
    months: 6,
    reward: { money: 240, influence: 8 },
    fixed: true,
  },
  {
    id: 'rat_haeuser',
    giver: 'rat',
    title: 'Bessere Häuser',
    text: 'Fremde spotten über die Strohhütten von {ort}. Der Rat wünscht ordentliche Häuser mit Markt und Kirche in der Nähe.',
    thanks: 'Die neuen Häuser machen {ort} Ehre. Selbst Gesandte von auswärts sind beeindruckt.',
    when: { minPopulation: 30, buildings: [['markt'], ['kapelle', 'kirche']] },
    cooldownYears: 3,
    goal: { houses: { level: 1, count: 4 } },
    months: 6,
    reward: { influence: 12, money: 120 },
    fixed: true,
  },
  {
    id: 'zunft_brot',
    giver: 'haendler',
    title: 'Brot für den Markttag',
    text: 'Zum grossen Markttag erwarten die Krämer viele Leute vom Land. Sie bestellen Brot in {ort} und zahlen gut.',
    thanks: 'Der Markttag war ein Erfolg – das Brot aus {ort} war schnell verkauft.',
    when: { buildings: [['baeckerei'], ['markt']] },
    cooldownYears: 1,
    goal: { deliver: { brot: 20 } },
    months: 3,
    reward: { money: 380, influence: 5 },
  },
  {
    id: 'herr_steuer',
    giver: 'herr',
    title: 'Die Reichssteuer',
    text: 'Ein Bote des Landesherrn verlangt die Reichssteuer von {ort}. Wer pünktlich zahlt, steht in seiner Gunst.',
    thanks: 'Der Vogt quittiert die Steuer. Der Landesherr wird sich an {ort} erinnern.',
    when: { minYear: 1301, months: [9, 10], hasMoney: true },
    cooldownYears: 2,
    goal: { deliver: { money: 360 } },
    months: 4,
    reward: { influence: 18 },
    refuse: { influence: -10 },
    penalty: { influence: -15 },
  },

  // --- Bern ---
  {
    id: 'bern_leutkirche',
    giver: 'kirche',
    title: 'Stein für die Leutkirche',
    text: 'An der Leutkirche St. Vinzenz bröckelt das Mauerwerk. Der Deutschordenspriester bittet die Stadt um Stein.',
    thanks: 'Die Mauern der Leutkirche stehen wieder fest. Ganz Bern spricht davon.',
    places: ['bern'],
    when: { minYear: 1301, months: [2, 3, 4, 5] },
    cooldownYears: 3,
    goal: { deliver: { stein: 50 } },
    months: 5,
    reward: { influence: 20 },
  },
  // --- Thun ---
  {
    id: 'thun_schiffleute',
    giver: 'haendler',
    title: 'Holz für die Schiffleute',
    text: 'Die Schiffleute von Thun wollen vor dem Sommer neue Ledischiffe für den See bauen. Sie brauchen Bauholz.',
    thanks: 'Die neuen Schiffe gleiten über den Thunersee. Die Schiffleute zahlen und bringen Fisch dazu.',
    places: ['thun'],
    when: { months: [1, 2, 3] },
    cooldownYears: 2,
    goal: { deliver: { holz: 40 } },
    months: 3,
    reward: { money: 300, resources: { nahrung: 20 } },
  },
  // --- Reutigen ---
  {
    id: 'reutigen_wallfahrt',
    giver: 'kirche',
    title: 'Pilger zu Mariä Himmelfahrt',
    text: 'Zum Fest Mariä Himmelfahrt werden viele Pilger an der Kapelle von Rötingen erwartet. Sie brauchen Speis und Trank.',
    thanks: 'Die Pilger zogen zufrieden heim und ihre Opfergaben füllen den Opferstock.',
    places: ['reutigen'],
    when: { months: [4, 5] },
    cooldownYears: 1,
    goal: { deliver: { nahrung: 25 } },
    months: 3,
    reward: { money: 200, influence: 12 },
  },
  // --- Thurgau ---
  {
    id: 'fischingen_korn',
    giver: 'kirche',
    title: 'Korn für Fischingen',
    text: 'Die Benediktiner von Fischingen im oberen Murgtal klagen über eine schlechte Ernte. Der Abt bittet {ort} um Korn – er wird es nicht vergessen.',
    thanks: 'Die Mönche beten für {ort}, und der Abt lobt deine Mildtätigkeit im ganzen Thurgau.',
    canton: 'thurgau',
    when: { months: [8, 9, 10], minPopulation: 25 },
    cooldownYears: 2,
    goal: { deliver: { nahrung: 40 } },
    months: 3,
    reward: { influence: 14, money: 60 },
  },
  {
    id: 'frauenfeld_mauer',
    giver: 'rat',
    title: 'Stein für die Stadtmauer',
    text: 'Der habsburgische Vogt will die Mauer der jungen Stadt Frauenfeld verstärken. Der Rat bittet um Stein.',
    thanks: 'Die Mauer steht fest über der Murg. Der Vogt ist zufrieden, die Bürger sind stolz.',
    places: ['frauenfeld'],
    when: { minYear: 1301, months: [2, 3, 4, 5] },
    cooldownYears: 3,
    goal: { deliver: { stein: 40 } },
    months: 5,
    reward: { influence: 18, money: 120 },
  },
  {
    id: 'arbon_leinwand',
    giver: 'haendler',
    title: 'Holz für die Lände',
    text: 'Händler aus Konstanz und Lindau wollen Leinwand in Arbon umladen. Für eine neue Lände am See braucht es Bauholz.',
    thanks: 'Die Lände reicht weit in den See. Die ersten Ballen Leinwand gehen über den Bodensee.',
    places: ['arbon'],
    when: { months: [2, 3, 4] },
    cooldownYears: 2,
    goal: { deliver: { holz: 30 } },
    months: 3,
    reward: { money: 280, resources: { nahrung: 15 } },
  },
  {
    id: 'tobel_pilger',
    giver: 'kirche',
    title: 'Jakobspilger in Tobel',
    text: 'Auf dem Weg nach Santiago machen Pilger bei der Kommende Rast. Der Komtur bittet um Brot für die Herberge.',
    thanks: 'Die Pilger ziehen gestärkt weiter nach Westen und tragen den Namen von {ort} mit.',
    places: ['tobel'],
    when: { months: [4, 5, 6] },
    cooldownYears: 1,
    goal: { deliver: { nahrung: 20 } },
    months: 3,
    reward: { money: 160, influence: 12 },
  },
];
