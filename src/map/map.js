// Laufzeit-Modell einer Karte (Übersicht oder Ortskarte), dekodiert aus dem JSON-Format.

import { decodeLayer, MAP_FORMAT } from './format.js';
import { TERRAIN } from '../data/terrain.js';

export class GameMap {
  constructor(json) {
    if (json.format !== MAP_FORMAT) {
      throw new Error(`Kartenformat ${json.format} wird nicht unterstützt`);
    }
    this.id = json.id;
    this.level = json.level;
    this.name = json.name;
    this.placeId = json.placeId ?? null;
    this.width = json.width;
    this.height = json.height;
    this.metersPerTile = json.metersPerTile;
    this.origin = json.origin;
    this.attribution = json.attribution ?? '';

    const n = this.width * this.height;
    const rawTerrain = decodeLayer(json.layers.terrain, n);
    const remap = json.terrainTypes.map((id) => {
      const i = TERRAIN.findIndex((t) => t.id === id);
      if (i < 0) throw new Error(`Unbekannter Terrain-Typ: ${id}`);
      return i;
    });
    this.terrain = new Uint8Array(n);
    for (let i = 0; i < n; i++) this.terrain[i] = remap[rawTerrain[i]];

    this.elevation = json.layers.elevation ? decodeLayer(json.layers.elevation, n) : null;
    this.region = json.layers.region ? decodeLayer(json.layers.region, n) : new Uint8Array(n);
    this.regions = json.regions ?? []; // Index im Layer = Position + 1 (0 = keine Region)
    // Strassen zwischen den Orten (src/data/roads.js); ältere Karten haben noch keine
    this.road = json.layers.road ? decodeLayer(json.layers.road, n) : new Uint8Array(n);
    this.roads = json.roads ?? []; // Index im Layer = Position + 1 (0 = keine Strasse)
    this.places = json.places ?? [];
    this.labels = json.labels ?? [];
  }

  inBounds(x, y) {
    return x >= 0 && y >= 0 && x < this.width && y < this.height;
  }

  index(x, y) {
    return y * this.width + x;
  }

  terrainAt(x, y) {
    return TERRAIN[this.terrain[this.index(x, y)]];
  }

  elevationAt(x, y) {
    return this.elevation ? this.elevation[this.index(x, y)] : 0;
  }

  regionIndexAt(x, y) {
    return this.region[this.index(x, y)];
  }

  regionAt(x, y) {
    const r = this.regionIndexAt(x, y);
    return r ? this.regions[r - 1] : null;
  }

  roadAt(x, y) {
    const r = this.road[this.index(x, y)];
    return r ? this.roads[r - 1] : null;
  }

  /**
   * Fläche ausserhalb aller Regionen (1 = aussen), einmal berechnet: Tiles ohne Region, die mit
   * dem Kartenrand zusammenhängen oder ein grosses Stück bilden. Kleine Löcher im Innern (Seen
   * ohne Gemeinde) zählen nicht. Auf der Regionskarte ist die Grenze dazwischen die Kantonsgrenze.
   */
  outside() {
    if (this._outside) return this._outside;
    const W = this.width;
    const H = this.height;
    const reg = this.region;
    const out = new Uint8Array(W * H);
    const seen = new Uint8Array(W * H);
    const minArea = 60; // Tiles; kleinere Löcher im Innern sind Seen
    for (let i = 0; i < W * H; i++) {
      if (reg[i] || seen[i]) continue;
      const comp = [i];
      seen[i] = 1;
      let edge = false;
      for (let k = 0; k < comp.length; k++) {
        const j = comp[k];
        const x = j % W;
        const y = (j - x) / W;
        if (x === 0 || y === 0 || x === W - 1 || y === H - 1) edge = true;
        for (const n of [x > 0 ? j - 1 : -1, x < W - 1 ? j + 1 : -1, y > 0 ? j - W : -1, y < H - 1 ? j + W : -1]) {
          if (n >= 0 && !reg[n] && !seen[n]) {
            seen[n] = 1;
            comp.push(n);
          }
        }
      }
      if (edge || comp.length >= minArea) for (const j of comp) out[j] = 1;
    }
    this._outside = out;
    return out;
  }

  regionIndexOf(id) {
    const i = this.regions.findIndex((r) => r.id === id);
    return i < 0 ? 0 : i + 1;
  }

  /** Mittelpunkt eines Tiles in LV95-Koordinaten. */
  tileToLv95(x, y) {
    const m = this.metersPerTile;
    return [this.origin.e + (x + 0.5) * m, this.origin.n - (y + 0.5) * m];
  }
}
