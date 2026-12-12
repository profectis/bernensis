// Alle Texte der Oberfläche (Deutsch, Schweizer Rechtschreibung).

export const TEXT = {
  title: 'Bernensis',
  pageTitle: 'Bernensis – Kanton Bern um 1300',
  year: (y) => `Anno ${y}`,
  loading: 'Karte wird geladen …',
  loadError: 'Die Karte konnte nicht geladen werden.',

  viewOverview: 'Übersichtskarte · Kanton Bern',
  viewLocal: (name) => `Ortskarte · ${name}`,
  scale: (m) => `1 Feld ≈ ${m} m`,

  back: '◂ Zur Übersicht',
  backHint: 'Esc',
  help: '?',
  helpHint: 'Hilfe (H)',

  heightAsl: (m) => `${m} m ü. M.`,
  region: (name) => `Gebiet: ${name}`,
  regionNone: 'Kein Gemeindegebiet',
  own: 'eigen',
  foreign: 'fremd',
  path: 'Weg',
  buildable: (yes) => `Bebaubar: ${yes ? 'ja' : 'nein'}`,

  kinds: { stadt: 'Stadt', burg: 'Burgstädtchen', dorf: 'Dorf' },
  difficulty: { leicht: 'leicht', mittel: 'mittel', schwer: 'schwer' },
  startPlace: (difficulty) => `Startort · Schwierigkeit ${difficulty}`,
  clickToOpen: 'Klick: Ortskarte öffnen',
  notPlayable: 'Noch nicht spielbar',
  ownPlace: 'Dein Ort',

  helpTitle: 'Steuerung',
  helpRows: [
    ['Linke oder mittlere Maustaste ziehen', 'Karte verschieben'],
    ['W A S D / Pfeiltasten', 'Karte verschieben'],
    ['Mausrad / + −', 'Zoomen'],
    ['Klick auf einen Startort', 'Ortskarte öffnen'],
    ['Rechtsklick / Esc', 'Zurück zur Übersicht'],
    ['Leertaste', 'Auf den Ort zentrieren'],
    ['M', 'Minikarte ein/aus'],
    ['H', 'Diese Hilfe'],
  ],
  helpNote: 'Version 1 · Meilenstein 1: Karte, Darstellung und Kamera.',
  close: 'Schliessen',
};
