// Kurzer Rundgang beim ersten Spielstart (src/ui/screens.js → tutorial). Jeder Schritt zeigt auf
// Elemente der Oberfläche (CSS-Selektoren, mehrere werden zusammen umrahmt) oder steht frei.
// {ort} = Startort des Spielers.

export const TUTORIAL = [
  {
    title: 'Willkommen in {ort}',
    text: 'Ein kurzer Rundgang zeigt dir, wo du was findest – und am Schluss, worum es geht. Das Spiel ist so lange angehalten.',
  },
  {
    target: ['#hud-res .res:nth-child(-n+4)'],
    title: 'Vorräte',
    text: 'Bauholz zum Bauen, Brennholz zum Heizen, Stein und Nahrung. Fahre mit der Maus darüber: Der Tooltip zeigt Ertrag, Verbrauch und wie lange es noch reicht. Der Lagerplatz ist begrenzt – ein Lagerhaus schafft mehr.',
  },
  {
    target: ['#hud-res .res:nth-child(5)'],
    title: 'Einwohner',
    text: 'Einwohner und Wohnraum. Leute ziehen zu, wenn es freie Wohnhäuser, genug Nahrung und Brennholz gibt. Bei Hunger oder Kälte ziehen sie wieder weg.',
  },
  {
    target: ['#hud-res .res:nth-child(6)', '#hud-res .res:nth-child(7)'],
    title: 'Einfluss und Münzen',
    text: 'Einfluss wächst mit Einwohnern, Gebäuden und guten Jahren. Münzen (Pfund, Schilling, Pfennig) bringt erst ein Markt: Er verkauft deinen Überschuss und erhebt Zoll.',
  },
  {
    target: ['#hud-stage', '#hud-year'],
    title: 'Stufe und Datum',
    text: 'Dein Ort wächst vom Dorf zum Marktflecken, zur Stadt und zur Region. Fahre über die Stufe: Sie zeigt, was für die nächste noch fehlt.',
  },
  {
    target: ['#hud-speed'],
    title: 'Zeit',
    text: 'Pause (Leertaste) und drei Geschwindigkeiten. Ein Jahr dauert bei 1× zwölf Minuten. Im Winter wächst nichts und man heizt viel – sorge im Sommer vor.',
  },
  {
    target: ['#buildbar'],
    title: 'Baumenü',
    text: 'Wähle ein Gebäude (auch mit den Tasten 1–9) und klicke auf die Karte. Grün heisst: hier geht es; rot: Der Tooltip sagt, was fehlt. Wege entstehen von selbst – oder du baust sie mit Taste 0 (umstellen im Menü unter Einstellungen). Ein Klick auf ein fertiges Gebäude zeigt Einzelheiten.',
  },
  {
    target: ['#btn-back', '#minimap'],
    title: 'Regionskarte und Minikarte',
    text: 'Hier geht es zur Karte des ganzen Kantons (auch mit Esc). Dort klickst du auf andere Orte, um Burgrechte zu schliessen und Rechte zu erwerben – was schon erschwinglich ist, zeigt links die Liste „Herrschaft" und ein ! hinter dem Ortsnamen. Die Minikarte zeigt, wo du gerade bist.',
  },
  {
    target: ['#btn-menu', '#btn-help'],
    title: 'Menü und Hilfe',
    text: 'Im Menü speicherst du (das Spiel speichert auch selbst), beginnst neu oder änderst die Einstellungen – etwa die Grösse der Oberfläche. Die Hilfe (Taste H) listet alle Tasten und startet diesen Rundgang noch einmal.',
  },
  {
    title: 'Dein Ziel',
    text: [
      'Lass {ort} wachsen: Wohnhäuser, Höfe oder Fischer für Nahrung, Holzfäller für Bau- und Brennholz. Bring deine Leute gut durch die Winter.',
      'Mit einem Markt verdienst du Münzen. Schliesse Burgrechte mit den Nachbarorten und erwirb ihre Herrschaftsrechte, bis sie dir gehören – Ort um Ort, bis dein ganzer Kanton auf {ort} hört. Eine Kanzlei erledigt das auf Wunsch selbst.',
    ],
  },
];

export const TUTORIAL_TEXT = {
  next: 'Weiter',
  back: 'Zurück',
  skip: 'Rundgang überspringen',
  done: 'Los geht’s',
  step: (i, n) => `${i} / ${n}`,
  restart: 'Rundgang starten',
};
