// Canvas-Renderer: Terrain wird in Chunks vorgerendert (statisch), darüber liegen
// pro Bild die veränderlichen Ebenen: Äcker, Gemeindegrenzen, Orte, Glitzern, Hover, Beschriftungen,
// und die Stimmung (src/render/effects.js): Rauch, Schneefall, Tageslicht, Fensterlicht.
// Wechselt das Aussehen der Jahreszeit, werden Sprites neu erzeugt und die Chunks nach und nach
// neu gezeichnet (bis dahin bleibt der alte Chunk stehen).

import { TILE, BASE_INDEX, BASE_PRIORITY, buildTerrainAtlas } from './sprites/terrain.js';
import { buildDecorSprites } from './sprites/decor.js';
import { buildPlaceIcons } from './sprites/places.js';
import { buildBuildingSprites, buildPathPieces, buildPavedPieces, buildRoadPieces, buildFieldTile, buildBridgePieces } from './sprites/buildings.js';
import { pavedTiles, isTopHouse } from '../buildings/paving.js';
import { LOOKS, lookFor, fieldStage, FIELD_KINDS } from './seasons.js';
import { Effects, seedOf } from './effects.js';
import { People } from './people.js';
import { hex } from './palette.js';
import { makeCanvas } from './pixels.js';
import { drawText, textWidth, FONT_HEIGHT } from './font.js';
import { armsCanvas } from './sprites/arms.js';
import { hash2, valueNoise } from '../map/noise.js';
import { PLACES_BY_ID } from '../data/places.js';
import { CANTONS_BY_ID } from '../data/cantons.js';

const CHUNK = 32; // Tiles pro Chunk-Kante
const CHUNK_BUDGET_MS = 12; // so lange darf ein Bild fehlende Chunks zeichnen
// so viele Chunks (je 512 × 512 px, rund 1 MB) bleiben höchstens gespeichert; Handys haben wenig Canvas-Speicher
const MAX_CHUNKS = Math.min(window.screen.width, window.screen.height) < 500 ? 64 : 160;
const SNOW_LINE = 2050;

// Kanten für weiche Übergänge: strip() = Streifen der Tiefe d an Position k,
// pixel() = einzelner Pixel in Zeile r (von der Kante aus gezählt).
const L = TILE - 1;
const FRINGE_DIRS = [
  { dx: 0, dy: -1, horizontal: true, strip: (k, d) => [k, 0, 1, d], pixel: (k, r) => [k, r] },
  { dx: 0, dy: 1, horizontal: true, strip: (k, d) => [k, TILE - d, 1, d], pixel: (k, r) => [k, L - r] },
  { dx: -1, dy: 0, horizontal: false, strip: (k, d) => [0, k, d, 1], pixel: (k, r) => [r, k] },
  { dx: 1, dy: 0, horizontal: false, strip: (k, d) => [TILE - d, k, d, 1], pixel: (k, r) => [L - r, k] },
];

