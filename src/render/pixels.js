// Pixelpuffer auf Basis von Paletten-Schlüsseln. Sprites sind String-Arrays,
// ein Zeichen pro Pixel ('.' = transparent).
//
// Jahreszeiten: toCanvas(shift, look) tauscht Farben nach look.remap (nach der Schattierung)
// und legt im Winter Schnee auf Pixel, die beim Zeichnen eine Schneestufe bekommen haben
// (SNOW_ROOF_LIGHT … SNOW_GROUND: Dachflächen hell/mittel/dunkel, festgetretener Boden).
// Kamine und Fenster merkt sich der Puffer für Rauch und Licht am Abend.

import { RGB, shadeKey } from './palette.js';

export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

export const SNOW_ROOF_LIGHT = 1;
export const SNOW_ROOF_MID = 2;
export const SNOW_ROOF_DARK = 3;
export const SNOW_GROUND = 4;

const SNOW_KEY = [null, 'D', 'C', 'M'];

export class PixelBuffer {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.keys = new Array(w * h).fill(null);
    this.snow = new Uint8Array(w * h);
    this.chimneys = []; // [x, y] – Rauchquellen
    this.windows = []; // [x, y] – Fenster, die abends leuchten
  }

  set(x, y, key, snow = 0) {
    if (key && x >= 0 && y >= 0 && x < this.w && y < this.h) {
      this.keys[y * this.w + x] = key;
      this.snow[y * this.w + x] = snow;
    }
  }

  get(x, y) {
    return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.keys[y * this.w + x] : null;
  }

  rect(x, y, w, h, key, snow = 0) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, key, snow);
  }

  /** Sprite (String-Array) einzeichnen, optional schattiert oder einfarbig. */
  stamp(sprite, x, y, { shift = 0, solid = null } = {}) {
    for (let j = 0; j < sprite.length; j++) {
      const row = sprite[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== '.') this.set(x + i, y + j, solid ?? shadeKey(ch, shift));
      }
    }
  }

  /** Als Canvas ausgeben; look = { remap, snow } aus src/render/seasons.js. */
  toCanvas(shift = 0, look = null) {
    const c = makeCanvas(this.w, this.h);
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(this.w, this.h);
    for (let i = 0; i < this.keys.length; i++) {
      if (!this.keys[i]) continue;
      let k = shadeKey(this.keys[i], shift);
      if (look) {
        const sn = look.snow ? this.snow[i] : 0;
        if (sn === SNOW_GROUND) {
          const x = i % this.w;
          const y = Math.floor(i / this.w);
          const r = (x * 7 + y * 13) % 9;
          k = r === 0 ? look.remap[k] ?? k : r < 3 ? 'M' : 'C'; // festgetreten, hie und da Erde
        } else if (sn) {
          k = SNOW_KEY[sn];
        } else {
          k = look.remap[k] ?? k;
        }
      }
      const [r, g, b] = RGB[k];
      img.data[i * 4] = r;
      img.data[i * 4 + 1] = g;
      img.data[i * 4 + 2] = b;
      img.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    c.chimneys = this.chimneys;
    c.windows = this.windows;
    return c;
  }
}

export function spriteCanvas(sprite, options = {}) {
  const pb = new PixelBuffer(sprite[0].length, sprite.length);
  pb.stamp(sprite, 0, 0, options);
  return pb.toCanvas(0, options.look ?? null);
}
