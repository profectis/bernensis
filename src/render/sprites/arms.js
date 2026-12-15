// Wappen der Orte und der Rivalen als kleine Pixel-Schilde (9×11 Felder innen, mit Rand 11×13).
// Nach den Blasonierungen (Wappenbuch des Kantons Bern, de.wikipedia, Wikimedia Commons), stark
// vereinfacht. Wo das heutige Wappen jünger ist, steht das ältere: Thun mit schwarzem Stern (bis
// 1476), Reutigen mit dem Hauszeichen des Hans Schütz (bis 2024).
//
// Farben (Palette): P rot · O gold · D silber · N blau · 0 schwarz · c grün · y dunkelblau

import { PixelBuffer } from '../pixels.js';

const W = 9;
const H = 11;
// Schildform: unten gerundet
const inShield = (x, y) => y < 8 || (y === 8 && x > 0 && x < 8) || (y === 9 && x > 1 && x < 7) || (y === 10 && x > 2 && x < 6);

function shield(draw) {
  const g = Array.from({ length: H }, () => Array(W).fill('D'));
  const set = (x, y, c) => {
    if (x >= 0 && x < W && y >= 0 && y < H) g[y][x] = c;
  };
  const api = {
    set,
    fill: (c) => g.forEach((row) => row.fill(c)),
    /** Rechtsschrägbalken (vom Betrachter oben links nach unten rechts), Breite w */
    bend: (c, w = 3) => {
      for (let y = 0; y < H; y++) {
        const s = Math.round((y * (W - w)) / (H - 1));
        for (let k = 0; k < w; k++) set(s + k, y, c);
      }
    },
    cross: (c, w = 3) => {
      const a = Math.floor((W - w) / 2);
      for (let y = 0; y < H; y++) for (let k = 0; k < w; k++) set(a + k, y, c);
      for (let x = 0; x < W; x++) for (let k = 0; k < w; k++) set(x, 5 - Math.floor(w / 2) + k, c);
    },
    perPale: (left, right) => g.forEach((row, y) => row.forEach((_, x) => set(x, y, x < 5 ? left : right))),
    quarterly: (a, b) => g.forEach((row, y) => row.forEach((_, x) => set(x, y, (x < 5) === (y < 5) ? a : b))),
    chief: (c, h = 2) => {
      for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) set(x, y, c);
    },
    pale: (c, w = 3) => {
      const a = Math.floor((W - w) / 2);
      for (let y = 0; y < H; y++) for (let k = 0; k < w; k++) set(a + k, y, c);
    },
    chevron: (c) => {
      for (let y = 0; y < H; y++) {
        const d = Math.round(y * 0.55);
        for (const x of [4 - d, 4 - d + 1, 4 + d - 1, 4 + d]) if (y > 0 || x === 4) set(x, y, c);
      }
    },
    trimount: (c) => {
      [[8, 3, 5], [9, 1, 7], [10, 0, 8]].forEach(([y, a, b]) => {
        for (let x = a; x <= b; x++) set(x, y, c);
      });
      set(1, 8, c);
      set(7, 8, c);
    },
    /** Zeichen aus Zeilen; '.' bleibt, sonst Palettenfarbe */
    stamp: (rows, x0, y0) => rows.forEach((row, j) => [...row].forEach((c, i) => {
      if (c !== '.') set(x0 + i, y0 + j, c);
    })),
  };
  draw(api);
  return g;
}

const STAR = (c) => ['.' + c + '.', c + c + c, '.' + c + '.'];
const LION = (c) => ['.' + c + c + '.', c + c + '..', '.' + c + c + c, '.' + c + c + '.', c + '..' + c];
const BEAR = (c) => ['.' + c + c + '..', c + c + c + c + '.', '.' + c + c + 'P.', '.' + c + c + c + c, '.' + c + c + c + '.', '.' + c + c + c + '.', '.' + c + '.' + c + '.', c + c + '.' + c + c];
const CROZIER = (c) => ['.' + c + c + c + '.', c + '...' + c, c + '..' + c + '.', '.' + c + c + '..', '..' + c + '..', '.' + c + c + c + '.', '..' + c + '..', '..' + c + '..', '..' + c + '..', '.' + c + c + c + '.'];
const CASTLE = (c) => [c + '...' + c, c + c + '.' + c + c, c + c + c + c + c, c + c + '.' + c + c];

