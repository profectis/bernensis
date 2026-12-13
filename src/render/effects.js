// Stimmung: Tageslicht, Rauch aus Kaminen, leuchtende Fenster, Schneefall.
// Alles hier ist reine Darstellung; die Spielzeit (Tages-Ticks) bleibt davon unberührt.

import { DAY_CYCLE } from '../data/balance.js';
import { RGB, hex } from './palette.js';
import { PixelBuffer } from './pixels.js';
import { hash2, valueNoise } from '../map/noise.js';

// ---------------------------------------------------------------------------
// Tageslicht

const DAY = [255, 255, 255];
const WINTER_DAY = [228, 236, 252]; // kühles Winterlicht – die Fenster leuchten trotzdem warm
const GOLDEN = [255, 224, 184];
const DUSK = [188, 172, 204];
const NIGHT = [96, 108, 156];
const DAWN = [206, 182, 206];

const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const smooth = (t) => t * t * (3 - 2 * t);

/** Anteil des Tageslaufs mit Tageslicht im Monat (0 = Januar). */
export function daylight(month) {
  const { daylightSummer: s, daylightWinter: w } = DAY_CYCLE;
  return (s + w) / 2 + ((s - w) / 2) * Math.cos((2 * Math.PI * (month - 5.5)) / 12);
}

/**
 * Licht zur Phase des Tageslaufs (0 = Sonnenaufgang).
 * Liefert { tint: [r,g,b] zum Multiplizieren, glow: 0–1 für Fenster, night: 0–1 Tiefe der Nacht }.
 */
export function lightAt(phase, month, snowy) {
  const dl = daylight(month);
  const day = snowy ? WINTER_DAY : DAY;
  // Stützpunkte: [Phase, Farbe, Fensterlicht]
  const keys = [
    [0, DAWN, 0.5],
    [0.05, day, 0],
    [dl - 0.1, day, 0],
    [dl - 0.045, GOLDEN, 0.25],
    [dl, DUSK, 0.85],
    [dl + 0.05, NIGHT, 1],
    [0.96, NIGHT, 1],
    [1, DAWN, 0.5],
  ];
  let k = 0;
  while (k < keys.length - 2 && phase >= keys[k + 1][0]) k++;
  const [p0, c0, g0] = keys[k];
  const [p1, c1, g1] = keys[k + 1];
  const t = smooth(Math.max(0, Math.min(1, (phase - p0) / Math.max(1e-6, p1 - p0))));
  const night = phase > dl ? Math.min(1, (phase - dl) / (1 - dl)) : 0;
  return { tint: mix(c0, c1, t), glow: g0 + (g1 - g0) * t, night };
}

// ---------------------------------------------------------------------------
// Lichtschein um Fenster (gestufte Ellipse, pixelig wie der Rest)

function buildGlow() {
  const w = 15;
  const h = 9;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  const img = g.createImageData(w, h);
  const [r, gg, b] = RGB.F;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const d = Math.hypot((x - 7) / 7.5, (y - 4) / 4.5);
      const a = d < 0.35 ? 0.55 : d < 0.65 ? 0.32 : d < 1 ? 0.14 : 0;
      const i = (y * w + x) * 4;
      img.data[i] = r;
      img.data[i + 1] = gg;
      img.data[i + 2] = b;
      img.data[i + 3] = Math.round(a * 255);
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}

function buildWindow() {
  const pb = new PixelBuffer(2, 1);
  pb.rect(0, 0, 2, 1, 'E');
  return pb.toCanvas();
}

// ---------------------------------------------------------------------------

// Rauch: hell vor grünem Gras, dunkler vor Schnee
const SMOKE_KEYS = ['v', 'u', 't'];
const SMOKE_KEYS_SNOW = ['t', 's', 's'];
const MAX_SMOKE = 700;
const MAX_FLAKES = 2500;

export class Effects {
  constructor() {
    this.glow = buildGlow();
    this.window = buildWindow();
    this.smoke = [];
    this.flakes = [];
    this.wind = 0.6;
  }

