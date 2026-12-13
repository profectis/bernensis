// Terrain-Tiles (16×16), prozedural aus der Palette gezeichnet und in einen Atlas gelegt.
// Jede Grundart hat VARIANTS Varianten × SHADES Schattierungsstufen (Relief, fremdes Gebiet).

import { PixelBuffer, makeCanvas } from '../pixels.js';
import { mulberry32 } from '../../map/noise.js';

export const TILE = 16;
export const BASES = ['wiese', 'hang', 'waldboden', 'fels', 'gebirge', 'schnee', 'see', 'fluss', 'sumpf'];
export const BASE_INDEX = Object.fromEntries(BASES.map((b, i) => [b, i]));
export const SHADES = [-3, -2, -1, 0, 1];
export const VARIANTS = 4;

/** Reihenfolge für weiche Übergänge: die höhere Art franst in die niedrigere aus. */
export const BASE_PRIORITY = { wiese: 0, sumpf: 1, hang: 1, waldboden: 2, fels: 3, gebirge: 4, schnee: 5, see: -1, fluss: -1 };

function generateBase(base, variant) {
  const rnd = mulberry32(BASE_INDEX[base] * 1000 + variant * 37 + 11);
  const ri = (n) => Math.floor(rnd() * n);
  const pb = new PixelBuffer(TILE, TILE);
  const speckle = (key, p) => {
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) if (rnd() < p) pb.set(x, y, key);
  };
  const hline = (x, y, len, key) => {
    for (let i = 0; i < len; i++) pb.set((x + i) % TILE, y, key);
  };

  switch (base) {
    case 'wiese':
      pb.rect(0, 0, TILE, TILE, 'd');
      speckle('c', 0.06);
      speckle('e', 0.035);
      for (let k = 0; k < 3; k++) {
        const x = ri(15);
        const y = 1 + ri(14);
        pb.set(x, y, 'c');
        pb.set(x + 1, y - 1, 'e');
        pb.set(x + 1, y, 'c');
      }
      if (variant === 3) pb.set(ri(16), ri(16), 'J');
      break;

    case 'hang':
      pb.rect(0, 0, TILE, TILE, 'd');
      speckle('c', 0.07);
      speckle('e', 0.05);
      for (const y of [2 + ri(2), 7 + ri(2), 12 + ri(2)]) {
        const x = ri(16);
        const len = 4 + ri(4);
        hline(x, y, len, 'c');
        hline(x + 1, y - 1, len - 2, 'e');
      }
      break;

    case 'waldboden':
      pb.rect(0, 0, TILE, TILE, 'c');
      speckle('b', 0.22);
      speckle('d', 0.05);
      break;

    case 'fels':
      pb.rect(0, 0, TILE, TILE, 't');
      speckle('s', 0.18);
      speckle('u', 0.1);
      for (let k = 0; k < 2; k++) {
        let x = ri(16);
        let y = ri(16);
        for (let s = 0; s < 5; s++) {
          pb.set(x, y, 'r');
          x += rnd() < 0.5 ? 1 : 0;
          y += 1;
        }
      }
      for (let k = 0; k < 4; k++) pb.set(ri(16), ri(16), 'c');
      break;

    case 'gebirge':
      pb.rect(0, 0, TILE, TILE, 's');
      speckle('r', 0.2);
      speckle('t', 0.12);
      for (let k = 0; k < 3; k++) {
        const x = ri(16);
        const y = ri(16);
        for (let s = 0; s < 4; s++) pb.set((x + s) % TILE, (y + s) % TILE, 'q');
        pb.set((x + 1) % TILE, y, 'u');
      }
      break;

    case 'schnee':
      pb.rect(0, 0, TILE, TILE, 'C');
      speckle('v', 0.12);
      speckle('D', 0.1);
      for (let k = 0; k < 3; k++) {
        const x = ri(15);
        const y = ri(16);
        pb.set(x, y, 's');
        pb.set(x + 1, y, 'r');
      }
      break;

    case 'see':
      pb.rect(0, 0, TILE, TILE, 'y');
      speckle('x', 0.06);
      for (let k = 0; k < 2; k++) hline(ri(16), 2 + ri(12), 3, 'z');
      pb.set(ri(16), ri(16), 'A');
      break;

    case 'fluss':
      pb.rect(0, 0, TILE, TILE, 'z');
      speckle('y', 0.12);
      for (let k = 0; k < 3; k++) hline(ri(16), ri(16), 3 + ri(2), 'A');
      break;

    case 'sumpf':
      // nasses, dunkles Gras mit Wasserlachen (Grosses Moos)
      pb.rect(0, 0, TILE, TILE, 'c');
      speckle('d', 0.12);
      speckle('b', 0.08);
      for (let k = 0; k < 2; k++) {
        const x = ri(12);
        const y = 1 + ri(13);
        hline(x, y, 3 + ri(3), 'y');
        hline(x + 1, y + 1, 2 + ri(2), 'y');
        pb.set(x + 1, y, 'z');
      }
      break;

    default:
      throw new Error(`Unbekannte Grundart: ${base}`);
  }
  return pb;
}

/**
 * Baut den Atlas für ein Jahreszeiten-Aussehen (src/render/seasons.js).
 * sx/sy liefern die Quellkoordinaten zu Variante, Schattierung und Grundart.
 */
export function buildTerrainAtlas(look = null) {
  const cols = VARIANTS * SHADES.length;
  const canvas = makeCanvas(cols * TILE, BASES.length * TILE);
  const ctx = canvas.getContext('2d');
  BASES.forEach((base, b) => {
    for (let v = 0; v < VARIANTS; v++) {
      // im Winter liegt auch auf den Voralpen Schnee
      const pb = generateBase(look?.snow && base === 'gebirge' ? 'schnee' : base, v);
      SHADES.forEach((shade, si) => {
        ctx.drawImage(pb.toCanvas(shade, look), (v * SHADES.length + si) * TILE, b * TILE);
      });
    }
  });
  const shadeIndex = (shade) => Math.max(0, Math.min(SHADES.length - 1, shade - SHADES[0]));
  return {
    canvas,
    sx: (variant, shade) => (variant * SHADES.length + shadeIndex(shade)) * TILE,
    sy: (baseIndex) => baseIndex * TILE,
  };
}