export const ARMS = {
  // --- Startorte ---
  // Bern: in Rot ein goldener Schrägbalken, belegt mit einem schwarzen, rot bewehrten Bären, der
  // den Balken hinaufsteigt (Kopf oben links)
  bern: shield((a) => {
    a.fill('P');
    a.bend('O', 5);
    a.stamp(['.0.......', '000......', '0000.....', '..0000...', '..00000..', '..00000..', '..0.0.0..', '..0.0..0.'], 0, 1);
  }),
  thun: shield((a) => {
    a.fill('P');
    a.bend('D', 3);
    a.stamp(STAR('0'), 0, 0);
  }),
  // Reutigen: in Blau das goldene Hauszeichen des Hans Schütz – ein kleines h mit Kreuz am Schaft
  reutigen: shield((a) => {
    a.fill('N');
    a.stamp(['.O...', 'OOO..', '.O...', '.O...', '.OOO.', '.O..O', '.O..O', '.O..O'], 2, 1);
  }),
  // --- weitere Orte ---
  koeniz: shield((a) => {
    a.fill('D');
    a.cross('0', 1);
  }),
  muri: shield((a) => {
    a.perPale('0', 'D');
    for (let x = 0; x < W; x++) {
      const c = x < 5 ? 'D' : '0';
      a.set(x, 5, c);
      a.set(x, 6, c);
      if (x % 2 === 0) a.set(x, 4, c);
    }
  }),
  bolligen: shield((a) => {
    a.fill('P');
    a.chevron('D');
    a.stamp(['D.......D', '.D.....D.', '..D...D..', '...D.D...', '....D....'], 0, 5);
  }),
  bremgarten: shield((a) => {
    a.fill('D');
    for (let y = 0; y < 5; y++) for (let x = 0; x < W; x++) if (Math.floor(x / 1.5) % 2) a.set(x, y, '0');
    for (let y = 5; y < H; y++) for (let x = 0; x < W; x++) if ((y - 5) % 2) a.set(x, y, '0');
  }),
  worb: shield((a) => {
    a.fill('O');
    a.chevron('0');
  }),
  belp: shield((a) => a.quarterly('P', 'D')),
  muensingen: shield((a) => {
    a.fill('P');
    a.chief('D', 2);
    a.pale('D', 3);
  }),
  konolfingen: shield((a) => {
    a.fill('O');
    a.stamp(STAR('P'), 0, 0);
    a.stamp(STAR('P'), 6, 0);
    a.stamp(['.PP.', 'PPP.', '.PPP', '.PP.'], 3, 3);
    a.stamp(['000.000', '.000000'], 1, 7);
  }),
  wichtrach: shield((a) => {
    a.fill('P');
    a.stamp(['DD...', 'DDD..', '.DDD.', '..DDD', '...DD'], 2, 3);
  }),
  gerzensee: shield((a) => {
    a.fill('N');
    a.stamp(['..O..', '.DDD.', 'DDDDD', '.DDD.', '.D.D.'], 2, 2);
    a.stamp(['O', 'O'], 1, 4);
    a.stamp(['c', 'c', 'c'], 7, 3);
  }),
  oberdiessbach: shield((a) => {
    a.fill('0');
    a.stamp(['O........', 'OO.......', '.OO......', '..OOO....', '...OOO...', '....OOO..', '......OO.', '.......OO', '........O'], 0, 1);
    a.stamp(['OO.', 'OOO'], 5, 1);
    a.stamp(['OO.', 'OOO'], 1, 7);
  }),
  kiesen: shield((a) => {
    a.fill('O');
    a.trimount('c');
    a.stamp(['000', '0..', '000', '..0', '000'], 3, 3);
    a.stamp(['P', 'PP'], 1, 5);
    a.stamp(['.P', 'PP'], 6, 5);
  }),
  riggisberg: shield((a) => {
    a.fill('N');
    a.trimount('c');
    a.stamp(['O.O.O', 'OOOOO', 'OPOPO', 'OOOOO'], 2, 3);
  }),
  schwarzenburg: shield((a) => {
    a.fill('D');
    a.trimount('c');
    a.stamp(LION('0'), 3, 2);
  }),
  wattenwil: shield((a) => {
    a.fill('P');
    a.stamp(['OO', 'OOO'], 1, 2);
    a.stamp(['OO', 'OOO'], 5, 2);
    a.stamp(['OO', 'OOO'], 3, 6);
  }),
  blumenstein: shield((a) => {
    a.fill('N');
    a.stamp(['.O.', 'OOO', '.O.'], 0, 4);
    a.stamp(['.O.', 'OOO', '.O.'], 3, 4);
    a.stamp(['.O.', 'OOO', '.O.'], 6, 4);
    a.stamp(['DD.DDD.DD', 'DDDDDDDDD'], 0, 7);
  }),
  uetendorf: shield((a) => {
    a.fill('N');
    a.bend('D', 3);
    a.set(1, 1, 'P');
    a.set(4, 5, 'P');
    a.set(7, 9, 'P');
  }),
  thierachern: shield((a) => {
    a.fill('O');
    a.trimount('c');
    a.stamp(['P.P.', '.P..', '.PP.', 'PPP.', '.PPP', '.P.P'], 3, 1);
  }),
  amsoldingen: shield((a) => {
    a.fill('N');
    a.stamp(['OOOOOOO', 'O..O..O', 'OOOOOOO'], 1, 4);
  }),
  steffisburg: shield((a) => {
    a.fill('P');
    a.trimount('c');
    a.stamp(['D.D.D', ...CASTLE('D')], 2, 3);
  }),
  hilterfingen: shield((a) => {
    a.perPale('P', 'D');
    a.pale('O', 1);
    a.trimount('c');
    a.stamp(['O.', 'OO'], 2, 2);
    a.stamp(['.P', 'PP'], 5, 3);
    a.stamp(['c'], 3, 5);
    a.stamp(['c'], 5, 6);
  }),
  sigriswil: shield((a) => {
    a.fill('P');
    a.trimount('c');
    a.stamp(['yccy.', 'DDDDD', 'DOOOD', 'DDDDD', '.DDD.'], 2, 2);
  }),
  spiez: shield((a) => {
    a.fill('D');
    for (let y = 2; y < H; y++) {
      const half = Math.floor((y - 2) / 3);
      for (const cx of [1, 4, 7]) for (let x = cx - half; x <= cx + half; x++) a.set(x, y, 'N');
    }
  }),
  wimmis: shield((a) => {
    a.fill('P');
    a.stamp(['D.....D', 'DD...DD', 'DDDDDDD', 'DDD.DDD', 'DDD.DDD'], 1, 3);
  }),
  // --- Rivalen ---
  kyburg: shield((a) => {
    a.fill('P');
    a.bend('O', 3);
    a.stamp(['OO.', 'OOO'], 5, 1);
    a.stamp(['OO.', 'OOO'], 1, 7);
  }),
  savoyen: shield((a) => {
    a.fill('P');
    a.cross('D', 3);
  }),
  habsburg: shield((a) => {
    a.fill('O');
    a.stamp(['.NN.', ...LION('P')], 2, 1);
  }),
  // Grafen von Greyerz (auch der Ort Greyerz): in Rot ein silberner Kranich
  greyerz: shield((a) => {
    a.fill('P');
    a.stamp(['.DD....', 'DDD....', '..D....', '..D....', '..DDDD.', '..DDDDD', '...DDD.', '...D.D.', '...D.D.'], 1, 1);
  }),
  // --- Thurgau ---
  // Frauenfeld: in Silber ein roter Löwe, von einer rot gekleideten Frau an goldener Kette gehalten
  frauenfeld: shield((a) => {
    a.stamp(['.O....', 'PPP...', '.P..PP', 'PPPOPP', '.P.PPP', '.P..PP', 'PPP.P.', 'PPPP.P'], 0, 1);
  }),
  // Arbon: in Silber auf grünem Berg ein roter Baum mit gekreuzten Ästen und schwarzem Vogelnest
  arbon: shield((a) => {
    a.stamp(['.0.0.', '.000.', 'P.P.P', '.PPP.', 'P.P.P', '..P..', '..P..'], 2, 0);
    a.trimount('c');
    a.stamp(['ccccc'], 2, 7);
  }),
  // Tobel: Kreuz der Johanniter-Kommende (1228)
  tobel: shield((a) => {
    a.fill('P');
    a.cross('D', 3);
  }),
  // Kloster Einsiedeln: in Gold zwei schwarze Raben (die Raben des heiligen Meinrad)
  einsiedeln: shield((a) => {
    a.fill('O');
    a.stamp(['.0..', '000.', '.000', '..0.'], 1, 1);
    a.stamp(['.0..', '000.', '.000', '..0.'], 4, 5);
  }),
  // Bistum Konstanz: in Silber ein rotes Kreuz
  konstanz: shield((a) => a.cross('P', 3)),
  // Fürstabtei St. Gallen: in Gold ein aufrechter schwarzer Bär
  'abtei-stgallen': shield((a) => {
    a.fill('O');
    a.stamp(BEAR('0'), 2, 1);
  }),
  // --- Kantone (Schweizer Karte); wo es den Kanton um 1300 noch nicht gab, Land bzw. Herr ---
  zuerich: shield((a) => {
    a.fill('N');
    for (let y = 0; y < 11; y++) for (let x = 0; x < 9; x++) if (x * 11 >= y * 9) a.set(x, y, 'D');
  }),
  luzern: shield((a) => a.perPale('N', 'D')),
  uri: shield((a) => {
    a.fill('O');
    a.stamp(['0.....0', '00...00', '.00000.', '.0P0P0.', '..000..', '..000..', '..0P0..', '...P...'], 1, 1);
  }),
  // Schwyz: das Banner war um 1300 noch ganz rot (das Kreuz kam später)
  schwyz: shield((a) => a.fill('P')),
  unterwalden: shield((a) => a.chief('P', 5)),
  glarus: shield((a) => {
    a.fill('P');
    a.stamp(['.OO..', '.DD.0', '.00.0', '0000O', '.00.0', '.00.0', '.00.0', '0000.'], 2, 1);
  }),
  zug: shield((a) => a.stamp(['DDDDDDDDD', 'NNNNNNNNN', 'NNNNNNNNN', 'NNNNNNNNN'], 0, 4)),
  freiburg: shield((a) => a.chief('0', 5)),
  solothurn: shield((a) => a.chief('P', 5)),
  basel: shield((a) => a.stamp(CROZIER('0'), 2, 0)),
  'fuerstbistum-basel': shield((a) => a.stamp(CROZIER('P'), 2, 0)),
  schaffhausen: shield((a) => {
    a.fill('O');
    a.stamp(['...00.', '..0000', '.0000.', '0000..', '.000..', '.0..0.', '0....0'], 1, 2);
  }),
  appenzell: shield((a) => a.stamp(BEAR('0'), 2, 1)),
  // Graubünden: Steinbock des Gotteshausbunds (Bistum Chur)
  gotteshausbund: shield((a) => a.stamp(['.0...', '0.0..', '..00.', '.000.', '.0000', '.000.', '.000.', '.0.0.', '0..0.'], 2, 1)),
  // Thurgau: schräg geteilt von Silber (oben rechts) und Grün (unten links), zwei schreitende goldene Löwen
  thurgau: shield((a) => {
    a.fill('c');
    for (let y = 0; y < 11; y++) for (let x = 0; x < 9; x++) if (y * 9 < x * 11) a.set(x, y, 'D');
    a.stamp(['O..O', 'OOO.', 'O.O.'], 4, 1);
    a.stamp(['O..O', 'OOO.', 'O.O.'], 1, 6);
  }),
  tessin: shield((a) => a.perPale('P', 'N')),
  // Wallis: das ältere Banner des Bischofs von Sitten, noch ohne Sterne
  wallis: shield((a) => a.perPale('D', 'P')),
  // Neuenburg: Grafen von Neuenburg – in Gold ein roter Pfahl mit drei silbernen Sparren
  neuenburg: shield((a) => {
    a.fill('O');
    a.pale('P', 3);
    for (const y of [1, 4, 7]) a.stamp(['.D.', 'D.D'], 3, y);
  }),
  genf: shield((a) => {
    a.perPale('O', 'P');
    a.stamp(['..0', '.00', '000', '.00', '0.0', '..0'], 1, 2);
    a.stamp(['OO', 'OO', '.O', '.O', 'OO', '.O'], 6, 2);
  }),
};

const cache = new Map();

/** Wappen als Canvas (11×13 mit dunklem Rand) oder null, wenn keines bekannt ist. */
export function armsCanvas(id) {
  if (!ARMS[id]) return null;
  if (cache.has(id)) return cache.get(id);
  const pb = new PixelBuffer(W + 2, H + 2);
  const grid = ARMS[id];
  for (let y = -1; y <= H; y++) {
    for (let x = -1; x <= W; x++) {
      const inside = x >= 0 && y >= 0 && x < W && y < H && inShield(x, y);
      if (inside) pb.set(x + 1, y + 1, grid[y][x]);
      else {
        // Rand: jedes Feld ausserhalb, das an den Schild grenzt
        const near = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]
          .some(([dx, dy]) => x + dx >= 0 && y + dy >= 0 && x + dx < W && y + dy < H && inShield(x + dx, y + dy));
        if (near) pb.set(x + 1, y + 1, '0');
      }
    }
  }
  const c = pb.toCanvas();
  cache.set(id, c);
  return c;
}

/** Wappen als Data-URL für die Oberfläche (oder null). */
export const armsUrl = (id) => armsCanvas(id)?.toDataURL() ?? null;
