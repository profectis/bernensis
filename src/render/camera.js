// Kamera: Mittelpunkt in Welt-Pixeln (1 Tile = 16), Zoom = ganzzahlige
// Geräte-Pixel pro Welt-Pixel. Dadurch bleibt die Pixelart immer scharf.

export const ZOOM_LEVELS = [1, 2, 3, 4, 5, 6, 8];
// Nur für die Schweizer Karte: halbe Stufe, damit sie auch bei 100 % Browsergrösse ganz ins Bild passt
export const SMALL_ZOOM = 0.5;

export class Camera {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.zoom = 2;
    this.vw = 1;
    this.vh = 1;
    this.worldW = 0;
    this.worldH = 0;
    this.small = false; // halbe Zoomstufe erlaubt (Schweizer Karte)
    this.padLeft = 0; // links verdeckte Bildschirm-Pixel (Startfenster): die Welt darf erst rechts davon beginnen
  }

  levels() {
    return this.small ? [SMALL_ZOOM, ...ZOOM_LEVELS] : ZOOM_LEVELS;
  }

  setViewport(w, h) {
    this.vw = w;
    this.vh = h;
    this.clamp();
  }

  setWorld(w, h) {
    this.worldW = w;
    this.worldH = h;
    this.clamp();
  }

  /** Bildschirmposition des Welt-Ursprungs (ganzzahlig). */
  origin() {
    return {
      ox: Math.round(this.vw / 2 - this.x * this.zoom),
      oy: Math.round(this.vh / 2 - this.y * this.zoom),
    };
  }

  screenToWorld(sx, sy) {
    const { ox, oy } = this.origin();
    return [(sx - ox) / this.zoom, (sy - oy) / this.zoom];
  }

  centerOn(wx, wy) {
    this.x = wx;
    this.y = wy;
    this.clamp();
  }

  panBy(dsx, dsy) {
    this.x -= dsx / this.zoom;
    this.y -= dsy / this.zoom;
    this.clamp();
  }

  setZoom(level) {
    this.zoom = this.levels().reduce((best, z) => (Math.abs(z - level) < Math.abs(best - level) ? z : best));
    this.clamp();
  }

  /** Eine Zoomstufe rein (+1) oder raus (-1); der Punkt unter (sx, sy) bleibt stehen. */
  zoomStep(dir, sx = this.vw / 2, sy = this.vh / 2) {
    const levels = this.levels();
    const i = levels.indexOf(this.zoom);
    const ni = Math.max(0, Math.min(levels.length - 1, i + dir));
    if (ni === i) return;
    const [wx, wy] = this.screenToWorld(sx, sy);
    this.zoom = levels[ni];
    this.x = wx - (sx - this.vw / 2) / this.zoom;
    this.y = wy - (sy - this.vh / 2) / this.zoom;
    this.clamp();
  }

  clamp() {
    const hw = this.vw / 2 / this.zoom;
    const hh = this.vh / 2 / this.zoom;
    // Passt die Welt ganz ins Bild, darf sie sich verschieben, solange sie ganz sichtbar bleibt
    const fit = (pos, half, world) => (world <= half * 2
      ? Math.max(world - half, Math.min(half, pos))
      : Math.max(half, Math.min(world - half, pos)));
    // sichtbar ist nur, was rechts von padLeft liegt: dort wird geprüft (Mitte des freien Raums)
    const pad = this.padLeft / 2 / this.zoom;
    this.x = fit(this.x + pad, hw - pad, this.worldW) - pad;
    this.y = fit(this.y, hh, this.worldH);
  }
}
