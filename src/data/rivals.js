// Rivalen im Kanton: Grosse Herren, die wie der Spieler Burgrechte schliessen und Rechte kaufen.
// Wie viele mitspielen und wie schnell sie sind, hängt von der Spielweise ab (RIVALRY).
// Nur Daten – Rechnung in src/core/rivals.js.
//
// Rivale:
//   id, name (mit Artikel für Sätze), short (kurz für Karte und Listen)
//   color      Farbe auf der Regionskarte (Palette, src/render/palette.js)
//   seats      Orte, die ihm beim Spielbeginn gehören (ausser dem Startort des Spielers)
//   arms       Wappen (src/render/sprites/arms.js)
//   info       ein Satz für das Orts-Fenster
//   canton     Kanton (src/data/cantons.js), ohne Angabe Bern – mit dem Kanton des Startorts spielen
//              dessen Rivalen in der Reihenfolge hier

export const RIVALS = [
  {
    id: 'kyburg',
    name: 'die Grafen von Kyburg',
    short: 'Kyburg',
    color: 'F',
    seats: ['thun', 'steffisburg', 'burgdorf', 'wangen'],
    arms: 'kyburg',
    info: 'Die verschuldeten Grafen halten Thun, Burgdorf und Wangen – und wollen mehr.',
  },
  {
    id: 'basel',
    name: 'der Fürstbischof von Basel',
    short: 'Fürstbischof',
    color: 'q',
    seats: ['biel', 'porrentruy', 'delemont', 'laneuveville'],
    arms: 'fuerstbistum-basel',
    info: 'Der Bischof herrscht über Biel und die Jurahöhen und sieht Bern mit Sorge wachsen.',
  },
  {
    id: 'savoyen',
    name: 'die Grafen von Savoyen',
    short: 'Savoyen',
    color: 'P',
    seats: ['schwarzenburg'],
    arms: 'savoyen',
    info: 'Von der Grasburg aus greift Savoyen nach dem Land zwischen Sense und Aare.',
  },
  {
    id: 'neuenburg',
    name: 'die Grafen von Neuenburg-Nidau',
    short: 'Nidau',
    color: 'H',
    seats: ['nidau', 'erlach'],
    arms: 'neuenburg',
    info: 'Von Nidau und Erlach aus beherrschen die Grafen das Seeland zwischen den Seen.',
  },
  {
    id: 'habsburg',
    name: 'die Herzöge von Habsburg',
    short: 'Habsburg',
    color: 'r',
    seats: ['muensingen'],
    arms: 'habsburg',
    info: 'Habsburg sammelt Herrschaften im ganzen Land, sein Arm reicht bis ins Aaretal.',
  },
  // --- Thurgau ---
  {
    id: 'konstanz',
    canton: 'thurgau',
    name: 'der Bischof von Konstanz',
    short: 'Konstanz',
    color: 'P',
    seats: ['bischofszell', 'arbon'],
    arms: 'konstanz',
    info: 'Der Bischof jenseits des Sees hält Bischofszell und Arbon und will das Land am Bodensee.',
  },
  {
    id: 'habsburg-thurgau',
    canton: 'thurgau',
    name: 'die Herzöge von Habsburg',
    short: 'Habsburg',
    color: 'r',
    seats: ['diessenhofen', 'frauenfeld'],
    arms: 'habsburg',
    info: 'Als Landgrafen im Thurgau sammeln die Habsburger Gerichte und Vogteien.',
  },
  {
    id: 'stgallen',
    canton: 'thurgau',
    name: 'der Abt von St. Gallen',
    short: 'St. Gallen',
    color: 'F',
    seats: ['romanshorn'],
    arms: 'abtei-stgallen',
    info: 'Der Fürstabt hat Höfe bis an den See und streckt die Hand nach dem Oberthurgau aus.',
  },
];

// Spielweise → Anzahl Rivalen (in der Reihenfolge oben) und Tempo
export const RIVALRY = {
  gemuetlich: { count: 1, pace: 0.5 },
  normal: { count: 2, pace: 1 },
  rau: { count: 3, pace: 1.5 },
};
// Grosse Kantone: so viele Rivalen mehr (viele Orte, sonst wird es zu ruhig)
export const RIVALRY_EXTRA = { bern: 1 };

export const RIVAL_RULES = {
  firstWeeks: 24, // so lange schauen die Rivalen zuerst nur zu
  courtPerWeek: 3, // Werben um einen Ort pro Woche (mal Tempo)
  courtFactor: 0.8, // nötiges Werben = Einfluss für ein Burgrecht ohne Entfernung × Faktor
  rightWeeks: 16, // danach kauft ein Rivale alle so viele Wochen ein Recht (geteilt durch Tempo)
  buyBackFactor: 1.5, // Rechte eines Rivalen kosten dich so viel mehr
  contestFactor: 1.5, // Burgrecht mit einem Ort, der einem Rivalen gehört oder verbunden ist
  warnShare: 0.5, // ab diesem Anteil des Werbens gibt es eine Warnung
  defeatInfluence: 40, // Ansehen, wenn ein Rivale keinen Ort und kein Burgrecht mehr hat (besiegt)
};
