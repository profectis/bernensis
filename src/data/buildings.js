// Gebäudetypen: Grösse, Kosten, Arbeit, Produktion und Platzierungsregeln.
// size: Ausdehnung in Tiles [Breite, Höhe] auf der Ortskarte.
// buildable: erscheint in der Bauleiste (Reihenfolge = Tastenkürzel 1, 2, 3 …).
// cost: Baukosten; workers: Arbeitsplätze; produces: Menge pro Woche bei voller Leistung.
// housing: Wohnraum (Einwohner); growth: Zuzug-Bonus (Anteil) für den ganzen Ort.
// serves: Wohnhäuser im Umkreis `radius` erhalten `housing` zusätzlichen Wohnraum.
// needs: Platzierungsregel, siehe src/buildings/placement.js
//   { terrain: [...] }              alle Tiles des Baus auf diesen Terrain-Arten
//   { near: { terrain: Gewicht }, radius, full }
//                                   Terrain im Umkreis; Leistung = Summe der Gewichte / full (max. 100 %)
//   { fields, radius, fieldTerrain: { terrain: Ertrag } }
//                                   beansprucht bis zu `fields` freie Tiles als Äcker; Leistung = Summe der Erträge / fields
//   { path: true }                  muss an einen Weg grenzen

export const BUILDINGS = {
  haus: {
    name: 'Wohnhaus', size: [1, 1], buildable: true,
    cost: { holz: 10 }, housing: 5,
    info: 'Wohnraum für 5 Einwohner.',
  },
  hof: {
    name: 'Hof', size: [2, 2], buildable: true,
    cost: { holz: 20 }, workers: 4, produces: { nahrung: 6 },
    needs: { terrain: ['wiese', 'hang'], fields: 8, radius: 3, fieldTerrain: { wiese: 1, hang: 0.5 } },
    info: 'Bestellt bis zu 8 Äcker auf freiem Land in der Nähe. Äcker am Hang bringen nur halb so viel.',
  },
  holzfaeller: {
    name: 'Holzfäller', size: [1, 1], buildable: true,
    cost: { holz: 12 }, workers: 2, produces: { holz: 4 },
    needs: { near: { wald: 1 }, radius: 4, full: 14 },
    info: 'Braucht Wald in der Nähe.',
  },
  steinbruch: {
    name: 'Steinbruch', size: [1, 1], buildable: true,
    cost: { holz: 15 }, workers: 3, produces: { stein: 3 },
    // Fels liefert am meisten; Sandstein an Hängen und Bollensteine am Flussufer weniger
    needs: { near: { fels: 1, gebirge: 1, hang: 0.2, fluss: 0.15 }, radius: 3, full: 6 },
    info: 'Braucht Fels, einen Hang (Sandstein) oder ein Flussufer (Bollensteine) in der Nähe. Fels ergibt am meisten.',
  },
  markt: {
    name: 'Markt', size: [2, 2], buildable: true,
    cost: { holz: 30, stein: 20 }, workers: 2, serves: { radius: 8, housing: 2 },
    needs: { path: true },
    info: 'Häuser im Umkreis von 8 Feldern fassen 2 Einwohner mehr. Muss an einem Weg liegen.',
  },
  kapelle: {
    name: 'Kapelle', size: [2, 1], buildable: true,
    cost: { holz: 30, stein: 40 }, growth: 0.25,
    info: 'Zieht Leute an: mehr Zuzug in den Ort.',
  },

  // Nur als Anfangsbestand, nicht baubar
  turm: { name: 'Wehrturm', size: [1, 1] },
  kirche: { name: 'Kirche', size: [3, 2], growth: 0.4 },
  schloss: { name: 'Burg', size: [2, 2], growth: 0.2 },
};

export const BUILD_ORDER = Object.keys(BUILDINGS).filter((id) => BUILDINGS[id].buildable);
