// Canvas-Renderer: Terrain wird in Chunks vorgerendert (statisch), darüber liegen
// pro Bild die veränderlichen Ebenen: Gemeindegrenzen, Orte, Glitzern, Hover, Beschriftungen.

import { TILE, BASE_INDEX, buildTerrainAtlas } from './sprites/terrain.js';
import { buildDecorSprites } from './sprites/decor.js';
import { buildPlaceIcons } from './sprites/places.js';
import { hex } from './palette.js';
import { makeCanvas } from './pixels.js';
import { drawText } from './font.js';
import { hash2 } from '../map/noise.js';
import { PLACES_BY_ID } from '../data/places.js';

const CHUNK = 32; // Tiles pro Chunk-Kante
const SNOW_LINE = 2050;

const LABEL_STYLE = {
  wasser: { color: 'B', outline: 'w' },
  berg: { color: 'v', outline: 'q' },
  wald: { color: 'e', outline: 'a' },
};

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.atlas = buildTerrainAtlas();
    this.decor = buildDecorSprites();
    this.icons = buildPlaceIcons();
    this.map = null;
    this.view = null;
    this.chunks = new Map();
    this.dpr = 1;
  }

  resize() {
    const dpr = window.devicePixelRatio || 1;
    const w = Math.floor(window.innerWidth * dpr);
    const h = Math.floor(window.innerHeight * dpr);
    this.canvas.width = w;
    this.canvas.height = h;
    this.canvas.style.width = `${w / dpr}px`;
    this.canvas.style.height = `${h / dpr}px`;
    this.ctx.imageSmoothingEnabled = false;
    this.dpr = dpr;
    return [w, h];
  }

  get labelScale() {
    return Math.max(2, Math.round(this.dpr * 1.5));
  }

  /**
   * view: { mode: 'overview' | 'local', homeRegion, ownedRegions: Set<int>, ownedPlaces: Set<id> }
   */
  setMap(map, view) {
    this.map = map;
    this.view = view;
    this.chunks.clear();
    this.prepareTiles();
  }

  prepareTiles() {
    const m = this.map;
    const { width: W, height: H } = m;
    const N = W * H;
    this.base = new Uint8Array(N);
    this.shade = new Int8Array(N);
    this.isWater = new Uint8Array(N);
    const elev = (x, y) => m.elevationAt(Math.max(0, Math.min(W - 1, x)), Math.max(0, Math.min(H - 1, y)));
    const local = this.view.mode === 'local';

    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        const t = m.terrainAt(x, y);
        let base = t.id;
        if (t.id === 'wald') base = 'waldboden';
        else if (t.id === 'gebirge' && m.elevation[i] > SNOW_LINE) base = 'schnee';
        this.base[i] = BASE_INDEX[base];
        if (t.water) {
          this.isWater[i] = 1;
          continue;
        }
        // Relief: Licht aus Nordwesten
        // Gradient über ±2 Tiles gemittelt: ruhigere Flächen, weniger Flickenteppich
        const gx = (elev(x + 2, y) + elev(x + 1, y) - elev(x - 1, y) - elev(x - 2, y)) / (6 * m.metersPerTile);
        const gy = (elev(x, y + 2) + elev(x, y + 1) - elev(x, y - 1) - elev(x, y - 2)) / (6 * m.metersPerTile);
        const s = (gx + gy) / Math.SQRT2;
        let shade = s > 0.12 ? 1 : s < -0.45 ? -2 : s < -0.12 ? -1 : 0;
        if (local && m.region[i] !== this.view.homeRegion) shade -= 1; // fremdes Gebiet abdunkeln
        this.shade[i] = Math.max(-3, shade);
      }
    }
  }

  // -------------------------------------------------------------------------
  // Chunks

  getChunk(cx, cy) {
    const key = cy * 10000 + cx;
    let c = this.chunks.get(key);
    if (!c) {
      c = this.buildChunk(cx, cy);
      this.chunks.set(key, c);
    }
    return c;
  }

  buildChunk(cx, cy) {
    const m = this.map;
    const W = m.width;
    const canvas = makeCanvas(CHUNK * TILE, CHUNK * TILE);
    const g = canvas.getContext('2d');
    g.imageSmoothingEnabled = false;
    const x0 = cx * CHUNK;
    const y0 = cy * CHUNK;
    const x1 = Math.min(W, x0 + CHUNK);
    const y1 = Math.min(m.height, y0 + CHUNK);
    const A = this.atlas;

    // 1. Grund-Tiles
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        const i = y * W + x;
        const variant = Math.floor(hash2(x, y, 5) * 4);
        g.drawImage(A.canvas, A.sx(variant, this.shade[i]), A.sy(this.base[i]), TILE, TILE,
          (x - x0) * TILE, (y - y0) * TILE, TILE, TILE);
      }
    }

    // 2. Ufer: heller Kies-/Schaumrand, wo Wasser an Land grenzt
    const water = (x, y) => (m.inBounds(x, y) ? this.isWater[y * W + x] : 1);
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        if (!this.isWater[y * W + x]) continue;
        const px = (x - x0) * TILE;
        const py = (y - y0) * TILE;
        const edges = [
          [!water(x, y - 1), px, py, TILE, 1, px, py + 1, TILE, 1],
          [!water(x, y + 1), px, py + TILE - 1, TILE, 1, px, py + TILE - 2, TILE, 1],
          [!water(x - 1, y), px, py, 1, TILE, px + 1, py, 1, TILE],
          [!water(x + 1, y), px + TILE - 1, py, 1, TILE, px + TILE - 2, py, 1, TILE],
        ];
        for (const [on, ax, ay, aw, ah, bx, by, bw, bh] of edges) {
          if (!on) continue;
          g.fillStyle = hex('o');
          g.fillRect(ax, ay, aw, ah);
          g.fillStyle = hex('A');
          g.fillRect(bx, by, bw, bh);
        }
      }
    }

    // 3. Bäume und Felsbrocken (auch aus Nachbar-Tiles, die hereinragen)
    for (let y = y0 - 1; y < y1; y++) {
      for (let x = x0 - 1; x < x1; x++) {
        if (!m.inBounds(x, y)) continue;
        this.drawDecor(g, x, y, (x - x0) * TILE, (y - y0) * TILE);
      }
    }
    return canvas;
  }

  drawDecor(g, x, y, px, py) {
    const m = this.map;
    const i = y * m.width + x;
    const id = m.terrainAt(x, y).id;
    const shade = this.shade[i];
    const D = this.decor;
    const h = (k) => hash2(x, y, 100 + k);

    const tree = (tx, ty, conifer) => {
      const spr = conifer ? D.conifer : D.tree;
      g.drawImage(conifer ? D.coniferShadow : D.treeShadow, px + tx + 1, py + ty + 1);
      g.drawImage(spr[shade], px + tx, py + ty);
    };

    if (id === 'wald') {
      const elev = m.elevation ? m.elevation[i] : 0;
      const slots = [[0, 0], [8, 1], [2, 7], [9, 8]];
      slots.forEach(([sx, sy], k) => {
        if (h(k) < 0.12) return; // kleine Lichtungen
        const conifer = elev > 950 ? h(k + 10) < 0.85 : h(k + 10) < 0.25;
        tree(sx + Math.floor(h(k + 20) * 3), sy + Math.floor(h(k + 30) * 3), conifer);
      });
    } else if (id === 'wiese' || id === 'hang') {
      // Auf der Ortskarte etwas mehr Einzelbäume und Büsche (Hecken, Obstbäume)
      const r = this.view.mode === 'local' ? h(1) * 0.75 : h(1);
      if (r < 0.035) tree(2 + Math.floor(h(2) * 6), 2 + Math.floor(h(3) * 6), h(4) < 0.3);
      else if (r < 0.07) g.drawImage(D.bush[shade], px + 3 + Math.floor(h(2) * 8), py + 3 + Math.floor(h(3) * 9));
      else if (id === 'hang' && r < 0.12) this.drawRock(g, px + 3 + Math.floor(h(2) * 8), py + 3 + Math.floor(h(3) * 9), shade);
    } else if (id === 'fels') {
      this.drawRock(g, px + 2 + Math.floor(h(2) * 8), py + 2 + Math.floor(h(3) * 9), shade);
      if (h(5) < 0.5) this.drawRock(g, px + 6 + Math.floor(h(6) * 6), py + 7 + Math.floor(h(7) * 6), shade);
    }
  }

  drawRock(g, x, y, shade) {
    g.drawImage(this.decor.rockShadow, x + 1, y + 1);
    g.drawImage(this.decor.rock[shade], x, y);
  }

  // -------------------------------------------------------------------------
  // Bild zeichnen

  draw(camera, time, hover) {
    const ctx = this.ctx;
    const m = this.map;
    const { width: cw, height: ch } = this.canvas;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = hex('k');
    ctx.fillRect(0, 0, cw, ch);
    if (!m) return;

    const z = camera.zoom;
    const { ox, oy } = camera.origin();
    const tx0 = Math.max(0, Math.floor(-ox / z / TILE));
    const ty0 = Math.max(0, Math.floor(-oy / z / TILE));
    const tx1 = Math.min(m.width - 1, Math.floor((cw - ox) / z / TILE));
    const ty1 = Math.min(m.height - 1, Math.floor((ch - oy) / z / TILE));

    // Terrain-Chunks
    const size = CHUNK * TILE * z;
    for (let cy = Math.floor(ty0 / CHUNK); cy <= Math.floor(ty1 / CHUNK); cy++) {
      for (let cx = Math.floor(tx0 / CHUNK); cx <= Math.floor(tx1 / CHUNK); cx++) {
        ctx.drawImage(this.getChunk(cx, cy), ox + cx * size, oy + cy * size, size, size);
      }
    }

    // Welt-Ebenen
    ctx.setTransform(z, 0, 0, z, ox, oy);
    this.drawGlints(ctx, time, tx0, ty0, tx1, ty1);
    this.drawBorders(ctx, hover, tx0, ty0, tx1, ty1);
    if (hover?.tile) this.drawTileHover(ctx, hover.tile);
    this.drawPlaces(ctx);

    // Beschriftungen in Bildschirm-Pixeln
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.drawLabels(ctx, camera);
  }

  drawGlints(ctx, time, tx0, ty0, tx1, ty1) {
    const W = this.map.width;
    ctx.fillStyle = hex('B');
    for (let y = ty0; y <= ty1; y++) {
      for (let x = tx0; x <= tx1; x++) {
        if (!this.isWater[y * W + x]) continue;
        const phase = Math.floor(time * 1.2 + hash2(x, y, 9) * 10);
        const r = hash2(x, y, phase);
        if (r > 0.09) continue;
        const k = Math.floor(r * 10000);
        ctx.fillRect(x * TILE + 2 + (k % 11), y * TILE + 2 + ((k >> 4) % 12), 2, 1);
      }
    }
  }

  drawBorders(ctx, hover, tx0, ty0, tx1, ty1) {
    const m = this.map;
    const W = m.width;
    const reg = m.region;
    const owned = this.view.ownedRegions;
    const hoverRegion = this.view.mode === 'overview' ? hover?.region ?? 0 : 0;
    const foreign = [];
    const highlight = [];
    const own = [];

    const edge = (a, b, rect) => {
      if (!a || !b || a === b) return;
      if (owned.has(a) || owned.has(b)) own.push(rect);
      else if (a === hoverRegion || b === hoverRegion) highlight.push(rect);
      else foreign.push(rect);
    };

    for (let y = ty0; y <= ty1; y++) {
      for (let x = tx0; x <= tx1; x++) {
        const i = y * W + x;
        const r = reg[i];
        if (x + 1 < W) edge(r, reg[i + 1], [(x + 1) * TILE, y * TILE, 0]);
        if (y + 1 < m.height) edge(r, reg[i + W], [x * TILE, (y + 1) * TILE, 1]);
      }
    }

    ctx.fillStyle = hex('v');
    for (const [x, y, horiz] of foreign) {
      for (let k = 0; k < TILE; k += 4) {
        if (horiz) ctx.fillRect(x + k, y, 2, 1);
        else ctx.fillRect(x, y + k, 1, 2);
      }
    }
    ctx.fillStyle = hex('D');
    for (const [x, y, horiz] of highlight) ctx.fillRect(x - (horiz ? 0 : 1), y - (horiz ? 1 : 0), horiz ? TILE : 2, horiz ? 2 : TILE);
    for (const [x, y, horiz] of own) {
      ctx.fillStyle = hex('H');
      ctx.fillRect(x - (horiz ? 0 : 1), y - (horiz ? 1 : 0), horiz ? TILE : 3, horiz ? 3 : TILE);
      ctx.fillStyle = hex('O');
      ctx.fillRect(x - (horiz ? 0 : 1), y - (horiz ? 1 : 0), horiz ? TILE : 2, horiz ? 2 : TILE);
    }
  }

  drawTileHover(ctx, [x, y]) {
    ctx.fillStyle = hex('D');
    const px = x * TILE;
    const py = y * TILE;
    ctx.fillRect(px, py, TILE, 1);
    ctx.fillRect(px, py + TILE - 1, TILE, 1);
    ctx.fillRect(px, py, 1, TILE);
    ctx.fillRect(px + TILE - 1, py, 1, TILE);
  }

  /** Orte, die auf dieser Karte als Symbol erscheinen. */
  visiblePlaces() {
    const m = this.map;
    if (this.view.mode === 'local') return m.places.filter((p) => p.id === m.placeId);
    return m.places;
  }

  placeRect(p) {
    const icon = this.icons[PLACES_BY_ID[p.id]?.icon ?? 'weiler'];
    const x = Math.round((p.x + 0.5) * TILE - icon.width / 2);
    const y = Math.round((p.y + 0.5) * TILE - icon.height / 2);
    return { icon, x, y, w: icon.width, h: icon.height };
  }

  drawPlaces(ctx) {
    for (const p of this.visiblePlaces()) {
      const { icon, x, y } = this.placeRect(p);
      ctx.drawImage(icon, x, y);
    }
  }

  /** Ort unter einem Welt-Pixel (für Hover und Klick). */
  placeAt(wx, wy) {
    for (const p of this.visiblePlaces()) {
      const r = this.placeRect(p);
      if (wx >= r.x - 2 && wy >= r.y - 2 && wx < r.x + r.w + 2 && wy < r.y + r.h + 2) return p;
    }
    return null;
  }

  drawLabels(ctx, camera) {
    const m = this.map;
    const z = camera.zoom;
    const { ox, oy } = camera.origin();
    const s = this.labelScale;
    const { width: cw, height: ch } = this.canvas;
    const onScreen = (sx, sy) => sx > -300 && sy > -50 && sx < cw + 300 && sy < ch + 50;

    if (this.view.mode === 'overview' || z <= 2) {
      for (const l of m.labels) {
        const sx = ox + (l.x + 0.5) * TILE * z;
        const sy = oy + (l.y + 0.5) * TILE * z;
        if (!onScreen(sx, sy)) continue;
        const st = LABEL_STYLE[l.kind] ?? LABEL_STYLE.berg;
        drawText(ctx, l.text, sx, sy - 5 * s, { scale: s, align: 'center', ...st });
      }
    }

    for (const p of this.visiblePlaces()) {
      const r = this.placeRect(p);
      const sx = ox + (r.x + r.w / 2) * z;
      const sy = oy + (r.y + r.h) * z + 2 * s;
      if (!onScreen(sx, sy)) continue;
      const place = PLACES_BY_ID[p.id];
      const own = this.view.ownedPlaces.has(p.id);
      const color = own ? 'O' : place?.playable ? 'p' : 'u';
      drawText(ctx, place?.name ?? p.id, sx, sy, { scale: s, align: 'center', color, outline: '0' });
    }
  }
}
