// Kleine Deko-Sprites in Draufsicht: Laubbaum, Nadelbaum, Felsbrocken.
// Licht kommt von Nordwesten, Schatten fallen nach Südosten.

import { spriteCanvas } from '../pixels.js';
import { SHADES } from './terrain.js';

export const TREE = [
  '..bbbb..',
  '.bcddcb.',
  'bcdeedcb',
  'bcdddccb',
  'bccdccbb',
  'bbcccbba',
  '.bbbbba.',
  '..aaaa..',
];

export const CONIFER = [
  '...b...',
  '..bcb..',
  '.bcdcb.',
  'bcdddcb',
  '.bcdcb.',
  '..bcb..',
  '...a...',
];

export const ROCK = [
  '.tuu.',
  'tuvut',
  'sttus',
  '.rsr.',
];

export const BUSH = [
  '.cd.',
  'cdec',
  'bccb',
];

function shadedSet(sprite, extraShift = 0) {
  const out = {};
  for (const s of SHADES) out[s] = spriteCanvas(sprite, { shift: s + extraShift });
  return out;
}

export function buildDecorSprites() {
  return {
    tree: shadedSet(TREE),
    conifer: shadedSet(CONIFER, -1),
    rock: shadedSet(ROCK),
    bush: shadedSet(BUSH),
    treeShadow: spriteCanvas(TREE, { solid: 'a' }),
    coniferShadow: spriteCanvas(CONIFER, { solid: 'a' }),
    rockShadow: spriteCanvas(ROCK, { solid: 'r' }),
    size: { tree: [8, 8], conifer: [7, 7], rock: [5, 4], bush: [4, 3] },
  };
}
