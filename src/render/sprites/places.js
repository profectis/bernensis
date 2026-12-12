// Ortssymbole in Draufsicht (Dächer von oben), mit Code gezeichnet.
// Dächer: obere Hälfte im Licht, untere im Schatten; Schlagschatten nach Südosten.

import { PixelBuffer } from '../pixels.js';

const ROOF = {
  ziegel: ['H', 'G', 'F'],
  schindel: ['k', 'l', 'm'],
  stroh: ['m', 'n', 'o'],
  schiefer: ['q', 'r', 's'],
};

/** Haus mit waagrechtem First. */
function house(pb, x, y, w, h, roof, chimney = true) {
  const [dark, mid, light] = ROOF[roof];
  pb.rect(x + 1, y + 1, w, h, 'a');
  const half = Math.ceil(h / 2);
  pb.rect(x, y, w, half, light);
  pb.rect(x, y + half, w, h - half, mid);
  pb.rect(x, y + h - 1, w, 1, dark);
  pb.rect(x + w - 1, y + half, 1, h - half, dark);
  if (chimney && w >= 4) pb.set(x + 1 + ((x + y) % Math.max(1, w - 2)), y + half, 'r');
}

/** Haus mit senkrechtem First. */
function houseV(pb, x, y, w, h, roof) {
  const [dark, mid, light] = ROOF[roof];
  pb.rect(x + 1, y + 1, w, h, 'a');
  const half = Math.ceil(w / 2);
  pb.rect(x, y, half, h, light);
  pb.rect(x + half, y, w - half, h, mid);
  pb.rect(x, y + h - 1, w, 1, dark);
  pb.rect(x + w - 1, y, 1, h, dark);
}

/** Quadratischer Turm mit Zeltdach. */
function tower(pb, x, y, size, roof = 'schiefer') {
  const [dark, mid, light] = ROOF[roof];
  pb.rect(x + 1, y + 1, size, size, 'a');
  pb.rect(x, y, size, size, mid);
  const h = Math.floor(size / 2);
  pb.rect(x, y, h, h, light);
  pb.rect(x + size - 1, y, 1, size, dark);
  pb.rect(x, y + size - 1, size, 1, dark);
  pb.set(x + h, y + h, light);
}

/** Runder Eckturm 3×3. */
function turret(pb, x, y) {
  pb.stamp(['.t.', 'tsr', '.r.'], x, y);
  pb.set(x + 1, y + 3, 'a');
  pb.set(x + 2, y + 2, 'a');
}

function wallRect(pb, x, y, w, h) {
  for (let i = 0; i < w; i++) {
    pb.set(x + i, y, 'u');
    pb.set(x + i, y + h - 1, 's');
    pb.set(x + i, y + h, 'a');
  }
  for (let j = 0; j < h; j++) {
    pb.set(x, y + j, 'u');
    pb.set(x + w - 1, y + j, 's');
    pb.set(x + w, y + j, 'a');
  }
}

function buildBern() {
  const pb = new PixelBuffer(42, 24);
  // Stadtgrund, gegen Osten (Nydegg) abgerundet
  for (let y = 2; y < 21; y++) {
    const inset = y < 5 || y > 17 ? Math.abs(y - 11) - 5 : 0;
    for (let x = 2; x < 40 - Math.max(0, inset * 2); x++) pb.set(x, y, 'n');
  }
  wallRect(pb, 1, 1, 37, 21);
  pb.rect(38, 4, 2, 15, 'u');
  // Gasse
  pb.rect(3, 10, 34, 3, 'o');
  pb.rect(3, 11, 34, 1, 'p');
  // Häuserzeilen
  const roofs = ['ziegel', 'schindel', 'ziegel', 'stroh', 'ziegel', 'schindel'];
  let x = 3;
  let k = 0;
  while (x < 35) {
    const w = 3 + ((k * 7) % 3);
    house(pb, x, 3, Math.min(w, 37 - x), 6, roofs[k % roofs.length]);
    x += w + 1;
    k++;
  }
  x = 4;
  while (x < 36) {
    const w = 3 + ((k * 5) % 3);
    if (x >= 20 && x < 30) {
      x = 30;
      continue;
    }
    house(pb, x, 14, Math.min(w, 37 - x), 6, roofs[(k + 2) % roofs.length]);
    x += w + 1;
    k++;
  }
  // Leutkirche mit Turm
  house(pb, 20, 14, 9, 6, 'schiefer', false);
  tower(pb, 20, 13, 3);
  // Zytglogge (westliches Tor) und Käfigturm
  tower(pb, 13, 9, 4, 'ziegel');
  tower(pb, 0, 9, 4, 'ziegel');
  return pb.toCanvas();
}

function buildThun() {
  const pb = new PixelBuffer(34, 28);
  // Schlossberg
  for (let y = 1; y < 15; y++) for (let x = 2; x < 17; x++) if ((x - 9) ** 2 / 64 + (y - 8) ** 2 / 50 < 1) pb.set(x, y, 'c');
  // Bergfried mit vier Ecktürmen
  pb.rect(6, 5, 8, 8, 'a');
  houseV(pb, 5, 4, 8, 8, 'schiefer');
  turret(pb, 3, 2);
  turret(pb, 11, 2);
  turret(pb, 3, 10);
  turret(pb, 11, 10);
  // Städtchen am Hang
  pb.rect(4, 17, 28, 2, 'o');
  house(pb, 4, 20, 4, 5, 'schindel');
  house(pb, 9, 20, 5, 5, 'ziegel');
  house(pb, 15, 20, 4, 5, 'stroh');
  house(pb, 20, 20, 5, 5, 'schindel');
  house(pb, 26, 20, 5, 5, 'ziegel');
  house(pb, 18, 12, 5, 4, 'schindel');
  house(pb, 24, 12, 6, 4, 'ziegel');
  house(pb, 19, 6, 5, 4, 'stroh');
  tower(pb, 27, 5, 4, 'ziegel');
  return pb.toCanvas();
}

function buildReutigen() {
  const pb = new PixelBuffer(26, 20);
  // Kapelle: Schiff mit Dachreiter im Westen
  house(pb, 13, 2, 9, 5, 'schiefer', false);
  pb.rect(14, 3, 2, 2, 'u');
  pb.set(14, 3, 'v');
  // kleine Gärten
  pb.rect(2, 13, 6, 4, 'm');
  for (let i = 0; i < 6; i += 2) pb.rect(2 + i, 13, 1, 4, 'n');
  // Häuser
  house(pb, 3, 4, 6, 5, 'stroh');
  house(pb, 10, 11, 5, 5, 'schindel');
  house(pb, 17, 11, 6, 5, 'stroh');
  pb.rect(9, 9, 1, 2, 'o');
  pb.rect(9, 9, 8, 1, 'o');
  return pb.toCanvas();
}

function buildWeiler() {
  const pb = new PixelBuffer(14, 11);
  house(pb, 1, 1, 6, 4, 'stroh');
  house(pb, 6, 5, 6, 4, 'schindel');
  return pb.toCanvas();
}

export function buildPlaceIcons() {
  return {
    bern: buildBern(),
    thun: buildThun(),
    reutigen: buildReutigen(),
    weiler: buildWeiler(),
  };
}
