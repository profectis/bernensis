// Kantone auf der Schweizer Karte (Startbildschirm, Stufe über der Regionskarte).
// Grundlage sind die heutigen Kantonsgrenzen (swissBOUNDARIES3D), mit einem historischen Kniff:
// Halbkantone, die es um 1300 nicht gab, sind zusammengefasst (Appenzell, Basel, Unterwalden), und
// der junge Kanton Jura (1979) gehört wie bis dahin zu Bern.
//
//   id, name, bfs      Kanton(e) nach Kantonsnummer in swissBOUNDARIES3D
//   arms               Wappen (src/render/sprites/arms.js) – wo es den Kanton noch nicht gab,
//                      das Wappen des Landes bzw. Herrn um 1300 (z. B. Waadt → Savoyen)
//   lage               ein Satz: wie es um 1300 aussah
//   bund               Jahr des Bundes mit den Eidgenossen (bzw. Zugewandter Ort, Untertanenland)
//   playable           eigene Regionskarte, jeder Ort startbar (places.js, canton) – weitere
//                      Kantone: Orte mit `canton` anlegen, Karten erzeugen (tools/README.md)

export const CANTONS = [
  { id: 'zuerich', name: 'Zürich', bfs: [1], arms: 'zuerich', bund: '1351', lage: 'Reichsstadt an Limmat und See, reich durch Seide und Handel.', playable: true },
  { id: 'bern', name: 'Bern', bfs: [2, 26], arms: 'bern', bund: '1353', lage: 'Junge Reichsstadt der Zähringer an der Aare, hungrig nach Land.', playable: true },
  { id: 'luzern', name: 'Luzern', bfs: [3], arms: 'luzern', bund: '1332', lage: 'Stadt an der Reuss am Tor zum Gotthard, seit 1291 habsburgisch.', playable: true },
  { id: 'uri', name: 'Uri', bfs: [4], arms: 'uri', bund: '1291', lage: 'Freies Talvolk am Gotthardweg, im Bund von 1291.', playable: true },
  { id: 'schwyz', name: 'Schwyz', bfs: [5], arms: 'schwyz', bund: '1291', lage: 'Bauern und Hirten im Bund von 1291 – das Banner noch ganz rot.', playable: true },
  { id: 'unterwalden', name: 'Unterwalden', bfs: [6, 7], arms: 'unterwalden', bund: '1291', lage: 'Ob und nid dem Kernwald, im Bund von 1291.', playable: true },
  { id: 'glarus', name: 'Glarus', bfs: [8], arms: 'glarus', bund: '1352', lage: 'Land des heiligen Fridolin, unter dem Stift Säckingen und Habsburg.', playable: true },
  { id: 'zug', name: 'Zug', bfs: [9], arms: 'zug', bund: '1352', lage: 'Kleine habsburgische Stadt am Zugersee.', playable: true },
  { id: 'freiburg', name: 'Freiburg', bfs: [10], arms: 'freiburg', bund: '1481', lage: 'Zähringerstadt an der Saane unter Habsburg, Schwester und Rivalin Berns.', playable: true },
  { id: 'solothurn', name: 'Solothurn', bfs: [11], arms: 'solothurn', bund: '1481', lage: 'Alte Reichsstadt an der Aare mit dem Stift St. Ursus, umgeben von Grafen.', playable: true },
  { id: 'basel', name: 'Basel', bfs: [12, 13], arms: 'basel', bund: '1501', lage: 'Bischofsstadt am Rheinknie mit Brücke und Markt.', playable: true },
  { id: 'schaffhausen', name: 'Schaffhausen', bfs: [14], arms: 'schaffhausen', bund: '1501', lage: 'Stadt am Rheinfall, wo die Schiffe ausladen müssen.', playable: true },
  { id: 'appenzell', name: 'Appenzell', bfs: [15, 16], arms: 'appenzell', bund: '1513', lage: 'Bauernland des Abts von St. Gallen.', playable: true },
  { id: 'stgallen', name: 'St. Gallen', bfs: [17], arms: 'abtei-stgallen', bund: '1451', lage: 'Fürstabtei St. Gallen und ihre Stadt, dazu Toggenburg und Rheintal.', playable: true },
  { id: 'graubuenden', name: 'Graubünden', bfs: [18], arms: 'gotteshausbund', bund: '1497', lage: 'Bistum Chur und Freiherren in den Tälern am Rhein und Inn.', playable: true },
  { id: 'aargau', name: 'Aargau', bfs: [19], arms: 'habsburg', bund: '1415', lage: 'Stammland der Habsburger mit der Habsburg selbst.', playable: true },
  { id: 'thurgau', name: 'Thurgau', bfs: [20], arms: 'thurgau', bund: '1460', lage: 'Landgrafschaft der Habsburger zwischen Thur und Bodensee, voller Klöster und Burgen.', playable: true },
  { id: 'tessin', name: 'Tessin', bfs: [21], arms: 'tessin', bund: '1512', lage: 'Täler südlich des Gotthards, unter Como und Mailand.', playable: true },
  { id: 'waadt', name: 'Waadt', bfs: [22], arms: 'savoyen', bund: '1536', lage: 'Land der Grafen von Savoyen am Genfersee.', playable: true },
  { id: 'wallis', name: 'Wallis', bfs: [23], arms: 'wallis', bund: '1416', lage: 'Rhonetal des Bischofs von Sitten, Zenden und Pässe.', playable: true },
  { id: 'neuenburg', name: 'Neuenburg', bfs: [24], arms: 'neuenburg', bund: '1406', lage: 'Grafschaft am Jurasüdfuss mit Schloss und Stift über dem See.', playable: true },
  { id: 'genf', name: 'Genf', bfs: [25], arms: 'genf', bund: '1526', lage: 'Bischofsstadt am Ausfluss der Rhone, Messen und Handel.', playable: true },
];

export const CANTONS_BY_ID = Object.fromEntries(CANTONS.map((c) => [c.id, c]));
