// Gebäude auf der Ortskarte (Draufsicht, 1 Tile = 16 px ≈ 20 m).
// Varianten werden einmal gezeichnet und als Canvas zwischengespeichert.

import { PixelBuffer } from '../pixels.js';
import { TILE } from './terrain.js';
import { ROOF, house, houseV, hipRoof, stoneBlock, tower, turret, wallRect } from './draw.js';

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

/** Streusel aus Paletten-Schlüsseln auf Pixel einer Grundfarbe (deterministisch). */
function speckle(pb, base, keys, seed) {
  for (let i = 0; i < pb.w * pb.h; i++) {
    const x = i % pb.w;
    const y = Math.floor(i / pb.w);
    if (pb.get(x, y) !== base) continue;
    const r = ((x * 73856093) ^ (y * 19349663) ^ (seed * 83492791)) >>> 0;
    for (const [k, every] of keys) {
      if (r % every === 0) {
        pb.set(x, y, k);
        break;
      }
    }
  }
}

function buildFarm() {
  const pb = new PixelBuffer(2 * TILE, 2 * TILE);
  // Hofplatz
  pb.rect(1, 1, 30, 29, 'n');
  speckle(pb, 'n', [['o', 9], ['m', 13]], 3);
  // Gemüsegarten mit Beeten
  pb.rect(2, 22, 12, 6, 'l');
  for (let x = 3; x < 13; x += 2) pb.rect(x, 23, 1, 4, x % 4 === 1 ? 'd' : 'c');
  // Bauernhaus mit mächtigem Walmdach (Stroh), Speicher, Heuhaufen
  hipRoof(pb, 2, 2, 17, 17, 'stroh');
  pb.set(12, 6, 'r');
  house(pb, 22, 3, 8, 7, 'schindel', false);
  pb.stamp(['.oo.', 'oonn', 'onnm', '.mm.'], 23, 14);
  pb.stamp(['.oo.', 'onnm', '.mm.'], 26, 18);
  // Brunnentrog
  pb.rect(20, 23, 5, 2, 's');
  pb.rect(21, 23, 3, 1, 'z');
  // Zaun
  for (let x = 1; x < 31; x++) pb.set(x, 30, x % 3 === 0 ? 'k' : 'l');
  for (let y = 1; y < 31; y++) pb.set(30, y, y % 3 === 0 ? 'k' : 'l');
  return pb.toCanvas();
}

function buildWoodcutter() {
  const pb = new PixelBuffer(TILE, TILE);
  pb.rect(1, 2, 14, 13, 'n');
  speckle(pb, 'n', [['m', 7], ['o', 11]], 5);
  house(pb, 1, 1, 8, 6, 'schindel');
  // Holzstapel (Stirnseiten hell)
  for (let k = 0; k < 3; k++) {
    pb.rect(2, 10 + k, 8, 1, k % 2 ? 'l' : 'm');
    pb.set(10, 10 + k, 'o');
  }
  pb.rect(3, 13, 8, 1, 'a');
  // Baumstrünke und Hackklotz mit Axt
  pb.stamp(['.l.', 'lol', '.l.'], 11, 2);
  pb.stamp(['ll', 'll'], 12, 7);
  pb.set(13, 6, 's');
  pb.set(14, 6, 'k');
  return pb.toCanvas();
}

function buildQuarry() {
  const pb = new PixelBuffer(TILE, TILE);
  pb.rect(1, 1, 14, 14, 't');
  speckle(pb, 't', [['s', 5], ['u', 8]], 7);
  house(pb, 9, 1, 6, 5, 'schindel', false);
  stoneBlock(pb, 2, 3, 4, 3);
  stoneBlock(pb, 2, 8, 3, 3);
  stoneBlock(pb, 6, 8, 4, 3);
  stoneBlock(pb, 4, 12, 4, 2);
  // Hebekran aus Holz
  pb.rect(11, 8, 1, 6, 'l');
  pb.rect(11, 8, 4, 1, 'm');
  pb.set(14, 9, 'k');
  return pb.toCanvas();
}

function buildMarket() {
  const pb = new PixelBuffer(2 * TILE, 2 * TILE);
  // Gepflästerter Platz
  pb.rect(1, 1, 30, 30, 'u');
  for (let y = 1; y < 31; y++) for (let x = 1; x < 31; x++) if ((x + 2 * y) % 5 === 0) pb.set(x, y, 't');
  // Brunnen in der Mitte
  pb.stamp(['.ssss.', 'sszzss', 'szAzys', 'szzyys', 'ssyyss', '.ssss.'], 13, 13);
  pb.rect(14, 19, 5, 1, 'a');
  // Marktstände mit gestreiften Sonnendächern
  const stall = (x, y, c1, c2) => {
    pb.rect(x + 1, y + 1, 8, 6, 'a');
    for (let i = 0; i < 8; i++) pb.rect(x + i, y, 1, 6, i % 2 ? c2 : c1);
    pb.rect(x, y + 5, 8, 1, 'k');
    pb.rect(x + 1, y + 7, 2, 2, 'm');
    pb.set(x + 5, y + 7, 'l');
    pb.set(x + 6, y + 8, 'l');
  };
  stall(3, 3, 'P', 'D');
  stall(21, 3, 'N', 'D');
  stall(3, 20, 'O', 'p');
  stall(21, 20, 'c', 'f');
  return pb.toCanvas();
}

