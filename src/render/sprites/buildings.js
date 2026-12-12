// Gebäude auf der Ortskarte (Draufsicht, 1 Tile = 16 px ≈ 20 m).
// Varianten werden einmal gezeichnet und als Canvas zwischengespeichert.

import { PixelBuffer } from '../pixels.js';
import { TILE } from './terrain.js';
import { ROOF, house, houseV, tower, turret, wallRect } from './draw.js';

// Grössen in Tiles: src/data/buildings.js

function buildHouses() {
  // Dachart, Ausrichtung, Breite, Höhe
  const specs = [
    ['stroh', 'h', 12, 9], ['schindel', 'h', 11, 8], ['stroh', 'v', 9, 12],
    ['schindel', 'v', 8, 11], ['ziegel', 'h', 12, 9], ['ziegel', 'v', 9, 12],
  ];
  const single = specs.map(([roof, dir, w, h]) => {
    const pb = new PixelBuffer(TILE, TILE);
    const x = Math.floor((TILE - 1 - w) / 2);
    const y = Math.floor((TILE - 1 - h) / 2);
    // kleiner Vorplatz auf der Südseite
    pb.rect(x + 2, y + h, Math.max(3, w - 5), 2, 'n');
    pb.set(x + 3, y + h + 1, 'o');
    if (dir === 'h') house(pb, x, y, w, h, roof);
    else houseV(pb, x, y, w, h, roof);
    return pb.toCanvas();
  });
  // Varianten 6–8: Reihenhäuser über die ganze Tile-Breite, First parallel zur Gasse.
  // Nebeneinander ergeben sie geschlossene Häuserzeilen wie in der Berner Altstadt.
  const row = ['ziegel', 'schindel', 'ziegel'].map((roof, k) => {
    const pb = new PixelBuffer(TILE, TILE);
    house(pb, 0, 2 + k, TILE, 11 - k, roof);
    pb.rect(0, 2 + k, 1, 11 - k, ROOF[roof][0]); // Brandmauer zum Nachbarhaus
    return pb.toCanvas();
  });
  return [...single, ...row];
}

function buildTower() {
  const pb = new PixelBuffer(TILE, TILE);
  pb.rect(1, 1, 14, 14, 'o');
  tower(pb, 3, 2, 10, 'ziegel');
  return pb.toCanvas();
}

function buildChapel() {
  const pb = new PixelBuffer(2 * TILE, TILE);
  // Friedhofsmauer
  wallRect(pb, 1, 1, 29, 13);
  pb.rect(2, 2, 27, 11, 'c');
  // Schiff mit eingezogenem Chor im Osten
  house(pb, 7, 3, 15, 8, 'schindel', false);
  house(pb, 21, 4, 5, 6, 'schindel', false);
  // Dachreiter im Westen
  pb.rect(8, 5, 3, 3, 'u');
  pb.set(8, 5, 'v');
  pb.set(10, 7, 's');
  // Grabkreuze
  for (const [gx, gy] of [[4, 4], [4, 8], [26, 11], [23, 11]]) {
    pb.set(gx, gy, 'u');
    pb.set(gx, gy + 1, 's');
  }
  return pb.toCanvas();
}

function buildChurch() {
  const pb = new PixelBuffer(3 * TILE, 2 * TILE);
  pb.rect(1, 2, 46, 28, 'o');
  // Schiff, Chor, Westturm
  house(pb, 12, 8, 24, 14, 'schiefer', false);
  house(pb, 35, 10, 8, 10, 'schiefer', false);
  tower(pb, 4, 10, 9, 'schiefer');
  // Kirchhof-Bäumchen
  pb.stamp(['.cd.', 'cdec', '.bc.'], 40, 3);
  pb.stamp(['.cd.', 'cdec', '.bc.'], 40, 24);
  return pb.toCanvas();
}

function buildCastle() {
  const pb = new PixelBuffer(2 * TILE, 2 * TILE);
  // Ringmauer mit Hof
  pb.rect(2, 2, 28, 28, 'o');
  wallRect(pb, 1, 1, 30, 30);
  // Bergfried mit vier Ecktürmen (Schloss Thun)
  houseV(pb, 9, 8, 14, 14, 'schiefer', false);
  turret(pb, 7, 6);
  turret(pb, 20, 6);
  turret(pb, 7, 19);
  turret(pb, 20, 19);
  // Tor im Süden
  pb.rect(14, 30, 4, 1, 'k');
  return pb.toCanvas();
}

export function buildBuildingSprites() {
  return {
    haus: buildHouses(),
    turm: [buildTower()],
    kapelle: [buildChapel()],
    kirche: [buildChurch()],
    schloss: [buildCastle()],
  };
}

/** Wegstücke für alle 16 Kombinationen von Nachbarn (Bit 1=N, 2=O, 4=S, 8=W). */
export function buildPathPieces() {
  const pieces = [];
  for (let mask = 0; mask < 16; mask++) {
    const pb = new PixelBuffer(TILE, TILE);
    const a = 6;
    const b = 9;
    pb.rect(a, a, b - a + 1, b - a + 1, 'n');
    if (mask & 1) pb.rect(a, 0, b - a + 1, a, 'n');
    if (mask & 2) pb.rect(b, a, TILE - b, b - a + 1, 'n');
    if (mask & 4) pb.rect(a, b, b - a + 1, TILE - b, 'n');
    if (mask & 8) pb.rect(0, a, a, b - a + 1, 'n');
    // Fahrspuren und Kiesel
    for (let i = 0; i < TILE * TILE; i++) {
      const x = i % TILE;
      const y = Math.floor(i / TILE);
      if (pb.get(x, y) !== 'n') continue;
      const r = ((x * 73856093) ^ (y * 19349663) ^ (mask * 83492791)) >>> 0;
      if (r % 7 === 0) pb.set(x, y, 'o');
      else if (r % 11 === 0) pb.set(x, y, 'm');
    }
    pieces.push(pb.toCanvas());
  }
  return pieces;
}
