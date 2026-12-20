# Bernensis – Pixelart-Aufbauspiel „Kanton Bern"

Gemütliches 2D-Aufbaustrategiespiel (Top-down, tile-basiert) im alten Kanton Bern ab 1300.
Inspiration Manor Lords, aber bewusst simpel: Wachstum und Atmosphäre statt Mikromanagement.

## Eckdaten

- **Startorte:** jeder Ort ist startbar; vorgeschlagen werden je Kanton drei, in Bern: Bern (leicht), Thun (mittel), Reutigen (schwer).
- **Ziel:** vom Dorf zur Region wachsen, danach die anderen Orte friedlich übernehmen, bis der ganze Kanton dem Spieler gehört.
- **Sprache:** alle Texte im Spiel auf Deutsch (Schweizer Rechtschreibung: „ss" statt „ß").
- **Plattform:** Desktop-Browser. Maus (Klick, Rechtsklick, Mausrad-Zoom, Kamera ziehen), Hover-Tooltips, Tastenkürzel. Seit 0.13.2 auch Tablet und Handy quer mit dem Finger: `src/ui/device.js` setzt auf `<html>` die Klassen `touch` (nach `(pointer: coarse)` und dem zuletzt benutzten Zeiger), `phone` (kurze Fensterseite unter 500 CSS-px; Oberfläche `PHONE_UI`, kompaktes CSS unter `html.phone`) und `portrait` (Hinweis „quer halten“), dazu `--vh` = 1 % der sichtbaren Höhe (auf Handys ist `100vh` höher als das Sichtbare: im CSS immer `var(--vh)` statt `vh`). Seit 0.13.4 „Vollbild“ (Fullscreen-API, Startfenster und Menü, nur Finger/Handy) und Web-App-Manifest `manifest.webmanifest` mit Symbolen in `icons/` (aus dem Berner Wappen erzeugt; einzige Bilddateien, nur für den Startbildschirm), `viewport-fit=cover` mit `env(safe-area-inset-*)`. Finger in `input.js`: ziehen, zwei Finger zoomen, Tippen → `onTap` in `main.js` (Vorschau, nochmals tippen oder ✓ baut, ✗ bricht ab; `#touchbar`); Tooltips per Antippen, Texte `TEXT.touchHints`/`touchHelpRows`, im Rundgang `touchText`.
- **Quellenangabe:** „© swisstopo" muss im Spiel sichtbar sein, sobald echte Daten verwendet werden.

### Später geplant – jetzt NICHT umsetzen, aber Architektur offenhalten
- Weitere Orte bzw. alle Gemeinden des Kantons.
- Die restliche Alte Eidgenossenschaft (13 Orte).
- Echte Topografie aus swisstopo-Daten (DHM25, swissTLM3D, Gemeindegrenzen).

→ Orte, Regionen und Karten sind deshalb **datengetrieben**: Ein neuer Ort ist ein Eintrag in `src/data/`, keine Code-Änderung.

## Technik

- HTML5 Canvas + Vanilla JavaScript (ES-Module), **kein Framework, kein Build-Schritt nötig**.
- Lokal: `python tools/serve.py` (statischer Server ohne Browser-Cache, Port 8000) oder `npx serve .`. Später GitHub Pages (statisch, daher ohne Build deploybar).
- Auf dem Entwicklungsrechner ist (Stand M1) kein Node installiert, Python schon. Karten deshalb mit `python tools/build-maps-ohne-node.py` (Edge headless, Server muss laufen) oder mit Node `node tools/build-maps.mjs` erzeugen – siehe `tools/README.md`.
- Erzeugte Karten (`src/data/maps/`) werden committet; nach Änderungen an `tools/mapgen/` oder `src/data/places.js` neu erzeugen.
- Pixelart: 16×16-Tiles, nur ganzzahlige Skalierung, `ctx.imageSmoothingEnabled = false`.
- Sprites im Code als Pixel-Arrays mit Paletten-Indizes (`src/render/sprites/`), keine externen Bilddateien. Eine einzige, begrenzte Palette in `src/render/palette.js`.
- Speichern/Laden über `localStorage` (Spielstand mit Versionsnummer, damit spätere Formate migriert werden können).

### Ordnerstruktur

```
index.html
src/
  main.js            Einstieg, Game-Loop
  core/              Zustand, Zeit/Ticks, Events, Speichern/Laden
  map/               Kartenmodell, Laden/Dekodieren der Tile-Daten, Abfragen (Terrain, Region)
  render/            Canvas-Renderer, Kamera, Palette, Sprites, Effekte (Rauch, Licht, Schnee)
  buildings/         Gebäudelogik, Platzierungsregeln, Produktion
  ui/                HUD, Tooltips, Menüs, Eingabe (Maus/Tastatur)
  story/             Story-Ereignisse und deren Auslösung
  audio/             Hintergrundmusik (Web Audio, Klänge im Code erzeugt)
  data/              NUR Daten: Orte, Gebäude, Texte, Terrain-Typen, Balancing
    maps/            Kompakte Kartendaten (generiert oder handgestaltet)
tools/               Node-Skripte zur Datenumwandlung (swisstopo → src/data/maps/)
  raw/               Rohdaten, NICHT im Repo (.gitignore)
```

Regel: **Spieldaten (Orte, Gebäude, Texte, Zahlen) gehören in `src/data/`, nicht in die Logik.**

## Karten

Strikt Top-down. Layout real wiedererkennbar (Aare, Thunersee, Kander, Stockhornkette, Mittelland).

Zwei Ebenen, beide im **selben Datenformat**:
1. **Übersichtskarte Kanton** (1 Tile ≈ 200 m): Gelände, Gewässer, Wald, Gemeindegebiete als Regionen, eigene vs. fremde Orte farblich markiert.
2. **Ortskarte pro Gemeinde** (1 Tile ≈ 20 m): detailliert und bebaubar, aus denselben Daten abgeleitet.

