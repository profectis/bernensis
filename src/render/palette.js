// Die eine, begrenzte Farbpalette des Spiels. Sprites verweisen nur auf diese Schlüssel.
// Rampen erlauben Schattierung: shadeKey('d', -1) → eine Stufe dunkler in derselben Rampe.

export const PALETTE = {
  '0': '#1e1712', // Tinte (warmes Fast-Schwarz)

  // Grün: Gras, Laub
  a: '#26381f', b: '#36552a', c: '#517634', d: '#71933d', e: '#9db151', f: '#cacd78',
  // Erde, Holz, Stroh, Sand
  k: '#3a2a21', l: '#5a3e2a', m: '#7d5834', n: '#a47a45', o: '#cca563', p: '#e8d19f',
  // Stein, Fels – geht über in Schnee
  q: '#323138', r: '#4c4a50', s: '#6b6866', t: '#8f8a80', u: '#b6ae9e', v: '#dad3c1',
  C: '#e9ede9', D: '#f8f6ec',
  // Wasser
  w: '#1b2b47', x: '#213f66', y: '#2a5d86', z: '#3b83a5', A: '#68afc0', B: '#a6d9d3',
  // Warme Akzente: Licht, Dachziegel
  E: '#f4c95d', F: '#e08a3c', G: '#b5472f', H: '#7a2c25',
  // Blüten, Winterblau
  J: '#ece2ea', L: '#8aa6bd', M: '#c3d7e2', I: '#d5dee2', // I: Schnee im Schatten
  // Wappenfarben
  N: '#2f4b8f', O: '#e2b43b', P: '#c8372d',
};

export const RAMPS = ['abcdef', 'klmnop', 'qrstuvCD', 'wxyzAB', 'HGF', 'LM'];

const RAMP_OF = new Map();
for (const ramp of RAMPS) {
  for (let i = 0; i < ramp.length; i++) RAMP_OF.set(ramp[i], [ramp, i]);
}

/** Farbschlüssel um `shift` Stufen in seiner Rampe verschieben (begrenzt). */
export function shadeKey(key, shift) {
  if (!shift) return key;
  const r = RAMP_OF.get(key);
  if (!r) return key;
  const [ramp, i] = r;
  return ramp[Math.max(0, Math.min(ramp.length - 1, i + shift))];
}

export const RGB = Object.fromEntries(
  Object.entries(PALETTE).map(([k, h]) => [k, [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))]),
);

export function hex(key, shift = 0) {
  return PALETTE[shadeKey(key, shift)];
}
