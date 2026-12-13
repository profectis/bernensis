// Minikarte: 1 Pixel pro Tile, mit Relief, eigenem Gebiet und Kamera-Ausschnitt.

import { RGB, hex, shadeKey } from './palette.js';
import { TILE } from './sprites/terrain.js';
import { makeCanvas } from './pixels.js';

export class Minimap {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.base = null;
    this.map = null;
  }

  setMap(map, renderer) {
    this.map = map;
    const { width: W, height: H } = map;
    const base = makeCanvas(W, H);
    const bctx = base.getContext('2d');
    const img = bctx.createImageData(W, H);
    const data = img.data;
    data.set(this.terrain(map, renderer)); // Gelände mit Relief, je Karte nur einmal gerechnet
    const owned = renderer.view.ownedRegions;
    const allied = renderer.view.alliedRegions ?? new Set();
    const rivals = renderer.view.rivalRegions;
    if (renderer.view.mode === 'overview') {
      // Kantonsfärbung: Gebiet getönt, Rand voll; ausserhalb des Kantons abgedunkelt
      const reg = map.region;
      const outside = map.outside();
      const marks = new Map(); // Region → Farbe der Markierung (oder null)
      const markOf = (r) => {
        if (!marks.has(r)) {
          const rival = !owned.has(r) && !allied.has(r) ? rivals?.get(r) : null;
          marks.set(r, owned.has(r) ? RGB.O : allied.has(r) ? RGB.N : rival ? RGB[rival.color] : null);
        }
        return marks.get(r);
      };
      const [kr, kg, kb] = RGB.k;
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const i = y * W + x;
          const o = i * 4;
          const r = reg[i];
          const mark = r ? markOf(r) : null;
          if (mark) {
            const edge = (x + 1 < W && reg[i + 1] !== r) || (x > 0 && reg[i - 1] !== r)
              || (y + 1 < H && reg[i + W] !== r) || (y > 0 && reg[i - W] !== r);
            for (let k = 0; k < 3; k++) data[o + k] = edge ? mark[k] : Math.round(data[o + k] * 0.72 + mark[k] * 0.28);
          }
          if (outside[i]) {
            data[o] = Math.round(data[o] * 0.62 + kr * 0.38);
            data[o + 1] = Math.round(data[o + 1] * 0.62 + kg * 0.38);
            data[o + 2] = Math.round(data[o + 2] * 0.62 + kb * 0.38);
          }
        }
      }
    }
    bctx.putImageData(img, 0, 0);
    this.base = base;

    // Ganzzahlige Skalierung in Geräte-Pixeln; grosse Karten (ganzer Kanton) werden verkleinert
    const dpr = window.devicePixelRatio || 1;
    const fit = ((this.size ?? 180) * dpr * (this.uiScale ?? 1)) / W;
    const k = fit >= 1 ? Math.round(fit) : 1 / Math.ceil(1 / fit);
    this.canvas.width = Math.round(W * k);
    this.canvas.height = Math.round(H * k);
    this.canvas.style.width = `${this.canvas.width / dpr}px`;
    this.canvas.style.height = `${this.canvas.height / dpr}px`;
    this.scale = k;
    this.ctx.imageSmoothingEnabled = k < 1; // verkleinert: mitteln, damit Flüsse nicht verschwinden
  }

  /** Geländefarben (RGBA je Tile) einer Karte; hängt nur von Karte und Relief ab. */
  terrain(map, renderer) {
    if (this.terrainOf?.map === map && this.terrainOf.shade === renderer.shade) return this.terrainOf.data;
    const { width: W, height: H } = map;
    const data = new Uint8ClampedArray(W * H * 4);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        const t = map.terrainAt(x, y);
        let key = shadeKey(t.color, Math.max(-2, Math.min(1, renderer.shade[i])));
        if (t.id === 'gebirge' && map.elevation[i] > 2050) key = 'C';
        const rgb = RGB[key];
        data[i * 4] = rgb[0];
        data[i * 4 + 1] = rgb[1];
        data[i * 4 + 2] = rgb[2];
        data[i * 4 + 3] = 255;
      }
    }
    this.terrainOf = { map, shade: renderer.shade, data };
    return data;
  }

  draw(camera) {
    if (!this.base) return;
    const k = this.scale;
    const ctx = this.ctx;
    ctx.drawImage(this.base, 0, 0, this.base.width * k, this.base.height * k);
    const [wx0, wy0] = camera.screenToWorld(0, 0);
    const [wx1, wy1] = camera.screenToWorld(camera.vw, camera.vh);
    const x = Math.round((wx0 / TILE) * k);
    const y = Math.round((wy0 / TILE) * k);
    const w = Math.round(((wx1 - wx0) / TILE) * k);
    const h = Math.round(((wy1 - wy0) / TILE) * k);
    const line = Math.max(1, k);
    ctx.fillStyle = hex('D');
    ctx.fillRect(x, y, w, line);
    ctx.fillRect(x, y + h - line, w, line);
    ctx.fillRect(x, y, line, h);
    ctx.fillRect(x + w - line, y, line, h);
  }

  /** CSS-Pixel innerhalb der Minikarte → Welt-Pixel. */
  toWorld(cssX, cssY) {
    const dpr = window.devicePixelRatio || 1;
    return [((cssX * dpr) / this.scale) * TILE, ((cssY * dpr) / this.scale) * TILE];
  }
}
