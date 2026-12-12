// Gemeinsame Zeichenhilfen für Gebäude in Draufsicht (Dächer von oben).
// Licht aus Nordwesten: obere bzw. linke Dachhälfte hell, Schlagschatten nach Südosten.
// Dachflächen tragen eine Schneestufe (Winter); Kamine und Fenster werden im Puffer vermerkt.

import { SNOW_ROOF_LIGHT as SL, SNOW_ROOF_MID as SM, SNOW_ROOF_DARK as SD } from '../pixels.js';

export const ROOF = {
  ziegel: ['H', 'G', 'F'],
  schindel: ['k', 'l', 'm'],
  stroh: ['m', 'n', 'o'],
  schiefer: ['q', 'r', 's'],
};

/** Fenster an der Südseite (unter der Traufe), die abends leuchten. */
export function windows(pb, x, y, w, h) {
  if (w >= 9) pb.windows.push([x + 2, y + h], [x + w - 4, y + h]);
  else pb.windows.push([x + Math.floor(w / 2) - 1, y + h]);
}

export function chimneyAt(pb, x, y) {
  pb.set(x, y, 'r');
  pb.chimneys.push([x, y]);
}

/** Haus mit waagrechtem First. lit: Fenster leuchten abends (Wohnräume). */
export function house(pb, x, y, w, h, roof, chimney = true, lit = chimney) {
  const [dark, mid, light] = ROOF[roof];
  pb.rect(x + 1, y + 1, w, h, 'a');
  const half = Math.ceil(h / 2);
  pb.rect(x, y, w, half, light, SL);
  pb.rect(x, y + half, w, h - half, mid, SM);
  pb.rect(x, y + h - 1, w, 1, dark, SD);
  pb.rect(x + w - 1, y + half, 1, h - half, dark, SD);
  if (chimney && w >= 4) chimneyAt(pb, x + 1 + ((x + y) % Math.max(1, w - 2)), y + half);
  if (lit) windows(pb, x, y, w, h);
}

/** Haus mit senkrechtem First. */
export function houseV(pb, x, y, w, h, roof, chimney = true, lit = chimney) {
  const [dark, mid, light] = ROOF[roof];
  pb.rect(x + 1, y + 1, w, h, 'a');
  const half = Math.ceil(w / 2);
  pb.rect(x, y, half, h, light, SL);
  pb.rect(x + half, y, w - half, h, mid, SM);
  pb.rect(x, y + h - 1, w, 1, dark, SD);
  pb.rect(x + w - 1, y, 1, h, dark, SD);
  if (chimney && h >= 4) chimneyAt(pb, x + half, y + 1 + ((x + y) % Math.max(1, h - 2)));
  if (lit) windows(pb, x, y, w, h);
}

/** Quadratischer Turm mit Zeltdach. */
export function tower(pb, x, y, size, roof = 'schiefer') {
  const [dark, mid, light] = ROOF[roof];
  pb.rect(x + 1, y + 1, size, size, 'a');
  pb.rect(x, y, size, size, mid, SM);
  const h = Math.floor(size / 2);
  pb.rect(x, y, h, h, light, SL);
  pb.rect(x + size - 1, y, 1, size, dark, SD);
  pb.rect(x, y + size - 1, size, 1, dark, SD);
  pb.set(x + h, y + h, light, SL);
}

/** Runder Eckturm 3×3. */
export function turret(pb, x, y) {
  pb.stamp(['.t.', 'tsr', '.r.'], x, y);
  pb.set(x + 1, y + 3, 'a');
  pb.set(x + 2, y + 2, 'a');
}

/** Ringmauer (Rechteck), innen hell, aussen Schatten. */
export function wallRect(pb, x, y, w, h) {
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

/** Walmdach (Bernerhaus): vier Dachflächen, Nord hell, Ost dunkel. */
export function hipRoof(pb, x, y, w, h, roof) {
  const [dark, mid, light] = ROOF[roof];
  pb.rect(x + 1, y + 1, w, h, 'a');
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const dN = j;
      const dS = h - 1 - j;
      const dW = i;
      const dE = w - 1 - i;
      const m = Math.min(dN, dS, dW, dE);
      const key = m === dE ? dark : m === dN ? light : m === dW ? light : mid;
      pb.set(x + i, y + j, key, key === dark ? SD : key === light ? SL : SM);
    }
  }
  // Grat und Traufe
  const ridge = Math.floor(h / 2);
  for (let i = Math.floor(w / 2) - 1; i <= w - 1 - Math.floor(w / 2) + 1; i++) pb.set(x + i, y + ridge, light, SL);
  pb.rect(x, y + h - 1, w, 1, dark, SD);
  windows(pb, x, y, w, h);
}

/** Behauener Steinblock (Draufsicht, Licht von oben links). */
export function stoneBlock(pb, x, y, w, h) {
  pb.rect(x + 1, y + 1, w, h, 'a');
  pb.rect(x, y, w, h, 'u');
  pb.rect(x, y, w, 1, 'v');
  pb.rect(x + w - 1, y, 1, h, 's');
  pb.rect(x, y + h - 1, w, 1, 's');
}
