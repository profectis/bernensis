// Hintergrundmusik: eigene, ruhige Stücke im mittelalterlichen Stil (Kirchentonarten, Bordun,
// Blockflöte, Laute, Rahmentrommel). Die Klänge entstehen im Browser (src/audio/music.js),
// es gibt keine Audiodateien. Ein neues Stück ist ein neuer Eintrag in PIECES.
//
// Notenschrift der Stimmen: „Stufe:Länge" getrennt durch Leerzeichen, Takte durch „|".
//   Stufe  0 = Grundton der Tonart, 1 = nächste Stufe der Tonleiter … 7 = Oktave, negativ = darunter
//   Länge  in Achteln (ohne Angabe: 2 = eine Viertel); „r" ist eine Pause.
// chords: Stufe des Akkords je Takt (Dreiklang aus der Tonleiter), gespielt von der Laute
// nach dem Muster `lute` (siehe LUTE_PATTERNS).

export const MUSIC = {
  // Lautstärke je Einstellung (Gesamtpegel)
  volumes: { aus: 0, leise: 0.35, mittel: 0.6, laut: 1 },
  levels: ['aus', 'leise', 'mittel', 'laut'],
  defaultLevel: 'leise',
  // Stille zwischen zwei Stücken (Sekunden, zufällig dazwischen)
  gap: [6, 14],
  // Hall: Länge in Sekunden und Anteil
  reverb: { seconds: 2.6, wet: 0.32 },
  // Ein- und Ausblenden beim Ändern der Lautstärke oder beim Verlassen des Fensters
  fadeSeconds: 1.5,
  // Kleine Ungenauigkeit wie beim Spielen von Hand
  humanize: { time: 0.012, velocity: 0.12 },
  // Die Flöte wiederholt den letzten Teil eine Oktave höher, solange sie nicht über diesen Ton steigt (MIDI, D6)
  highestNote: 86,
};

// Kirchentonarten als Halbtonschritte über dem Grundton
export const MODES = {
  ionisch: [0, 2, 4, 5, 7, 9, 11],
  dorisch: [0, 2, 3, 5, 7, 9, 10],
  mixolydisch: [0, 2, 4, 5, 7, 9, 10],
  aeolisch: [0, 2, 3, 5, 7, 8, 10],
};

// Lautenbegleitung je Takt: [Achtel im Takt, Ton, Stärke (ohne Angabe 1)] – Ton „b" = Grundton eine
// Oktave tiefer, 0 = Grundton, 1 = Terz, 2 = Quinte, 3 = Oktave des Akkords; „s" = ganzer Akkord
// abwärts geschlagen, „u" = aufwärts (wie eine Gitarre)
export const LUTE_PATTERNS = {
  gerade: [[0, 'b'], [2, 1], [4, 2], [6, 1]],
  ruhig: [[0, 'b'], [4, 2]],
  walzer: [[0, 'b'], [2, 1], [4, 2]],
  wiege: [[0, 'b'], [3, 2], [5, 1]],
  jig: [[0, 'b'], [2, 2], [3, 0], [5, 1]],
  // treibender Schlag: ab, ab-auf, auf-ab-auf
  schlag: [[0, 'b'], [0, 's'], [2, 's', 0.8], [3, 'u', 0.6], [5, 'u', 0.6], [6, 's', 0.8], [7, 'u', 0.6]],
};

// Rahmentrommel je Takt: [Achtel im Takt, Stärke 0–1, „schelle" für die Schellentrommel]
export const DRUM_PATTERNS = {
  gerade: [[0, 1], [4, 0.55], [6, 0.3]],
  jig: [[0, 1], [3, 0.5]],
  // Fest: Trommel mit Vorschlag, Schellen auf 2 und 4 und leise auf jedem Achtel dazwischen
  fest: [[0, 1], [3, 0.6], [4, 0.85], [7, 0.45],
    [2, 0.9, 'schelle'], [6, 0.9, 'schelle'], [1, 0.3, 'schelle'], [3, 0.3, 'schelle'], [5, 0.3, 'schelle'], [7, 0.3, 'schelle']],
};

// Welche Stücke wozu passen (Auswahl in src/audio/music.js)
// berg: tagsüber auf der Ortskarte eines Bergorts (isMountain in places.js)
export const MOODS = {
  titel: ['aare', 'abend', 'see', 'alp', 'burgfest'],
  tag: ['aare', 'felder', 'markt', 'pilger', 'burgfest'],
  berg: ['alp', 'saumer', 'felder', 'pilger'],
  abend: ['abend', 'felder', 'see'],
  winter: ['winter', 'abend', 'pilger'],
};

