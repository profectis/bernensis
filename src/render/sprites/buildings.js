// Gebäude auf der Ortskarte (Draufsicht, 1 Tile = 16 px ≈ 20 m).
// Varianten werden einmal gezeichnet und als Canvas zwischengespeichert.

import { PixelBuffer, SNOW_GROUND as G, SNOW_ROOF_MID } from '../pixels.js';
import { TILE } from './terrain.js';
import { ROOF, chimneyAt, house, houseV, hipRoof, stoneBlock, tower, turret, wallRect } from './draw.js';

// Grössen in Tiles: src/data/buildings.js

// Wohnstufen (src/data/housing.js) sieht man an Grösse und Dach:
// 0/2 Hütte (klein, Stroh, Gärtchen) · 1/3 Haus (mittel, Schindeln) · 4/5 Bürgerhaus (gross,
// Walmdach mit Ziegeln, gepflästerter Vorplatz) · 6–8 Reihenhäuser · 9 Reihenhaus mit Laube.
function buildHouses(look) {
  // Stufe, Dachart, Ausrichtung, Breite, Höhe
  const specs = [
    [0, 'stroh', 'h', 8, 6], [1, 'schindel', 'h', 11, 8], [0, 'stroh', 'v', 6, 8],
    [1, 'schindel', 'v', 8, 11], [2, 'ziegel', 'h', 14, 10], [2, 'ziegel', 'v', 10, 13],
  ];
  const single = specs.map(([level, roof, dir, w, h]) => {
    const pb = new PixelBuffer(TILE, TILE);
    const x = Math.floor((TILE - 1 - w) / 2);
    const y = Math.floor((TILE - 1 - h) / 2) - (level === 2 ? 1 : 0);
    if (level === 0) {
      // Gärtchen mit Beeten neben der Hütte
      const gx = dir === 'h' ? x + 1 : x + w + 1;
      const gy = dir === 'h' ? y + h + 2 : y + 1;
      const [gw, gh] = dir === 'h' ? [7, 4] : [4, 7];
      pb.rect(gx, gy, gw, gh, 'n', G);
      for (let k = 0; k < (dir === 'h' ? gh : gw); k += 2) {
        if (dir === 'h') pb.rect(gx + 1, gy + k, gw - 2, 1, 'd');
        else pb.rect(gx + k, gy + 1, 1, gh - 2, 'd');
      }
    } else if (level === 2) {
      // gepflästerter Vorplatz über die ganze Breite
      pb.rect(x, y + h + 1, w + 1, 2, 'u', G);
      for (let i = 0; i <= w; i += 3) pb.set(x + i, y + h + 2, 't');
    } else {
      pb.rect(x + 2, y + h, Math.max(3, w - 5), 2, 'n', G);
      pb.set(x + 3, y + h + 1, 'o');
    }
    if (level === 2) {
      hipRoof(pb, x, y, w, h, roof);
      chimneyAt(pb, x + 3, y + 2);
      chimneyAt(pb, x + w - 4, y + 2);
    } else if (dir === 'h') house(pb, x, y, w, h, roof);
    else houseV(pb, x, y, w, h, roof);
    return pb.toCanvas(0, look);
  });
  // Varianten 6–8: Reihenhäuser über die ganze Tile-Breite, First parallel zur Gasse.
  // Nebeneinander ergeben sie geschlossene Häuserzeilen wie in der Berner Altstadt.
  const row = ['ziegel', 'schindel', 'ziegel'].map((roof, k) => {
    const pb = new PixelBuffer(TILE, TILE);
    house(pb, 0, 2 + k, TILE, 11 - k, roof);
    pb.rect(0, 2 + k, 1, 11 - k, ROOF[roof][0]); // Brandmauer zum Nachbarhaus
    return pb.toCanvas(0, look);
  });
  // Variante 9: Bürgerhaus in der Gasse mit Laube (Bogengang) zur Strasse
  const laube = new PixelBuffer(TILE, TILE);
  house(laube, 0, 1, TILE, 11, 'ziegel');
  laube.rect(0, 1, 1, 11, 'H');
  laube.rect(0, 12, TILE, 3, 's', G);
  for (let i = 1; i < TILE; i += 4) laube.rect(i, 12, 2, 2, 'q');
  laube.rect(0, 15, TILE, 1, 'a');
  return [...single, ...row, laube.toCanvas(0, look)];
}

