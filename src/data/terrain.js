// Terrain-Typen. Die Reihenfolge ist intern; Kartendateien speichern die IDs
// in "terrainTypes" und werden beim Laden auf diese Liste abgebildet.
// color: Paletten-Schlüssel (src/render/palette.js) für die Minikarte.

export const TERRAIN = [
  { id: 'wiese', name: 'Wiese', color: 'd', buildable: true },
  { id: 'wald', name: 'Wald', color: 'b', buildable: false },
  { id: 'fels', name: 'Fels', color: 't', buildable: false },
  { id: 'fluss', name: 'Fluss', color: 'z', buildable: false, water: true },
  { id: 'see', name: 'See', color: 'y', buildable: false, water: true },
  { id: 'hang', name: 'Hang', color: 'c', buildable: true },
  { id: 'gebirge', name: 'Gebirge', color: 's', buildable: false },
  // Grosses Moos und Aareebene vor der Juragewässerkorrektion: nass, nicht bebaubar
  { id: 'sumpf', name: 'Sumpf', color: 'c', buildable: false },
];

export const TERRAIN_BY_ID = Object.fromEntries(TERRAIN.map((t) => [t.id, t]));
