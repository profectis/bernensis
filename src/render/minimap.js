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
    const owned = renderer.view.ownedRegions;
    const allied = renderer.view.alliedRegions ?? new Set();
    const overview = renderer.view.mode === 'overview';
    const outside = overview ? map.outside() : null;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        const t = map.terrainAt(x, y);
        let key = shadeKey(t.color, Math.max(-2, Math.min(1, renderer.shade[i])));
        if (t.id === 'gebirge' && map.elevation[i] > 2050) key = 'C';
        const r = map.region[i];
        let rgb = RGB[key];
        const rival = overview && !owned.has(r) && !allied.has(r) ? renderer.view.rivalRegions?.get(r) : null;
        if (overview && (owned.has(r) || allied.has(r) || rival)) {
          const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => {
            const nx = x + dx;
            const ny = y + dy;
            return map.inBounds(nx, ny) && map.region[ny * W + nx] !== r;
          });
          const mark = owned.has(r) ? 'O' : allied.has(r) ? 'N' : rival.color;
          // Kantonsfärbung: Gebiet getönt, Rand voll
          rgb = edge ? RGB[mark] : rgb.map((c, k) => Math.round(c * 0.72 + RGB[mark][k] * 0.28));
        }
        if (outside?.[i]) rgb = rgb.map((v, k) => Math.round(v * 0.62 + RGB.k[k] * 0.38)); // ausserhalb des Kantons
        img.data.set([...rgb, 255], i * 4);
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
