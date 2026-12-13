# tools/ – Kartendaten erzeugen

Das Spiel lädt nur die fertigen, kompakten Kartendateien unter `src/data/maps/`.
Die Skripte hier erzeugen sie.

| Datei | Zweck |
|---|---|
| `swisstopo/convert.py` | Rohdaten von swisstopo → Raster und Linien in `tools/raw/model/` (Python, ohne Zusatzbibliotheken) |
| `swisstopo/gpkg.py` | Kleiner GeoPackage-Leser (sqlite3 + WKB) für `convert.py` |
| `swisstopo/cog.py` | Liest Ausschnitte aus dem swissALTIRegio-COG (BigTIFF, LZW) per HTTP-Range und legt die Kacheln in `tools/raw/download/cog/` ab |
| `mapgen/areas.js` | Gebiete der Karten: je spielbarem Kanton eine Regionskarte (Ausschnitt, Beschriftungen, Hangschwellen), dazu die Schweizer Karte (`LAND`) |
| `mapgen/swisstopo-model.js` | Quellmodell aus `tools/raw/model/` für den Generator (Höhe, Gewässer, Wald, Fels, Gemeinden) |
| `mapgen/placeholder-geo.js` | Handgestaltete Platzhalter-Geografie (Aare, Thunersee, Kander, Stockhornkette …) in LV95-Koordinaten; liefert weiterhin die Beschriftungen |
| `mapgen/generate.js` | Generator: Quellmodell → Terrain-Klassifikation → Kartenformat (`src/map/format.js`) |
| `build-maps.mjs` | Node-Einstieg: schreibt alle Karten nach `src/data/maps/` |
| `build-maps.html` | Dasselbe im Browser (Download-Links + maschinenlesbare Ausgabe) |
| `build-maps-ohne-node.py` | Führt `build-maps.html` per Edge (headless) aus und schreibt die Dateien – für Rechner ohne Node |
| `raw/` | Rohdaten (z. B. swisstopo). **Nicht im Repo** (`.gitignore`). |

## Karten neu erzeugen

Die Karten entstehen aus echten swisstopo-Daten. Einmalig die Rohdaten nach `tools/raw/download/`
laden (nicht im Repo, siehe unten) und umwandeln (rund 40 s):

```
python -I -X utf8 tools/swisstopo/convert.py            # alle Gebiete
python -I -X utf8 tools/swisstopo/convert.py thurgau    # nur eines: bern | thurgau | schweiz
```

Jedes Gebiet landet in `tools/raw/model/<gebiet>/`: ein grobes Raster (100 m, für die Regionskarte,
Höhen aus der 80-m-Stufe des COG `swissaltiregio_2056_5728.tif`) und je Ort ein feines Fenster
(20 m, 3,8 km breit) unter `win/<ort>/` für seine Ortskarte. Die Fenster lesen ihre Höhen um Bern
und Thun aus den 10-m-Kacheln (`.xyz.zip`), sonst aus der 40-m-Stufe des COG (Frauenfeld, Arbon,
Tobel: 10 m). `cog.py` lädt nur die nötigen Kacheln (Bern mit Jura, Thurgau und Schweiz zusammen
rund 50 MB) und merkt sie sich. Region-Raster sind `region.u16` (mehr als 255 Gemeinden).

Dann die Karten erzeugen – mit Node:

```
node tools/build-maps.mjs
```

Ohne Node (lokaler Server muss laufen):

```
python tools/serve.py
python tools/build-maps-ohne-node.py
```

Ohne Rohdaten geht es mit der Platzhalterkarte: `node tools/build-maps.mjs platzhalter` bzw.
`tools/build-maps.html?quelle=platzhalter`.

## swisstopo-Daten

Quelle: https://data.geo.admin.ch (frei nutzbar, Quellenangabe „© swisstopo" – steht im Spiel
unten rechts). Ausschnitt Bern = Kanton mit Jura, LV95 E 2 552 000–2 680 000, N 1 128 000–1 262 000
(Regionskarte 640 × 670 Tiles à 200 m).

| Datensatz | Dateien | Wofür |
|---|---|---|
| swissALTIRegio | Kacheln `swissaltiregio_<E>-<N>_2056_5728.xyz.zip` (10-m-Raster) | Höhen, Hang, Fels, Gebirge |
| swissTLMRegio 2026 | `swisstlmregio_2026_2056.gpkg.zip` | Seen, Flüsse, Wald, Fels, Ortsnamen |
| swissBOUNDARIES3D 2026-01 | `swissboundaries3d_2026-01_2056_5728.gpkg.zip` | Gemeindegrenzen → Regionen |

`convert.py` legt daraus die Raster an (Höhe, Bodenbedeckung, Flüsse in ihrer Breite, Gemeinden)
und nimmt moderne Eingriffe zurück, damit die Landschaft um 1300 stimmt:

