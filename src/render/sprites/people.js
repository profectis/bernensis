// Kleine Leute (3–4 × 4 Pixel plus Umriss), leicht von schräg oben: Kopf, Arme, Kittel, Beine.
// '1' = Haar oder Hut, '2' = Kittel; werden je Figur durch Palettenfarben ersetzt.

import { spriteCanvas } from '../pixels.js';

const FRAMES = {
  stand: ['.1.', 'p2p', '.2.', '.k.'],
  walk: ['.1.', 'p2p', '.2.', 'k.k'],
  work: ['p1p', '.2.', '.2.', 'k.k'], // Arme hoch: hacken, Axt schwingen, Netz einholen
  carry: ['mmm', '.1.', 'p2p', 'k.k'], // trägt Holz oder Garben über dem Kopf
};

// Nachtwächter mit Helm und Hellebarde
const GUARD = {
  stand: ['.1.u', 'p2pl', '.2.l', '.k.l'],
  walk: ['.1.u', 'p2pl', '.2.l', 'k.kl'],
};

/** Aussehen je Beruf: [Haar/Hut, Kittel] – mehrere Möglichkeiten, damit nicht alle gleich aussehen. */
export const OUTFITS = {
  bauer: [['o', 'n'], ['o', 'c'], ['n', 'm'], ['o', 'd']],
  holz: [['l', 'G'], ['k', 'b'], ['l', 'm']],
  fischer: [['n', 'y'], ['n', 'z'], ['l', 'x']],
  stein: [['u', 't'], ['s', 'u']],
  markt: [['k', 'N'], ['l', 'P'], ['o', 'H']],
  leute: [['l', 'G'], ['k', 'N'], ['m', 'c'], ['o', 'H'], ['l', 'u'], ['k', 'P'], ['m', 'n'], ['o', 'b']],
  wache: [['u', 'H'], ['u', 'P']],
};

/** Dunkler Umriss rundherum, damit die kleinen Figuren auf Gras, Acker und Schnee lesbar bleiben. */
function outline(rows) {
  const h = rows.length + 2;
  const w = rows[0].length + 2;
  const at = (x, y) => (y >= 1 && y <= rows.length && x >= 1 && x <= rows[0].length ? rows[y - 1][x - 1] : '.');
  const out = [];
  for (let y = 0; y < h; y++) {
    let line = '';
    for (let x = 0; x < w; x++) {
      const c = at(x, y);
      if (c !== '.') line += c;
      else line += [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => at(x + dx, y + dy) !== '.') ? '0' : '.';
    }
    out.push(line);
  }
  return out;
}

export class PeopleSprites {
  constructor() {
    this.cache = new Map();
  }

  /** Canvas für Kopf/Kittel-Farben und Bild (stand, walk, work, carry); guard: Nachtwächter. */
  get(hair, coat, frame, guard = false) {
    const key = `${hair}${coat}${frame}${guard ? 'g' : ''}`;
    let c = this.cache.get(key);
    if (!c) {
      const rows = (guard ? GUARD[frame] ?? GUARD.stand : FRAMES[frame]).map((r) => r.replaceAll('1', hair).replaceAll('2', coat));
      c = spriteCanvas(outline(rows));
      this.cache.set(key, c);
    }
    return c;
  }
}
