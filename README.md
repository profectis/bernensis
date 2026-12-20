# Bernensis

Gemütliches Pixelart-Aufbauspiel im alten Kanton Bern um 1300. Browserspiel mit HTML5 Canvas
und Vanilla JavaScript (ES-Module), ohne Framework und ohne Build-Schritt.

## Lokal starten

Im Projektordner den Entwicklungsserver starten:

```
python tools/serve.py
```

Er funktioniert wie `python -m http.server 8000`, verbietet dem Browser aber das Zwischenspeichern –
sonst lädt er nach einem Update teils noch alte Programmteile. Alternativ mit Node:

```
npx serve -l 8000 .
```

Dann im Browser <http://localhost:8000> öffnen.
(Direkt per Doppelklick auf `index.html` geht es nicht: ES-Module brauchen einen Server.)

## Steuerung

| Eingabe | Wirkung |
|---|---|
| Linke/mittlere Maustaste ziehen, WASD, Pfeiltasten | Karte verschieben |
| Mausrad, `+` / `−` | Zoomen (ganzzahlige Stufen) |
| Klick auf einen Ort (Regionskarte) | Orts-Fenster: Burgrecht, Rechte kaufen oder als Pfand nehmen, Ortskarte öffnen; eigene Orte mit Ortskarte öffnen sich direkt |
| `1` – `6` oder Klick in der Bauleiste | Gebäudegruppe öffnen (Wohnen, Nahrung, Rohstoffe, Lager und Handel, Gemeinwesen, Herrschaft); dieselbe Taste nochmals wählt das nächste Gebäude der Gruppe |
| Klick auf ein eigenes Gebäude | Einzelheiten; beim Holzfäller Bauholz/Brennholz einstellen |
| `0` | Weg bauen (Klick auf Anfang, dann Ende; Brücken kosten Bauholz) |
| `X`, `Entf` | Abreissen (halbe Baukosten zurück), auch Wege |
| Linksklick | Bauen bzw. abreissen |
| Rechtsklick, `Esc` | Werkzeug abbrechen, sonst zurück zur Regionskarte |
| Leertaste | Pause |
| `Pos1` | Auf den Ort zentrieren |
| `Strg` + `S` | Speichern (zusätzlich automatisch jede Minute und beim Schliessen) |
| `M` | Minikarte: normal, klein, aus (auch im Menü unter Einstellungen) |
| `H` | Hilfe |

Testhilfe: <http://localhost:8000/?ort=thun> (bzw. `bern`, `reutigen`) startet sofort ein neues Spiel
dort, ohne Startbildschirm, und überschreibt den gespeicherten Stand.

## Stand

- Meilenstein 1: Regionskarte und Ortskarten (anfangs Platzhalter-Geografie im endgültigen
  Kartenformat), Pixelart-Darstellung, Kamera, Tooltips.
- Meilenstein 2: Bauleiste mit Vorschau und Platzierungsregeln, Bauholz, Brennholz, Stein, Nahrung
  und Einwohner, Lagerhäuser, Fischerhütten, Jahreszeiten mit Ernte im Spätsommer und Heizen im
  Winter, Vorrats-Prognose, Einfluss-Index, Bevölkerungswachstum, Speichern und Laden.
  Ein Spieljahr dauert bei normaler Geschwindigkeit 12 Minuten.
- Meilenstein 3: sichtbare Jahreszeiten – Blüten im Frühling, reifes Korn und Garben im Sommer,
  Herbstlaub, kahle Bäume, Schnee auf Wiesen, Dächern und Voralpen (in Reutigen länger),
  Schneefall; Tag und Nacht mit Abendrot und warm leuchtenden Fenstern, Rauch aus den Kaminen
  (im Winter stärker, ohne Brennholz keiner). Leute gehen tagsüber zur Arbeit auf Äcker, in den Wald
  und ans Ufer, nachts ziehen Nachtwächter mit Laternen durch die Gassen. Das Wachthaus schützt
  Vorräte in seiner Nähe vor Dieben. Landstrassen verbinden die Orte.
- Meilenstein 4: Startbildschirm mit Ortswahl (Bern leicht, Thun mittel, Reutigen schwer) und
  Spielweise (Gemütlich, Normal, Rau), Story-Einleitung je Ort, Ereignisse mit Entscheidungen
  (Händler, Pilger, Wölfe, Hagel, Zehnt, Bär im Bremgartenwald, Wallfahrt in Reutigen …),
  Aufträge und Bitten mit Frist und Lohn und Siedlungsstufen Dorf → Marktflecken → Stadt → Region
  (Bedingungen im Tooltip neben dem Titel).