  // ---- Rauch --------------------------------------------------------------

  /**
   * sources: [[x, y, seed]] in Welt-Pixeln (Kamine sichtbarer Gebäude);
   * amount: 0–1 (Heizen im Winter, sonst nur Kochfeuer).
   */
  updateSmoke(dt, sources, amount, time) {
    this.wind = 0.4 + 0.5 * valueNoise(time / 40, 3.3, 17);
    for (const p of this.smoke) {
      p.age += dt;
      p.x += (this.wind * 5 + Math.sin(p.age * 2.2 + p.seed * 6) * 1.2) * dt;
      p.y -= (4 + p.seed * 3) * dt;
    }
    this.smoke = this.smoke.filter((p) => p.age < p.life);
    if (amount <= 0) return;
    for (const [x, y, seed] of sources) {
      if (this.smoke.length >= MAX_SMOKE) break;
      const rate = amount * (1.6 + seed * 1.6); // Wölkchen pro Sekunde
      if (Math.random() < rate * dt) {
        this.smoke.push({ x: x + 0.5, y, age: 0, life: 2.2 + Math.random() * 1.8 + amount, seed: Math.random() });
      }
    }
  }

  drawSmoke(ctx, snowy) {
    const keys = snowy ? SMOKE_KEYS_SNOW : SMOKE_KEYS;
    for (const p of this.smoke) {
      const t = p.age / p.life;
      const size = t < 0.15 ? 1 : t < 0.5 ? 2 : 3;
      ctx.globalAlpha = 0.8 * (1 - t * t);
      ctx.fillStyle = hex(keys[Math.min(2, Math.floor(t * 3))]);
      ctx.fillRect(Math.round(p.x - size / 2), Math.round(p.y - size / 2), size, size);
    }
    ctx.globalAlpha = 1;
  }

  // ---- Brand --------------------------------------------------------------

  /** Brandstätte f ({ x, y, w, h } in Tiles): Asche am Boden und flackernde Flammen. */
  drawFire(ctx, f, time) {
    const T = 16;
    const x0 = f.x * T;
    const y0 = f.y * T;
    const w = f.w * T;
    const h = f.h * T;
    ctx.fillStyle = hex('k');
    ctx.fillRect(x0 + 1, y0 + 1, w - 2, h - 2);
    ctx.fillStyle = hex('r');
    for (let i = 0; i < w * h / 10; i++) {
      ctx.fillRect(x0 + 1 + Math.floor(hash2(f.x * 31 + i, f.y, 5) * (w - 2)), y0 + 1 + Math.floor(hash2(f.y * 17 + i, f.x, 6) * (h - 2)), 1, 1);
    }
    const n = f.w * f.h * 6;
    for (let i = 0; i < n; i++) {
      const s = hash2(f.x + i, f.y - i, 11);
      const fx = x0 + 2 + Math.floor(hash2(i, f.x, 12) * (w - 4));
      const fy = y0 + 4 + Math.floor(hash2(i, f.y, 13) * (h - 5));
      const flick = Math.sin(time * (7 + s * 6) + s * 40);
      const tall = 2 + Math.round((flick + 1) * 1.5 + s * 2);
      ctx.fillStyle = hex('G');
      ctx.fillRect(fx - 1, fy - 1, 3, 2);
      ctx.fillStyle = hex('F');
      ctx.fillRect(fx, fy - tall, 1, tall);
      ctx.fillStyle = hex('E');
      ctx.fillRect(fx, fy - Math.ceil(tall / 2), 1, Math.ceil(tall / 3));
    }
  }

  // ---- Fensterlicht -------------------------------------------------------

