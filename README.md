# Bernensis

Gemütliches Pixelart-Aufbauspiel im alten Kanton Bern um 1300. Browserspiel mit HTML5 Canvas
und Vanilla JavaScript (ES-Module), ohne Framework und ohne Build-Schritt.

## Lokal starten

Im Projektordner einen statischen Server starten – eine der beiden Varianten:

```
python -m http.server 8000
```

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
| Klick auf Bern, Thun oder Reutigen | Ortskarte öffnen |
| `1` – `6` oder Klick in der Bauleiste | Gebäude wählen (Wohnhaus, Hof, Holzfäller, Steinbruch, Markt, Kapelle) |
| `X`, `Entf` | Abreissen (halbe Baukosten zurück) |
| Linksklick | Bauen bzw. abreissen |
| Rechtsklick, `Esc` | Werkzeug abbrechen, sonst zurück zur Übersicht |
| Leertaste | Pause |
| `Pos1` | Auf den Ort zentrieren |
| `Strg` + `S` | Speichern (zusätzlich automatisch jede Minute und beim Schliessen) |
| `M` | Minikarte ein/aus |
| `H` | Hilfe |

Bis zur Startauswahl (M4) beginnt ein neues Spiel in Bern. Zum Ausprobieren der anderen Orte:
<http://localhost:8000/?ort=thun> bzw. `?ort=reutigen` – das startet dort ein neues Spiel und
überschreibt den gespeicherten Stand.

## Stand

- Meilenstein 1: Übersichtskarte und Ortskarten (Platzhalter-Geografie im endgültigen
  Kartenformat), Pixelart-Darstellung, Kamera, Tooltips.
- Meilenstein 2: Bauleiste mit Vorschau und Platzierungsregeln, Holz, Stein, Nahrung und Einwohner,
  Wochen-Ticks mit Produktion und Verbrauch, Bevölkerungswachstum, Speichern und Laden.

Planung und Eckdaten: [CLAUDE.md](CLAUDE.md). Kartendaten erzeugen: [tools/README.md](tools/README.md).
