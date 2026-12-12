// Kamera: Mittelpunkt in Welt-Pixeln (1 Tile = 16), Zoom = ganzzahlige
// Geräte-Pixel pro Welt-Pixel. Dadurch bleibt die Pixelart immer scharf.

export const ZOOM_LEVELS = [1, 2, 3, 4, 5, 6, 8];

export class Camera {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.zoom = 2;
    this.vw = 1;
    this.vh = 1;
    this.worldW = 0;
    this.worldH = 0;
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
    this.zoom = ZOOM_LEVELS.reduce((best, z) => (Math.abs(z - level) < Math.abs(best - level) ? z : best));
    this.clamp();
  }

  /** Eine Zoomstufe rein (+1) oder raus (-1); der Punkt unter (sx, sy) bleibt stehen. */
  zoomStep(dir, sx = this.vw / 2, sy = this.vh / 2) {
    const i = ZOOM_LEVELS.indexOf(this.zoom);
    const ni = Math.max(0, Math.min(ZOOM_LEVELS.length - 1, i + dir));
    if (ni === i) return;
    const [wx, wy] = this.screenToWorld(sx, sy);
    this.zoom = ZOOM_LEVELS[ni];
    this.x = wx - (sx - this.vw / 2) / this.zoom;
    this.y = wy - (sy - this.vh / 2) / this.zoom;
    this.clamp();
  }

  clamp() {
    const hw = this.vw / 2 / this.zoom;
    const hh = this.vh / 2 / this.zoom;
    this.x = this.worldW <= hw * 2 ? this.worldW / 2 : Math.max(hw, Math.min(this.worldW - hw, this.x));
    this.y = this.worldH <= hh * 2 ? this.worldH / 2 : Math.max(hh, Math.min(this.worldH - hh, this.y));
  }
}
