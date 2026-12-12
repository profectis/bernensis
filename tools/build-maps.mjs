#!/usr/bin/env node
// Erzeugt die Kartendateien unter src/data/maps/.
//   node tools/build-maps.mjs
// Ohne Node: tools/build-maps.html im Browser über einen lokalen Server öffnen (siehe tools/README.md).

import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildAllMaps, terrainStats } from './mapgen/generate.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'src', 'data', 'maps');

const files = buildAllMaps();
for (const [path, json] of Object.entries(files)) {
  const target = join(outDir, path);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, JSON.stringify(json) + '\n');
  console.log(`geschrieben: src/data/maps/${path}`);
}
console.table(terrainStats(files));
