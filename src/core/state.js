// Spielzustand. In M1 noch minimal; Speichern/Laden folgt in M2.

export function createState() {
  return {
    version: 1,
    year: 1300,
    // Bis zur Startauswahl (M4) beginnt das Spiel vorläufig in Bern.
    playerPlaceId: 'bern',
    ownedPlaceIds: new Set(['bern']),
  };
}