const LABEL_STYLE = {
  wasser: { color: 'B', outline: 'w' },
  berg: { color: 'v', outline: 'q' },
  wald: { color: 'e', outline: 'a' },
};

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.icons = buildPlaceIcons();
    this.bridges = buildBridgePieces();
    this.effects = new Effects();
    this.people = new People();
    this.fieldTiles = new Map(); // 'stufe:art' → Canvas
    this.month = 5;
    this.climate = null;
    this.lookGen = 0;
    this.applyLook(LOOKS.sommer);
    this.preview = null; // Bauvorschau, von main.js gesetzt
    this.selected = null; // angeklicktes Gebäude
    this.map = null;
    this.view = null;
    this.chunks = new Map();
    this.kept = new Map(); // Karte → { tiles, chunks, thumb } (zuletzt verlassene Karte ohne Bebauung)
    this.thumb = null; // 1 Pixel je Tile: Platzhalter, bis ein Chunk gezeichnet ist
    this.frame = 0;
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

  /** Jahreszeit setzen (Monat 0 = Januar, Ortsklima aus places.js). */
  setSeason(month, climate) {
    this.month = month;
    this.climate = climate;
    const look = lookFor(month, climate);
    if (look !== this.look) this.applyLook(look);
  }

  applyLook(look) {
    this.look = look;
    this.atlas = buildTerrainAtlas(look);
    this.decor = buildDecorSprites(look);
    this.buildings = buildBuildingSprites(look);
    this.pathPieces = buildPathPieces(look);
    this.pavedPieces = buildPavedPieces(look);
    this.roadPieces = buildRoadPieces(look);
    this.lookGen++; // vorhandene Chunks gelten als veraltet
  }

  fieldTile(kind) {
    const stage = fieldStage(kind, this.month, this.climate);
    const key = `${stage}:${kind}`;
    let t = this.fieldTiles.get(key);
    if (!t) {
      t = buildFieldTile(stage, kind);
      this.fieldTiles.set(key, t);
    }
    return t;
  }

  get labelScale() {
    return Math.max(2, Math.round(this.dpr * 1.5 * (this.uiScale ?? 1)));
  }

  /**
   * view: { mode: 'overview' | 'local', homeRegion, ownedRegions: Set<int>, ownedPlaces: Set<id>,
   *         alliedRegions?: Set<int>, alliedPlaces?: Set<id> (Burgrecht),
   *         settlement?: { objects, occupied, path, field? } }
   */
  setMap(map, view) {
    // Karten ohne Bebauung (Regions- und Schweizer Karte) behalten ihr Raster und ihre Chunks:
    // Der Wechsel zurück von einer Ortskarte ist dann sofort da.
    if (this.map && !this.settlement) this.kept.set(this.map, { tiles: this.tiles(), chunks: this.chunks, thumb: this.thumb });
    else this.chunks.clear();
    this.map = map;
    this.view = view;
    this.settlement = null;
    this.blocked = null;
    this.fieldKind = null;
    this.paved = null;
    const kept = view.settlement ? null : this.kept.get(map);
    this.kept.delete(map);
    while (this.kept.size > 1) this.kept.delete(this.kept.keys().next().value); // höchstens eine weitere Karte
    if (kept) {
      Object.assign(this, kept.tiles);
      this.chunks = kept.chunks;
      this.thumb = kept.thumb;
    } else {
      this.prepareTiles();
      this.chunks = new Map();
      this.thumb = null;
    }
    this.setSettlement(view.settlement ?? null);
  }

  tiles() {
    const { base, variant, prio, flowers, shade, isWater } = this;
    return { base, variant, prio, flowers, shade, isWater };
  }

  /**
   * Gebäude, Wege und Äcker übernehmen. Nur Chunks, in denen sich Belegung oder Äcker
   * geändert haben, werden neu gezeichnet (Bäume verschwinden unter neuen Bauten).
   */
  setSettlement(settlement) {
    const m = this.map;
    const N = m.width * m.height;
    this.settlement = settlement;
    this.pavingKey = null; // Pflaster neu berechnen (updatePaving)
    this.sortedObjects = settlement ? [...settlement.objects].sort((a, b) => a.y + a.h - (b.y + b.h)) : [];
    // Dreizelgenwirtschaft: Winterkorn, Sommerkorn und Brache als Flickenteppich
    const fieldKind = new Uint8Array(N);
    for (const o of this.sortedObjects) {
      for (const f of o.fields ?? []) {
        const x = f % m.width;
        const y = Math.floor(f / m.width);
        fieldKind[f] = 1 + ((Math.floor(x / 2) + Math.floor(y / 3) * 2) % FIELD_KINDS.length);
      }
    }
    const blocked = new Uint8Array(N);
    if (settlement) {
      for (let i = 0; i < N; i++) blocked[i] = settlement.occupied[i] >= 0 || settlement.path[i] || fieldKind[i] ? 1 : 0;
    }
    if (this.blocked) {
      for (let i = 0; i < N; i++) {
        if (blocked[i] === this.blocked[i]) continue;
        const x = i % m.width;
        const y = Math.floor(i / m.width);
        // Bäume ragen bis ein Tile in den Nachbar-Chunk
        for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
          this.chunks.delete(Math.floor((y + dy) / CHUNK) * 10000 + Math.floor((x + dx) / CHUNK));
        }
      }
    }
    if (this.paved) for (let i = 0; i < N; i++) if (this.paved[i] === 2) blocked[i] = 1;
    this.blocked = blocked;
    this.fieldKind = fieldKind;
    this.people.setSettlement(m, settlement);
  }

  prepareTiles() {
    const m = this.map;
    const { width: W, height: H } = m;
    const N = W * H;
    this.base = new Uint8Array(N);
    this.variant = new Uint8Array(N);
    this.prio = new Int8Array(N);
    this.flowers = new Uint8Array(N);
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
        this.prio[i] = BASE_PRIORITY[base];
        this.variant[i] = Math.floor(hash2(x, y, 5) * 4);
        // Blumenwiesen als zusammenhängende Flächen
        // (Rauschwert in Prozent; welche Schwelle gilt, hängt von der Jahreszeit ab)
        this.flowers[i] = base === 'wiese' ? Math.floor(valueNoise(x / 7, y / 7, 77) * 100) : 0;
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

  rebuildChunk(cx, cy) {
    this.chunks.set(cy * 10000 + cx, { canvas: this.buildChunk(cx, cy), gen: this.lookGen, used: this.frame });
  }

  /** Alte Chunks verwerfen, wenn es zu viele werden (je Chunk rund 1 MB Speicher). */
  trimChunks() {
    if (this.chunks.size <= MAX_CHUNKS) return;
    const old = [...this.chunks].sort((a, b) => a[1].used - b[1].used);
    for (const [key] of old.slice(0, this.chunks.size - MAX_CHUNKS)) this.chunks.delete(key);
  }

  /**
   * Kleines Bild der Karte (1 Pixel je Tile, Farbe aus der Mitte des Tiles im Atlas) als
   * Platzhalter für Chunks, die in diesem Bild noch nicht gezeichnet werden konnten.
   */
  thumbnail() {
    if (this.thumb?.gen === this.lookGen) return this.thumb.canvas;
    const m = this.map;
    const A = this.atlas;
    const atlas = A.canvas.getContext('2d').getImageData(0, 0, A.canvas.width, A.canvas.height);
    const canvas = makeCanvas(m.width, m.height);
    const g = canvas.getContext('2d');
    const img = g.createImageData(m.width, m.height);
    const half = TILE >> 1;
    for (let i = 0, N = m.width * m.height; i < N; i++) {
      const k = ((A.sy(this.base[i]) + half) * atlas.width + A.sx(this.variant[i], this.shade[i]) + half) * 4;
      img.data[i * 4] = atlas.data[k];
      img.data[i * 4 + 1] = atlas.data[k + 1];
      img.data[i * 4 + 2] = atlas.data[k + 2];
      img.data[i * 4 + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    this.thumb = { canvas, gen: this.lookGen };
    return canvas;
  }

  /** Höchstens einen fehlenden Nachbar-Chunk pro Bild vorab zeichnen (ruckelfreies Scrollen). */
  prefetchChunk(cx0, cy0, cx1, cy1) {
    const maxX = Math.ceil(this.map.width / CHUNK) - 1;
    const maxY = Math.ceil(this.map.height / CHUNK) - 1;
    for (let cy = Math.max(0, cy0); cy <= Math.min(maxY, cy1); cy++) {
      for (let cx = Math.max(0, cx0); cx <= Math.min(maxX, cx1); cx++) {
        const c = this.chunks.get(cy * 10000 + cx);
        if (!c || c.gen !== this.lookGen) {
          this.rebuildChunk(cx, cy);
          return;
        }
      }
    }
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
        g.drawImage(A.canvas, A.sx(this.variant[i], this.shade[i]), A.sy(this.base[i]), TILE, TILE,
          (x - x0) * TILE, (y - y0) * TILE, TILE, TILE);
      }
    }

    // 1b. Weiche Übergänge: andere Terrain-Art franst unregelmässig herein,
    //     Schattierungsgrenzen werden gerastert (Dithering)
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        const i = y * W + x;
        if (this.isWater[i]) continue;
        for (const dir of FRINGE_DIRS) {
          const nx = x + dir.dx;
          const ny = y + dir.dy;
          if (!m.inBounds(nx, ny)) continue;
          const j = ny * W + nx;
          if (this.isWater[j]) continue;
          if (this.prio[j] > this.prio[i]) {
            this.drawFringe(g, x, y, j, dir, (x - x0) * TILE, (y - y0) * TILE, false);
          } else if (this.base[j] === this.base[i] && this.shade[j] < this.shade[i]) {
            this.drawFringe(g, x, y, j, dir, (x - x0) * TILE, (y - y0) * TILE, true);
          }
        }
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
          g.fillStyle = hex(this.look.shore);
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

  /**
   * Franse der Nachbar-Textur j entlang einer Kante in Tile (x, y) zeichnen.
   * Die Tiefe folgt einem Rauschen entlang der Kante, damit Nachbar-Tiles nahtlos anschliessen.
   */
  drawFringe(g, x, y, j, dir, px, py, dither) {
    const A = this.atlas;
    const sx = A.sx(this.variant[j], this.shade[j]);
    const sy = A.sy(this.base[j]);
    const T = TILE;
    const line = dir.horizontal ? y + (dir.dy > 0 ? 1 : 0) : x + (dir.dx > 0 ? 1 : 0);
    const along = dir.horizontal ? x : y;
    for (let k = 0; k < T; k++) {
      const u = along * T + k;
      if (dither) {
        for (let r = 0; r < 2; r++) {
          if (r === 0 ? u % 2 !== 0 : u % 4 !== 1) continue;
          const [ox, oy] = dir.pixel(k, r);
          g.drawImage(A.canvas, sx + ox, sy + oy, 1, 1, px + ox, py + oy, 1, 1);
        }
        continue;
      }
      const d = 1 + Math.floor(valueNoise(u / 3.5, line * 13.7 + (dir.horizontal ? 0 : 500), 31) * 4);
      const [ox, oy, w, h] = dir.strip(k, d);
      g.drawImage(A.canvas, sx + ox, sy + oy, w, h, px + ox, py + oy, w, h);
    }
  }

  drawDecor(g, x, y, px, py) {
    const m = this.map;
    const i = y * m.width + x;
    if (this.blocked[i]) return;
    const id = m.terrainAt(x, y).id;
    const shade = this.shade[i];
    const D = this.decor;
    const h = (k) => hash2(x, y, 100 + k);

    const tree = (tx, ty, conifer, k = 0) => {
      if (conifer) {
        g.drawImage(D.coniferShadow, px + tx + 1, py + ty + 1);
        g.drawImage(D.conifer[shade], px + tx, py + ty);
        return;
      }
      // Laubbaum: Art je Baum zufällig (Herbstfarben, kahl, blühend)
      const v = Math.floor(h(70 + k) * D.trees.length);
      const blossom = D.blossom && h(80 + k) < this.look.blossom;
      g.drawImage(D.treeShadows[v], px + tx + 1, py + ty + 1);
      g.drawImage(blossom ? D.blossom[shade] : D.trees[v][shade], px + tx, py + ty);
    };

    if (id === 'wald') {
      const elev = m.elevation ? m.elevation[i] : 0;
      const slots = [[0, 0], [8, 1], [2, 7], [9, 8]];
      slots.forEach(([sx, sy], k) => {
        if (h(k) < 0.12) return; // kleine Lichtungen
        const conifer = elev > 950 ? h(k + 10) < 0.85 : h(k + 10) < 0.25;
        tree(sx + Math.floor(h(k + 20) * 3), sy + Math.floor(h(k + 30) * 3), conifer, k);
      });
    } else if (id === 'wiese' || id === 'hang') {
      if (this.flowers[i] >= this.look.flowers * 100) {
        // Margeriten, Hahnenfuss, Glockenblumen – Lage und Farbe je Feld zufällig
        const count = 2 + Math.floor(h(40) * 4);
        for (let k = 0; k < count; k++) {
          const fx = px + Math.floor(h(41 + k) * 15);
          const fy = py + Math.floor(h(51 + k) * 15);
          const c = h(61 + k);
          g.fillStyle = hex(c < 0.55 ? 'J' : c < 0.85 ? 'E' : 'L', Math.min(0, shade));
          g.fillRect(fx, fy, 1, 1);
          if (c < 0.3) {
            g.fillStyle = hex('c', shade);
            g.fillRect(fx, fy + 1, 1, 1);
          }
        }
      }
      // Auf der Ortskarte etwas mehr Einzelbäume und Büsche (Hecken, Obstbäume)
      const r = this.view.mode === 'local' ? h(1) * 0.75 : h(1);
      if (r < 0.035) tree(2 + Math.floor(h(2) * 6), 2 + Math.floor(h(3) * 6), h(4) < 0.3);
      else if (r < 0.07) g.drawImage(D.bush[Math.floor(h(6) * D.bush.length)][shade], px + 3 + Math.floor(h(2) * 8), py + 3 + Math.floor(h(3) * 9));
      else if (id === 'hang' && r < 0.12) this.drawRock(g, px + 3 + Math.floor(h(2) * 8), py + 3 + Math.floor(h(3) * 9), shade);
    } else if (id === 'sumpf') {
      // Schilfbüschel
      const count = 2 + Math.floor(h(40) * 3);
      for (let k = 0; k < count; k++) {
        const rx = px + 1 + Math.floor(h(41 + k) * 13);
        const ry = py + 3 + Math.floor(h(51 + k) * 11);
        g.fillStyle = hex(h(61 + k) < 0.5 ? 'b' : 'n', shade);
        g.fillRect(rx, ry - 2, 1, 3);
        g.fillRect(rx + 2, ry - 3, 1, 4);
        g.fillStyle = hex('l', shade);
        g.fillRect(rx + 2, ry - 4, 1, 1);
      }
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

  /**
   * env (optional, von main.js): { dt, light: effects.lightAt(…), smoke: 0–1, snowfall: 0–1 }.
   */
  draw(camera, time, hover, env = null) {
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

    // Terrain-Chunks; veraltete (andere Jahreszeit) innerhalb eines Zeitbudgets neu zeichnen
    const size = CHUNK * TILE * z;
    const cx0 = Math.floor(tx0 / CHUNK);
    const cy0 = Math.floor(ty0 / CHUNK);
    const cx1 = Math.floor(tx1 / CHUNK);
    const cy1 = Math.floor(ty1 / CHUNK);
    // Fehlende Chunks innerhalb eines Zeitbudgets zeichnen, sonst kurz den Platzhalter zeigen
    // (sonst stockt das Bild beim Wechsel auf eine grosse Karte)
    this.frame++;
    const stale = [];
    const t0 = performance.now();
    for (let cy = cy0; cy <= cy1; cy++) {
      for (let cx = cx0; cx <= cx1; cx++) {
        const key = cy * 10000 + cx;
        if (!this.chunks.has(key) && performance.now() - t0 < CHUNK_BUDGET_MS) this.rebuildChunk(cx, cy);
        const c = this.chunks.get(key);
        if (!c) {
          const n = CHUNK;
          ctx.drawImage(this.thumbnail(), cx * n, cy * n, n, n, ox + cx * size, oy + cy * size, size, size);
          stale.push([cx, cy]);
          continue;
        }
        c.used = this.frame;
        if (c.gen !== this.lookGen) stale.push([cx, cy]);
        ctx.drawImage(c.canvas, ox + cx * size, oy + cy * size, size, size);
      }
    }
    const t1 = performance.now();
    for (const [cx, cy] of stale) {
      this.rebuildChunk(cx, cy);
      if (performance.now() - t1 > 6) break;
    }
    if (!stale.length) this.prefetchChunk(cx0 - 1, cy0 - 1, cx1 + 1, cy1 + 1);
    this.trimChunks();

    // Welt-Ebenen
    ctx.setTransform(z, 0, 0, z, ox, oy);
    this.drawFields(ctx, tx0, ty0, tx1, ty1);
    this.drawGlints(ctx, time, tx0, ty0, tx1, ty1);
    if (env && this.settlement) this.people.drawBoats(ctx, env, time); // Fischerboote auf dem See
    if (this.settlement) this.updatePaving();
    this.drawPaths(ctx, tx0, ty0, tx1, ty1);
    this.drawBorders(ctx, hover, tx0, ty0, tx1, ty1);
    const visible = this.drawBuildings(ctx, tx0, ty0, tx1, ty1);
    this.drawPlaces(ctx);

    // Stimmung: Leute, Rauch, Schneefall, Tageslicht, Fenster
    const fx = this.effects;
    if (env && this.settlement) {
      this.people.update(env.paused ? 0 : env.dt, env);
      this.people.draw(ctx, tx0, ty0, tx1, ty1);
    }
    if (env) {
      const chimneys = [];
      for (const o of visible) {
        for (const [x, y] of this.spriteOf(o).chimneys ?? []) {
          const wx = o.x * TILE + x;
          const wy = o.y * TILE + y;
          chimneys.push([wx, wy, seedOf(wx, wy)]);
        }
      }
      // Brandstätten: Asche, Flammen und viel Rauch (src/buildings/fire.js)
      for (const f of env.fires ?? []) {
        fx.drawFire(ctx, f, time);
        for (let k = 0; k < f.w * f.h * 4; k++) {
          const wx = f.x * TILE + 2 + Math.floor(hash2(f.x, f.y, k) * (f.w * TILE - 4));
          const wy = f.y * TILE + 2 + Math.floor(hash2(f.y, f.x, k + 9) * (f.h * TILE - 4));
          chimneys.push([wx, wy, 1]);
        }
      }
      fx.updateSmoke(env.dt, chimneys, env.smoke, time);
      fx.drawSmoke(ctx, this.look.snow);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      fx.updateSnow(env.dt, cw, ch, env.snowfall, z);
      fx.drawSnow(ctx, cw, ch, z, ox, oy);
      fx.drawTint(ctx, cw, ch, env.light);
      ctx.setTransform(z, 0, 0, z, ox, oy);
      const windows = [];
      for (const o of visible) {
        for (const [x, y] of this.spriteOf(o).windows ?? []) {
          const wx = o.x * TILE + x;
          const wy = o.y * TILE + y;
          windows.push([wx, wy, seedOf(wx, wy)]);
        }
      }
      fx.drawLights(ctx, windows, env.light, time);
      if (this.settlement) fx.drawLanterns(ctx, this.people.lanterns(env.phase, env.daylight), env.light, time);
      if (this.view.mode === 'overview') {
        fx.drawPlaceGlow(ctx, this.visiblePlaces().map((p) => {
          const r = this.placeRect(p);
          return [r.x + r.w / 2, r.y + r.h / 2 + 2, r.w / 12];
        }), env.light);
      }
    }

    if (hover?.tile) this.drawTileHover(ctx, hover.tile);
    if (this.preview) this.drawPreview(ctx, this.preview);
    if (this.selected) {
      const o = this.selected;
      if (this.selectedRange) this.drawRange(ctx, o, this.selectedRange);
      this.outline(ctx, o.x * TILE - 1, o.y * TILE - 1, o.w * TILE + 2, o.h * TILE + 2, 'O');
    }

    // Beschriftungen in Bildschirm-Pixeln
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.drawLabels(ctx, camera);
  }

  /**
   * Wirkungskreis des angeklickten Gebäudes (Wache: gelb, Feuerwache: blau) mit den geschützten
   * Gebäuden darin. Gleiche Rechnung wie im Spiel: Abstand der Mitten höchstens Radius + 0,5.
   */
  drawRange(ctx, o, range) {
    const m = this.map;
    const [fill, line] = range.kind === 'fire' ? ['A', 'z'] : ['E', 'O'];
    const cx = o.x + o.w / 2;
    const cy = o.y + o.h / 2;
    const r = range.radius + 0.5;
    const inside = (x, y) => m.inBounds(x, y) && Math.hypot(x + 0.5 - cx, y + 0.5 - cy) <= r;
    const R = Math.ceil(r);
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = hex(fill);
    for (let y = Math.floor(cy) - R; y <= cy + R; y++) {
      for (let x = Math.floor(cx) - R; x <= cx + R; x++) if (inside(x, y)) ctx.fillRect(x * TILE, y * TILE, TILE, TILE);
    }
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = hex(line);
    for (let y = Math.floor(cy) - R; y <= cy + R; y++) {
      for (let x = Math.floor(cx) - R; x <= cx + R; x++) {
        if (!inside(x, y)) continue;
        if (!inside(x, y - 1)) ctx.fillRect(x * TILE, y * TILE, TILE, 1);
        if (!inside(x, y + 1)) ctx.fillRect(x * TILE, (y + 1) * TILE - 1, TILE, 1);
        if (!inside(x - 1, y)) ctx.fillRect(x * TILE, y * TILE, 1, TILE);
        if (!inside(x + 1, y)) ctx.fillRect((x + 1) * TILE - 1, y * TILE, 1, TILE);
      }
    }
    ctx.globalAlpha = 1;
    for (const b of this.settlement?.objects ?? []) {
      if (b === o || !range.covers(b)) continue;
      if (Math.hypot(b.x + b.w / 2 - cx, b.y + b.h / 2 - cy) > r) continue;
      this.outline(ctx, b.x * TILE, b.y * TILE, b.w * TILE, b.h * TILE, line);
    }
  }

  drawFields(ctx, tx0, ty0, tx1, ty1) {
    if (!this.settlement) return;
    const W = this.map.width;
    for (let y = ty0; y <= ty1; y++) {
      for (let x = tx0; x <= tx1; x++) {
        const k = this.fieldKind[y * W + x];
        if (k) ctx.drawImage(this.fieldTile(k - 1), x * TILE, y * TILE);
      }
    }
  }

  spriteOf(o) {
    const variants = this.buildings[o.type];
    return variants[o.variant % variants.length];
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
    const allied = this.view.alliedRegions ?? new Set();
    const overview = this.view.mode === 'overview';
    const land = this.view.mode === 'land'; // Schweizer Karte: Regionen = Kantone
    const focus = land ? this.view.focusRegion ?? 0 : 0;
    const hoverRegion = overview ? hover?.region ?? 0 : 0;
    const national = [];
    const foreign = [];
    const highlight = [];
    const own = [];
    const ally = [];
    const rivals = []; // [x, y, horiz, Farbe, gehört dem Rivalen]
    const rr = overview ? this.view.rivalRegions ?? new Map() : new Map();
    // Regionskarte: Kantonsgrenze zwischen Gemeinden und dem Gebiet ausserhalb, auch am Kartenrand
    const outside = overview ? m.outside() : null;
    const H = m.height;

    const edge = (a, b, rect, ia, ib) => {
      if (a === b) return;
      if (!a || !b) {
        if (land) national.push(rect); // Landesgrenze
        else if (outside && (a ? ib < 0 || outside[ib] : ia < 0 || outside[ia])) national.push(rect);
        return;
      }
      if (land && (a === focus || b === focus)) {
        own.push(rect);
        return;
      }
      if (owned.has(a) || owned.has(b)) own.push(rect);
      else if (a === hoverRegion || b === hoverRegion) highlight.push(rect);
      else if (allied.has(a) || allied.has(b)) ally.push(rect);
      else if (rr.has(a) || rr.has(b)) {
        const rv = rr.get(a) ?? rr.get(b);
        rivals.push([...rect, rv.color, rv.owned]);
      } else foreign.push(rect);
    };

    // Kantonsfärbung: eigene Gebiete leicht golden, verbündete leicht blau getönt (nur Übersicht)
    const tint = [];
    for (let y = ty0; y <= ty1; y++) {
      let run = null;
      for (let x = tx0; x <= tx1 + 1; x++) {
        const i = y * W + x;
        const r = x <= tx1 ? reg[i] : 0;
        if (x <= tx1) {
          if (x + 1 < W) edge(r, reg[i + 1], [(x + 1) * TILE, y * TILE, 0], i, i + 1);
          if (y + 1 < H) edge(r, reg[i + W], [x * TILE, (y + 1) * TILE, 1], i, i + W);
          if (outside && r) {
            // Kartenrand schliesst die Randgemeinden (Kanton geht dort weiter)
            if (x === 0) edge(r, 0, [0, y * TILE, 0], i, -1);
            if (y === 0) edge(r, 0, [x * TILE, 0, 1], i, -1);
            if (x === W - 1) edge(r, 0, [W * TILE, y * TILE, 0], i, -1);
            if (y === H - 1) edge(r, 0, [x * TILE, H * TILE, 1], i, -1);
          }
        }
        const rv = overview && r ? this.view.rivalRegions?.get(r) : null;
        // hinter dem letzten Tile endet jede Färbung (sonst fehlt das letzte Stück der Zeile)
        const kind = x > tx1 ? 0 : land ? (!r ? 3 : r === focus ? 1 : 0)
          : overview && !r && x <= tx1 && outside[i] ? 4
          : !overview || !r ? 0 : owned.has(r) ? 1 : allied.has(r) ? 2 : rv ? `${rv.color}${rv.owned ? 1 : 0}` : 0;
        if (run && run.kind !== kind) {
          tint.push(run);
          run = null;
        }
        if (kind && !run) run = { kind, x, y, n: 0 };
        if (run) run.n++;
      }
    }
    if (tint.length) {
      // eigene Gebiete golden, Burgrechte blau, Rivalen in ihrer Farbe (verbündet schwächer)
      for (const t of tint) {
        const rival = typeof t.kind === 'string';
        ctx.globalAlpha = rival ? (t.kind.endsWith('1') ? 0.16 : 0.08) : t.kind === 3 ? 0.45 : t.kind === 4 ? 0.3 : 0.2;
        ctx.fillStyle = hex(rival ? t.kind[0] : t.kind === 1 ? 'O' : t.kind >= 3 ? 'k' : 'L');
        ctx.fillRect(t.x * TILE, t.y * TILE, t.n * TILE, TILE);
      }
      ctx.globalAlpha = 1;
    }

    ctx.fillStyle = hex('v');
    for (const [x, y, horiz] of foreign) {
      for (let k = 0; k < TILE; k += 4) {
        if (horiz) ctx.fillRect(x + k, y, 2, 1);
        else ctx.fillRect(x, y + k, 1, 2);
      }
    }
    // Rivalen: gehörende Gebiete mit durchgehender Grenze, Burgrechte gestrichelt
    for (const [x, y, horiz, color, isOwned] of rivals) {
      ctx.fillStyle = hex(color);
      if (isOwned) ctx.fillRect(x - (horiz ? 0 : 1), y - (horiz ? 1 : 0), horiz ? TILE : 2, horiz ? 2 : TILE);
      else {
        for (let k = 0; k < TILE; k += 4) {
          if (horiz) ctx.fillRect(x + k, y - 1, 3, 2);
          else ctx.fillRect(x - 1, y + k, 2, 3);
        }
      }
    }
    if (overview) {
      // Kantonsgrenze: dunkle Linie mit hellem Saum nach innen, damit sie auf Wald und Wasser trägt
      ctx.fillStyle = hex('k');
      for (const [x, y, horiz] of national) ctx.fillRect(x - (horiz ? 0 : 2), y - (horiz ? 2 : 0), horiz ? TILE : 4, horiz ? 4 : TILE);
      ctx.fillStyle = hex('u');
      for (const [x, y, horiz] of national) ctx.fillRect(x - (horiz ? 0 : 1), y - (horiz ? 1 : 0), horiz ? TILE : 2, horiz ? 2 : TILE);
    } else {
      ctx.fillStyle = hex('k');
      for (const [x, y, horiz] of national) ctx.fillRect(x - (horiz ? 0 : 1), y - (horiz ? 1 : 0), horiz ? TILE : 2, horiz ? 2 : TILE);
    }
    ctx.fillStyle = hex('N');
    for (const [x, y, horiz] of ally) ctx.fillRect(x - (horiz ? 0 : 1), y - (horiz ? 1 : 0), horiz ? TILE : 2, horiz ? 2 : TILE);
    ctx.fillStyle = hex('D');
    for (const [x, y, horiz] of highlight) ctx.fillRect(x - (horiz ? 0 : 1), y - (horiz ? 1 : 0), horiz ? TILE : 2, horiz ? 2 : TILE);
    for (const [x, y, horiz] of own) {
      ctx.fillStyle = hex('H');
      ctx.fillRect(x - (horiz ? 0 : 1), y - (horiz ? 1 : 0), horiz ? TILE : 3, horiz ? 3 : TILE);
      ctx.fillStyle = hex('O');
      ctx.fillRect(x - (horiz ? 0 : 1), y - (horiz ? 1 : 0), horiz ? TILE : 2, horiz ? 2 : TILE);
    }
  }

  /**
   * Pflaster um die Häuser der höchsten Stufe, nur in Städten (settlement.city). Neu berechnet, wenn
   * sich Wege, Gebäude oder Hausstufen ändern; Bäume weichen den gepflasterten Feldern (Chunks neu).
   */
  updatePaving() {
    const s = this.settlement;
    const m = this.map;
    let key = '';
    if (s?.city) {
      for (const o of s.objects) if (isTopHouse(o)) key += `${o.x},${o.y};`;
    }
    key = key && `${s.objects.length}|${key}`;
    if (key === this.pavingKey && this.pavingFor === s) return;
    this.pavingKey = key;
    this.pavingFor = s;
    const next = key ? pavedTiles(m, s) : null;
    const old = this.paved;
    this.paved = next;
    if (!this.blocked) return;
    const N = m.width * m.height;
    for (let i = 0; i < N; i++) {
      const was = old?.[i] === 2;
      const is = next?.[i] === 2;
      if (was === is) continue;
      if (is) this.blocked[i] = 1;
      else this.blocked[i] = s.occupied[i] >= 0 || s.path[i] || this.fieldKind[i] ? 1 : 0;
      const x = i % m.width;
      const y = Math.floor(i / m.width);
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        this.chunks.delete(Math.floor((y + dy) / CHUNK) * 10000 + Math.floor((x + dx) / CHUNK));
      }
    }
  }

  drawPaths(ctx, tx0, ty0, tx1, ty1) {
    const m = this.map;
    const W = m.width;
    if (this.view.mode === 'overview') {
      // Landstrassen zwischen den Orten
      const road = (x, y) => m.inBounds(x, y) && m.road[y * W + x];
      for (let y = ty0; y <= ty1; y++) {
        for (let x = tx0; x <= tx1; x++) {
          if (!m.road[y * W + x]) continue;
          const mask = (road(x, y - 1) ? 1 : 0) | (road(x + 1, y) ? 2 : 0) | (road(x, y + 1) ? 4 : 0) | (road(x - 1, y) ? 8 : 0);
          ctx.drawImage(this.roadPieces[mask], x * TILE, y * TILE);
        }
      }
      return;
    }
    const s = this.settlement;
    if (!s) return;
    const link = (x, y) => m.inBounds(x, y) && s.path[y * W + x];
    const paved = this.paved;
    // Pflaster schliesst an Wege, anderes Pflaster und Gebäude an; sonst Randstein
    const joins = (x, y) => m.inBounds(x, y) && (s.path[y * W + x] || paved[y * W + x] || s.occupied[y * W + x] >= 0);
    for (let y = ty0; y <= ty1; y++) {
      for (let x = tx0; x <= tx1; x++) {
        if (paved?.[y * W + x]) {
          const mask = (joins(x, y - 1) ? 1 : 0) | (joins(x + 1, y) ? 2 : 0) | (joins(x, y + 1) ? 4 : 0) | (joins(x - 1, y) ? 8 : 0);
          const v = Math.floor(hash2(x, y, 113) * this.pavedPieces.length);
          ctx.drawImage(this.pavedPieces[v][mask], x * TILE, y * TILE);
          continue;
        }
        if (!s.path[y * W + x]) continue;
        const mask = (link(x, y - 1) ? 1 : 0) | (link(x + 1, y) ? 2 : 0) | (link(x, y + 1) ? 4 : 0) | (link(x - 1, y) ? 8 : 0);
        if (this.isWater[y * W + x]) ctx.drawImage(this.bridges[mask & 10 ? 0 : 1], x * TILE, y * TILE);
        else ctx.drawImage(this.pathPieces[mask], x * TILE, y * TILE);
      }
    }
  }

  /** Sichtbare Gebäude zeichnen; gibt sie zurück (für Rauch und Fensterlicht). */
  drawBuildings(ctx, tx0, ty0, tx1, ty1) {
    const visible = [];
    for (const o of this.sortedObjects) {
      if (o.x + o.w < tx0 - 1 || o.x > tx1 + 1 || o.y + o.h < ty0 - 1 || o.y > ty1 + 1) continue;
      ctx.drawImage(this.spriteOf(o), o.x * TILE, o.y * TILE);
      visible.push(o);
    }
    return visible;
  }

  /**
   * Bauvorschau: preview = { type, rect, ok, area: [Tile-Indizes], areaKind: 'field' | 'near' | 'serves' }
   * oder Abriss: { demolish: Gebäude }.
   */
  drawPreview(ctx, p) {
    const W = this.map.width;
    if (p.path || p.demolishPath !== undefined) {
      // Weg bauen bzw. entfernen: Felder einfärben
      const tiles = p.path ?? [p.demolishPath];
      const key = p.path && p.ok ? 'E' : 'P';
      ctx.fillStyle = hex(key);
      ctx.globalAlpha = 0.45;
      for (const i of tiles) ctx.fillRect((i % W) * TILE, Math.floor(i / W) * TILE, TILE, TILE);
      ctx.globalAlpha = 1;
      for (const i of [tiles[0], tiles[tiles.length - 1]]) this.outline(ctx, (i % W) * TILE, Math.floor(i / W) * TILE, TILE, TILE, key === 'E' ? 'D' : 'P');
      return;
    }
    if (p.demolish) {
      const o = p.demolish;
      ctx.fillStyle = hex('P');
      ctx.globalAlpha = 0.35;
      ctx.fillRect(o.x * TILE, o.y * TILE, o.w * TILE, o.h * TILE);
      ctx.globalAlpha = 1;
      this.outline(ctx, o.x * TILE, o.y * TILE, o.w * TILE, o.h * TILE, 'P');
      return;
    }
    ctx.globalAlpha = p.areaKind === 'field' ? 0.7 : p.areaKind === 'serves' ? 0.12 : 0.3;
    ctx.fillStyle = hex('E');
    for (const i of p.area) {
      const x = (i % W) * TILE;
      const y = Math.floor(i / W) * TILE;
      if (p.areaKind === 'field') ctx.drawImage(this.fieldTile(1), x, y);
      else ctx.fillRect(x, y, TILE, TILE);
    }
    const { x, y, w, h } = p.rect;
    ctx.globalAlpha = 0.8;
    const variants = this.buildings[p.type];
    ctx.drawImage(variants[(p.variant ?? 0) % variants.length], x * TILE, y * TILE);
    if (!p.ok) {
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = hex('P');
      ctx.fillRect(x * TILE, y * TILE, w * TILE, h * TILE);
    }
    ctx.globalAlpha = 1;
    this.outline(ctx, x * TILE, y * TILE, w * TILE, h * TILE, p.ok ? 'D' : 'P');
  }

  outline(ctx, x, y, w, h, key) {
    ctx.fillStyle = hex(key);
    ctx.fillRect(x, y, w, 1);
    ctx.fillRect(x, y + h - 1, w, 1);
    ctx.fillRect(x, y, 1, h);
    ctx.fillRect(x + w - 1, y, 1, h);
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
    if (this.view.mode === 'local') return this.settlement ? [] : m.places.filter((p) => p.id === m.placeId);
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

    const labelBoxes = [];
    if (this.view.mode === 'overview' || z <= 2) {
      for (const l of m.labels) {
        const sx = ox + (l.x + 0.5) * TILE * z;
        const sy = oy + (l.y + 0.5) * TILE * z;
        if (!onScreen(sx, sy)) continue;
        const st = LABEL_STYLE[l.kind] ?? LABEL_STYLE.berg;
        const w = drawText(ctx, l.text, sx, sy - 5 * s, { scale: s, align: 'center', ...st });
        labelBoxes.push({ x0: Math.round(sx - w / 2), y0: Math.round(sy - 5 * s), w, h: (FONT_HEIGHT + 2) * s });
      }
    }

    if (this.view.mode === 'land') this.drawCantons(ctx, camera, labelBoxes);

    for (const p of this.visiblePlaces()) {
      const r = this.placeRect(p);
      const sx = ox + (r.x + r.w / 2) * z;
      const sy = oy + (r.y + r.h) * z + 2 * s;
      if (!onScreen(sx, sy)) continue;
      const place = PLACES_BY_ID[p.id];
      const own = this.view.ownedPlaces.has(p.id);
      const ally = this.view.alliedPlaces?.has(p.id);
      const rivalColor = this.view.rivalPlaces?.get(p.id);
      const color = own ? 'O' : ally ? 'M' : rivalColor ? (rivalColor === 'r' ? 't' : rivalColor) : place?.playable ? 'p' : 'u';
      const w = drawText(ctx, place?.name ?? p.id, sx, sy, { scale: s, align: 'center', color, outline: '0' });
      // „!": Burgrecht oder Rechte sind jetzt erschwinglich (main.js → updateRealmPanel)
      if (this.chances?.has(p.id)) drawText(ctx, '!', Math.round(sx + w / 2 + 2 * s), sy, { scale: s, color: 'E', outline: '0' });
      // Wappen links neben dem Namen (src/render/sprites/arms.js)
      const arms = armsCanvas(p.id);
      if (arms) {
        const as = Math.max(1, s - 1);
        ctx.drawImage(arms, Math.round(sx - w / 2 - arms.width * as - 2 * s), Math.round(sy - 2 * as), arms.width * as, arms.height * as);
      }
    }
  }

  /** Schweizer Karte: grosse Kantonswappen mit Namen (Grösse nach Fläche des Kantons). */
  drawCantons(ctx, camera, labelBoxes = []) {
    const m = this.map;
    const z = camera.zoom;
    const { ox, oy } = camera.origin();
    const s = this.labelScale;
    const focus = this.view.focusRegion ?? 0;
    const items = [];
    m.regions.forEach((r, i) => {
      if (r.x === undefined) return;
      const canton = CANTONS_BY_ID[r.id];
      const arms = armsCanvas(canton?.arms);
      const k = Math.max(2, Math.round((r.tiles > 300 ? 5 : r.tiles > 90 ? 4 : 3) * z)); // ganzzahlig, auch bei halber Stufe
      const sx = ox + (r.x + 0.5) * TILE * z;
      const sy = oy + (r.y + 0.5) * TILE * z;
      const box = arms
        ? { x0: Math.round(sx - (arms.width * k) / 2), y0: Math.round(sy - arms.height * k + 2 * k), w: arms.width * k, h: arms.height * k }
        : { x0: Math.round(sx), y0: Math.round(sy), w: 0, h: 0 };
      const color = i + 1 === focus ? 'O' : canton?.playable ? 'p' : 'u';
      items.push({ r, arms, k, sx, sy, box, color });
    });
    // Erst alle Wappen, dann die Namen darüber – sonst verdeckt ein Wappen den Namen des Nachbarn
    for (const it of items) if (it.arms) ctx.drawImage(it.arms, it.box.x0, it.box.y0, it.box.w, it.box.h);
    const taken = [...labelBoxes, ...items.filter((it) => it.arms).map((it) => it.box)];
    const hits = (b) => taken.some((t) => b.x0 < t.x0 + t.w + 1 && t.x0 < b.x0 + b.w + 1 && b.y0 < t.y0 + t.h + 1 && t.y0 < b.y0 + b.h + 1);
    // Grosse Kantone zuerst; ein Name, der anstösst, weicht auf eine freie Seite seines Wappens aus
    for (const it of [...items].sort((p, q) => (q.r.tiles ?? 0) - (p.r.tiles ?? 0))) {
      const { k, sx, sy, box } = it;
      const w = (textWidth(it.r.name) + 2) * s;
      const h = (FONT_HEIGHT + 2) * s;
      const mid = box.y0 + box.h / 2 - h / 2;
      const spots = [
        [sx - w / 2, sy + 4 * k],
        [sx - w / 2, box.y0 - h - k],
        [box.x0 + box.w + k, mid],
        [box.x0 - k - w, mid],
        [sx - w / 2, sy + 4 * k + h],
        [sx - w / 2, box.y0 - 2 * h - k],
      ].map(([x, y]) => ({ x0: Math.round(x), y0: Math.round(y), w, h }));
      const spot = spots.find((b) => !hits(b)) ?? spots[0];
      taken.push(spot);
      drawText(ctx, it.r.name, spot.x0, spot.y0, { scale: s, color: it.color, outline: '0' });
    }
  }
}
