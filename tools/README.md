# tools/ – Kartendaten erzeugen

Das Spiel lädt nur die fertigen, kompakten Kartendateien unter `src/data/maps/`.
Die Skripte hier erzeugen sie.

| Datei | Zweck |
|---|---|
| `mapgen/placeholder-geo.js` | Handgestaltete Platzhalter-Geografie (Aare, Thunersee, Kander, Stockhornkette …) in LV95-Koordinaten |
| `mapgen/generate.js` | Generator: Quellmodell → Terrain-Klassifikation → Kartenformat (`src/map/format.js`) |
| `build-maps.mjs` | Node-Einstieg: schreibt alle Karten nach `src/data/maps/` |
| `build-maps.html` | Dasselbe im Browser (Download-Links + maschinenlesbare Ausgabe) |
| `build-maps-ohne-node.py` | Führt `build-maps.html` per Edge (headless) aus und schreibt die Dateien – für Rechner ohne Node |
| `raw/` | Rohdaten (z. B. swisstopo). **Nicht im Repo** (`.gitignore`). |

## Karten neu erzeugen

Mit Node:

```
node tools/build-maps.mjs
```

Ohne Node (lokaler Server muss laufen):

```
python -m http.server 8000
python tools/build-maps-ohne-node.py
```

## Gewässernetz

Jeder Fluss gibt mit `from` / `to` an, aus welchem See er kommt bzw. in welches Gewässer er mündet
(z. B. Aare `from: 'thunersee'`, Kander `to: 'aare'`). `checkHydrology()` prüft vor dem Erzeugen,
dass Anfangs- und Endpunkt wirklich im See (mit Sicherheitsabstand zum welligen Ufer) bzw. im
Flussbett liegen – sonst bricht der Build mit einer Fehlermeldung ab. So entstehen keine Lücken
zwischen Fluss und See, auch nicht auf den feinen Ortskarten.

## Später: echte swisstopo-Daten

Rohdaten (DHM25, swissTLM3D, Gemeindegrenzen) kommen nach `tools/raw/`. Ein neues Quellmodell
liefert dieselben Funktionen wie `createPlaceholderModel()` (`heightAt`, `waterAt`, `forestAt`,
`regionAt`); Klassifikation, Kodierung und Kartenformat bleiben gleich. Im Spiel muss dann
`attribution` auf „© swisstopo" lauten.