- Seit 0.5.5/0.5.6: Rivalen (Kyburg, Savoyen, Habsburg) je nach Spielweise, Wappen der Orte und
  ruhige Hintergrundmusik mit Blockflöte, Laute, Bordun und Trommel (im Browser erzeugt, Taste L).
- Meilenstein 5: Münzen (Berner Pfennig, gerechnet in Pfund und Schilling) aus dem Markt – er
  verkauft Überschuss und erhebt Zoll. Mit Einfluss und einem Geschenk schliesst du ein Burgrecht mit
  einem fremden Ort, dann kaufst du seine Herrschaftsrechte (Twing und Bann, Zehnt, Markt- und
  Zollrecht, Burg, Kirchensatz, Fischenz, Holzrecht) oder nimmst sie als Pfand. Gehören dir alle
  Rechte, ist der Ort deiner: Sein Gebiet färbt sich golden, und seine Ortskarte wird bebaubar.
  Gehört dir der ganze Kanton, hast du gewonnen – und spielst weiter, so lange du willst.
- Meilenstein 6 (0.6.0): echte Landschaft aus swisstopo-Daten (Höhen, Seen, Flüsse, Wald, Fels,
  Gemeindegrenzen), für 1300 angepasst – die Kander fliesst wie vor dem Durchstich von 1714 zur Aare,
  der Wohlensee ist wieder Aare. Orte an ihrer echten Lage. Wie die Karten entstehen:
  [tools/README.md](tools/README.md). Kartengrundlage © swisstopo.
- Meilenstein 7 (0.7.0): Der Startbildschirm zeigt die Schweiz um 1300 mit den Wappen der Kantone
  (Halbkantone zusammengefasst, wo es den Kanton noch nicht gab, das Wappen des Herrn). Zuerst wählst
  du deinen Kanton, dann den Ort: Bern (Bern, Thun, Reutigen) oder neu Thurgau (Frauenfeld, Arbon,
  Tobel) mit eigenen Rivalen (Bischof von Konstanz, Habsburg, Abt von St. Gallen), Strassen und
  Geschichten. Gemeindegebiete ohne Exklaven und schmale Zungen.
- Meilenstein 8 (0.8.0): der ganze alte Kanton Bern mit dem Jura auf der Regionskarte, 75 statt 26 Orte
  (Seeland mit Biel, Ins, Lyss, Oberland mit Aarmühle, Brienz, Grindelwald, Jura mit Pruntrut,
  Delsberg …), neue Rivalen (Fürstbischof von Basel, Grafen von Neuenburg-Nidau). Seeland vor der
  Juragewässerkorrektion (höhere Seen, St. Petersinsel als Insel, Grosses Moos als Sumpf, Aare im
  alten Lauf). Jeder Ort ist startbar, mit eigener, recherchierter Einleitung und Ereignissen nach
  Landschaft (See, Gebirge, Moos, Jura, Emmental, Rebberge, Klöster).
- 0.8.3: Liste „Herrschaft" links (was du jetzt erwerben kannst, sonst das nächste Ziel), ! hinter
  erschwinglichen Orten auf der Regionskarte, Meldung bei neuen Möglichkeiten und die Kanzlei (Taste T),
  die umliegende Orte selbst per Burgrecht und Rechtekauf übernimmt.
- 0.8.4: Rivalen ohne Ort und Burgrecht sind besiegt (Meldung, Ansehen, ihre übrigen Rechte fallen an
  die Herren zurück); flüssiger Wechsel zurück auf die Regionskarte (Karte und Chunks bleiben
  gespeichert, Zeitbudget mit Platzhalter, schnellere Minikarte, begrenzter Schneefall).
- Meilenstein 9 (0.9.0), Spieltiefe – Wachstum kostet etwas: Vögte für jeden übernommenen Ort
  (wöchentliche Kosten, Verwaltung je Kanzlei), Treue der Orte mit Abgaben (milde, üblich, streng),
  Festen und Aufständen, Unterhalt der Gebäude aus Holz und Stein, teurere Burgrechte mit wachsendem
  Land. Neue Ketten: Jagdhütte → Fleisch für Häuser, Schäferei → Wolle → Weberei → Tuch für
  Bürgerhäuser. Brände und die Feuerwache mit Ledereimern. Bauleiste in sechs Gruppen (Tasten 1–6) mit
  Untermenü; Gebäude werden freigeschaltet, sobald der Ort sie braucht.
- 0.9.1: Meldungen als einklappbares Protokoll links statt über der Bauleiste; × schliesst das
  Orts-Fenster wieder; Neu-Punkt einzelner Gebäude verschwindet beim Überfahren; Startbetriebe werden
  auch weiter weg vom Ortskern platziert (Bern hatte keine Holzfäller), Orte mit Markt starten mit
  einer Jagdhütte.