- **Kander:** Vor dem Kanderdurchstich (1714) floss sie nicht in den Thunersee, sondern durchs
  heutige Glütschbachtal und den Amletebach unterhalb von Uttigen in die Aare (`HISTORIC`).
- **Juragewässerkorrektion** (1868–1891): Bieler-, Neuenburger- und Murtensee liegen gut 2 m höher
  (`LAKE_LEVELS`, Flutung bis zur alten Höhe, je See in einem Kasten, damit sie getrennt bleiben) –
  die St. Petersinsel ist wieder eine Insel. Hagneck- und Nidau-Büren-Kanal entfallen; die Aare
  fliesst ab Aarberg im alten Lauf nach Meienried, die Zihl von Nidau dorthin. Das Grosse Moos und
  die Ebenen unter 438 m im Seeland werden **Sumpf** (`MARSH_BOX`, nicht an den Orten selbst).
- **Stauseen** (Wohlensee 1920 u. a.) entfallen; die Aare läuft dort auf der Seeachse.
- **Kanäle** wie der Schifffahrtkanal in Thun entfallen.
- **Geröll** zählt erst ab 1000 m als Fels, darunter sind es heutige Kiesgruben.

Gemeinden werden zu Regionen: Jeder Ort bekommt seine Gemeinde (Name bzw. `gemeinde` in
`places.js`), Gemeinden ohne eigenen Ort fallen an den nächsten Ort desselben Kantons.
Heutige Grenzen gelten als Näherung für die historischen. Danach glättet `cleanRegions`
(`generate.js`) die Grenzen: Mehrheitsfilter, schmale Zungen abschneiden (Öffnung), Exklaven an
die Nachbarn verteilen.

Auf der Schweizer Karte (3 km je Tile, `level: "land"`) sind die Regionen die Kantone aus
`src/data/cantons.js` (Halbkantone zusammengefasst); jeder bekommt einen Beschriftungspunkt
(`x`, `y`, `r`, `tiles`) im Innern, an dem das Spiel Wappen und Namen zeichnet.

**Neuer Kanton:** Eintrag in `src/data/cantons.js` (`playable: true`), Gebiet in
`tools/mapgen/areas.js` und `tools/swisstopo/convert.py` (Ausschnitt, Flüsse, Kantonsnummer),
Orte mit `canton` in `places.js`, Rivalen und Strassen mit `canton`; dann umwandeln und Karten
erzeugen.

Ändern sich die Karten grundlegend, `edition` im Manifest erhöhen (`generate.js`): Ältere
Spielstände stellen ihre Orte dann auf der neuen Karte neu auf (`rebuildTown` in `town.js`).

## Landstrassen

Die Verbindungen stehen in `src/data/roads.js` (Orte in Reihenfolge, wichtigste Strasse zuerst).
`tools/mapgen/roads.js` legt daraus ein zusammenhängendes Netz:

1. Jeder Abschnitt zwischen zwei Orten wird durchs Gelände gesucht (Wiesen bevorzugt). Vorhandene
   Strassen werden mitbenutzt, Felder direkt daneben sind teuer – so entstehen keine Parallelspuren.
   Flüsse werden nur auf geraden Brücken (waagrecht oder senkrecht) gequert, Seen umgangen.
2. Aufräumen: Behalten wird nur, was ein Abschnitt auf kürzestem Weg im Netz braucht; 2×2-Klumpen
   werden ausgedünnt, kleine Ringe aufgelöst und Sackgassen entfernt, die nicht an einem Ort oder
   am Kartenrand enden.
3. Auf den Ortskarten wird das Netz der Übersicht (als Ketten zwischen Orten und Abzweigungen)
   in 20-m-Auflösung gleich nachgeführt.

Ergebnis ist die Ebene `road` (Index in `roads[]`). Nach Änderungen an `roads.js` die Karten neu
erzeugen.

## Gewässernetz

Jeder Fluss gibt mit `from` / `to` an, aus welchem See er kommt bzw. in welches Gewässer er mündet
(z. B. Aare `from: 'thunersee'`, Kander `to: 'aare'`). `checkHydrology()` prüft vor dem Erzeugen,
dass Anfangs- und Endpunkt wirklich im See (mit Sicherheitsabstand zum welligen Ufer) bzw. im
Flussbett liegen – sonst bricht der Build mit einer Fehlermeldung ab. So entstehen keine Lücken
zwischen Fluss und See, auch nicht auf den feinen Ortskarten.

## Später

Feinere Daten (DHM25 bzw. swissALTI3D, swissTLM3D) für weitere Ortskarten, historische Wege aus
dem IVS statt der gesuchten Landstrassen.
