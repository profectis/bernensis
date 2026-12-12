#!/usr/bin/env node
// Erzeugt die Kartendateien unter src/data/maps/.
//   node tools/build-maps.mjs
// Ohne Node: tools/build-maps.html im Browser über einen lokalen Server öffnen (siehe tools/README.md).

// Quelle: echte swisstopo-Daten aus tools/raw/model/ (tools/swisstopo/convert.py);
//   node tools/build-maps.mjs platzhalter   → handgestaltete Platzhalterkarte

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildAllMaps, terrainStats, createPlaceholderModel } from './mapgen/generate.js';
import { loadSwisstopoModel } from './mapgen/swisstopo-model.js';
import { AREAS, LAND } from './mapgen/areas.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'src', 'data', 'maps');

const load = async (name) => {
  const buf = await readFile(join(root, 'tools', 'raw', 'model', name));
  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
};
let files;
if (process.argv[2] === 'platzhalter') files = buildAllMaps({ bern: createPlaceholderModel() });
else {
  const models = {};
  for (const area of AREAS) models[area.id] = await loadSwisstopoModel(load, area);
  files = buildAllMaps(models, await loadSwisstopoModel(load, LAND));
}
for (const [path, json] of Object.entries(files)) {
  const target = join(outDir, path);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, JSON.stringify(json) + '\n');
  console.log(`geschrieben: src/data/maps/${path}`);
}
console.table(terrainStats(files));