  /**
   * windows: [[x, y, seed]] in Welt-Pixeln. In tiefer Nacht gehen einzelne Lichter aus,
   * gegen Morgen brennen sie wieder.
   */
  drawLights(ctx, windows, light, time) {
    if (light.glow <= 0.02) return;
    const late = light.night > 0.45 && light.night < 0.85;
    for (const [x, y, seed] of windows) {
      if (late && seed < 0.4) continue;
      const flicker = 0.92 + 0.08 * Math.sin(time * (5 + seed * 4) + seed * 20);
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = Math.min(1, light.glow * flicker);
      ctx.drawImage(this.glow, x - 6, y - 3);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = Math.min(1, light.glow * 1.3);
      ctx.drawImage(this.window, x, y);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  /** Laternen der Nachtwächter: kleiner, flackernder Lichtkreis. */
  drawLanterns(ctx, points, light, time) {
    if (light.glow <= 0.2 || !points.length) return;
    for (const [x, y] of points) {
      const flicker = 0.85 + 0.15 * Math.sin(time * 9 + x);
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = Math.min(1, light.glow * flicker);
      ctx.drawImage(this.glow, x - 4.5, y - 2.7, 9, 5.4);
      ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(this.window, x, y, 1, 1);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  /** Lichtschein über ganzen Orten (Übersichtskarte). */
  drawPlaceGlow(ctx, points, light) {
    if (light.glow <= 0.02) return;
    ctx.globalCompositeOperation = 'screen';
    for (const [x, y, size] of points) {
      ctx.globalAlpha = light.glow * 0.9;
      ctx.drawImage(this.glow, x - 7.5 * size, y - 4.5 * size, 15 * size, 9 * size);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  // ---- Nacht und Abendrot -------------------------------------------------

  drawTint(ctx, w, h, light) {
    const [r, g, b] = light.tint;
    if (r === 255 && g === 255 && b === 255) return;
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
  }

  // ---- Schneefall ---------------------------------------------------------

  /** Stärke des Schneefalls (0–1) an einem Spieltag in einem Schneemonat: mal Flocken, mal Pause. */
  static snowfall(day) {
    const n = valueNoise(day / 4, 0.5, 404);
    return Math.max(0, Math.min(1, (n - 0.42) * 2.5));
  }

  /** Flocken in Bildschirm-Pixeln; px = Grösse eines Welt-Pixels (Zoom), damit sie zur Pixelart passen. */
  updateSnow(dt, w, h, intensity, px) {
    // weit herausgezoomt (Regionskarte) nicht beliebig viele Flocken
    const want = Math.min(MAX_FLAKES, Math.round(intensity * (w * h) / (px * px * 260)));
    while (this.flakes.length < want) {
      this.flakes.push({ x: Math.random() * w, y: Math.random() * h, near: Math.random() < 0.3, seed: Math.random() });
    }
    if (this.flakes.length > want) this.flakes.length = want;
    for (const f of this.flakes) {
      const speed = (f.near ? 26 : 15) * px;
      f.y += speed * dt;
      f.x += (this.wind * 6 + Math.sin(f.y / (18 * px) + f.seed * 6) * 5) * px * dt;
      if (f.y > h) {
        f.y -= h;
        f.x = Math.random() * w;
      }
      if (f.x > w) f.x -= w;
    }
  }

  /** ox, oy: Kameraversatz in Bildschirm-Pixeln – Flocken ziehen beim Schwenken mit. */
  drawSnow(ctx, w, h, px, ox, oy) {
    if (!this.flakes.length) return;
    const mod = (a, n) => ((a % n) + n) % n;
    // in zwei Durchgängen (nah, fern), damit Farbe und Deckkraft nur zweimal wechseln
    for (const near of [false, true]) {
      const s = near ? 2 * px : px;
      const par = near ? 1 : 0.6;
      ctx.globalAlpha = near ? 0.9 : 0.6;
      ctx.fillStyle = hex(near ? 'D' : 'C');
      for (const f of this.flakes) {
        if (f.near !== near) continue;
        ctx.fillRect(Math.round(mod(f.x + ox * par, w) / px) * px, Math.round(mod(f.y + oy * par, h) / px) * px, s, s);
      }
    }
    ctx.globalAlpha = 1;
  }
}

/** Gleichbleibender Zufallswert für ein Fenster/einen Kamin, damit nicht alle gleich flackern. */
export function seedOf(x, y) {
  return hash2(x, y, 777);
}
