// Kleine Symbole für die Oberfläche (Ressourcen, Abreissen). Werden als Data-URL
// an <img>-Elemente gegeben und dort pixelgenau vergrössert.

import { PixelBuffer } from '../pixels.js';
import { stoneBlock } from './draw.js';

const LOG_END = ['.ll.', 'lnol', 'lonl', '.ll.'];

const SPRITES = {
  holz: (pb) => {
    pb.stamp(LOG_END, 3, 0);
    pb.stamp(LOG_END, 1, 4);
    pb.stamp(LOG_END, 5, 4);
  },
  brennholz: (pb) => {
    // Gespaltene Scheite mit Flamme
    pb.stamp([
      '...E.....',
      '..EFE....',
      '..FEF....',
      '...F.....',
      'mmnmmnmm.',
      'lnolnoln.',
      'mmnmmnmm.',
      'lnolnoln.',
    ], 0, 0);
  },
  einfluss: (pb) => {
    // Banner am Stab (Berner Farben)
    pb.stamp([
      'kPPPPPP.',
      'kPPPPOP.',
      'kPPPOPP.',
      'kPPOPPP.',
      'kPOPPP..',
      'kPPPP...',
      'k.......',
      'k.......',
      'k.......',
    ], 1, 0);
  },
  muenzen: (pb) => {
    // Stapel Pfennige
    pb.stamp([
      '..mmmm...',
      '.mOEEOm..',
      '.mmOOmm..',
      '.mOEEOmm.',
      '.mmOOmmEm',
      '.mOEEOOOm',
      '.mmOOmEEm',
      '..mmmmOOm',
      '.....mmm.',
    ], 0, 0);
  },
  stein: (pb) => {
    stoneBlock(pb, 0, 4, 4, 4);
    stoneBlock(pb, 4, 4, 5, 4);
    stoneBlock(pb, 2, 0, 5, 4);
  },
  nahrung: (pb) => {
    pb.stamp([
      '.E.E.E.',
      'EoEoEoE',
      '.o.o.o.',
      '..ooo..',
      '..mmm..',
      '..ooo..',
      '.o.o.o.',
      'o..o..o',
    ], 1, 0);
  },
  brot: (pb) => {
    pb.stamp([
      '..mmmmm..',
      '.mnoonom.',
      'mnlonlonm',
      'mnnlonlnm',
      'mnnnnnnnm',
      '.mnnnnnm.',
      '..mmmmm..',
    ], 0, 1);
  },
  fleisch: (pb) => {
    // Keule
    pb.stamp([
      '...GGG...',
      '..GPPPG..',
      '.GPPGPPG.',
      '.GPGPPPG.',
      '.GPPPPG..',
      '..GPPG...',
      '...vv....',
      '..v.vv...',
      '.vv..v...',
    ], 0, 0);
  },
  kaese: (pb) => {
    // Käselaib mit Anschnitt
    pb.stamp([
      '.........',
      '..OOOOO..',
      '.OEEOOOO.',
      'OOOOOOOOE',
      'OOOOOOOEE',
      'OOOOOOEEE',
      '.OOOOOOO.',
      '..OOOOO..',
      '.........',
    ], 0, 0);
  },
  wolle: (pb) => {
    // Knäuel
    pb.stamp([
      '..vvvv...',
      '.vDDuDv..',
      'vDuDDuDv.',
      'vDDuDDuv.',
      'vuDDuDDv.',
      '.vDuDDv..',
      '..vvvv...',
      '......uu.',
      '.......u.',
    ], 0, 0);
  },
  tuch: (pb) => {
    // gefaltete Tuchballen
    pb.stamp([
      '.........',
      'GGGGGGGG.',
      'PPPPPPPPG',
      'PPPPPPPPG',
      'LLLLLLLL.',
      'NNNNNNNNL',
      'NNNNNNNNL',
      '.........',
      '.........',
    ], 0, 0);
  },
  einwohner: (pb) => {
    pb.stamp([
      '..pp..',
      '.pppp.',
      '..pp..',
      '.NNNN.',
      'NNNNNN',
      'N.NN.N',
      '.N..N.',
      '.k..k.',
    ], 2, 0);
  },
  abreissen: (pb) => {
    pb.stamp([
      '.ssss....',
      's.uuts...',
      '....mt...',
      '...m..s..',
      '..m......',
      '.m.......',
      'm........',
    ], 0, 1);
  },
};

let cache = null;

/** { holz, stein, nahrung, einwohner, abreissen } → Data-URL (9×9 Pixel). */
export function iconUrls() {
  if (cache) return cache;
  cache = {};
  for (const [id, draw] of Object.entries(SPRITES)) {
    const pb = new PixelBuffer(9, 9);
    draw(pb);
    cache[id] = pb.toCanvas().toDataURL();
  }
  return cache;
}
