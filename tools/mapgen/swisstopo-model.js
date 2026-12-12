// Quellmodell aus echten swisstopo-Daten – dieselbe Schnittstelle wie createPlaceholderModel()
// in generate.js (heightAt, waterAt, forestAt, rockAt, regionAt, riverLines).
//
// Liest die Raster, die tools/swisstopo/convert.py aus den Rohdaten erzeugt (tools/raw/model/,
// nicht im Repo). Die fertigen Karten unter src/data/maps/ enthalten nur noch das Ergebnis.
//
// Gemeinden → Orte: Eine Gemeinde gehört zum Ort gleichen Namens (bzw. `gemeinde` in places.js).
// Gemeinden ohne eigenen Ort fallen an den nächsten Ort im Kanton Bern (z. B. Ostermundigen und
// Ittigen an Bolligen, zu dem sie bis 1983 gehörten), sofern er nicht weiter als `JOIN_KM` liegt.

import { PLACES } from '../../src/data/places.js';
import { GEO } from './placeholder-geo.js';

const JOIN_KM = 7;
const BERN = 2; // Kantonsnummer

export const SWISSTOPO_ATTRIBUTION = '© swisstopo – Gewässer für 1300 angepasst';

/** load(name) → Promise<ArrayBuffer> für die Dateien in tools/raw/model/. */
export async function loadSwisstopoModel(load) {
  const meta = JSON.parse(new TextDecoder().decode(await load('model.json')));
  const [elev, cover, river, gemeinde] = await Promise.all([
    load('elevation.u16').then((b) => new Uint16Array(b)),
    load('cover.u8').then((b) => new Uint8Array(b)),
    load('river.u8').then((b) => new Uint8Array(b)),
    load('gemeinde.u8').then((b) => new Uint8Array(b)),
  ]);
  return createSwisstopoModel(meta, { elev, cover, river, gemeinde });
}

/** Beschriftung eines Flusses auf seinen (echten) Lauf schieben. */
function snapLabel(label, rivers) {
  const r = label.kind === 'wasser' && rivers.find((q) => q.name === label.text);
  if (!r) return label;
  let best = label.lv95;
  let bestD = Infinity;
  for (const line of r.lines) {
    for (const p of line) {
      const d = Math.hypot(p[0] - label.lv95[0], p[1] - label.lv95[1]);
      if (d < bestD) {
        bestD = d;
        best = p;
      }
    }
  }
  return { ...label, lv95: best };
}

export function createSwisstopoModel(meta, grids, places = PLACES) {
  const { cell: C, width: W, height: H } = meta;
  const { e: E0, n: N0 } = meta.origin;
  const { elev, cover, river, gemeinde } = grids;
  const COVER = meta.cover;

  // Zellindex (nächste Zelle, am Rand festgehalten)
  const idx = (e, n) => {
    const i = Math.min(W - 1, Math.max(0, Math.floor((e - E0) / C)));
    const j = Math.min(H - 1, Math.max(0, Math.floor((N0 - n) / C)));
    return j * W + i;
  };

  function heightAt(e, n) {
    // bilinear zwischen den Zellmitten
    const fx = Math.min(W - 1.001, Math.max(0, (e - E0) / C - 0.5));
    const fy = Math.min(H - 1.001, Math.max(0, (N0 - n) / C - 0.5));
    const i = Math.floor(fx);
    const j = Math.floor(fy);
    const tx = fx - i;
    const ty = fy - j;
    const k = j * W + i;
    const top = elev[k] * (1 - tx) + elev[k + 1] * tx;
    const bottom = elev[k + W] * (1 - tx) + elev[k + W + 1] * tx;
    return (top * (1 - ty) + bottom * ty) / 10;
  }

  /** Anteil der Zellen mit `value` im Quadrat eines Tiles (bei feinen Karten: die eine Zelle). */
  function share(raster, value, e, n, mpt) {
    if (!mpt || mpt <= C * 1.5) return raster[idx(e, n)] === value ? 1 : 0;
    const half = mpt / 2;
    let hit = 0;
    let all = 0;
    for (let y = n - half + C / 2; y < n + half; y += C) {
      for (let x = e - half + C / 2; x < e + half; x += C) {
        all++;
        if (raster[idx(x, y)] === value) hit++;
      }
    }
    return hit / all;
  }

  function waterAt(e, n, mpt) {
    if (share(cover, COVER.see, e, n, mpt) >= 0.5) return 'see';
    // Flüsse liegen in ihrer Breite im Raster; auf groben Karten zeichnet sie riverLines() ein
    if (mpt <= C * 2.5 && river[idx(e, n)]) return 'fluss';
    return null;
  }

  const forestAt = (e, n, elev, slope, mpt) => share(cover, COVER.wald, e, n, mpt) >= 0.5;
  const rockAt = (e, n, mpt) => share(cover, COVER.fels, e, n, mpt) >= 0.5;

  // Gemeinde → Ort (Index + 1 in PLACES, 0 = keiner)
  const placeOf = meta.gemeinden.map((g) => {
    const own = places.findIndex((p) => (p.gemeinde ?? p.name) === g.name);
    if (own >= 0) return own + 1;
    if (g.kanton !== BERN || !g.lv95) return 0;
    let best = 0;
    let bestD = JOIN_KM * 1000;
    places.forEach((p, i) => {
      const d = Math.hypot(p.lv95[0] - g.lv95[0], p.lv95[1] - g.lv95[1]);
      if (d < bestD) {
        bestD = d;
        best = i + 1;
      }
    });
    return best;
  });
  const missing = places.filter((p) => !meta.gemeinden.some((g) => g.name === (p.gemeinde ?? p.name)));
  if (missing.length) throw new Error(`Keine Gemeinde für: ${missing.map((p) => p.name).join(', ')}`);

  const regionAt = (e, n) => {
    const g = gemeinde[idx(e, n)];
    return g ? placeOf[g - 1] : 0;
  };

  /** Mittellinien der Flüsse; auf groben Karten nur die grossen (overview). */
  const riverLines = (mpt) => meta.rivers.filter((r) => r.overview || mpt <= C * 2.5).flatMap((r) => r.lines);

  return {
    heightAt,
    waterAt,
    forestAt,
    rockAt,
    regionAt,
    riverLines,
    attribution: SWISSTOPO_ATTRIBUTION,
    labels: GEO.labels.map((l) => snapLabel(l, meta.rivers)),
    // Hangneigung über diese Schrittweite messen: echte Höhen sind unruhiger als der Platzhalter
    slopeStep: (mpt) => Math.max(40, mpt / 2),
    // Ab dieser Neigung Hang bzw. Fels (Platzhalter: 0.13 / 0.65) – das Mittelland ist sanft gewellt
    slopes: { hang: 0.2, fels: 0.7 },
  };
}
