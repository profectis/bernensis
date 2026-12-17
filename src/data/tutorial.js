// Kurzer Rundgang beim ersten Spielstart (src/ui/screens.js → tutorial). Jeder Schritt zeigt auf
// Elemente der Oberfläche (CSS-Selektoren, mehrere werden zusammen umrahmt) oder steht frei.
// {ort} = Startort des Spielers.

export const TUTORIAL = [
  {
    title: 'Willkommen in {ort}',
    text: 'Ein kurzer Rundgang zeigt dir, wo du was findest – und am Schluss, worum es geht. Das Spiel ist so lange angehalten.',
  },
  {
    target: ['#res-holz', '#res-brennholz', '#res-stein', '#res-nahrung'],
    title: 'Vorräte',
    text: 'Bauholz zum Bauen, Brennholz zum Heizen, Stein und Nahrung. Fahre mit der Maus darüber: Der Tooltip zeigt Ertrag, Verbrauch und wie lange es noch reicht. Der Lagerplatz ist begrenzt – ein Lagerhaus schafft mehr. Gebäude brauchen etwas Holz und Stein für den Unterhalt. Brot, Fleisch, Wolle und Tuch erscheinen, sobald du sie brauchst.',
    touchText: 'Bauholz zum Bauen, Brennholz zum Heizen, Stein und Nahrung. Tippe darauf: Der Tooltip zeigt Ertrag, Verbrauch und wie lange es noch reicht. Der Lagerplatz ist begrenzt – ein Lagerhaus schafft mehr. Gebäude brauchen etwas Holz und Stein für den Unterhalt. Brot, Fleisch, Wolle und Tuch erscheinen, sobald du sie brauchst.',
  },
  {
    target: ['#res-einwohner'],
    title: 'Einwohner',
    text: 'Einwohner und Wohnraum. Leute ziehen zu, wenn es freie Wohnhäuser, genug Nahrung und Brennholz gibt. Bei Hunger oder Kälte ziehen sie wieder weg.',
  },
  {
    target: ['#res-einfluss', '#res-muenzen'],
    title: 'Einfluss und Münzen',
    text: 'Einfluss wächst mit Einwohnern, Gebäuden und guten Jahren. Münzen (Pfund, Schilling, Pfennig) bringt erst ein Markt: Er verkauft deinen Überschuss und erhebt Zoll.',
  },
  {
    target: ['#hud-stage', '#hud-year'],
    title: 'Stufe und Datum',
    text: 'Dein Ort wächst vom Dorf zum Marktflecken, zur Stadt und zur Region. Fahre über die Stufe: Sie zeigt, was für die nächste noch fehlt.',
    touchText: 'Dein Ort wächst vom Dorf zum Marktflecken, zur Stadt und zur Region. Tippe auf die Stufe: Sie zeigt, was für die nächste noch fehlt.',
  },
  {
    target: ['#hud-speed'],
    title: 'Zeit',
    text: 'Pause (Leertaste) und drei Geschwindigkeiten. Ein Jahr dauert bei 1× zwölf Minuten. Im Winter wächst nichts und man heizt viel – sorge im Sommer vor.',
    touchText: 'Pause und drei Geschwindigkeiten. Ein Jahr dauert bei 1× zwölf Minuten. Im Winter wächst nichts und man heizt viel – sorge im Sommer vor.',
  },
  {
    target: ['#buildbar'],
    title: 'Baumenü',
    text: 'Die Gebäude sind in Gruppen geordnet: Wohnen, Nahrung, Rohstoffe, Lager und Handel, Gemeinwesen, Herrschaft. Ein Klick (oder Taste 1–6) öffnet die Gruppe, nochmals dieselbe Taste wählt das nächste Gebäude darin. Neue Gebäude kommen dazu, sobald dein Ort sie braucht – ein Punkt markiert sie. Grün heisst: hier geht es; rot: Der Tooltip sagt, was fehlt. Wege entstehen von selbst – oder du baust sie mit Taste 0 (umstellen im Menü unter Einstellungen).',
    touchText: 'Die Gebäude sind in Gruppen geordnet: Wohnen, Nahrung, Rohstoffe, Lager und Handel, Gemeinwesen, Herrschaft. Tippen öffnet die Gruppe, nochmals tippen wählt das nächste Gebäude darin. Dann auf die Karte tippen: Die Vorschau erscheint; nochmals tippen oder ✓ baut, ✗ bricht ab. Neue Gebäude kommen dazu, sobald dein Ort sie braucht – ein Punkt markiert sie. Grün heisst: hier geht es; rot: Der Tooltip sagt, was fehlt. Wege entstehen von selbst – oder du baust sie selbst (umstellen im Menü unter Einstellungen).',
  },
  {
    target: ['#log'],
    title: 'Meldungen',
    text: 'Was im Ort geschieht – Ernte, Diebe, Brände, neue Gebäude – steht hier mit Datum. Ein Klick auf den Kopf klappt die Liste ein; dann zeigt er, wie viele Meldungen neu sind, und die neueste erscheint kurz darunter.',
    touchText: 'Was im Ort geschieht – Ernte, Diebe, Brände, neue Gebäude – steht hier mit Datum. Tippen auf den Kopf klappt die Liste ein; dann zeigt er, wie viele Meldungen neu sind, und die neueste erscheint kurz darunter.',
  },
  {
    target: ['#btn-back', '#minimap'],
    title: 'Regionskarte und Minikarte',
    text: 'Hier geht es zur Karte des ganzen Kantons (auch mit Esc). Dort klickst du auf andere Orte, um Burgrechte zu schliessen und Rechte zu erwerben – was schon erschwinglich ist, zeigt links die Liste „Herrschaft" und ein ! hinter dem Ortsnamen. Die Minikarte zeigt, wo du gerade bist.',
    touchText: 'Hier geht es zur Karte des ganzen Kantons. Dort tippst du auf andere Orte, um Burgrechte zu schliessen und Rechte zu erwerben – was schon erschwinglich ist, zeigt links die Liste „Herrschaft" und ein ! hinter dem Ortsnamen. Die Minikarte zeigt, wo du gerade bist.',
  },
  {
    target: ['#btn-menu', '#btn-help'],
    title: 'Menü und Hilfe',
    text: 'Im Menü speicherst du (das Spiel speichert auch selbst), beginnst neu oder änderst die Einstellungen – etwa die Grösse der Oberfläche. Die Hilfe (Taste H) listet alle Tasten und startet diesen Rundgang noch einmal.',
    touchText: 'Im Menü speicherst du (das Spiel speichert auch selbst), beginnst neu oder änderst die Einstellungen – etwa die Grösse der Oberfläche. Die Hilfe (?) erklärt die Bedienung und startet diesen Rundgang noch einmal.',
  },
  {
    title: 'Dein Ziel',
    text: [
      'Lass {ort} wachsen: Wohnhäuser, Höfe oder Fischer für Nahrung, Holzfäller für Bau- und Brennholz. Bring deine Leute gut durch die Winter.',
      'Mit einem Markt verdienst du Münzen. Schliesse Burgrechte mit den Nachbarorten und erwirb ihre Herrschaftsrechte, bis sie dir gehören – Ort um Ort. Eine Kanzlei erledigt das auf Wunsch selbst.',
      'Gewonnen hast du mit der Vorherrschaft: Halte 60 % des Kantons zwei Jahre lang (Städte zählen mehr als Dörfer) – oder besiege alle Rivalen und halte die Hauptorte. Wie weit du bist, steht oben in der Liste Herrschaft.',
      'Doch jeder neue Ort will regiert sein: Vögte kosten Geld, ferne und überlastete Orte werden unruhig und können sich lossagen. Wachse nicht schneller, als du verwalten kannst.',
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
