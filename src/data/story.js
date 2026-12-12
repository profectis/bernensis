// Story: Einleitungen der Startorte, Ereignisse und Texte zu den Siedlungsstufen. Nur Daten –
// ausgewertet in src/story/events.js. {ort} wird durch den Namen des eigenen Ortes ersetzt.
//
// Ereignis:
//   id, title, text            Kopf und Text (2–3 Sätze)
//   places                     nur in diesen Startorten (ids aus places.js); fehlt = überall
//   when                       Bedingungen, alle müssen gelten:
//     months [0–11], minYear, minPopulation, maxPopulation, freeHousing (freie Wohnplätze),
//     buildings [[typ, …], …]  (je Gruppe mindestens eines), notFlag, flag
//   weight                     relative Häufigkeit (Standard 1)
//   bad                        Unglück: häufiger bei der Spielweise „Rau", seltener bei „Gemütlich"
//   once / cooldownYears       höchstens einmal bzw. frühestens nach so vielen Jahren wieder
//   effects                    Folgen ohne Wahl (Knopf „Weiter")
//   choices                    [{ label, cost, effects }] – cost wird abgezogen und muss vorrätig sein
// effects:
//   resources { nahrung: 20 }  fester Betrag   share { nahrung: -0.1 }  Anteil des Vorrats
//   perBuilding { hof: { nahrung: 8 } }       je Gebäude dieses Typs
//   population 4 · populationShare -0.03 · influence 10 (Ansehen, zählt zum Einfluss) · flag 'name'
//   money 60 (Pfennig; als Kosten: cost.money)

