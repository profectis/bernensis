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
