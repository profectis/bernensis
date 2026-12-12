// Lädt Kartendaten aus src/data/maps/ (relativ zum Modul, damit es auch unter
// einem Unterpfad wie GitHub Pages funktioniert).

import { GameMap } from './map.js';

const MAP_DIR = new URL('../data/maps/', import.meta.url);
const cache = new Map();

async function fetchJson(path) {
  // no-cache: immer beim Server nachfragen, damit neu erzeugte Karten sofort ankommen
  const res = await fetch(new URL(path, MAP_DIR), { cache: 'no-cache' });
  if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
  return res.json();
}

export function loadManifest() {
  return fetchJson('manifest.json');
}

export async function loadMap(path) {
  if (!cache.has(path)) {
    cache.set(path, fetchJson(path).then((json) => new GameMap(json)));
  }
  return cache.get(path);
}