### Kartenformat (`src/data/maps/*.json`)

```jsonc
{
  "format": 1,
  "id": "kanton-bern",
  "level": "overview",            // "overview" | "local"
  "width": 200, "height": 200,    // in Tiles
  "metersPerTile": 200,
  "origin": { "crs": "LV95", "e": 2590000, "n": 1205000 }, // NW-Ecke; Platzhalter-Werte bis zum echten Import
  "terrainTypes": ["wiese", "wald", "fels", "fluss", "see", "hang", "gebirge"],
  "layers": {
    "terrain":   "<RLE- oder base64-kodierte Indizes in terrainTypes>",
    "elevation": "<optional, base64 Uint16, Meter>",
    "region":    "<Index in regions[], 0 = keine>",
    "road":      "<optional, Index in roads[], 0 = keine Strasse>"
  },
  "regions": [ { "id": "bern", "name": "Bern" }, { "id": "thun", "name": "Thun" } ],
  "roads":   [ { "id": "bern-thun", "name": "Landstrasse Bern–Thun" } ],
  "places":  [ { "id": "bern", "x": 60, "y": 40 } ]
}
```

Seit 0.8.0 umfasst die Berner Regionskarte den ganzen alten Kanton mit dem Jura (640 × 670 Tiles, 75 Orte). `convert.py` schreibt je Gebiet ein grobes Raster (100 m) und je Ort ein feines Fenster (20 m, `win/<ort>/`) für die Ortskarte; `model.local(id)` in `swisstopo-model.js` liefert es. Das Seeland steht vor der Juragewässerkorrektion (`LAKE_LEVELS`: Seen gut 2 m höher, St. Petersinsel als Insel; Aare ab Aarberg im alten Lauf; Grosses Moos als Terrain `sumpf`, nicht bebaubar). Edition 3.

