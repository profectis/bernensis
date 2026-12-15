// Quellmodell aus echten swisstopo-Daten – dieselbe Schnittstelle wie createPlaceholderModel()
// in generate.js (heightAt, waterAt, forestAt, rockAt, regionAt, riverLines).
//
// Liest die Raster, die tools/swisstopo/convert.py aus den Rohdaten erzeugt (tools/raw/model/,
// nicht im Repo). Die fertigen Karten unter src/data/maps/ enthalten nur noch das Ergebnis.
//
// Gemeinden → Orte: Eine Gemeinde gehört zum Ort gleichen Namens (bzw. `gemeinde` in places.js);
// nennen mehrere Orte dieselbe Gemeinde, wird sie zwischen ihnen nach Nähe geteilt.
// Gemeinden ohne eigenen Ort fallen an den nächsten Ort ihres Kantons (z. B. Ostermundigen und
// Ittigen an Bolligen, zu dem sie bis 1983 gehörten) – so ist der Kanton lückenlos verteilt.
// Auf der Schweizer Karte sind die Regionen die Kantone (src/data/cantons.js).
//
// Ein Gebiet besteht aus einem groben Raster (Regionskarte) und feinen Fenstern um jeden Ort
// (win/<ort>/, daraus die Ortskarten): model.local(placeId) liefert das Modell eines Fensters.

import { PLACES, cantonOf } from '../../src/data/places.js';
import { CANTONS } from '../../src/data/cantons.js';

export const SWISSTOPO_ATTRIBUTION = '© swisstopo – Gewässer für 1300 angepasst';

/**
 * load(path) → Promise<ArrayBuffer> für die Dateien in tools/raw/model/; area aus areas.js
 * ({ id, canton, labels } bzw. LAND mit area und labels).
 */
export async function loadSwisstopoModel(load, area) {
  const dir = area.area ?? area.id;
  const grids = async (sub) => {
    const get = (name) => load(`${sub}/${name}`);
    const meta = JSON.parse(new TextDecoder().decode(await get('model.json')));
    const [elev, cover, river, region] = await Promise.all([
      get('elevation.u16').then((b) => new Uint16Array(b)),
      get('cover.u8').then((b) => new Uint8Array(b)),
      get('river.u8').then((b) => new Uint8Array(b)),
      get('region.u16').then((b) => new Uint16Array(b)),
    ]);
    return { meta, grids: { elev, cover, river, region } };
  };
  const opts = { canton: area.canton, labels: area.labels ?? [], slopes: area.slopes };
  const main = await grids(dir);
  const model = createSwisstopoModel(main.meta, main.grids, opts);
  const windows = new Map();
  for (const w of main.meta.windows ?? []) {
    const win = await grids(`${dir}/win/${w.id}`);
    // Fenster teilen Gemeinden, Flächenarten und Gebietsart mit dem Gesamtraster
    const meta = { ...main.meta, ...win.meta, windows: [] };
    windows.set(w.id, createSwisstopoModel(meta, win.grids, { ...opts, labels: [] }));
  }
  model.local = (placeId) => windows.get(placeId) ?? null;
  return model;
}

