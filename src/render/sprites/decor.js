// Kleine Deko-Sprites in Draufsicht: Laubbaum, Nadelbaum, Felsbrocken.
// Licht kommt von Nordwesten, Schatten fallen nach Südosten.
// Je Jahreszeit (src/render/seasons.js): Blüten, Herbstlaub, kahle Äste, Schnee.

import { spriteCanvas } from '../pixels.js';
import { SHADES } from './terrain.js';
import { LEAVES } from '../seasons.js';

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

// Kahler Laubbaum von oben: Äste strahlen vom Stamm aus; 'D' = Schnee auf den Ästen
export const TREE_BARE = [
  '.D.l..D.',
  'l.lm.ml.',
  '.mnlml.D',
  'Dlmkkmln',
  '.lmkkml.',
  'l.mlnm.l',
  '.ml.l.D.',
  '..D..l..',
];

// Nadelbaum mit Schnee auf den Zweigen
export const CONIFER_SNOW = [
  '...D...',
  '..bDb..',
  '.bcDcb.',
  'bDdcDcb',
  '.bcDcb.',
  '..bcb..',
  '...a...',
];

// Blühender Obstbaum: helle Blüten über der ganzen Krone
const BLOSSOM = TREE.map((row, y) => [...row].map((ch, x) => ('cde'.includes(ch) && (x + y) % 2 === 0 ? 'J' : ch)).join(''));
const WINTER_ROCK = { u: 'D', v: 'D', t: 'C' };

function shadedSet(sprite, extraShift = 0, remap = null) {
  const out = {};
  const look = remap ? { remap, snow: false } : null;
  for (const s of SHADES) out[s] = spriteCanvas(sprite, { shift: s + extraShift, look });
  return out;
}

/** Deko für ein Jahreszeiten-Aussehen (Standard: Sommer). */
export function buildDecorSprites(look = { remap: {}, snow: false, trees: [{}], blossom: 0 }) {
  const shadow = look.snow ? 'M' : 'a';
  const bare = look.snow ? TREE_BARE : TREE_BARE.map((row) => row.replaceAll('D', '.'));
  const trees = look.trees.map((t) => (t === 'kahl' ? { sprite: bare, set: shadedSet(bare) } : { sprite: TREE, set: shadedSet(TREE, 0, t) }));
  const bushRemap = (t) => (t === 'kahl' ? (look.snow ? look.remap : LEAVES.braun) : { ...look.remap, ...t });
  return {
    trees: trees.map((t) => t.set),
    treeShadows: trees.map((t) => spriteCanvas(t.sprite, { solid: shadow })),
    blossom: look.blossom ? shadedSet(BLOSSOM) : null,
    conifer: shadedSet(look.snow ? CONIFER_SNOW : CONIFER, -1),
    bush: look.trees.map((t) => shadedSet(BUSH, 0, bushRemap(t))),
    rock: shadedSet(ROCK, 0, look.snow ? WINTER_ROCK : null),
    treeShadow: spriteCanvas(TREE, { solid: shadow }),
    coniferShadow: spriteCanvas(CONIFER, { solid: shadow }),
    rockShadow: spriteCanvas(ROCK, { solid: look.snow ? 'M' : 'r' }),
    size: { tree: [8, 8], conifer: [7, 7], rock: [5, 4], bush: [4, 3] },
  };
}