Seit 0.6.0 entstehen die Karten aus echten swisstopo-Daten (swissALTIRegio, swissTLMRegio, swissBOUNDARIES3D): `tools/swisstopo/convert.py` (Python ohne Zusatzbibliotheken) wandelt die Rohdaten aus `tools/raw/download/` in Raster unter `tools/raw/model/`, `tools/mapgen/swisstopo-model.js` liefert daraus das Quellmodell für den Generator; die Platzhalterkarte bleibt mit `?quelle=platzhalter` bzw. `platzhalter` als Rückfall. Moderne Eingriffe werden für 1300 zurückgenommen (Kander vor dem Durchstich 1714 durchs Glütschbachtal zur Aare, keine Stauseen und Kanäle, Geröll erst ab 1000 m als Fels). Gemeinden ohne eigenen Ort fallen an den nächsten Ort; nennen mehrere Orte dieselbe Gemeinde (`gemeinde`, z. B. Glarus Nord/Süd seit 2011), wird sie nach Nähe geteilt. Seeflächen, die heute eigene Gemeinden sind („Zürichsee (ZH)"), teilt `swisstopo-model.js` Zelle für Zelle auf die nächsten Orte auf. Je Gebiet in `convert.py`: `marshes` (Sumpfebenen vor den Flusskorrektionen, z. B. Linthebene), `natural_lakes` (heute gestaute, aber natürliche Seen wie Lungern- und Klöntalersee bleiben See), `HISTORIC`/`HISTORIC_ADD` (Linth vor dem Escherkanal 1811, Rhein vor dem Fussacher Durchstich 1900 über Rheineck). Seit 0.14.0 auch Rhoneebene im Chablais, Orbeebene und Magadinoebene als Sumpf, Lago Bianco und Lago Ritom als natürliche Seen (`NATURAL_LAKES_SUED`), ohne Stockalperkanal (`DROP_NAMES`). Ändert sich die Karte grundlegend, `edition` im Manifest erhöhen – ältere Spielstände stellen ihre Orte dann neu auf (`rebuildTown`). Beides erzeugt exakt dieses Format. Gemeindegrenzen werden geglättet (`cleanRegions` in `generate.js`: keine Exklaven, keine schmalen Zungen). Flüsse müssen sichtbar in Seen bzw. andere Flüsse münden oder dort beginnen; der Generator prüft das (`from`/`to`, siehe `tools/README.md`). Landstrassen zwischen den Orten stehen als Daten in `src/data/roads.js` (Orte in Reihenfolge, dazwischen auch Wegpunkte `[e, n]` in LV95 für Passhöhen wie Julier, Bernina oder Simplon, sonst sucht der Generator den Weg aussen herum); der Generator legt sie auf der Übersicht durchs Gelände und führt sie auf den Ortskarten fein nach. Im Spiel zählen sie als Wege (Anschluss für Gebäude, Leute laufen darauf).

Wege: Standard ist automatisch (neue Gebäude erhalten einen Weg zum Netz). In den Einstellungen (Menü, `src/core/settings.js`, pro Browser) lassen sie sich auf „Selbst bauen" stellen: Werkzeug Weg (Taste 0, Route per `routePath` in `town.js`), Brücken kosten `PATHS.bridgeCost`; Betriebe ohne Anschluss ans Wegnetz (`b.linked`) arbeiten mit `PATHS.unlinkedFactor`. Dort auch die Grösse der Oberfläche (100–200 %, automatisch nach Fensterbreite).

Ortskarten zeigen einen Ortskern (Häuser, besondere Bauten, Wege), den `src/buildings/settlement.js` aus `settlement` in `src/data/places.js` erzeugt. Daraus und aus `start` (Einwohner, Vorräte, Betriebe) legt `src/buildings/town.js` beim Spielbeginn den Ort des Spielers an; Platzierungsregeln stehen als Daten in `src/data/buildings.js` (`needs`), geprüft in `src/buildings/placement.js`. Wege entstehen automatisch zum nächsten Weg (Flüsse auf Brücken), Höfe legen Äcker an. Heutige Gemeindegrenzen gelten als Näherung für die historischen; moderne Elemente (heutige Strassen, Siedlungen, Stauseen) werden ignoriert – historische Wege später z. B. aus dem IVS (Inventar historischer Verkehrswege). Rohdaten werden nie live geladen und nie committet.

### Kantone und Schweizer Karte (seit 0.7.0)

- **Kantone** als Daten in `src/data/cantons.js` (`CANTONS`: Name, BFS-Nummern, Wappen, Lage, `playable`). Halbkantone sind zusammengefasst (Unterwalden, Basel, Appenzell), der Kanton Jura (1979) gehört zu Bern (`bfs: [2, 26]`); wo es den Kanton 1300 nicht gab, trägt er das Wappen des Herrn (Waadt: Savoyen, Aargau: Habsburg, Jura: Fürstbistum Basel, St. Gallen: Abtei, Graubünden: Gotteshausbund).
- **Orte** tragen `canton` (ohne: Bern), ebenso Rivalen, Strassen, Aufträge und Ereignisse (`canton` oder `places`). `cantonOf`/`placesOf` in `places.js`. Der Kanton des Spielers folgt aus `playerPlaceId` – kein neues Spielstandformat. Sieg = alle Orte des eigenen Kantons.
- **Gebiete** in `tools/mapgen/areas.js` (`AREAS`: je spielbarem Kanton eine Regionskarte, `LAND`: die Schweiz mit 3 km je Tile, `level: "land"`). Manifest: `overviews: { kanton: datei }`, `land`, `local`; `overview` bleibt als Bern für ältere Stände.
- **Startbildschirm** zweistufig: zuerst der Kanton auf der Schweizer Karte (grosse Wappen, `drawCantons` in `renderer.js`: erst alle Wappen, dann die Namen, die bei Überschneidung auf eine freie Seite ihres Wappens ausweichen), dann der Ort auf dessen Regionskarte. Die Schweizer Karte legt `fitLand` (`main.js`) ganz neben das Startfenster, notfalls mit der halben Zoomstufe (`camera.small`, nur dort); passt sie nicht daneben, darf sie mit `camera.padLeft` rechts vom Fenster beginnen, damit auch Genf und Waadt ins Bild rücken; Kanton per Liste oder Klick auf die Karte, „Einstellungen" auch im Startfenster. Spielbar: Bern, Thurgau, seit 0.10.0 die Urschweiz (Uri, Schwyz, Unterwalden, Zug, Glarus) seit 0.11.0 Luzern und Zürich (die acht alten Orte), seit 0.12.0 Freiburg und Solothurn und seit 0.13.0 Basel, Schaffhausen und Appenzell (alle 13 alten Orte), seit 0.13.1 St. Gallen und seit 0.14.0 Aargau, Graubünden, Tessin, Waadt, Wallis, Neuenburg und Genf – damit alle 22 Kantone (`cantonsLater` bleibt für künftige Gebiete). **Kein Kanton bekommt mehr Orte als Bern (75)** – nur bekannte, historische Orte. **Jeder Ort ist startbar** (seit 0.8.0): Die Orte mit `suggested` stehen als Karten oben (Bern, Thun, Reutigen bzw. Frauenfeld, Arbon, Tobel), alle übrigen in einer Suchliste und per Klick auf die Karte. Fehlende Werte (Ortskern, Anfangsbestand, Schwierigkeit nach `kind`, Bergklima ab `alt` 700/900 m) setzt `PLACE_DEFAULTS` in `places.js`.
- **Rivalen in Bern** (seit 0.8.0): Kyburg, Savoyen, Habsburg, dazu Fürstbischof von Basel (Biel, Jura) und Grafen von Neuenburg-Nidau (Nidau, Erlach); `RIVALRY_EXTRA` gibt Bern einen Rivalen mehr.
- **Höhen** für Thurgau und die Schweiz aus dem swissALTIRegio-COG (`tools/swisstopo/cog.py`, nur die nötigen Kacheln, Cache in `tools/raw/download/cog/`).

## Spielmechanik (Version 1)

- **Ressourcen:** Bauholz, Brennholz, Stein, Nahrung, Einwohner; Lagerplatz begrenzt (Lagerhaus erweitert, Überschuss verdirbt). Münzen ab M5.
- **Gebäude:** Wohnhaus, Hof, Fischerhütte, Jagdhütte, Holzfäller (Bauholz/Brennholz pro Gebäude einstellbar), Steinbruch, Schäferei, Weberei, Lagerhaus, Markt, Kirche/Kapelle, Wachthaus, Feuerwache, Brunnen, Mühle, Bäckerei, Kanzlei (übernimmt selbst Orte, seit 0.8.3), Sennhütte und Säumerei (seit 0.10.0).
- **Bauleiste** (seit 0.9.0): Gruppen in `BUILD_GROUPS` (`buildings.js`, Taste 1–6 je Gruppe, nochmals = nächstes Gebäude), Untermenü über dem Knopf (`src/ui/buildbar.js`). Gebäude mit `unlock` (`built`, `level`, `population`, `stage`, `allies`, `fire` – eines genügt) erscheinen erst, wenn der Ort sie braucht; `src/core/unlocks.js` prüft wöchentlich, `state.unlocked` merkt sie, Meldung mit Grund (`TEXT.unlockWhy`). Ressourcen aus `LATE_RESOURCES` erscheinen im HUD erst mit ihrem Gebäude.
- **Meldungen** (seit 0.9.1): `hud.toast(text, cls)` schreibt ins Protokoll links oben (`#log`, einklappbar, Zustand in `localStorage` `bernensis.meldungen`, höchstens 40 Einträge, nicht im Spielstand).
- **Startbetriebe:** `start.buildings` plus `START_EXTRA` (`balance.js`, z. B. Jagdhütte, wo ein Markt steht); Platz zuerst bis 40, sonst bis 90 Felder vom Ortskern.
- **Ketten** (seit 0.9.0): Jagdhütte → Fleisch (Haus), Schäferei → Wolle → Weberei → Tuch (Bürgerhaus). Verbrauch je Person in `HOUSING_RULES`. Verarbeitung (`consumes`/`produces`) ruht je Gebäudetyp, wenn der Rohstoff fehlt.
- **Bergwirtschaft** (seit 0.10.0): Sennhütte (`sennerei`, Saison `alp`) macht Käse, der den Häusern das Fleisch ersetzt (Bedürfnis `fleisch` mit `resource: ['fleisch', 'kaese']`); Säumerei (`saumer: true`) bringt Zoll nach `SAUMER` (voll in `LANDSCAPES.pass`). Beide mit `unlock: { mountain: true }` (`isMountain` in `places.js`); Orte ab 900 m starten mit einer Sennhütte (`MOUNTAIN_CLIMATE`).
- **Einkauf am Markt** (seit 0.10.0): `TRADE.imports` – fehlen Brennholz, Nahrung oder Bauholz für einige Wochen, kauft der Markt mit `importMarkup` ein (`weekTrade`). Startbetriebe brauchen `START_MIN_EFF` Leistung, sonst greift `START_EXTRA.ifLacking` (z. B. Markt statt Holzfäller ohne Wald). Prüfwerkzeug: `tools/check-places.html` (`?kanton=`, `?ort=`, `?jahre=`) spielt jeden Startort ohne Eingriff durch.
- **Unterhalt** (`UPKEEP`): Gebäude verbrauchen wöchentlich einen Anteil ihrer Baukosten an Holz/Stein; fehlt er, arbeiten Betriebe mit `neglectFactor`.
- **Brände** (`FIRE` in `balance.js`, `src/buildings/fire.js`): Wahrscheinlichkeit nach Brandlast (Dächer, Bäckerei), Feuerwache (`fire.radius`) bzw. Brunnen löschen mit `stopChance`/`wellChance`, sonst Ausbreitung auf Nachbarn; Brandstätten in `state.fires` (Flammen und Rauch in `effects.drawFire`), Zähler `stats.fires`.
- **Verwaltung und Treue** (`ADMIN`, `LOYALTY`, `TAXES`; `src/core/governance.js`, wöchentlich nach dem Handel): Vögte kosten je übernommenem Ort, Kapazität `base` + je Kanzlei `perChancery`, Überlast senkt die Treue. Treue je Ort in `realm.loyalty` strebt einem Ziel zu (Entfernung, Abgaben, Überlast, Not, eigene Leute); darunter sinken die Erträge der Rechte (`yieldFactor`), unter `revolt` sagen sich Orte ohne Ortskarte los (an den nächsten Rivalen). Fest im Orts-Fenster, Abgaben in der Liste „Herrschaft". Burgrecht wird mit jedem eigenen Ort teurer (`BURGRECHT.perOwned`).
- **Diebe und Wachen:** Jede Woche versuchen es Diebe mit einer Wahrscheinlichkeit, die mit der Einwohnerzahl steigt, bei einer Vorratsstelle (Lagerhaus oder Wohnhaus, gewichtet nach Lagerplatz). Liegt sie im Umkreis einer Wache (Wachthaus, Wehrturm, Burg: `guards` in `buildings.js`), werden sie meist vertrieben, sonst fehlt ein Teil einer Ressource. Zahlen in `THEFT` (`balance.js`), Rechnung in `src/buildings/security.js`; die Abdeckung wird aus den Gebäudepositionen berechnet, nicht gespeichert. Ein Klick auf eine gebaute Wache oder Feuerwache zeigt ihren Wirkungskreis und die geschützten Gebäude (`rangeOf` in `main.js`, `drawRange` in `renderer.js`, seit 0.14.3).
- **Sehenswürdigkeiten** (seit 0.14.5): `settlement.sights` in `places.js` (`type`, `lv95` = echte Lage, optional `name`), Gebäude mit `sight: true` in `buildings.js` (nicht baubar, nicht abreissbar, `influence`, `info` mit Geschichte). `sightSpot` in `settlement.js` rückt die echte Lage zum Ortskern, bis sie am Rand des Ortes liegt (Richtung bleibt), `addMissingSights` in `town.js` stellt sie in älteren Spielständen auf. Bisher: Bärengraben in Bern (Vorgriff, erste Nachricht 1441 vor dem Käfigturm). Weitere Städte = neuer Eintrag plus Sprite.
- **Terrain:** Wiese, Wald, Fels, Fluss, See (+ Hang/Gebirge aus Höhendaten). Platzierungsregeln, z. B. Holzfäller nahe Wald, Steinbruch nahe Fels.
- **Jahreszeiten** (Wirtschaft seit M2): Höfe ernten vor allem im Spätsommer, im Winter nichts; Fischer fangen das ganze Jahr (im Winter etwas weniger); Brennholz zum Heizen steigt im Winter stark. Ortsklima in `places.js` (`climate`, z. B. Reutigen: härtere Winter). Tooltips sagen voraus, bis wann Nahrung und Brennholz reichen.
- **Bevölkerung** wächst bei freiem Wohnraum, Brennholz und genug Nahrung im Jahresmittel; bei Hunger oder Kälte ziehen Leute weg.
- **Wohnstufen** (seit 0.5.3): Hütte (5) → Haus (7) → Bürgerhaus (10). Bedürfnisse je Stufe als Daten in `src/data/housing.js` (`HOUSE_LEVELS`, `NEEDS`: Gebäude im Umkreis, Ressource im Lager, Wache); Auf-/Abstieg wöchentlich mit Wartezeit in `src/core/housing.js`, Stufe als `level` am Haus, Aussehen wechselt mit (Stroh → Schindeln → Ziegel). Höhere Stufen zahlen mehr Marktzoll und bringen Einfluss. In Städten (Ortskern `stadt` oder Stufe Stadt) werden die Wege um Bürgerhäuser gepflastert (`PAVING` in `housing.js`, Rechnung `src/buildings/paving.js`, nur Darstellung, seit 0.14.3); `pavedPainter` in `sprites/buildings.js` zeichnet ein Band mit Steinbild über 4 × 4 Felder, das zum Erdweg hin über drei Felder ausläuft (seit 0.14.4).
- **Brot:** Mühle am Fluss (`mills`: versorgt n Bäckereien) → Bäckerei (`consumes` Nahrung und Brennholz, `produces` Brot, `mill: true`). Bürgerhäuser verbrauchen Brot (`HOUSING_RULES.breadPerPerson`). Verarbeitung ruht, wenn die Rohstoffe fehlen. Spielstand-Version 5.
- **Einfluss:** Index aus Einwohnern, Gebäuden (besondere Bauten zählen mehr), vollendeten Jahren und Wintern ohne Not (`INFLUENCE` in `balance.js`). Grundlage, um in M5 Rechte anderer Orte zu erwerben.
- **Währung (beschlossen für M5):** Berner Pfennig als Münze, gerechnet in Pfund und Schilling (1 Pfund = 20 Schilling = 240 Pfennig). Einnahmen entstehen erst mit dem Handel am Markt; Rechte kosten Pfund, Einfluss entscheidet, wer überhaupt verkauft.
- **Stufen:** Dorf → Marktflecken → Stadt → Region. Bedingungen (Einwohner, Einfluss, Gebäudegruppen, eigene Orte) und Boni (Zuzug, Einfluss) in `STAGES` (`balance.js`), geprüft wöchentlich in `src/core/stages.js`; eine erreichte Stufe bleibt. Region braucht einen zweiten Ort (ab M5).
- **Spielweise** (Startbildschirm): Gemütlich / Normal / Rau – Faktoren auf Verbrauch, Diebe und Unglücks-Ereignisse in `DIFFICULTY` (`balance.js`), zusätzlich zur Schwierigkeit des Startorts.
- **Zeit:** 1 Tick = 1 Tag, 7 Tage = 1 Woche, 4 Wochen = 1 Monat; ein Jahr dauert bei 1× 12 Minuten; Geschwindigkeit Pause/1×/3×/8×. Spielbeginn im März. Alle Zahlen in `src/data/balance.js`, Gebäudewerte in `src/data/buildings.js`; die Rechnung in `src/core/economy.js`.
- **Spielstand:** `localStorage` (Schlüssel `bernensis.spielstand`) mit Versionsnummer; ändert sich das Format, `SAVE_VERSION` erhöhen und eine Umwandlung in `MIGRATIONS` (`src/core/save.js`) ergänzen.

### Übernahme: „Herrschaftsrechte erwerben" (Vorschlag)

Friedlich und historisch passend – Bern hat sein Territorium weitgehend durch Kauf, Pfand und Bündnisse erworben:
1. **Burgrecht schliessen** (Einfluss): Handel und Ansehen mit einem Ort aufbauen (Marktverbindung, Geschenke, Kapelle/Pilger). Ab genug Einfluss wird der Ort verbündet und zeigt seine Rechte.
2. **Rechte kaufen oder als Pfand nehmen:** Jeder fremde Ort hat 2–4 Rechte (z. B. Twing und Bann, Zehnt, Markt-/Zollrecht, Burg). Rechte kosten Münzen; alternativ leiht man dem verschuldeten Herrn Geld gegen ein Pfand – wird es nicht ausgelöst, fällt das Recht an den Spieler (Story-Ereignis).
3. **Übernahme:** Sind alle Rechte eines Ortes erworben, gehört er dem Spieler; seine Region färbt sich, seine Ortskarte wird bebaubar.

Umsetzung (seit M5):
- **Münzen** in `state.money` (Pfennig), angezeigt als Pfd/Sch/Pf (`TEXT.money`). Einnahmen wöchentlich in `src/core/realm.js` (`weekTrade`): Jeder Markt verkauft Überschuss über `TRADE.keepShare` des Lagers, dazu Marktzoll je Einwohner, Zoll aus verbündeten Orten und Erträge der Rechte. Ereignisse können `money` bringen oder kosten.
- **Rechte** als Daten in `src/data/rights.js` (Preis in Pfund, Erträge, Einfluss), je Ort `lord`, `rights`, `debt` in `places.js` (sonst `DEFAULT_RIGHTS` nach Art). Preise und Erträge mal `PLACE_SIZE`.
- **Burgrecht** (`BURGRECHT`): Einfluss nach Grösse und Entfernung zum nächsten eigenen Ort, plus Geschenk. Danach Rechte kaufen oder als **Pfand** nehmen (`PLEDGE`): Nach Ablauf löst der Herr mit `redeemChance` aus (Geld zurück), sonst fällt das Recht an den Spieler (Dialog). Pfänder lassen sich vorher ganz kaufen.
- **Übernahme**, wenn alle Rechte gekauft sind: Ort in `ownedPlaceIds`, Gebiet golden (Burgrecht: blau), Orte mit Ortskarte werden bebaubar (`state.towns[placeId]`, nur der bestehende Ortskern; ihre Einwohner kommen dazu). **Sieg**, wenn alle Orte dem Spieler gehören (`realm.won`), danach geht das Spiel weiter.
- **Rivalen** (seit 0.5.5) als Daten in `src/data/rivals.js` (`RIVALS` mit Stammorten und Kartenfarbe, `RIVALRY` je Spielweise: Anzahl und Tempo, `RIVAL_RULES`). Rechnung wöchentlich in `src/core/rivals.js` (aus `realmWeek`): Werben um den nächsten freien Ort, Burgrecht, alle `rightWeeks` ein Recht kaufen, Übernahme. Der Spieler gewinnt Orte zurück: Burgrecht × `contestFactor`, Rechte des Rivalen × `buyBackFactor`. Zustand in `realm.rivals`, `rivalOwned`, `rivalAllies`, `rivalRights`; beim Laden älterer Stände nach Spielweise angelegt (Spielstand-Version 7). Ohne Ort und Burgrecht ist ein Rivale **besiegt** (`checkDefeats` aus `checkTakeovers`, seit 0.8.4): Er fällt aus `realm.rivals`, steht in `realm.rivalsBeaten`, seine Rechte fallen an die Herren zurück, Ansehen `RIVAL_RULES.defeatInfluence`; Dialog nach dem Übernahme-Dialog (`takeoverBusy` in `main.js`).
- **Herrschaft im Überblick und Kanzlei** (seit 0.8.3): `realmOptions` in `src/core/chancery.js` listet alle nächsten Schritte im eigenen Kanton (Burgrecht, Recht kaufen, zurückkaufen, Pfand auslösen) mit Einfluss/Geld-Prüfung; daraus die Liste „Herrschaft" links (`src/ui/realm.js`), das „!" hinter erschwinglichen Orten auf der Regionskarte (`renderer.chances`) und eine wöchentliche Meldung bei neuen Möglichkeiten (nur ohne arbeitende Kanzlei). Gebäude **Kanzlei** (`chancery: true`, Gruppe Herrschaft, Taste 6): `chanceryWeek` erledigt je Kanzlei einen Schritt pro Woche (höchstens `CHANCERY.maxActions`, Orte bis `maxKm`), Einstellung Ruht/Vorsichtig/Eifrig in `state.realm.chancery` (Anteil der Kasse je Schritt), letzte Tat in `state.realm.chanceryLast`. Kein neues Spielstandformat.
- **Kantonsgrenze** auf der Regionskarte: dunkle Linie mit hellem Saum zwischen den Gemeinden und dem Gebiet ausserhalb (`map.outside()`: Fläche ohne Region am Kartenrand oder grösser als 60 Tiles; kleine Seen im Innern zählen nicht), auch am Kartenrand; das Aussen ist abgedunkelt, auch auf der Minikarte.
- **Mehrere Orte:** `state.towns = { placeId: town }`; Einwohner und Vorräte sind gemeinsam, Wirtschaft, Stufen und Ereignisse rechnen über alle Gebäude (`src/core/towns.js`), die Wach-Abdeckung je Ort. Orts-Fenster und Kantonsfärbung in `src/main.js` bzw. `renderer.js`/`minimap.js`.
- Spielstand-Version 4 (Umwandlung von 3: `town` → `towns`, Münzen, Herrschaft). Version 8 (0.9.0): Fleisch/Wolle/Tuch, `realm.loyalty`/`taxes`/`feasts`, `fires`, `unlocked`, `stats.fires`.
- **Sieg „Vorherrschaft"** (seit 0.10.0, `src/core/victory.js`, Zahlen in `VICTORY`): `VICTORY.share` des Kantons (nach `placeSize` gewichtet) `VICTORY.years` lang halten (`realm.dominance.since`, fällt der Anteil darunter, beginnt die Frist neu), oder alle Rivalen besiegt und die Hauptorte gehalten (`keyPlaces` in `cantons.js`, sonst Städte und Vorschläge), oder alle Orte. `realm.won` = Grund (`anteil`, `rivalen`, `alle`); Fortschritt oben in der Liste „Herrschaft". Spielstand-Version 9 (Käse).

## Startorte

- **Bern (leicht):** Aareschlaufe, viel Ackerland und Handel, hohe Ansprüche der Bevölkerung. 1191 (laut HLS mit Fragezeichen) von Herzog Berchtold V. von Zähringen gegründet; der Legende nach nach dem ersten erlegten Tier, einem Bären, benannt.
- **Thun (mittel):** Ausfluss der Aare aus dem Thunersee; Fischerei, Handel, Schloss bietet Schutz, Tor zum Oberland. Zähringer-Burg; 1218 an die Kyburger vererbt; 1322 Brudermord im Schloss (Eberhard II. an Hartmann II.); 1384 nach dem Burgdorferkrieg endgültig bernisch.
- **Reutigen (schwer):** Nordosthang der Stockhornkette nahe der Kander; viel Holz und Stein, wenig Ackerland, harte Winter. Um 1300 als „Rötingen" erwähnt; Herrschaft Strättligen, um 1308 an die von Burgistein. Marien-Wallfahrtskapelle (12. Jh., Wandmalereien 14.–15. Jh.) bringt Ansehen und Handel durch Pilger. Bubenberg und Schütz verkauften ihre Rechte an Bern (vor 1486 bzw. 1494). Wappen: goldenes „H" mit Kreuz auf Blau (von Hans Schütz).

- **Thurgau** (seit 0.7.0): **Frauenfeld (leicht)** – unter den Kyburgern gewachsen (Gründung unsicher), 1286 habsburgische Stadt, Schloss über der Murg, Wappen Löwe an der Kette (hält eine Frau; Siegel erst 1331). **Arbon (mittel)** – Römerkastell Arbor Felix, Burg des Bischofs von Konstanz, Fischerei, Markt und Landeplatz am Bodensee (Leinwand erst nach 1400), kaum Wald. **Tobel (schwer)** – Johanniter-Kommende, um 1226–1228 von den Grafen von Toggenburg gestiftet, am Jakobsweg; karges Hügelland, harte Winter. Rivalen: Bischof von Konstanz, Habsburg, Abt von St. Gallen.

Jeder Startort: Story-Einleitung (3–5 Sätze) + gelegentliche kleine Story-Ereignisse (Texte in `src/data/`).

Umsetzung (seit M4):
- **Startbildschirm** (`src/ui/screens.js`) über der Schweizer bzw. der Regionskarte: Kantonswahl, Ortswahl mit Schwierigkeit, Spielweise, Weiterspielen. Im Spiel öffnet „Neues Spiel" im Menü ihn wieder (mit „Zurück zum Spiel"). Testhilfe `?ort=thun` startet sofort ohne Einleitung.
- **Story-Daten** in `src/data/story.js`: `INTROS` (Einleitungen, für jeden Ort eine eigene, recherchiert nach HLS u. a.), `START_INFO`, `STAGE_TEXTS`, `EVENTS`. Ereignisse und Aufträge gelten für `places`, `canton` oder Landschaften `tags` (`LANDSCAPES` in `places.js`: see, berg, pass, seeland, jura, emmental, wein, kloster …; Prüfung `appliesTo`). Ein Ereignis hat Bedingungen (`when`: Monate, Jahr, Einwohner, freie Wohnplätze, Gebäude, Merker), Häufigkeit, Abklingzeit und Wahlmöglichkeiten mit Kosten und Folgen (Ressourcen fest oder anteilig, je Gebäude, Einwohner, Ansehen, Merker). Neue Ereignisse = neuer Eintrag, kein Code.
- **Aufträge und Bitten** (seit 0.5.4) als Daten in `src/data/quests.js` (`QUESTS`, `GIVERS`, `QUEST_RULES`): Auftraggeber, Bedingungen wie bei Ereignissen, Ziel (`deliver` per Knopf abgeben, `build`, `population`, `houses`), Frist, Lohn, Strafe. Angebot am Monatsanfang, wenn kein Ereignis kam; Fortschritt und Fristen wöchentlich in `src/story/quests.js`; Liste links unter dem HUD (`src/ui/quests.js`). Liefermengen und Geldlohn wachsen mit den Einwohnern. `state.quests`, Spielstand-Version 6. Testhilfe `bernensis.showQuest(id)`.
- **Auslösung** in `src/story/events.js`: am Monatsanfang mit `STORY.monthlyChance` (`balance.js`), mit Mindestabstand; Unglücke gewichtet nach Spielweise. Dialoge pausieren das Spiel. Ansehen aus Ereignissen zählt zum Einfluss.