export const PIECES = {
  aare: {
    name: 'Morgen an der Aare',
    mode: 'mixolydisch',
    root: 74, // D5 (MIDI)
    tempo: 168, // Achtel pro Minute
    meter: 8, // Achtel pro Takt
    lute: 'gerade',
    drum: 'gerade',
    drone: 0.5,
    intro: 2,
    form: ['A', 'B', 'A'],
    melody: {
      A: '0 2 4:3 3:1 | 2 1 0:4 | 4 5 6 5:1 4:1 | 4:6 r | 0 2 4:3 5:1 | 6 5 4 3 | 2 1:1 2:1 3 1 | 0:6 r',
      B: '7:3 6:1 5 4 | 5 6 7:4 | 7 8 7 6 | 5 4 4:4 | 4 6 7:3 6:1 | 5 4 3 2 | 1 2 3:1 2:1 1 | 0:8',
    },
    chords: { A: [0, 0, 6, 4, 0, 6, 3, 0], B: [3, 0, 6, 4, 6, 3, 4, 0] },
  },
  felder: {
    name: 'Über die Felder',
    mode: 'dorisch',
    root: 74, // D5
    tempo: 150,
    meter: 6,
    lute: 'jig',
    drum: 'jig',
    drone: 0.45,
    intro: 2,
    form: ['A', 'B', 'A'],
    melody: {
      A: '0 1:1 2 3:1 | 4:3 3 2:1 | 1 2:1 3 1:1 | 1:3 -1:3 | 0 1:1 2 4:1 | 5:3 4 3:1 | 2 1:1 2 1:1 | 0:6',
      B: '4 5:1 6 5:1 | 4:3 2:3 | 3 4:1 5 3:1 | 4:6 | 7 6:1 5 4:1 | 6 5:1 4 3:1 | 2 3:1 1:3 | 0:6',
    },
    chords: { A: [0, 0, 6, 6, 0, 3, 4, 0], B: [6, 0, 3, 4, 3, 6, 6, 0] },
  },
  abend: {
    name: 'Abendglocken',
    mode: 'aeolisch',
    root: 69, // A4
    tempo: 120,
    meter: 6,
    lute: 'walzer',
    drum: null,
    drone: 0.35,
    intro: 2,
    form: ['A', 'B', 'A'],
    melody: {
      A: '4:4 3 | 2 1 0 | 1:4 2 | 1:6 | 2:4 3 | 4 3 2 | 1 2 1 | 0:6',
      B: '4 5 6 | 7:4 6 | 5 4 3 | 4:6 | 2 3 4 | 5:4 4 | 3 1 2 | 0:6',
    },
    chords: { A: [0, 0, 4, 4, 5, 2, 4, 0], B: [2, 5, 3, 4, 0, 5, 6, 0] },
  },
  winter: {
    name: 'Winterstube',
    mode: 'dorisch',
    root: 64, // E4
    tempo: 108,
    meter: 6,
    lute: 'wiege',
    drum: null,
    drone: 0.3,
    intro: 2,
    form: ['A', 'B', 'A'],
    melody: {
      A: '0 2 4 | 3:3 2:1 1 | 2:4 0 | 1:6 | 0 2 4 | 5 4 3 | 2 1 -1 | 0:6',
      B: '4:4 5 | 6:4 5 | 4 3 2 | 3:6 | 2 3 4 | 5 4 3 | 1:4 -1 | 0:6',
    },
    chords: { A: [0, 3, 0, 6, 0, 3, 6, 0], B: [0, 6, 2, 3, 0, 3, 6, 0] },
  },
  markt: {
    name: 'Markttag',
    mode: 'mixolydisch',
    root: 67, // G4
    tempo: 184,
    meter: 8,
    lute: 'gerade',
    drum: 'gerade',
    drone: 0.4,
    intro: 2,
    form: ['A', 'B', 'A'],
    melody: {
      A: '4 4:1 5:1 4 2 | 3 2 1 0 | 1 2:1 3:1 4 2 | 1:6 r | 4 4:1 5:1 4 7 | 6 5 4 2 | 3 1 2:1 1:1 0 | 0:6 r',
      B: '7 6 7 4 | 5 4 5 2 | 3 2 3 5 | 4:6 r | 7 6 7 8 | 7 4 5 3 | 2 1:1 2:1 3 1 | 0:6 r',
    },
    chords: { A: [0, 3, 6, 4, 0, 6, 3, 0], B: [0, 5, 3, 4, 6, 3, 4, 0] },
  },
  alp: {
    name: 'Alpaufzug',
    mode: 'mixolydisch',
    root: 67, // G4
    tempo: 156,
    meter: 6,
    lute: 'walzer',
    drum: null,
    drone: 0.55,
    intro: 2,
    form: ['A', 'B', 'A'],
    melody: {
      A: '0 2 4 | 4:4 5 | 4 3 2 | 3:6 | 1 3 5 | 5:4 6 | 5 4 1 | 0:6',
      B: '7 7:1 6:1 5 | 4:4 2 | 3 4 5 | 6:6 | 7 6 5 | 4 3:1 2:1 1 | 2:4 1 | 0:6',
    },
    chords: { A: [0, 0, 0, 3, 1, 3, 4, 0], B: [3, 0, 3, 6, 0, 1, 4, 0] },
  },
  pilger: {
    name: 'Auf dem Pilgerweg',
    mode: 'dorisch',
    root: 69, // A4
    tempo: 132,
    meter: 8,
    lute: 'ruhig',
    drum: 'gerade',
    drone: 0.5,
    intro: 2,
    form: ['A', 'B', 'A'],
    melody: {
      A: '0:4 2 3 | 4:4 3 2 | 3 4 5 4 | 4:8 | 4 5 6 5 | 4:4 3 2 | 1 2 3 1 | 0:8',
      B: '7:4 6 5 | 6:4 5 4 | 5 4 3 4 | 2:8 | 3 4 5 3 | 4:4 2 1 | 2 1 0 -1 | 0:8',
    },
    chords: { A: [0, 2, 3, 4, 2, 0, 6, 0], B: [3, 6, 3, 2, 3, 4, 6, 0] },
  },
  saumer: {
    name: 'Säumer am Pass',
    mode: 'aeolisch',
    root: 74, // D5
    tempo: 160,
    meter: 6,
    lute: 'jig',
    drum: 'jig',
    drone: 0.45,
    intro: 2,
    form: ['A', 'B', 'A'],
    melody: {
      A: '0 2:1 4 2:1 | 3 4:1 5 3:1 | 4 2:1 0 2:1 | 1:3 -1:3 | 0 2:1 4 2:1 | 5 4:1 3 5:1 | 4 2:1 1 -1:1 | 0:6',
      B: '7 6:1 5 4:1 | 5 6:1 7:3 | 6 5:1 4 3:1 | 4:3 2:3 | 7 6:1 5 7:1 | 6 5:1 4 2:1 | 3 2:1 1 -1:1 | 0:6',
    },
    chords: { A: [0, 3, 0, 6, 0, 5, 4, 0], B: [5, 3, 6, 2, 5, 2, 6, 0] },
  },
  see: {
    name: 'Abend am See',
    mode: 'ionisch',
    root: 72, // C5
    tempo: 112,
    meter: 6,
    lute: 'wiege',
    drum: null,
    drone: 0.3,
    intro: 2,
    form: ['A', 'B', 'A'],
    melody: {
      A: '4:4 2 | 3 2 1 | 2:4 0 | 1:6 | 4:4 5 | 6:3 5:1 4 | 3 2 1 | 0:6',
      B: '7:4 6 | 5 4 5 | 6:4 4 | 5:6 | 4:3 3:1 2 | 3:3 2:1 1 | 2 -1 1 | 0:6',
    },
    chords: { A: [0, 1, 0, 4, 0, 4, 3, 0], B: [0, 5, 4, 3, 2, 1, 4, 0] },
  },
  burgfest: {
    name: 'Burgfest',
    mode: 'dorisch',
    root: 62, // D4 – beim letzten Durchgang eine Oktave höher
    tempo: 252,
    meter: 8,
    lute: 'schlag',
    drum: 'fest',
    drone: 0.4,
    intro: 2,
    form: ['A', 'B', 'A', 'B', 'A'],
    melody: {
      A: '0:1 0:1 2:1 0:1 3:1 0:1 4 | 5:1 4:1 3:1 2:1 3 1 | 0:1 0:1 2:1 0:1 3:1 0:1 4:1 5:1 | 6 5:1 4:1 5:4 | '
        + '0:1 0:1 2:1 0:1 3:1 0:1 4 | 5:1 6:1 7 6:1 5:1 4 | 3:1 4:1 2:1 3:1 1:1 2:1 -1 | 0:6 r',
      B: '7 7:1 6:1 5 4 | 5:1 6:1 5:1 4:1 3:4 | 4 4:1 3:1 2 1 | 2:1 3:1 4 4:4 | '
        + '7 7:1 6:1 5 7 | 6:1 5:1 4:1 3:1 4 2 | 3:1 2:1 1:1 0:1 1 -1 | 0:4 r:4',
    },
    chords: { A: [0, 3, 0, 3, 0, 3, 6, 0], B: [0, 3, 2, 2, 0, 2, 6, 0] },
  },
};