function buildTower(look) {
  const pb = new PixelBuffer(TILE, TILE);
  pb.rect(1, 1, 14, 14, 'o', G);
  tower(pb, 3, 2, 10, 'ziegel');
  return pb.toCanvas(0, look);
}

function buildChapel(look) {
  const pb = new PixelBuffer(2 * TILE, TILE);
  // Friedhofsmauer
  wallRect(pb, 1, 1, 29, 13);
  pb.rect(2, 2, 27, 11, 'c', SNOW_ROOF_MID);
  // Schiff mit eingezogenem Chor im Osten
  house(pb, 7, 3, 15, 8, 'schindel', false, true);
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
  return pb.toCanvas(0, look);
}

function buildChurch(look) {
  const pb = new PixelBuffer(3 * TILE, 2 * TILE);
  pb.rect(1, 2, 46, 28, 'o', G);
  // Schiff, Chor, Westturm
  house(pb, 12, 8, 24, 14, 'schiefer', false, true);
  house(pb, 35, 10, 8, 10, 'schiefer', false);
  tower(pb, 4, 10, 9, 'schiefer');
  // Kirchhof-Bäumchen
  pb.stamp(['.cd.', 'cdec', '.bc.'], 40, 3);
  pb.stamp(['.cd.', 'cdec', '.bc.'], 40, 24);
  return pb.toCanvas(0, look);
}