## Grafik & Stimmung

Cozy: warme Erdtöne, Rauch aus Kaminen, abends gelb leuchtende Fenster. Winter: Schnee, kühles Blau – die Häuser leuchten trotzdem warm.

Umsetzung (seit M3):
- **Jahreszeiten-Aussehen** in `src/render/seasons.js`: Farbtausch nach der Schattierung (`look.remap`, z. B. Grün → Schnee), Laubbaum-Varianten (Blüten, Herbstlaub, kahl), Wachstumsstufen der drei Zelgen. Wechselt das Aussehen, werden Sprites neu erzeugt und die Chunks Bild für Bild neu gezeichnet. Karten ohne Bebauung (Regions-, Schweizer Karte) behalten beim Wechsel ihr Raster und ihre Chunks (`renderer.kept`); fehlende Chunks entstehen mit Zeitbudget, bis dahin steht ein Platzhalter (1 Pixel je Tile); höchstens `MAX_CHUNKS` bleiben gespeichert.
- **Schnee** liegt in den Monaten aus `SEASONAL.schnee` (`balance.js`) bzw. `climate.snow` des Ortes. Dächer und Höfe tragen beim Zeichnen eine Schneestufe (`PixelBuffer.set(…, snow)`), die nur im Winter greift.
- **Stimmung** in `src/render/effects.js`: Tageslicht als Multiplikationsfarbe (Tageslauf in Echtzeit, `DAY_CYCLE` in `balance.js`, unabhängig von den Tages-Ticks), Fensterlicht und Rauch an den Stellen, die `house()`/`hipRoof()` als Fenster bzw. Kamin vermerken, Schneefall in Schneemonaten. Ohne Brennholz bleiben die Kamine kalt.
- **Musik** (seit 0.5.6) in `src/audio/music.js`: eigene, ruhige Stücke im mittelalterlichen Stil, Klänge mit der Web Audio API erzeugt (Blockflöte, Laute als Karplus-Strong-Saite – auch als ganzer Akkord ab-/aufwärts geschlagen, `s`/`u` in `LUTE_PATTERNS` –, Bordun, Rahmentrommel, Schellentrommel als `schelle` in `DRUM_PATTERNS`, Hall), keine Audiodateien. Stücke als Daten in `src/data/music.js` (`PIECES`: Kirchentonart, Tempo, Melodie in Stufen, Akkorde je Takt, Form); Auswahl nach Stimmung (`MOODS`: Titel, Tag, Berg – tagsüber in Orten mit `isMountain` –, Abend, Winter; seit 0.14.2 zehn Stücke; Testhilfe `?musik=<id>` spielt ein Stück zuerst). Startet mit der ersten Eingabe (Browser-Regel), pausiert bei verstecktem Tab; Lautstärke in den Einstellungen bzw. Taste L.
- **Wappen** (seit 0.5.5) als Pixel-Schilde in `src/render/sprites/arms.js` (`ARMS`, 9×11), nach den Blasonierungen aus dem Wappenbuch des Kantons Bern bzw. Wikimedia Commons, vereinfacht; für 1300 die älteren Formen (Thun: schwarzer Stern, Reutigen: Hauszeichen des Hans Schütz). Gezeigt neben den Ortsnamen auf der Regionskarte, in der Leiste der Ortskarte und im Orts-Fenster, auch für die Rivalen. Orte ohne gesichertes Wappen bleiben ohne.
- **Leute** in `src/render/people.js` (reine Darstellung): Am Morgen gehen Bauern, Holzfäller, Fischer und Steinbrecher aus den Häusern zur Arbeit (Wegsuche `src/map/pathfind.js`), abends heim; tagsüber Spaziergänger zu Markt, Kirche und Nachbarn; nachts Nachtwächter mit Laternen im Umkreis der Wachen. Wie viele unterwegs sind, folgt Einwohnern, besetzten Arbeitsplätzen und Jahreszeit.

