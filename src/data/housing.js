// Wohnstufen der Häuser (seit 0.6): Ein Haus steigt auf, wenn seine Bedürfnisse erfüllt sind,
// und fällt zurück, wenn etwas länger fehlt. Höhere Stufen fassen mehr Leute, zahlen mehr
// Marktzoll und bringen Einfluss. Die Bedürfnisse einer Stufe gelten auch für alle höheren.
// Rechnung: src/core/housing.js

export const HOUSE_LEVELS = [
  { id: 'huette', name: 'Hütte', housing: 5, toll: 1, influence: 0, needs: [] },
  { id: 'haus', name: 'Haus', housing: 7, toll: 1.5, influence: 0.5, needs: ['brennholz', 'markt', 'kirche', 'fleisch'] },
  { id: 'buergerhaus', name: 'Bürgerhaus', housing: 10, toll: 2.5, influence: 2, needs: ['brunnen', 'brot', 'wache', 'tuch', 'feuer'] },
];

// kind: 'near' – ein Gebäude der Typen im Umkreis (Tiles, gemessen ab Hausmitte);
//       'resource' – die Ressource ist im Lager; 'guarded' – im Umkreis einer Wache
export const NEEDS = {
  brennholz: { kind: 'resource', resource: 'brennholz', name: 'Brennholz im Lager' },
  markt: { kind: 'near', types: ['markt'], radius: 12, name: 'Markt in der Nähe' },
  kirche: { kind: 'near', types: ['kirche', 'kapelle'], radius: 16, name: 'Kirche oder Kapelle in der Nähe' },
  brunnen: { kind: 'near', types: ['brunnen'], radius: 6, name: 'Brunnen in der Nähe' },
  brot: { kind: 'resource', resource: 'brot', name: 'Brot im Lager' },
  wache: { kind: 'guarded', name: 'Schutz durch eine Wache' },
  fleisch: { kind: 'resource', resource: ['fleisch', 'kaese'], name: 'Fleisch oder Käse im Lager' },
  tuch: { kind: 'resource', resource: 'tuch', name: 'Tuch im Lager' },
  feuer: { kind: 'near', types: ['feuerwache'], radius: 9, name: 'Feuerwache in der Nähe' },
};

export const HOUSING_RULES = {
  upWeeks: 2, // so viele Wochen müssen die Bedürfnisse erfüllt sein, bis das Haus aufsteigt
  downWeeks: 4, // so lange darf etwas fehlen, bevor es zurückfällt
  breadPerPerson: 0.06, // Brot pro Bewohner eines Bürgerhauses und Woche
  meatPerPerson: 0.015, // Fleisch pro Bewohner eines Hauses oder Bürgerhauses und Woche
  clothPerPerson: 0.02, // Tuch pro Bewohner eines Bürgerhauses und Woche
};

// Gepflasterte Gassen (seit 0.14.3, nur Darstellung): Um Häuser der Stufe `level` werden in Städten
// die Wege bis `radius` Felder weit gepflastert, und ein freies Feld zwischen Haus und Gasse wird
// mitgepflastert, damit die Gasse an der Hauswand liegt. Stadt = Ortskern 'stadt' oder Stufe `stage`.
// Rechnung: src/buildings/paving.js
export const PAVING = { level: 'buergerhaus', radius: 2, stage: 'stadt' };