function buildCastle(look) {
  const pb = new PixelBuffer(2 * TILE, 2 * TILE);
  // Ringmauer mit Hof
  pb.rect(2, 2, 28, 28, 'o', G);
  wallRect(pb, 1, 1, 30, 30);
  // Bergfried mit vier Ecktürmen (Schloss Thun)
  houseV(pb, 9, 8, 14, 14, 'schiefer', false, true);
  turret(pb, 7, 6);
  turret(pb, 20, 6);
  turret(pb, 7, 19);
  turret(pb, 20, 19);
  // Tor im Süden
  pb.rect(14, 30, 4, 1, 'k');
  return pb.toCanvas(0, look);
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

function buildFarm(look) {
  const pb = new PixelBuffer(2 * TILE, 2 * TILE);
  // Hofplatz
  pb.rect(1, 1, 30, 29, 'n', G);
  speckle(pb, 'n', [['o', 9], ['m', 13]], 3);
  // Gemüsegarten mit Beeten
  pb.rect(2, 22, 12, 6, 'l');
  for (let x = 3; x < 13; x += 2) pb.rect(x, 23, 1, 4, x % 4 === 1 ? 'd' : 'c');
  // Bauernhaus mit mächtigem Walmdach (Stroh), Speicher, Heuhaufen
  hipRoof(pb, 2, 2, 17, 17, 'stroh');
  chimneyAt(pb, 12, 6);
  house(pb, 22, 3, 8, 7, 'schindel', false);
  pb.stamp(['.oo.', 'oonn', 'onnm', '.mm.'], 23, 14);
  pb.stamp(['.oo.', 'onnm', '.mm.'], 26, 18);
  // Brunnentrog
  pb.rect(20, 23, 5, 2, 's');
  pb.rect(21, 23, 3, 1, 'z');
  // Zaun
  for (let x = 1; x < 31; x++) pb.set(x, 30, x % 3 === 0 ? 'k' : 'l');
  for (let y = 1; y < 31; y++) pb.set(30, y, y % 3 === 0 ? 'k' : 'l');
  return pb.toCanvas(0, look);
}

function buildWoodcutter(look) {
  const pb = new PixelBuffer(TILE, TILE);
  pb.rect(1, 2, 14, 13, 'n', G);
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
  return pb.toCanvas(0, look);
}

function buildQuarry(look) {
  const pb = new PixelBuffer(TILE, TILE);
  pb.rect(1, 1, 14, 14, 't', G);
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
  return pb.toCanvas(0, look);
}

function buildMarket(look) {
  const pb = new PixelBuffer(2 * TILE, 2 * TILE);
  // Gepflästerter Platz
  pb.rect(1, 1, 30, 30, 'u', G);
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
  return pb.toCanvas(0, look);
}

function buildStorehouse(look) {
  const pb = new PixelBuffer(2 * TILE, TILE);
  pb.rect(1, 1, 30, 14, 'n', G);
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
  return pb.toCanvas(0, look);
}

function buildFisher(look) {
  const pb = new PixelBuffer(TILE, TILE);
  pb.rect(1, 1, 14, 14, 'o', G);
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
  return pb.toCanvas(0, look);
}

function buildWatchHouse(look) {
  const pb = new PixelBuffer(TILE, TILE);
  pb.rect(0, 0, TILE, TILE, 'o', G);
  speckle(pb, 'o', [['n', 7], ['p', 10]], 17);
  // Palisade aus angespitzten Pfählen, Tor im Süden
  for (let i = 0; i < TILE; i++) {
    const c = i % 2 ? 'm' : 'n';
    pb.set(i, 0, c);
    pb.set(0, i, c);
    pb.set(TILE - 1, i, i % 2 ? 'l' : 'm');
    if (i < 6 || i > 9) pb.set(i, TILE - 1, i % 2 ? 'l' : 'm');
  }
  // Wehrturm aus Stein mit Zinnenkranz und Wehrgang (von oben)
  pb.rect(3, 2, 10, 10, 'a');
  pb.rect(2, 1, 10, 10, 's');
  for (let i = 0; i < 10; i += 2) {
    pb.set(2 + i, 1, 'v');
    pb.set(2, 1 + i, 'v');
    pb.set(3 + i, 10, 'r');
    pb.set(11, 2 + i, 'r');
  }
  pb.rect(3, 2, 8, 8, 'n', SNOW_ROOF_MID);
  for (let j = 3; j < 10; j += 2) pb.rect(3, j, 8, 1, 'm', SNOW_ROOF_MID);
  // Fahne mit Stange
  pb.rect(4, 3, 1, 5, 'k');
  pb.rect(5, 3, 4, 1, 'P');
  pb.rect(5, 4, 4, 1, 'E');
  pb.set(8, 4, 'P');
  // Feuerkorb auf dem Turm – nachts brennt er, der Rauch zieht ab
  pb.stamp(['.s.', 'sFs', '.r.'], 7, 6);
  pb.set(8, 7, 'E');
  pb.chimneys.push([8, 6]);
  pb.windows.push([8, 7]);
  // Treppe und Tür
  pb.rect(6, 11, 3, 2, 'k');
  pb.rect(6, 13, 3, 1, 'l');
  // Gestell mit Hellebarden
  pb.rect(13, 3, 1, 7, 'l');
  for (let y = 3; y < 10; y += 2) pb.set(14, y, 'u');
  return pb.toCanvas(0, look);
}

function buildFountain(look) {
  const pb = new PixelBuffer(TILE, TILE);
  pb.rect(1, 1, 14, 14, 'u', G);
  speckle(pb, 'u', [['t', 5], ['v', 9]], 19);
  // Trog mit Wasser, Brunnenstock mit bemalter Figur (Draufsicht)
  pb.stamp([
    '..ssssssssss..',
    '.szzzzzzzzzzs.',
    'szzAzzzzzzzzzs',
    'szzzzzzzzzAzzs',
    'szzzzzzzzzzzzs',
    '.szzzzAzzzzzs.',
    '..ssssssssss..',
  ], 1, 7);
  pb.stamp(['.vv.', 'vuuv', 'vPEv', '.vv.'], 6, 2);
  pb.rect(7, 6, 2, 2, 'u');
  pb.set(8, 8, 'A');
  return pb.toCanvas(0, look);
}

function buildMill(look) {
  const pb = new PixelBuffer(TILE, TILE);
  pb.rect(1, 1, 14, 14, 'o', G);
  speckle(pb, 'o', [['n', 6], ['p', 9]], 23);
  house(pb, 1, 1, 9, 9, 'schindel');
  pb.windows.push([3, 9]);
  // Wasserrad an der Seite (von oben: Schaufeln quer)
  pb.rect(11, 2, 4, 11, 'k');
  for (let y = 2; y < 13; y += 2) pb.rect(11, y, 4, 1, 'n');
  pb.rect(10, 7, 1, 1, 'k');
  // Mehlsäcke
  pb.stamp(['.p.', 'ppv', 'pvv'], 2, 11);
  pb.stamp(['.p.', 'ppv', 'pvv'], 5, 11);
  return pb.toCanvas(0, look);
}

function buildBakery(look) {
  const pb = new PixelBuffer(TILE, TILE);
  pb.rect(1, 1, 14, 14, 'o', G);
  speckle(pb, 'o', [['n', 7], ['p', 10]], 29);
  house(pb, 1, 1, 9, 8, 'ziegel');
  // Gemauerter Ofen mit Glut, daneben Holzscheite
  pb.stamp(['.ss.', 'srrs', 'sFEs', '.ss.'], 11, 2);
  pb.chimneys.push([12, 2]);
  pb.windows.push([12, 4]);
  for (let k = 0; k < 2; k++) {
    pb.rect(11, 8 + k, 4, 1, k ? 'l' : 'm');
    pb.set(14, 8 + k, 'o');
  }
  // Brotschieber und Laibe auf dem Brett
  pb.rect(2, 11, 7, 2, 'l');
  pb.stamp(['nmn'], 3, 11);
  pb.stamp(['nmn'], 6, 11);
  pb.rect(10, 12, 5, 1, 'm');
  return pb.toCanvas(0, look);
}

function buildChancery(look) {
  const pb = new PixelBuffer(2 * TILE, TILE);
  // Gepflästerter Hof
  pb.rect(1, 1, 30, 14, 'u', G);
  speckle(pb, 'u', [['t', 5], ['v', 9]], 41);
  // Steinernes Amtshaus mit Walmdach aus Ziegeln, daneben der Treppenturm mit Schieferdach
  hipRoof(pb, 2, 1, 18, 10, 'ziegel');
  chimneyAt(pb, 6, 3);
  tower(pb, 21, 2, 6, 'schiefer');
  // Fahne am Turm
  pb.rect(24, 1, 1, 4, 'k');
  pb.rect(25, 1, 3, 2, 'P');
  pb.set(26, 1, 'O');
  // Schreibpult mit Urkunden und rotem Siegel vor dem Tor
  pb.rect(4, 12, 7, 2, 'm');
  pb.rect(4, 12, 7, 1, 'l');
  pb.rect(5, 12, 2, 1, 'p');
  pb.rect(8, 12, 2, 1, 'D');
  pb.set(9, 13, 'P');
  // Kiste mit Akten und ein Bänklein
  pb.rect(14, 12, 3, 2, 'l');
  pb.rect(14, 12, 3, 1, 'n');
  pb.rect(22, 12, 6, 1, 'm');
  return pb.toCanvas(0, look);
}

function buildHunter(look) {
  const pb = new PixelBuffer(TILE, TILE);
  pb.rect(1, 1, 14, 14, 'n', G);
  speckle(pb, 'n', [['m', 6], ['o', 10]], 43);
  // Blockhütte mit Schindeldach, Geweih über der Tür
  houseV(pb, 1, 1, 8, 8, 'schindel');
  pb.stamp(['p.p.p', '.ppp.', '..p..'], 3, 10);
  // Gestell mit trocknenden Fellen
  pb.rect(10, 2, 1, 7, 'l');
  pb.rect(14, 2, 1, 7, 'l');
  pb.rect(10, 2, 5, 1, 'm');
  pb.rect(11, 3, 3, 3, 'n');
  pb.rect(11, 6, 3, 2, 'm');
  pb.set(12, 4, 'o');
  // Hackklotz, Bogen und Wild am Haken
  pb.stamp(['.m.', 'mlm', '.m.'], 11, 11);
  pb.rect(1, 13, 4, 1, 'm');
  pb.set(7, 12, 'H');
  pb.set(7, 13, 'G');
  return pb.toCanvas(0, look);
}

function buildSheepfold(look) {
  const pb = new PixelBuffer(2 * TILE, TILE);
  pb.rect(1, 1, 30, 14, 'd', G);
  speckle(pb, 'd', [['c', 5], ['e', 9]], 47);
  // Schafstall mit Strohdach
  house(pb, 1, 1, 12, 8, 'stroh');
  pb.rect(5, 10, 3, 1, 'k');
  // Pferch aus Flechtzaun
  for (let x = 15; x < 31; x++) {
    pb.set(x, 2, x % 2 ? 'm' : 'l');
    pb.set(x, 14, x % 2 ? 'm' : 'l');
  }
  for (let y = 2; y < 15; y++) {
    pb.set(15, y, y % 2 ? 'm' : 'l');
    pb.set(30, y, y % 2 ? 'm' : 'l');
  }
  // Schafe (Wolle hell, Kopf dunkel)
  for (const [x, y] of [[17, 4], [22, 5], [26, 4], [19, 9], [24, 10], [27, 8], [3, 12], [9, 12]]) {
    pb.stamp(['.vv.', 'vDDvk', '.vv.'], x, y);
  }
  // Futterraufe
  pb.rect(17, 12, 5, 1, 'o');
  return pb.toCanvas(0, look);
}

function buildWeaver(look) {
  const pb = new PixelBuffer(TILE, TILE);
  pb.rect(1, 1, 14, 14, 'o', G);
  speckle(pb, 'o', [['n', 6], ['p', 9]], 53);
  house(pb, 1, 1, 10, 8, 'schindel');
  pb.windows.push([4, 9]);
  // Webstuhl unter dem Vordach (Rahmen, gespannte Fäden)
  pb.rect(12, 2, 1, 7, 'l');
  pb.rect(15, 2, 1, 7, 'l');
  for (let y = 3; y < 8; y++) pb.rect(13, y, 2, 1, y % 2 ? 'v' : 'N');
  // Tuchballen in Rot, Blau und Naturweiss, ein Korb Wolle
  pb.rect(2, 11, 4, 2, 'P');
  pb.rect(2, 11, 4, 1, 'G');
  pb.rect(7, 11, 4, 2, 'N');
  pb.rect(7, 11, 4, 1, 'L');
  pb.rect(12, 11, 3, 2, 'v');
  pb.stamp(['.m.', 'mvm', '.m.'], 12, 13);
  return pb.toCanvas(0, look);
}

function buildFirehouse(look) {
  const pb = new PixelBuffer(TILE, TILE);
  pb.rect(1, 1, 14, 14, 'u', G);
  speckle(pb, 'u', [['t', 5], ['v', 9]], 59);
  // Gemauertes Spritzenhaus mit Ziegeldach
  house(pb, 1, 1, 9, 7, 'ziegel', false);
  pb.rect(4, 9, 3, 1, 'k');
  // Glocke am Galgen
  pb.rect(12, 1, 1, 6, 'l');
  pb.rect(11, 1, 3, 1, 'm');
  pb.stamp(['O', 'E'], 11, 2);
  // Leiter und Feuerhaken an der Wand
  pb.rect(1, 10, 1, 5, 'm');
  pb.rect(4, 10, 1, 5, 'm');
  for (let y = 11; y < 15; y += 2) pb.rect(2, y, 2, 1, 'n');
  pb.rect(6, 11, 1, 4, 'l');
  pb.set(6, 10, 's');
  // Reihe Ledereimer und ein Wassertrog
  for (let x = 8; x < 15; x += 2) pb.stamp(['m', 'l'], x, 10);
  pb.rect(8, 13, 7, 2, 's');
  pb.rect(9, 13, 5, 1, 'z');
  return pb.toCanvas(0, look);
}

function buildAlpHut(look) {
  const pb = new PixelBuffer(2 * TILE, TILE);
  pb.rect(1, 1, 30, 14, 'c', G);
  speckle(pb, 'c', [['b', 6], ['d', 9]], 61);
  // Alphütte aus Rundholz, flaches Schindeldach mit Steinen beschwert
  houseV(pb, 1, 1, 12, 9, 'schindel');
  for (const [x, y] of [[3, 3], [6, 2], [9, 4], [4, 6], [8, 7]]) pb.set(x, y, 't', true);
  pb.stamp(['.l.', 'lml'], 5, 10);
  // Käsekessel über dem Feuer und Käselaibe auf dem Brett
  pb.rect(15, 3, 5, 1, 'l');
  pb.stamp(['.ss.', 'svvs', '.ss.'], 15, 4);
  pb.set(17, 7, 'F');
  pb.rect(15, 10, 7, 1, 'm');
  for (const x of [15, 18]) pb.stamp(['OOO', 'EOO'], x, 8);
  // Kühe auf der Weide
  for (const [x, y] of [[23, 3], [25, 9]]) pb.stamp(['.nnnnE', 'nnEnnnE', '.n..n.'], x, y);
  pb.stamp(['.vvvvk', 'vvkvvvk', '.v..v.'], 21, 12);
  return pb.toCanvas(0, look);
}

function buildMuleStation(look) {
  const pb = new PixelBuffer(2 * TILE, TILE);
  pb.rect(1, 1, 30, 14, 'o', G);
  speckle(pb, 'o', [['n', 6], ['p', 9]], 67);
  // Sust (Lagerhaus der Säumer) mit Ziegeldach
  house(pb, 1, 1, 13, 9, 'ziegel');
  pb.windows.push([5, 8]);
  // Saumtiere mit Lasten am Anbindebalken
  pb.rect(16, 4, 14, 1, 'm');
  pb.rect(16, 4, 1, 4, 'l');
  pb.rect(29, 4, 1, 4, 'l');
  for (const x of [18, 23]) {
    pb.stamp(['..OO.', '.nNNn', 'nnnnnk', '.k..k'], x, 6);
  }
  // Fässer und Salzsäcke
  pb.stamp(['.mm.', 'mllm', '.mm.'], 3, 12);
  pb.stamp(['vv', 'vv'], 8, 12);
  pb.stamp(['vv', 'vv'], 10, 13);
  pb.stamp(['.mm.', 'mllm', '.mm.'], 26, 11);
  return pb.toCanvas(0, look);
}

/** Alle Gebäude-Sprites für ein Jahreszeiten-Aussehen (Standard: Sommer). */
export function buildBuildingSprites(look = null) {
  return {
    lagerhaus: [buildStorehouse(look)],
    fischer: [buildFisher(look)],
    wache: [buildWatchHouse(look)],
    hof: [buildFarm(look)],
    holzfaeller: [buildWoodcutter(look)],
    steinbruch: [buildQuarry(look)],
    markt: [buildMarket(look)],
    haus: buildHouses(look),
    turm: [buildTower(look)],
    kapelle: [buildChapel(look)],
    kirche: [buildChurch(look)],
    schloss: [buildCastle(look)],
    brunnen: [buildFountain(look)],
    muehle: [buildMill(look)],
    baeckerei: [buildBakery(look)],
    kanzlei: [buildChancery(look)],
    jagd: [buildHunter(look)],
    schaeferei: [buildSheepfold(look)],
    weberei: [buildWeaver(look)],
    feuerwache: [buildFirehouse(look)],
    sennerei: [buildAlpHut(look)],
    saeumerei: [buildMuleStation(look)],
  };
}

/** Wegstücke für alle 16 Kombinationen von Nachbarn (Bit 1=N, 2=O, 4=S, 8=W); im Winter Schneematsch. */
export function buildPathPieces(look = null) {
  const [base, light, dark] = look?.snow ? ['u', 't', 'n'] : ['n', 'o', 'm'];
  const pieces = [];
  for (let mask = 0; mask < 16; mask++) {
    const pb = new PixelBuffer(TILE, TILE);
    const a = 6;
    const b = 9;
    pb.rect(a, a, b - a + 1, b - a + 1, base);
    if (mask & 1) pb.rect(a, 0, b - a + 1, a, base);
    if (mask & 2) pb.rect(b, a, TILE - b, b - a + 1, base);
    if (mask & 4) pb.rect(a, b, b - a + 1, TILE - b, base);
    if (mask & 8) pb.rect(0, a, a, b - a + 1, base);
    // Fahrspuren und Kiesel
    for (let i = 0; i < TILE * TILE; i++) {
      const x = i % TILE;
      const y = Math.floor(i / TILE);
      if (pb.get(x, y) !== base) continue;
      const r = ((x * 73856093) ^ (y * 19349663) ^ (mask * 83492791)) >>> 0;
      if (r % 7 === 0) pb.set(x, y, light);
      else if (r % 11 === 0) pb.set(x, y, dark);
    }
    pieces.push(pb.toCanvas());
  }
  return pieces;
}

/**
 * Pflaster (gepflasterte Gassen in der Stadt, src/buildings/paving.js): Band aus Kopfsteinen mit
 * Randstein, das zu angeschlossenen Seiten (Weg, Pflaster, Haus – Maske 1 N, 2 O, 4 S, 8 W) bis an den
 * Rand reicht. Je Maske PAVED_VARIANTS Varianten mit unregelmässigen Steinen, damit es nicht kachelt.
 * Rückgabe: pieces[variante][maske].
 */
export const PAVED_VARIANTS = 4;
export function buildPavedPieces(look = null) {
  const snow = look?.snow;
  const [grout, curb] = snow ? ['t', 'u'] : ['r', 'r'];
  // Grauer und grünlicher Sandstein, wenige helle und warme Steine
  const stones = snow ? ['v', 'v', 'u', 'C', 'v'] : ['s', 't', 's', 't', 's', 'u', 'n'];
  const dirt = snow ? 'u' : 'm';
  const moss = snow ? 'v' : 'c';
  const A = 4; // Abstand des Bandes vom Rand (Band: A … TILE-1-A)
  const B = TILE - 1 - A;
  const out = [];
  for (let v = 0; v < PAVED_VARIANTS; v++) {
    let seed = 1234567 + v * 7919;
    const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296);
    // Steinbild der Variante: Reihen 3–4 px hoch, Steine 2–5 px breit, versetzt
    const tex = [];
    let y = 0;
    while (y < TILE) {
      const h = rnd() < 0.7 ? 3 : 2;
      let x = -Math.floor(rnd() * 4);
      while (x < TILE) {
        const w = 2 + Math.floor(rnd() * 4);
        const r = rnd();
        const color = stones[Math.floor(r * stones.length)];
        for (let j = 0; j < h && y + j < TILE; j++) {
          for (let i = 0; i < w && x + i < TILE; i++) {
            if (x + i < 0) continue;
            let c = color;
            if (i === 0 && j === 0 && color === stones[1]) c = snow ? 'C' : 'u'; // Licht an der Kante
            tex[(y + j) * TILE + x + i] = c;
          }
        }
        // Fuge rechts vom Stein (manchmal mit Erde oder Moos)
        const fx = x + w;
        for (let j = 0; j < h && y + j < TILE; j++) {
          if (fx >= 0 && fx < TILE) tex[(y + j) * TILE + fx] = rnd() < 0.08 ? dirt : rnd() < 0.04 ? moss : grout;
        }
        x = fx + 1;
      }
      for (let i = 0; i < TILE && y + h < TILE; i++) tex[(y + h) * TILE + i] = rnd() < 0.06 ? dirt : grout;
      y += h + 1;
    }
    const pieces = [];
    for (let mask = 0; mask < 16; mask++) {
      const inside = (x, y) => {
        const n = mask & 1, e = mask & 2, sth = mask & 4, w = mask & 8;
        const midX = x >= A && x <= B;
        const midY = y >= A && y <= B;
        if (midX && midY) return true;
        if (midX && ((y < A && n) || (y > B && sth))) return true;
        if (midY && ((x < A && w) || (x > B && e))) return true;
        // Ecken füllen, wenn beide angrenzenden Seiten angeschlossen sind (Gasse zwischen Häusern)
        if (y < A && x < A) return Boolean(n && w);
        if (y < A && x > B) return Boolean(n && e);
        if (y > B && x < A) return Boolean(sth && w);
        if (y > B && x > B) return Boolean(sth && e);
        return false;
      };
      const pb = new PixelBuffer(TILE, TILE);
      for (let y = 0; y < TILE; y++) {
        for (let x = 0; x < TILE; x++) {
          if (!inside(x, y)) continue;
          const edge = [[0, -1], [1, 0], [0, 1], [-1, 0]].some(([dx, dy]) => {
            const nx = x + dx;
            const ny = y + dy;
            return nx >= 0 && ny >= 0 && nx < TILE && ny < TILE && !inside(nx, ny);
          });
          pb.set(x, y, edge ? curb : tex[y * TILE + x] ?? grout);
        }
      }
      pieces.push(pb.toCanvas());
    }
    out.push(pieces);
  }
  return out;
}

