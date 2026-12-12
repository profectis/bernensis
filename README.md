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
| Rechtsklick, `Esc` | Zurück zur Übersicht |
| Leertaste | Auf den Ort zentrieren |
| `M` | Minikarte ein/aus |
| `H` | Hilfe |

## Stand

Meilenstein 1: Übersichtskarte und Ortskarten (Platzhalter-Geografie im endgültigen
Kartenformat), Pixelart-Darstellung, Kamera, Tooltips. Planung und Eckdaten: [CLAUDE.md](CLAUDE.md).
Kartendaten erzeugen: [tools/README.md](tools/README.md).