## Meilensteine

| # | Inhalt | Ergebnis |
|---|---|---|
| **M1** ✓ | Karte, Rendering, Kamera | Platzhalter-Übersichtskarte im finalen Datenformat (Aare, Thunersee, Kander, Stockhornkette, Wald, Regionen Bern/Thun/Reutigen), Palette + Terrain-Sprites, Kamera (ziehen, Mausrad-Zoom in ganzen Stufen, Tasten), Hover-Tooltip (Terrain, Region), Wechsel Übersicht ↔ Ortskarte per Klick auf einen Ort, Quellenangabe-Platz in der Ecke |
| **M2** ✓ | Gebäude & Ressourcen | Bauleiste, Platzierungsregeln mit Vorschau, Produktion/Verbrauch im Tick, Ressourcen-HUD, Wohnhäuser + Bevölkerungswachstum, Speichern/Laden (localStorage) |
| **M3** ✓ | Jahreszeiten & Stimmung | Tageszyklus, sichtbare Jahreszeiten (Schnee-Palette, Herbstlaub, reife Felder), Rauch, leuchtende Fenster am Abend – die Wirtschaft der Jahreszeiten steckt seit M2 drin |
| **M4** ✓ | Startauswahl & Story | Startbildschirm mit Ortswahl und Schwierigkeit, Story-Einleitungen, Ereignis-System mit ersten Ereignissen, Siedlungsstufen |
| **M5** ✓ | Übernahme | Münzen (Pfund/Schilling/Pfennig, Einnahmen aus Markthandel), Einfluss & Burgrecht, Rechte kaufen/verpfänden, Übernahme-Ablauf, Kantonsfärbung, Siegbedingung |
| **M6** ✓ | Echte Daten | Konverter swissALTIRegio/swissTLMRegio/swissBOUNDARIES3D → `src/data/maps/`, Landschaft um 1300, Ortslagen nach swissTLMRegio |
| **M7** ✓ | Eidgenossenschaft | Schweizer Karte mit Kantonswappen als Stufe über der Regionskarte, Kantonswahl, Kanton Thurgau (Frauenfeld, Arbon, Tobel) mit Rivalen, Strassen und Geschichten, geglättete Gemeindegrenzen |
| **M8** ✓ | Ganzer Kanton Bern | Kanton Bern mit Jura (75 Orte), Seeland vor der Juragewässerkorrektion mit Sumpf, jeder Ort startbar mit eigener Einleitung, Ereignisse nach Landschaft, neue Rivalen |
| **M9** ✓ | Spieltiefe | Vögte, Treue, Abgaben und Aufstände; Unterhalt; Fleisch, Wolle und Tuch; Brände und Feuerwache; Bauleiste mit Gruppen und Freischaltung |
| **M10** ✓ | Urschweiz | Uri, Schwyz, Unterwalden, Zug, Glarus (54 Orte) mit Rivalen, Wegen und Geschichten; Sieg durch Vorherrschaft; Sennhütte und Säumerei; Einkauf am Markt; Prüfwerkzeug für alle Startorte |
| **M11** ✓ | Die acht alten Orte | Luzern (29 Orte) und Zürich (38 Orte) mit Rivalen, Wegen und Geschichten; Sempachersee vor 1806, Wauwiler Moos; Seeflächen-Gemeinden nach Nähe auf die Uferorte verteilt |
| **M12** ✓ | Freiburg und Solothurn | Freiburg (34 Orte) und Solothurn (30 Orte) mit Rivalen, Wegen und Geschichten; Seeland vor der Juragewässerkorrektion, ohne Stauseen; alle Ortstexte gegen das HLS geprüft |
| **M13** ✓ | Die 13 alten Orte | Basel (35 Orte), Schaffhausen (22 Orte) und Appenzell (11 Orte) mit Rivalen, Wegen und Geschichten nach dem HLS; Orte, deren Namen erst nach 1400 belegt sind, bleiben weg ; 0.13.1: St. Gallen (44 Orte, mit Grabs) |
| **M14** ✓ | Die ganze Schweiz | Aargau (34 Orte), Graubünden (42), Tessin (29), Waadt (38), Wallis (34), Neuenburg (14) und Genf (10) mit Rivalen, Wegen über die Pässe und Geschichten nach dem HLS; Sumpf im Chablais, an der Orbe und in der Magadinoebene; alle 22 Kantone spielbar |
| später | Mehr Land | feinere Daten (swissALTI3D, swissTLM3D), weitere Gemeinden mit Ortskarte, historische Wege (IVS) |

## Arbeitsweise

- Kleine, sinnvolle Commits mit aussagekräftigen Messages; nach jedem Meilenstein pushen.
- Version in `src/data/version.js` (`0.<Meilenstein>.<Nachbesserung>`) bei jeder Ausgabe an Testerinnen und Tester erhöhen; Spielanleitung `anleitung.html` und Rundgang `src/data/tutorial.js` bei Änderungen an Bedienung oder Spielziel nachführen.
- Nach jedem Meilenstein kurz im Browser testen und beschreiben, wie man lokal startet.
- Rohe swisstopo-Daten niemals committen, nur die umgewandelten Karten.
- Geschichtliche Texte (Einleitungen, Herren, Ereignisse) nur aus selbst gelesenen Artikeln, zuerst dem HLS; Suchzusammenfassungen sind keine Quelle. HLS-Seiten einzeln und gedrosselt abrufen (mindestens 10 s Pause, bei Abweisung 1–4 Minuten warten und neu versuchen); was nicht belegt ist, weglassen oder als unsicher kennzeichnen.