- Meilenstein 10 (0.10.0), Urschweiz: Uri, Schwyz, Unterwalden, Zug und Glarus sind spielbar (54 Orte,
  je Kanton eine Regionskarte aus swisstopo-Daten, Rivalen wie Fraumünster, Einsiedeln, Engelberg,
  Hünenberg und Säckingen, Gotthardweg, Brünig, Pilgerweg; Linth vor der Linthkorrektion, Sumpf in der
  Linthebene). Neue Siegbedingung „Vorherrschaft": 60 % des Kantons zwei Jahre halten oder alle Rivalen
  besiegen und die Hauptorte halten. Bergwirtschaft: Sennhütte (Käse statt Fleisch) und Säumerei
  (Passzoll). Der Markt kauft Brennholz, Nahrung und Bauholz ein, wenn sie fehlen. Prüfwerkzeug
  `tools/check-places.html` spielt alle Startorte zwei Jahre durch.
- 0.10.1: Die Schweizer Karte passt auch bei 100 % Browsergrösse ganz neben das Startfenster (halbe
  Zoomstufe), die Kantone stehen dort zweispaltig ohne Scrollen und lassen sich auch per Klick auf die
  Karte wählen; die Einstellungen (Grösse der Oberfläche) sind schon im Startfenster erreichbar.
- Meilenstein 11 (0.11.0), die acht alten Orte: Luzern (29 Orte) und Zürich (38 Orte) sind spielbar, mit
  Regionskarten aus swisstopo-Daten (Sempachersee vor der Absenkung von 1806 mit Riedufer, Wauwiler Moos,
  Rhein ohne Stausee), Rivalen (Habsburg, Freiherren von Hasenburg, Stift Beromünster, Freiherren von
  Regensberg, Johanniter von Bubikon), Wegen, Einleitungen für jeden Ort und neuen Ereignissen. Seeflächen,
  die heute eine eigene Gemeinde bilden (Zürichsee, Bielersee), werden unter die Uferorte aufgeteilt.
- 0.11.1: Die Liste „Herrschaft“ zeigt „Deine Orte: x von y“; die frühere Zeile „Verwaltung: 8 von 10 Orten“
  heisst jetzt „Vögte“ (sie zählte die Vögte gegen die Kapazität der Verwaltung, nicht den Besitz). Alle
  Einleitungen und Herren in Luzern und Zürich sind gegen die HLS-Artikel geprüft und berichtigt.
- Meilenstein 12 (0.12.0), Freiburg und Solothurn: Freiburg (34 Orte) und Solothurn (30 Orte) sind spielbar,
  mit Karten vor der Juragewässerkorrektion (ohne Greyerzer- und Schiffenensee), Rivalen (Savoyen, Grafen von
  Greyerz, Bischof von Lausanne, Grafen von Frohburg, Buchegg und Thierstein), Wegen, Einleitungen und
  Ereignissen. Die Ortstexte aller Kantone sind jetzt gegen die gelesenen HLS-Artikel geprüft.
- Meilenstein 13 (0.13.0), Basel, Schaffhausen, Appenzell: Damit sind alle 13 alten Orte spielbar. Basel (35 Orte),
  Schaffhausen (22 Orte) und Appenzell (11 Orte) mit Karten, Rivalen (Fürstbischof von Basel, Grafen von Homberg und
  Thierstein; Bischof von Konstanz, Habsburg-Laufenburg, Hohenklingen; Abt von St. Gallen, Herren von Rosenberg),
  Wegen, Einleitungen und Ereignissen nach dem HLS. Glarus: Rivale Stift Schänis statt der 1288 ausgestorbenen Meier
  von Windegg. Die Kantonsliste im Startfenster ist kompakter.
- 0.13.1, St. Gallen: St. Gallen (44 Orte, darunter Grabs) ist spielbar, mit Karte (Rhein über Rheineck in den
  Bodensee, Linthebene als Sumpf), Rivalen (Abt von St. Gallen, Grafen von Toggenburg, Grafen von Werdenberg,
  Habsburg), Wegen, Einleitungen und Ereignissen nach dem HLS. Auf der Schweizer Karte verdecken die Wappen keine
  Kantonsnamen mehr.
- 0.13.2, Handy und Tablet: spielbar mit dem Finger (ziehen, mit zwei Fingern zoomen, tippen für Vorschau und
  Tooltip, nochmals tippen oder ✓ zum Bauen). Auf dem Handy quer ein kompaktes Layout (kleinere Oberfläche,
  Listen links eingeklappt, schmaleres Startfenster); hochkant bittet das Spiel, das Gerät zu drehen.