export const INTROS = {
  bern: {
    title: 'Bern, im Frühjahr 1300',
    text: [
      'Vor über hundert Jahren gründete Herzog Berchtold V. von Zähringen die Stadt auf dem Sporn in der Aareschlaufe. Der Legende nach war das erste Tier, das er in den Wäldern erlegte, ein Bär – daher ihr Name.',
      'Seit die Zähringer ausgestorben sind, untersteht Bern nur noch dem König. Die Bürger sind stolz und anspruchsvoll, rings um die Stadt liegt fruchtbares Ackerland, und auf der Aare und den Landstrassen kommen Händler.',
      'Führe Bern zu Grösse – bis der ganze Kanton auf die Stadt hört.',
    ],
  },
  thun: {
    title: 'Thun, im Frühjahr 1300',
    text: [
      'Wo die Aare den Thunersee verlässt, wacht die Burg der Zähringer über das Städtchen. Seit 1218 gehört sie den Grafen von Kyburg, die über Fischer, Schiffleute und Händler herrschen.',
      'Wer ins Oberland will, kommt an Thun nicht vorbei. Doch die Herren sind verschuldet, und im Schloss wächst der Streit.',
      'Mache Thun stark, bevor es andere tun.',
    ],
  },
  reutigen: {
    title: 'Rötingen, im Frühjahr 1300',
    text: [
      'Am Fuss der Stockhornkette, nahe der Kander, liegt das kleine Dorf Rötingen. Die Winter sind lang, der Boden ist steinig – doch Wald und Fels gibt es im Überfluss.',
      'Die Herren von Strättligen sind weit, und bald geht die Herrschaft in neue Hände über. Nur die alte Marienkapelle lockt ab und zu Pilger ins Tal.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  frauenfeld: {
    title: 'Frauenfeld, im Frühjahr 1300',
    text: [
      'Über der Murg steht die Burg, um die die Kyburger ein kleines Städtchen gebaut haben. Seit ihr Geschlecht 1264 erlosch, gehören Burg und Stadt den Habsburgern, den Landgrafen im Thurgau.',
      'Die Sage erzählt von einer Kyburger Tochter, die den Löwen ihres Vaters an die Kette legte – so steht es im Wappen. Rundum liegen fruchtbare Äcker an Thur und Murg.',
      'Mache Frauenfeld zum Herz des Thurgaus – bis das ganze Land auf die Stadt hört.',
    ],
  },
  arbon: {
    title: 'Arbon, im Frühjahr 1300',
    text: [
      'Wo die Römer am Bodensee ihr Kastell Arbor Felix bauten, steht heute die Burg des Bischofs von Konstanz. Das Städtchen lebt vom Fisch, vom See und vom Handel mit Leinwand.',
      'Doch der Bischof sitzt jenseits des Sees, und der Abt von St. Gallen schaut begehrlich herüber.',
      'Mache Arbon stark, bevor es andere tun.',
    ],
  },
  tobel: {
    title: 'Tobel, im Frühjahr 1300',
    text: [
      'In einem stillen Tal im Hinterthurgau haben die Grafen von Toggenburg vor siebzig Jahren den Johannitern ein Haus gestiftet. Die Kommende Tobel liegt am Jakobsweg und nimmt Pilger auf.',
      'Ringsum ist hügeliges Land mit kargen Böden und langen Wintern, die Höfe sind klein.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
};

// Kurzbeschreibung der Startorte auf dem Startbildschirm
export const START_INFO = {
  bern: 'Viel Ackerland und Handel, grosser Anfangsbestand. Die Bürger sind anspruchsvoll.',
  thun: 'Fischerei und Handel am See, die Burg schützt. Weniger Ackerland.',
  reutigen: 'Holz und Stein im Überfluss, aber wenig Ackerland und harte Winter.',
  frauenfeld: 'Habsburgische Stadt mit viel Ackerland an Thur und Murg, grosser Anfangsbestand.',
  arbon: 'Fischerei und Handel am Bodensee, die Burg schützt. Kaum Wald.',
  tobel: 'Kleines Dorf der Johanniter im Hügelland: karge Böden, kalte Winter, wenig Stein.',
};

// Meldung beim Erreichen einer Siedlungsstufe (STAGES in balance.js)
export const STAGE_TEXTS = {
  marktflecken: {
    title: '{ort} wird zum Marktflecken',
    text: 'Jede Woche kommen Bauern und Händler aus der Umgebung auf den Markt. Der Ort wächst schneller, und man spricht von ihm bis weit ins Land.',
  },
  stadt: {
    title: '{ort} ist eine Stadt',
    text: 'Mauern, Kirche, Markt und Lagerhäuser: {ort} ist zur Stadt geworden. Die Nachbarorte suchen ihre Nähe – bald lassen sich Bündnisse schliessen.',
  },
  region: {
    title: '{ort} führt eine Region',
    text: 'Die umliegenden Orte hören auf {ort}. Aus dem Dorf von einst ist das Haupt einer ganzen Region geworden.',
  },
};

// Herrschaft (src/core/realm.js): {ort} = eigener Ort, {platz} = der andere Ort, {herr}, {recht}
export const REALM_TEXTS = {
  burgrecht: {
    title: 'Burgrecht mit {platz}',
    text: 'Unter der Linde wird der Brief gesiegelt: {platz} und {ort} stehen einander bei, und die Leute von {platz} kommen auf deinen Markt. Auch der Herr ({herr}) lässt nun mit sich über seine Rechte reden.',
  },
  pledgeFallen: {
    title: 'Ein Pfand verfällt',
    text: 'Der Herr ({herr}) kann das Pfand nicht auslösen. {recht} in {platz} gehört nun für immer dir.',
  },
  takeover: {
    title: '{platz} gehört dir',
    text: 'Mit dem letzten Recht ist {platz} an {ort} übergegangen. Die Leute schwören dir Treue, und das Land färbt sich in deinen Farben.',
  },
  takeoverMap: 'Die Ortskarte von {platz} ist jetzt bebaubar – ihre Einwohner zählen zu deinen.',
  // Rivalen ({rivale}/{Rivale}: Name mit Artikel, z. B. „die Grafen von Kyburg")
  rivalBurgrecht: {
    title: 'Burgrecht mit {platz} – nicht mit dir',
    text: 'Boten berichten: {Rivale} haben mit {platz} ein Burgrecht besiegelt. Nun kaufen sie dem Herrn ({herr}) ein Recht nach dem anderen ab.',
  },
  rivalTakeover: {
    title: '{platz} ist verloren',
    text: 'Mit dem letzten Recht ist {platz} an {rivale} gefallen. Ihre Vögte ziehen ein, und auf der Karte trägt der Ort nun fremde Farben.',
  },
  // Siegtext je Kanton (ohne Eintrag: victory)
  victoryByCanton: {
    thurgau: {
      title: 'Der ganze Thurgau',
      text: [
        'Von Diessenhofen am Rhein bis Fischingen im Murgtal, vom Untersee bis Arbon hören alle Orte auf {ort}. Was einst ein Ort unter vielen war, führt nun das Land zwischen Thur und Bodensee.',
        'Das Spiel geht weiter – baue dein Land aus, so lange du willst.',
      ],
    },
  },
  victory: {
    title: 'Der ganze Kanton',
    text: [
      'Von Bremgarten bis an den Fuss der Stockhornkette hören alle Orte auf {ort}. Was einst ein Ort unter vielen war, führt nun das Land an Aare und Thunersee.',
      'Das Spiel geht weiter – baue dein Land aus, so lange du willst.',
    ],
  },
};

const SPRING_SUMMER = [3, 4, 5, 6, 7, 8];
const WINTER = [0, 1, 11];

export const EVENTS = [
  // --- überall ---
  {
    id: 'haendler',
    title: 'Ein Säumerzug',
    text: 'Ein Säumerzug mit Salz, Tuch und Korn rastet vor {ort}. Die Händler würden gerne Bauholz für ihre Karren eintauschen.',
    when: { months: SPRING_SUMMER, minPopulation: 15 },
    cooldownYears: 1,
    choices: [
      { label: 'Bauholz gegen Korn tauschen', cost: { holz: 20 }, effects: { resources: { nahrung: 30 } } },
      { label: 'Stein gegen Salz und Korn tauschen', cost: { stein: 15 }, effects: { resources: { nahrung: 20 } } },
      { label: 'Korn gegen Münzen verkaufen', cost: { nahrung: 20 }, effects: { money: 120 } },
      { label: 'Weiterziehen lassen' },
    ],
  },
  {
    id: 'woelfe',
    title: 'Wölfe im Schnee',
    text: 'In kalten Nächten schleichen Wölfe um die Ställe von {ort}. Schon fehlt das erste Schaf.',
    when: { months: WINTER },
    bad: true,
    cooldownYears: 2,
    choices: [
      { label: 'Zäune verstärken', cost: { holz: 15 } },
      { label: 'Eine Treibjagd veranstalten', cost: { nahrung: 6 }, effects: { influence: 5 } },
      { label: 'Nichts tun', effects: { share: { nahrung: -0.08 } } },
    ],
  },
  {
    id: 'hagel',
    title: 'Hagelschlag',
    text: 'Ein schweres Gewitter mit Hagel zieht über {ort}. Auf manchem Acker liegt das Korn zerschlagen am Boden.',
    when: { months: [5, 6], buildings: [['hof']] },
    bad: true,
    cooldownYears: 2,
    effects: { share: { nahrung: -0.12 } },
  },
  {
    id: 'ernte',
    title: 'Ein gesegnetes Jahr',
    text: 'Das Wetter war gnädig: Die Ähren hängen schwer, und die Scheunen von {ort} füllen sich wie lange nicht mehr.',
    when: { months: [7], buildings: [['hof']] },
    cooldownYears: 2,
    effects: { perBuilding: { hof: { nahrung: 10 } } },
  },
  {
    id: 'spielleute',
    title: 'Fahrende Spielleute',
    text: 'Gaukler und Spielleute ziehen mit Fiedel und Sackpfeife durchs Land. Sie würden in {ort} aufspielen – für Speis und Trank.',
    when: { months: SPRING_SUMMER, minPopulation: 40 },
    cooldownYears: 2,
    choices: [
      { label: 'Ein Fest geben', cost: { nahrung: 15 }, effects: { influence: 10 } },
      { label: 'Weiterziehen lassen' },
    ],
  },
  {
    id: 'pilger',
    title: 'Pilger auf dem Weg',
    text: 'Eine Schar Pilger bittet in {ort} um Brot und ein Dach für die Nacht.',
    when: { months: [3, 4, 5, 6, 7, 8, 9], buildings: [['kapelle', 'kirche']] },
    cooldownYears: 1,
    choices: [
      { label: 'Aufnehmen und bewirten', cost: { nahrung: 10 }, effects: { influence: 12 } },
      { label: 'Abweisen', effects: { influence: -4 } },
    ],
  },
  {
    id: 'siedler',
    title: 'Neue Nachbarn',
    text: 'Eine Familie, deren Hof im letzten Winter abgebrannt ist, fragt, ob sie in {ort} bleiben darf.',
    when: { months: [2, 3, 4, 5], freeHousing: 4 },
    cooldownYears: 1,
    choices: [
      { label: 'Willkommen heissen', cost: { nahrung: 8 }, effects: { population: 4 } },
      { label: 'Abweisen' },
    ],
  },
  {
    id: 'fieber',
    title: 'Ein Fieber geht um',
    text: 'In {ort} liegen viele mit Fieber darnieder. Eine Kräuterfrau aus dem Nachbardorf könnte helfen, will aber gut bezahlt werden.',
    when: { minPopulation: 60 },
    bad: true,
    cooldownYears: 3,
    weight: 0.6,
    choices: [
      { label: 'Die Kräuterfrau rufen', cost: { nahrung: 12 }, effects: { populationShare: -0.01 } },
      { label: 'Abwarten und beten', effects: { populationShare: -0.04 } },
    ],
  },
  {
    id: 'zehnt',
    title: 'Der Zehnt',
    text: 'Der Bote des Grundherrn ist in {ort} eingetroffen und fordert den Zehnt der Ernte.',
    when: { months: [9], minPopulation: 30 },
    cooldownYears: 2,
    choices: [
      { label: 'Den Zehnt abliefern', effects: { share: { nahrung: -0.1 }, influence: 8 } },
      { label: 'Die Abgabe verweigern', effects: { influence: -15 } },
    ],
  },
  {
    id: 'sturm',
    title: 'Sturm in der Nacht',
    text: 'Ein Herbststurm hat in {ort} Schindeln von den Dächern gerissen und Bäume entwurzelt.',
    when: { months: [9, 10] },
    bad: true,
    cooldownYears: 2,
    choices: [
      { label: 'Die Dächer flicken', cost: { holz: 12 }, effects: { resources: { brennholz: 15 } } },
      { label: 'Nur das Sturmholz aufsammeln', effects: { resources: { brennholz: 15 }, populationShare: -0.01 } },
    ],
  },

  // --- Bern ---
  {
    id: 'baer',
    title: 'Ein Bär im Bremgartenwald',
    places: ['bern'],
    text: 'Jäger berichten von einem Bären im Bremgartenwald – dem Wappentier der Stadt.',
    when: { months: SPRING_SUMMER },
    cooldownYears: 3,
    choices: [
      { label: 'Den Bären in Ruhe lassen', effects: { influence: 6 } },
      { label: 'Zur Jagd blasen', effects: { resources: { nahrung: 15 } } },
    ],
  },
  {
    id: 'aareschiffe',
    title: 'Schiffleute an der Matte',
    places: ['bern'],
    text: 'Weidlinge aus Thun legen an der Matte an. Die Schiffleute bringen Holz und Stein aus dem Oberland und suchen Korn.',
    when: { months: SPRING_SUMMER },
    cooldownYears: 1,
    choices: [
      { label: 'Korn gegen Bauholz', cost: { nahrung: 20 }, effects: { resources: { holz: 25 } } },
      { label: 'Korn gegen Stein', cost: { nahrung: 20 }, effects: { resources: { stein: 20 } } },
      { label: 'Nichts tauschen' },
    ],
  },
  {
    id: 'stadtmauer',
    title: 'Die Stadt wird zu eng',
    places: ['bern'],
    text: 'Vor dem Käfigturm wachsen Häuser ausserhalb der Mauer. Der Rat will den Mauerring weiter nach Westen schieben.',
    when: { minPopulation: 220, notFlag: 'mauer' },
    cooldownYears: 2,
    choices: [
      { label: 'Die neue Mauer bauen', cost: { stein: 60, holz: 40 }, effects: { influence: 40, flag: 'mauer' } },
      { label: 'Später' },
    ],
  },
  {
    id: 'hochwasser-aare',
    title: 'Die Aare steigt',
    places: ['bern', 'thun'],
    text: 'Die Schneeschmelze lässt die Aare über die Ufer treten. Am Ufer gelagertes Holz treibt davon.',
    when: { months: [4, 5] },
    bad: true,
    cooldownYears: 2,
    effects: { share: { holz: -0.12 } },
  },

  // --- Thun ---
  {
    id: 'albeli',
    title: 'Ein Schwarm Albeli',
    places: ['thun'],
    text: 'Die Fischer kehren mit vollen Netzen heim: Ein grosser Schwarm Albeli ist im See.',
    when: { months: [8, 9, 10], buildings: [['fischer']] },
    cooldownYears: 2,
    effects: { perBuilding: { fischer: { nahrung: 14 } } },
  },
  {
    id: 'oberlaender',
    title: 'Händler aus dem Oberland',
    places: ['thun'],
    text: 'Säumer aus dem Simmental bringen Käse und Felle. Für die Rückreise brauchen sie Brennholz und Korn.',
    when: { months: SPRING_SUMMER },
    cooldownYears: 1,
    choices: [
      { label: 'Brennholz gegen Käse', cost: { brennholz: 15 }, effects: { resources: { nahrung: 25 } } },
      { label: 'Wegzoll verlangen', effects: { resources: { stein: 8 }, influence: -3 } },
      { label: 'Durchziehen lassen', effects: { influence: 3 } },
    ],
  },
  {
    id: 'brudermord',
    title: 'Blut im Schloss',
    places: ['thun'],
    text: 'Im Schloss Thun ist Graf Hartmann von seinem Bruder Eberhard erschlagen worden. Man flüstert von Erbstreit und Schulden – und dass Bern seine Hand nach Thun ausstreckt.',
    when: { minYear: 1322 },
    once: true,
    weight: 50,
    choices: [
      { label: 'Wachen an die Tore stellen', cost: { nahrung: 10 }, effects: { influence: 10 } },
      { label: 'Abwarten' },
    ],
  },

  // --- Reutigen ---
  {
    id: 'wallfahrt',
    title: 'Wallfahrt zur Marienkapelle',
    places: ['reutigen'],
    text: 'Zu Mariä Himmelfahrt ziehen Pilger zur Kapelle von {ort}. Sie bitten um Brot – und bieten an, beim Holzschlagen zu helfen.',
    when: { months: [7] },
    cooldownYears: 1,
    weight: 3,
    choices: [
      { label: 'Die Pilger bewirten', cost: { nahrung: 10 }, effects: { influence: 15, resources: { holz: 12 }, money: 48 } },
      { label: 'Nur einen Segen erbitten', effects: { influence: 3 } },
    ],
  },
  {
    id: 'steinschlag',
    title: 'Steinschlag am Stockhorn',
    places: ['reutigen'],
    text: 'Nach der Schneeschmelze ist am Stockhorn ein Hang abgegangen. Die Brocken liegen bis an die Äcker.',
    when: { months: [3, 4] },
    cooldownYears: 2,
    choices: [
      { label: 'Die Steine als Baustein aufsammeln', cost: { nahrung: 5 }, effects: { resources: { stein: 25 } } },
      { label: 'Liegen lassen' },
    ],
  },
  {
    id: 'kander',
    title: 'Die Kander tritt über die Ufer',
    places: ['reutigen'],
    text: 'Nach tagelangem Regen reisst die Kander Holz und Zäune mit sich.',
    when: { months: [4, 5, 6] },
    bad: true,
    cooldownYears: 2,
    effects: { share: { holz: -0.12, brennholz: -0.08 } },
  },
  {
    id: 'burgistein',
    title: 'Neue Herren',
    places: ['reutigen'],
    text: 'Die Herrschaft über {ort} ist an die Herren von Burgistein übergegangen. Der neue Vogt reitet ins Dorf und will sehen, was die Leute leisten.',
    when: { minYear: 1308 },
    once: true,
    weight: 50,
    choices: [
      { label: 'Mit Brot und Holz empfangen', cost: { nahrung: 10, brennholz: 10 }, effects: { influence: 15 } },
      { label: 'Kühl empfangen', effects: { influence: -5 } },
    ],
  },

  // --- Frauenfeld ---
  {
    id: 'landgericht',
    title: 'Landgericht der Habsburger',
    places: ['frauenfeld'],
    text: 'Der habsburgische Landrichter hält Gericht vor den Toren von {ort}. Viel Volk strömt herbei – und alle wollen essen.',
    when: { months: [4, 5, 9] },
    cooldownYears: 2,
    choices: [
      { label: 'Markt halten und bewirten', cost: { nahrung: 15 }, effects: { influence: 10, money: 60 } },
      { label: 'Nur zuschauen', effects: { influence: 2 } },
    ],
  },
  {
    id: 'murg',
    title: 'Die Murg tritt über die Ufer',
    places: ['frauenfeld', 'tobel'],
    text: 'Nach tagelangem Regen reisst die Murg Holz und Zäune mit sich.',
    when: { months: [4, 5, 6] },
    bad: true,
    cooldownYears: 2,
    effects: { share: { holz: -0.1, brennholz: -0.08 } },
  },
  // --- Arbon ---
  {
    id: 'felchen',
    title: 'Felchen im Netz',
    places: ['arbon'],
    text: 'Die Fischer kehren mit vollen Netzen heim: Die Felchen ziehen in grossen Schwärmen vor Arbon.',
    when: { months: [5, 6, 7], buildings: [['fischer']] },
    cooldownYears: 2,
    effects: { perBuilding: { fischer: { nahrung: 14 } } },
  },
  {
    id: 'seesturm',
    title: 'Sturm auf dem Bodensee',
    places: ['arbon'],
    text: 'Ein Föhnsturm peitscht den See auf. Am Ufer gelagertes Holz treibt davon, ein Boot ist verloren.',
    when: { months: [2, 3, 9, 10] },
    bad: true,
    cooldownYears: 2,
    effects: { share: { holz: -0.1 } },
  },
  {
    id: 'leinwand',
    title: 'Leinwand aus St. Gallen',
    places: ['arbon'],
    text: 'Säumer aus St. Gallen bringen Ballen Leinwand an den See und suchen ein Schiff nach Konstanz.',
    when: { months: SPRING_SUMMER },
    cooldownYears: 1,
    choices: [
      { label: 'Schiffe stellen', cost: { holz: 8 }, effects: { money: 120, influence: 4 } },
      { label: 'Zoll verlangen', effects: { money: 50, influence: -3 } },
    ],
  },
  // --- Tobel ---
  {
    id: 'jakobspilger',
    title: 'Pilger nach Santiago',
    places: ['tobel'],
    text: 'Eine Gruppe Pilger mit Muschel und Stab bittet in der Kommende um Herberge. Sie bieten an, beim Holzschlagen zu helfen.',
    when: { months: [4, 5, 6, 7, 8] },
    cooldownYears: 1,
    weight: 3,
    choices: [
      { label: 'Die Pilger bewirten', cost: { nahrung: 8 }, effects: { influence: 12, resources: { holz: 10 }, money: 36 } },
      { label: 'Nur einen Segen erbitten', effects: { influence: 3 } },
    ],
  },
  {
    id: 'komtur',
    title: 'Der Komtur kommt',
    places: ['tobel'],
    text: 'Der Komtur der Johanniter reitet ins Dorf und will den Zehnten sehen. Die Ritter brauchen Vorräte für ihr Spital.',
    when: { months: [9, 10] },
    cooldownYears: 2,
    choices: [
      { label: 'Reichlich geben', cost: { nahrung: 15 }, effects: { influence: 12 } },
      { label: 'Nur das Nötigste', effects: { influence: -4 } },
    ],
  },
];