function buildStorehouse() {
  const pb = new PixelBuffer(2 * TILE, TILE);
  pb.rect(1, 1, 30, 14, 'n');
  speckle(pb, 'n', [['o', 9], ['m', 11]], 11);
  // Langer Speicher mit Schindeldach und Ladeluke
  house(pb, 2, 1, 27, 9, 'schindel', false);
  pb.rect(14, 8, 3, 2, 'k');
  // Säcke, Kisten und ein Holzstoss vor dem Tor
  pb.stamp(['.p.', 'ppo', 'ooo'], 3, 11);
  pb.stamp(['.p.', 'ppo', 'ooo'], 6, 11);
  pb.rect(19, 11, 3, 3, 'm');
  pb.rect(19, 11, 3, 1, 'n');
  pb.rect(23, 12, 3, 2, 'l');
  pb.rect(23, 12, 3, 1, 'm');
  for (let k = 0; k < 2; k++) {
    pb.rect(27, 11 + k, 3, 1, 'm');
    pb.set(29, 11 + k, 'o');
  }
  return pb.toCanvas();
}

function buildFisher() {
  const pb = new PixelBuffer(TILE, TILE);
  pb.rect(1, 1, 14, 14, 'o');
  speckle(pb, 'o', [['n', 6], ['p', 9]], 13);
  houseV(pb, 1, 1, 7, 8, 'stroh');
  // Trockengestell mit Netz und Fischen
  pb.rect(9, 2, 1, 6, 'l');
  pb.rect(14, 2, 1, 6, 'l');
  for (let y = 3; y < 7; y++) for (let x = 10; x < 14; x++) if ((x + y) % 2 === 0) pb.set(x, y, 'u');
  pb.set(11, 3, 'y');
  pb.set(12, 5, 'y');
  // Kieloben liegender Weidling und Korb
  pb.stamp(['.mmmmm.', 'mnnnnnm', '.lllll.'], 1, 11);
  pb.stamp(['.m.', 'mym', '.m.'], 11, 11);
  return pb.toCanvas();
}

export function buildBuildingSprites() {
  return {
    lagerhaus: [buildStorehouse()],
    fischer: [buildFisher()],
    hof: [buildFarm()],
    holzfaeller: [buildWoodcutter()],
    steinbruch: [buildQuarry()],
    markt: [buildMarket()],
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

/** Holzbrücken über Flüsse: [waagrecht, senkrecht]. */
export function buildBridgePieces() {
  const horizontal = new PixelBuffer(TILE, TILE);
  horizontal.rect(0, 5, TILE, 7, 'a');
  for (let x = 0; x < TILE; x++) {
    horizontal.rect(x, 4, 1, 7, x % 3 === 2 ? 'l' : 'm');
    horizontal.set(x, 4, 'k');
    horizontal.set(x, 10, 'k');
  }
  const vertical = new PixelBuffer(TILE, TILE);
  vertical.rect(5, 0, 7, TILE, 'a');
  for (let y = 0; y < TILE; y++) {
    vertical.rect(4, y, 7, 1, y % 3 === 2 ? 'l' : 'm');
    vertical.set(4, y, 'k');
    vertical.set(10, y, 'k');
  }
  return [horizontal.toCanvas(), vertical.toCanvas()];
}

/** Äcker der drei Zelgen: Brache (gepflügt), junge Saat, reifes Korn – mit Grasrain rechts und unten. */
export function buildFieldTiles() {
  const kinds = [
    ['n', 'm', null],
    ['m', 'n', 'd'],
    ['o', 'n', 'E'],
  ];
  return kinds.map(([a, b, sprout], k) => {
    const pb = new PixelBuffer(TILE, TILE);
    for (let y = 0; y < TILE; y++) {
      pb.rect(0, y, TILE, 1, y % 3 === 2 ? b : a);
      if (sprout && y % 3 === 1) for (let x = (y + k) % 2; x < TILE; x += 2) pb.set(x, y, sprout);
    }
    pb.rect(TILE - 1, 0, 1, TILE, 'c');
    pb.rect(0, TILE - 1, TILE, 1, 'c');
    return pb.toCanvas();
  });
}