- 0.13.3: Auf echten Handys verdeckte die Adressleiste die Knöpfe im Startfenster und im Rundgang. Höhen richten
  sich jetzt nach dem sichtbaren Bereich, „Weiter" bzw. „Beginnen" bleibt unten stehen, der Text im Rundgang scrollt.
- 0.13.4: Mehr Platz auf dem Handy – „Vollbild" im Startfenster und im Menü (Android, Tablets) und als App auf den
  Startbildschirm (`manifest.webmanifest`, Symbole in `icons/`, Meta-Tags für das iPhone); Ränder für Notch und Kamera.
- 0.13.5: Schweizer Karte im Startfenster: Das Ausland ist jetzt rundum abgedunkelt (vorher nur im Nordwesten).
- Meilenstein 14 (0.14.0): Alle 22 Kantone sind spielbar. Neu: Aargau (34 Orte), Graubünden (42), Tessin (29),
  Waadt (38), Wallis (34), Neuenburg (14) und Genf (10), je mit Rivalen, Landstrassen, drei Ereignissen und eigener
  Einleitung für jeden Ort nach dem HLS. Rivalen: Habsburg, Habsburg-Laufenburg und Bischof von Konstanz im Aargau;
  Bischof von Chur, Freiherren von Vaz und Herren von Matsch in Rätien; Kommune Como, Domkapitel Mailand und Capitanei
  von Locarno im Tessin; Ludwig von Savoyen, Bischof von Lausanne und Herren von Grandson in der Waadt; Bischof von
  Sitten, Savoyen und Freiherren vom Turn im Wallis; Grafen von Neuenburg, Herren von Valangin und von Stäffis;
  Bischof von Genf, Savoyen und Faucigny. Karten für 1300: Rhoneebene im Chablais, Orbe- und Magadinoebene als Sumpf,
  kein Stockalperkanal, Neuenburgersee höher; Landstrassen führen über die Pässe (Wegpunkte in `roads.js`).
- 0.14.1: Vier neue Musikstücke: „Alpaufzug“, „Säumer am Pass“, „Auf dem Pilgerweg“ und „Abend am See“. In Bergorten
  spielt tagsüber eigene Bergmusik.
- 0.14.2: Neues Stück „Burgfest“: schnell und treibend, mit geschlagener Laute (ab- und aufwärts wie eine Gitarre)
  und Schellentrommel. Testhilfe `?musik=burgfest` spielt ein Stück zuerst.
- 0.14.3: In Städten werden die Gassen um Bürgerhäuser gepflastert und reichen bis an die Hauswand. Ein Klick auf
  eine gebaute Wache oder Feuerwache zeigt ihren Wirkungskreis und die geschützten Gebäude.
- 0.14.4: Pflaster schmaler (doppelte Wegbreite) mit durchgehendem Steinbild ohne Musterwechsel an den Feldgrenzen;
  zum Erdweg hin läuft es über drei Felder aus (erst Erde in den Fugen, dann weniger Steine).
  Startfenster: Die Schweizer Karte rückt auch Genf und Waadt neben das Fenster; lange Kartennamen verdrängen die
  Knöpfe oben rechts nicht mehr; „Weiterspielen" blieb manchmal auf der Schweizer Karte hängen (behoben).
- 0.14.5: Sehenswürdigkeiten: Bern hat seinen Bärengraben – westlich vor der Stadt, in der Richtung des ersten
  Grabens vor dem Käfigturm (erste Nachricht 1441, heute Bärenplatz). Ein bewusster Vorgriff; er steht fest,
  lässt sich nicht abreissen und bringt Einfluss. Ältere Spielstände erhalten ihn beim Laden.

Beim ersten Spiel im Browser führt ein kurzer Rundgang durch die Oberfläche (wiederholbar über die
Hilfe). Die Spielanleitung für Testerinnen und Tester liegt in [anleitung.html](anleitung.html); die
Version steht in `src/data/version.js` und wird auf dem Startbildschirm, im Menü und in der Hilfe angezeigt.

## Online stellen (GitHub Pages)

Das Spiel ist rein statisch. Auf GitHub unter **Settings → Pages** „Deploy from a branch", Branch `main`,
Ordner `/ (root)` wählen – danach läuft es unter `https://<konto>.github.io/bernensis/`, jeder Push auf
`main` ist nach ein, zwei Minuten online. Vor dem Weitergeben die Version in `src/data/version.js` erhöhen.

Planung und Eckdaten: [CLAUDE.md](CLAUDE.md). Kartendaten erzeugen: [tools/README.md](tools/README.md).