/** Schmale Landstrassen für die Übersichtskarte (1 Tile = 200 m), gleiche Masken wie die Wege. */
export function buildRoadPieces(look = null) {
  const [base, edge] = look?.snow ? ['u', 't'] : ['n', 'm'];
  const pieces = [];
  for (let mask = 0; mask < 16; mask++) {
    const pb = new PixelBuffer(TILE, TILE);
    const a = 7;
    const b = 8;
    const seg = (x, y, w, h) => pb.rect(x, y, w, h, base);
    seg(a, a, 2, 2);
    if (mask & 1) seg(a, 0, 2, a);
    if (mask & 2) seg(b, a, TILE - b, 2);
    if (mask & 4) seg(a, b, 2, TILE - b);
    if (mask & 8) seg(0, a, a, 2);
    for (let i = 0; i < TILE * TILE; i += 5) {
      const x = i % TILE;
      const y = Math.floor(i / TILE);
      if (pb.get(x, y) === base && (x + y) % 3 === 0) pb.set(x, y, edge);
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

// Äcker je Wachstumsstufe (src/render/seasons.js): [Grundfarbe, Furche, Tupfen, Tupfen-Abstand]
const FIELD_LOOK = {
  brache: ['d', 'c', 'e', 3],
  gepfluegt: ['n', 'm', 'l', 5],
  saat: ['n', 'm', 'd', 2],
  gruen: ['c', 'b', 'd', 2],
  hoch: ['d', 'c', 'e', 2],
  gelb: ['e', 'd', 'f', 2],
  reif: ['o', 'n', 'E', 2],
  garben: ['p', 'o', 'n', 4],
  stoppeln: ['o', 'n', 'p', 3],
  schnee: ['C', 'M', 'n', 7],
};

/** Ein Acker-Tile in Stufe stage; kind (0–2) versetzt das Muster. Grasrain rechts und unten. */
export function buildFieldTile(stage, kind) {
  const [base, furrow, dot, every] = FIELD_LOOK[stage];
  const pb = new PixelBuffer(TILE, TILE);
  for (let y = 0; y < TILE; y++) {
    pb.rect(0, y, TILE, 1, y % 3 === 2 ? furrow : base);
    if (y % 3 === 1) for (let x = (y + kind) % every; x < TILE; x += every) pb.set(x, y, dot);
  }
  if (stage === 'garben') {
    // Garben zum Trocknen aufgestellt
    for (const [gx, gy] of [[2, 2], [9, 4], [5, 9], [11, 11]]) pb.stamp(['.o.', 'onm', '.m.'], (gx + kind * 3) % 13, gy);
  }
  const rain = stage === 'schnee' ? 'M' : 'c';
  pb.rect(TILE - 1, 0, 1, TILE, rain);
  pb.rect(0, TILE - 1, TILE, 1, rain);
  return pb.toCanvas();
}