/** Beschriftung eines Flusses auf seinen (echten) Lauf schieben. */
function snapLabel(label, rivers) {
  const r = label.kind === 'wasser' && rivers.find((q) => q.name === (label.river ?? label.text));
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

export function createSwisstopoModel(meta, grids, { canton = 'bern', labels = [], slopes = { hang: 0.2, fels: 0.7 } } = {}) {
  const { cell: C, width: W, height: H } = meta;
  const { e: E0, n: N0 } = meta.origin;
  const { elev, cover, river, region } = grids;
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
    // auf sehr groben Karten (Schweiz) zählen auch schmale Seen, sonst verschwänden sie
    if (share(cover, COVER.see, e, n, mpt) >= (mpt > 1000 ? 0.3 : 0.5)) return 'see';
    // Flüsse liegen in ihrer Breite im feinen Raster; auf groben Karten zeichnet sie riverLines() ein
    if (mpt <= C * 1.5 && river[idx(e, n)]) return 'fluss';
    return null;
  }

  const forestAt = (e, n, elev, slope, mpt) => share(cover, COVER.wald, e, n, mpt) >= 0.5;
  const rockAt = (e, n, mpt) => share(cover, COVER.fels, e, n, mpt) >= 0.5;
  const marshAt = (e, n, mpt) => Boolean(COVER.sumpf) && share(cover, COVER.sumpf, e, n, mpt) >= 0.5;

  let regionOf; // Rasterwert → Region (Index + 1 in den Regionen der Karte, 0 = keine)
  let regionAnchors = null; // Kantonskarte: Region → Punkt für Beschriftung und Aufräumen
  if (meta.regionKind === 'kantone') {
    const byNr = new Map();
    CANTONS.forEach((c, i) => c.bfs.forEach((nr) => byNr.set(nr, i + 1)));
    regionOf = (v) => byNr.get(v) ?? 0;
    regionAnchors = new Map();
    CANTONS.forEach((c, i) => {
      const parts = meta.kantone.filter((k) => c.bfs.includes(k.kanton) && k.lv95);
      if (!parts.length) return;
      regionAnchors.set(i + 1, [
        Math.round(parts.reduce((s, k) => s + k.lv95[0], 0) / parts.length),
        Math.round(parts.reduce((s, k) => s + k.lv95[1], 0) / parts.length),
      ]);
    });
  } else {
    // Gemeinde → Ort (Index + 1 in PLACES)
    const own = PLACES.map((p, i) => ({ p, i })).filter(({ p }) => cantonOf(p) === canton);
    // Teilen sich mehrere Orte eine Gemeinde (Glarus Nord/Süd seit 2011), fällt jede Zelle an den nächsten
    // (ebenso Seeflächen ohne Gemeinde)
    const placeOf = meta.gemeinden.map((g) => {
      const same = own.filter(({ p }) => (p.gemeinde ?? p.name) === g.name);
      if (same.length > 1) return same.map(({ p, i }) => ({ e: p.lv95[0], n: p.lv95[1], v: i + 1 }));
      if (same.length) return same[0].i + 1;
      if (!meta.kanton.includes(g.kanton) || !g.lv95) return 0;
      // Seefläche als eigene Gemeinde (z. B. „Zürichsee (ZH)"): jede Zelle an den nächsten Ort am Ufer
      if (/see \([A-Z]{2}\)$/.test(g.name)) return own.map(({ p, i }) => ({ e: p.lv95[0], n: p.lv95[1], v: i + 1 }));
      let best = 0;
      let bestD = Infinity;
      for (const { p, i } of own) {
        const d = Math.hypot(p.lv95[0] - g.lv95[0], p.lv95[1] - g.lv95[1]);
        if (d < bestD) {
          bestD = d;
          best = i + 1;
        }
      }
      return best;
    });
    const missing = own.filter(({ p }) => !meta.gemeinden.some((g) => g.name === (p.gemeinde ?? p.name)));
    if (missing.length) throw new Error(`Keine Gemeinde für: ${missing.map(({ p }) => p.name).join(', ')}`);
    regionOf = (v, e, n) => {
      const r = v ? placeOf[v - 1] : 0;
      if (typeof r === 'number') return r;
      let best = r[0];
      for (const c of r) if (Math.hypot(c.e - e, c.n - n) < Math.hypot(best.e - e, best.n - n)) best = c;
      return best.v;
    };
  }

  const regionAt = (e, n) => regionOf(region[idx(e, n)], e, n);

  /** Mittellinien der Flüsse; auf groben Karten nur die grossen (overview). */
  const riverLines = (mpt) => meta.rivers.filter((r) => r.overview || mpt <= C * 2.5).flatMap((r) => r.lines);

  return {
    heightAt,
    waterAt,
    forestAt,
    rockAt,
    marshAt,
    regionAt,
    riverLines,
    attribution: SWISSTOPO_ATTRIBUTION,
    labels: labels.map((l) => snapLabel(l, meta.rivers)),
    regionAnchors,
    // Hangneigung über diese Schrittweite messen: echte Höhen sind unruhiger als der Platzhalter
    slopeStep: (mpt) => Math.max(40, mpt / 2),
    // Ab dieser Neigung Hang bzw. Fels (Platzhalter: 0.13 / 0.65) – das Mittelland ist sanft gewellt
    slopes,
  };
}
