// Pixelpuffer auf Basis von Paletten-Schlüsseln. Sprites sind String-Arrays,
// ein Zeichen pro Pixel ('.' = transparent).

import { RGB, shadeKey } from './palette.js';

export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

export class PixelBuffer {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.keys = new Array(w * h).fill(null);
  }

  set(x, y, key) {
    if (key && x >= 0 && y >= 0 && x < this.w && y < this.h) this.keys[y * this.w + x] = key;
  }

  get(x, y) {
    return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.keys[y * this.w + x] : null;
  }

  rect(x, y, w, h, key) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, key);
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

  toCanvas(shift = 0) {
    const c = makeCanvas(this.w, this.h);
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(this.w, this.h);
    for (let i = 0; i < this.keys.length; i++) {
      const k = this.keys[i];
      if (!k) continue;
      const [r, g, b] = RGB[shadeKey(k, shift)];
      img.data[i * 4] = r;
      img.data[i * 4 + 1] = g;
      img.data[i * 4 + 2] = b;
      img.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }
}

export function spriteCanvas(sprite, options) {
  const pb = new PixelBuffer(sprite[0].length, sprite.length);
  pb.stamp(sprite, 0, 0, options);
  return pb.toCanvas();
}
