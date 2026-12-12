// Herrschaftsrechte, die der Spieler von fremden Orten erwerben kann (seit M5).
// price: Pfund (mal Grösse des Ortes); Erträge je Woche (mal Grösse): yields (Ressourcen),
// money (Pfennig); influence: Einfluss-Punkte, solange das Recht dem Spieler gehört.
// Welche Rechte ein Ort hat, steht in places.js (rights), sonst gilt DEFAULT_RIGHTS nach Art.

export const RIGHTS = {
  twing: {
    name: 'Twing und Bann', price: 14, money: 4, influence: 20,
    info: 'Niedere Gerichtsbarkeit: Gebote und Verbote im Dorf, dazu die Bussen.',
  },
  zehnt: {
    name: 'Zehnt', price: 10, yields: { nahrung: 3 },
    info: 'Der zehnte Teil der Ernte.',
  },
  markt: {
    name: 'Markt- und Zollrecht', price: 18, money: 24,
    info: 'Markttage abhalten und Zoll an Brücken und Toren erheben.',
  },
  burg: {
    name: 'Burg und Herrschaftssitz', price: 30, influence: 45,
    info: 'Die Burg samt Wehr, Knechten und dem Ansehen des Herrn.',
  },
  kirchensatz: {
    name: 'Kirchensatz', price: 8, influence: 15, money: 3,
    info: 'Das Recht, den Pfarrer einzusetzen, samt Einkünften aus dem Kirchengut.',
  },
  fischenz: {
    name: 'Fischenz', price: 8, yields: { nahrung: 2 },
    info: 'Das Recht zu fischen – im See oder im Fluss.',
  },
  wald: {
    name: 'Holzrecht', price: 8, yields: { holz: 3 },
    info: 'Holz aus den Wäldern des Herrn schlagen.',
  },
};

// Rechte nach Art des Ortes (kind in places.js) und Grösse für Preise und Erträge
export const DEFAULT_RIGHTS = {
  dorf: ['twing', 'zehnt'],
  burg: ['twing', 'zehnt', 'markt', 'burg'],
  stadt: ['twing', 'zehnt', 'markt', 'burg'],
};
export const PLACE_SIZE = { dorf: 1, burg: 3, stadt: 5 };
