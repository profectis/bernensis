"""swisstopo-Rohdaten → Quellmodelle für den Kartengenerator (tools/mapgen/swisstopo-model.js).

    python -I -X utf8 tools/swisstopo/convert.py            alle Gebiete
    python -I -X utf8 tools/swisstopo/convert.py thurgau    nur ein Gebiet (bern, thurgau, schweiz)

Liest aus tools/raw/download/ (nicht im Repo):
  swissaltiregio_*_2056_5728.xyz.zip          Höhenmodell, 10-m-Kacheln (Raum Bern–Thun)
  cog/                                        Ausschnitte aus swissaltiregio_2056_5728.tif (cog.py)
  swisstlmregio_2026_2056.gpkg.zip           Gewässer, Wald, Fels
  swissboundaries3d_2026-01_2056_5728.gpkg.zip  Gemeinde- und Kantonsgrenzen

Schreibt je Gebiet nach tools/raw/model/<gebiet>/ (ebenfalls nicht im Repo):
  elevation.u16   Höhe in Dezimetern (Little Endian)
  cover.u8        0 nichts, 1 Wald, 2 Fels/Geröll, 3 See, 5 Sumpf
  river.u8        Fluss (Index+1 in model.json → rivers), schon in Flussbreite gemalt
  region.u16      Gemeinde (Index+1 in model.json → gemeinden) bzw. Kantonsnummer
  model.json      Raster-Angaben, Flüsse als Linien, Gemeinden mit Mittelpunkt, Fenster
  win/<ort>/      dasselbe fein (20 m) um jeden Ort des Kantons – daraus entstehen die Ortskarten

Das Gesamtraster ist grob (100 m, reicht für die Regionskarte mit 200 m je Tile); die Orte
(src/data/places.js: localCenter bzw. lv95) bekommen feine Fenster. Höhen der Fenster: 10-m-Kacheln
im Raum Bern–Thun, sonst 40 m bzw. 10 m aus dem COG.

Rasterzellen: Mitte von Zelle (i, j) = (E0 + (i + 0.5)·CELL, N0 − (j + 0.5)·CELL).

Für das Jahr 1300 werden moderne Eingriffe zurückgenommen (HISTORIC, Stauseen, LAKE_LEVELS):
  Kanderdurchstich (1714): die Kander fliesst wieder durchs Glütschbachtal zur Aare.
  Juragewässerkorrektion (1868–1891): Seen gut 2 m höher (St. Petersinsel ist eine Insel), die Aare
    fliesst ab Aarberg im alten Lauf nach Meienried, die Zihl von Nidau dorthin; Grosses Moos = Sumpf.
  Wohlensee (Stausee 1920) und andere Stauseen: wieder Fluss, er läuft auf der Seeachse.
"""

import array
import json
import math
import os
import re
import sys
import time
import zipfile
from collections import deque

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gpkg import features, flatten  # noqa: E402
import cog  # noqa: E402

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
RAW = os.path.join(ROOT, 'tools', 'raw')
DOWNLOAD = os.path.join(RAW, 'download')
EXTRACT = os.path.join(RAW, 'extract')
MODEL = os.path.join(RAW, 'model')
PLACES_JS = os.path.join(ROOT, 'src', 'data', 'places.js')

# Flüsse: Name (nach HISTORIC) → Breite (m, geschätzt) und ob er auf der Regionskarte erscheint.
RIVERS_BERN = {
    'Aare': (70, True), 'La Sarine': (40, True), 'Saane': (40, True), 'Le Doubs': (35, True),
    'Kander': (35, True), 'Simme': (30, True), 'Emme': (30, True), 'Zihl': (25, True),
    'Sense': (22, True), 'Birs': (20, True), 'La Broye': (18, True), 'Lütschine': (16, True),
    'Weisse Lütschine': (12, True), 'Schwarze Lütschine': (12, True), 'La Suze': (12, True),
    'Zulg': (12, True), 'Schwarzwasser': (12, True), 'Entschlige': (12, True), 'Ilfis': (12, True),
    "L'Allaine": (10, True), 'La Sorne': (10, True), 'Gürbe': (10, True), 'Langete': (8, True),
    'Chiene': (10, False), 'Chirel': (8, False), 'Chise': (6, False), 'Rotache': (6, False),
    'Glütschbach': (6, False), 'Worble': (5, False), 'Lombach': (8, False), 'Önz': (6, False),
    'Lyssbach': (5, False), 'Gadmerwasser': (10, False), 'Urbachwasser': (8, False), 'Murg': (10, True),
}
RIVERS_THURGAU = {
    'Rhein': (110, True), 'Thur': (45, True), 'Sitter': (25, True), 'Murg': (12, True),
    'Lauche': (6, False), 'Lützelmurg': (6, False), 'Aach': (8, False),
}
RIVERS_URSCHWEIZ = {
    'Reuss': (45, True), 'Linth': (30, True), 'Sihl': (18, True), 'Muota': (16, True), 'Engelberger Aa': (14, True),
    'Sarner Aa': (14, True), 'Lorze': (12, True), 'Sernf': (12, True), 'Alp': (10, True), 'Schächen': (10, False),
    'Furkareuss': (9, False), 'Gotthardreuss': (7, False), 'Meienreuss': (7, False), 'Chärstelenbach': (8, False),
    'Steiner Aa': (8, False), 'Wägitaler Aa': (8, False), 'Minster': (7, False), 'Biber': (6, False),
    'Grosse Melchaa': (8, False), 'Isentalerbach': (6, False), 'Klön': (7, False),
}
# Sumpfebenen vor den Flusskorrektionen: (Rahmen minE, minN, maxE, maxN; bis zu dieser Höhe in m)
MARSH_LINTH = ((2709000, 1218000, 2727500, 1232000), 421)  # Linthebene vor der Linthkorrektion (1807–1823)
MARSH_REUSS = ((2688000, 1190500, 2692500, 1196000), 437)  # Reussdelta bei Flüelen und Seedorf
# Natürliche Seen, die heute gestaut sind (ein Punkt im See): bleiben See
NATURAL_LAKES = [(2655255, 1183545), (2714898, 1209465)]  # Lungernsee, Klöntalersee
NATURAL_LAKES_SUED = NATURAL_LAKES + [(2798509, 1142515), (2696025, 1155015)]  # Lago Bianco, Lago Ritom
RIVERS_LUZERN = {
    'Reuss': (45, True), 'Aare': (70, True), 'Emme': (30, True), 'Kleine Emme': (25, True), 'Waldemme': (14, True),
    'Wigger': (14, True), 'Suhre': (12, True), 'Lorze': (12, True), 'Luthern': (10, True), 'Entle': (10, False),
    'Wyna': (8, True), 'Fontanne': (8, False), 'Ron': (8, False),
    'Grosse Fontanne': (8, False), 'Grosse Entle': (8, False), 'Rümlig': (6, False), 'Engelberger Aa': (14, True),
    'Sarner Aa': (14, True), 'Sihl': (18, True), 'Bünz': (6, False), 'Jonen': (6, False), 'Pfaffnern': (6, False),
}
RIVERS_ZUERICH = {
    'Rhein': (110, True), 'Limmat': (50, True), 'Reuss': (45, True), 'Thur': (45, True), 'Linth': (30, True),
    'Töss': (20, True), 'Glatt': (18, True), 'Sihl': (18, True), 'Murg': (12, True), 'Lorze': (12, True),
    'Jona': (10, True), 'Eulach': (8, True), 'Reppisch': (8, False), 'Furtbach': (6, False), 'Kempt': (6, False),
    'Jonen': (6, False), 'Wägitaler Aa': (8, False), 'Wutach': (20, True),
    'Lauche': (6, False), 'Lützelmurg': (6, False),
}
# Luzern: Riedufer des Sempachersees (1806 um 1,8 m abgesenkt) und der Wauwilersee (um 1859 trockengelegt)
RIVERS_FREIBURG = {
    'La Sarine': (40, True), 'Saane': (40, True), 'Aare': (70, True), 'La Broye': (18, True), 'Sense': (22, True),
    'La Glâne': (12, True), 'Jaunbach': (10, True), 'Schwarzwasser': (12, True), 'Simme': (20, True),
    'La Trême': (8, False), 'La Gérine': (8, False), 'La Petite Glâne': (8, False),
    "L'Arbogne": (6, False), 'Bibere': (6, False), 'La Sionge': (6, False), 'Taverna': (6, False),
    'Galterenbach': (6, False), 'Zihl': (25, True),
}
RIVERS_SOLOTHURN = {
    'Aare': (70, True), 'Emme': (30, True), 'Birs': (20, True), 'Wigger': (14, True), 'Suhre': (12, True),
    'Dünnern': (10, True), 'La Sorne': (10, True), 'Lüssel': (8, False), 'Birsig': (8, False),
    'La Lucelle': (8, False), 'Lützel': (8, False), 'La Scheulte': (6, False), 'Limpach': (6, False),
    'Önz': (6, False), 'Zihl': (25, True),
}
RIVERS_BASEL = {
    'Rhein': (100, True), 'Birs': (20, True), 'Ergolz': (12, True), 'Birsig': (8, False), 'Wiese': (10, True),
    'Vordere Frenke': (6, False), 'Hintere Frenke': (6, False), 'Diegterbach': (5, False), 'Homburgerbach': (5, False),
    'Eibach': (5, False), 'Lützel': (8, False), 'La Lucelle': (8, False),
}
RIVERS_SCHAFFHAUSEN = {
    'Rhein': (90, True), 'Thur': (30, True), 'Töss': (15, True), 'Biber': (6, False), 'Durach': (6, False),
    'Wutach': (12, True),
}
RIVERS_APPENZELL = {
    'Sitter': (15, True), 'Urnäsch': (10, True), 'Goldach': (6, False), 'Rotbach': (6, False), 'Glatt': (6, False),
    'Necker': (8, False), 'Weissbach': (6, False),
}
RIVERS_STGALLEN = {
    'Rhein': (90, True), 'Thur': (30, True), 'Linth': (30, True), 'Sitter': (15, True), 'Seez': (10, True),
    'Tamina': (10, True), 'Necker': (8, False), 'Glatt': (6, False), 'Urnäsch': (8, False), 'Goldach': (6, False),
    'Steinach': (5, False), 'Saar': (6, False), 'Jona': (6, False), 'Murg': (6, False),
}
RIVERS_AARGAU = {
    'Rhein': (110, True), 'Aare': (80, True), 'Reuss': (50, True), 'Limmat': (45, True), 'Wigger': (12, True),
    'Suhre': (10, True), 'Wyna': (8, True), 'Bünz': (8, True), 'Aabach': (8, False), 'Sissle': (8, False),
    'Surb': (8, False), 'Ergolz': (10, False), 'Lorze': (12, False), 'Dünnern': (10, False), 'Reppisch': (6, False),
    'Jonen': (6, False), 'Uerke': (6, False), 'Möhlinbach': (6, False), 'Pfaffnern': (6, False), 'Rot': (8, False),
    'Langete': (8, False), 'Önz': (6, False), 'Luthern': (8, False), 'Glatt': (8, False), 'Töss': (10, False),
}
RIVERS_GRAUBUENDEN = {
    'Rhein': (70, True), 'Rein Anteriur': (35, True), 'Hinterrhein': (30, True), 'En': (35, True), 'Albula': (20, True),
    'Landquart': (20, True), 'Moesa': (18, True), 'Plessur': (14, True), 'Gelgia': (14, True), 'Landwasser': (14, True),
    'Poschiavino': (12, True), 'Maira': (14, True), 'Glogn': (12, True), 'Rom': (8, True), 'Averser Rhein': (10, False),
    'Rein da Medel': (10, False), 'Rein da Sumvitg': (8, False), 'Calancasca': (10, False), 'Rabiusa': (10, False),
    'Clemgia': (8, False), 'Flem': (6, False), 'Ticino': (30, True), 'Brenno': (18, False), 'Fiume Adda': (40, True),
    'Fiume Mera': (25, True), 'Ill': (30, True), 'Seez': (10, False), 'Tamina': (10, False), 'Linth': (30, True),
    'Trisanna': (10, False), 'Torrente Liro': (12, False),
}
RIVERS_TESSIN = {
    'Ticino': (45, True), 'Fiume Ticino': (50, True), 'Maggia': (30, True), 'Verzasca': (14, True), 'Brenno': (18, True),
    'Moesa': (18, True), 'Vedeggio': (10, True), 'Cassarate': (8, True), 'Breggia': (8, True), 'Melezza': (10, True),
    'Tresa': (14, True), 'Calancasca': (10, False), 'Isorno': (8, False), 'Bavona': (8, False), 'Morobbia': (8, False),
    'Brenno del Lucomagno': (8, False), 'Magliasina': (6, False), 'Rovana di Campo': (6, False), 'Fiume Toce': (40, True),
    'Reuss': (30, False), 'Hinterrhein': (25, False),
}
RIVERS_WAADT = {
    'Le Rhône': (100, True), 'La Sarine': (40, True), 'Le Doubs': (35, True), 'La Broye': (18, True), "L'Orbe": (14, True),
    'La Thièle': (18, True), 'Zihl': (25, True), 'La Venoge': (10, True), 'La Grande Eau': (12, True), "L'Areuse": (12, True),
    'La Glâne': (8, False), 'La Menthue': (8, False), 'Le Talent': (8, False), "L'Aubonne": (8, False),
    'La Versoix': (8, False), "L'Hongrin": (8, False), 'La Morges': (6, False), 'Le Nozon': (6, False),
    "L'Arnon": (6, False), 'La Dranse': (16, False), 'Aare': (60, True), 'Simme': (25, False), "L'Arve": (30, False),
}
RIVERS_WALLIS = {
    'Le Rhône': (70, True), 'Vispa': (16, True), 'Matter Vispa': (14, True), 'Saaser Vispa': (12, True),
    'La Dranse': (16, True), 'Dranse de Bagnes': (12, True), "Dranse d'Entremont": (12, True), 'La Navisence': (10, True),
    'La Borgne': (10, True), 'Lonza': (10, True), 'La Vièze': (8, False), 'Le Trient': (8, False), 'Turtmänna': (8, False),
    'Binna': (8, False), 'Saltina': (8, False), 'Massa': (10, False), 'Dala': (8, False), 'Dranse de Ferret': (8, False),
    'La Lizerne': (6, False), 'Goneri': (6, False), 'La Grande Eau': (12, True), 'Fiume Toce': (40, True),
    'Simme': (25, True), 'Kander': (30, True), 'La Sarine': (35, True), 'Aare': (50, True), "L'Arve": (30, True),
}
RIVERS_NEUENBURG = {
    'Le Doubs': (35, True), "L'Areuse": (14, True), 'La Thièle': (18, True), 'La Broye': (18, True), 'Zihl': (25, True),
    'Aare': (70, True), 'La Suze': (12, True), 'Le Seyon': (8, True), 'La Noiraigue': (6, False), 'Le Buttes': (6, False),
    'La Petite Glâne': (6, False), "L'Arnon": (6, False), "L'Arbogne": (6, False), 'Le Grand Bied': (5, False),
}
RIVERS_GENF = {
    'Le Rhône': (100, True), "L'Arve": (35, True), 'La Versoix': (8, True), "L'Allondon": (8, True), "L'Aire": (6, False),
    'La Seymaz': (6, False), "L'Hermance": (5, False), 'La Drize': (5, False), 'Le Foron': (6, False), 'La Laire': (6, False),
    'La Valserine': (10, False), 'La Menoge': (8, False), "L'Annaz": (5, False), 'Le Boiron de Nyon': (5, False),
}
MARSH_CHABLAIS = ((2555000, 1121000, 2566500, 1139000), 390)  # Rhoneebene zwischen Saint-Maurice und Genfersee
MARSH_ORBE = ((2528000, 1176000, 2541000, 1184500), 440)  # Orbeebene vor der Entwässerung
MARSH_MAGADINO = ((2707000, 1112000, 2720500, 1117500), 203)  # Magadinoebene vor der Ticinokorrektion (1888)
MARSH_SEMPACH = ((2649500, 1217500, 2660500, 1227500), 506)
MARSH_WAUWIL = ((2639500, 1221500, 2646000, 1227500), 503)
RIVERS_SCHWEIZ = {
    'Rhein': (150, True), 'Aare': (100, True), 'Le Rhône': (100, True), 'Reuss': (60, True),
    'Limmat': (50, True), 'Thur': (40, True), 'La Sarine': (40, True), 'Saane': (40, True),
    'Ticino': (50, True), 'En': (40, True), 'Linth': (35, True),
}

# Gebiete: Ausschnitt (NW e/n, SO e/n), Zellgrösse, Höhenquelle, Regionen, feine Fenster
AREAS = {
    # Ganzer Kanton Bern mit dem Jura (640 × 670 Tiles à 200 m)
    'bern': {
        'extent': (2552000, 1262000, 2680000, 1128000), 'cell': 100, 'dem': {'level': 2},
        'regions': 'gemeinden', 'kanton': [2, 26], 'rivers': RIVERS_BERN,
        'canton': 'bern', 'windows': {'xyz': (2588000, 1206000, 2628000, 1163000)},
        'historic': True,
    },
    # Ganzer Thurgau (340 × 200 Tiles à 200 m); um die drei Startorte 10-m-Höhen
    'thurgau': {
        'extent': (2690000, 1286000, 2758000, 1246000), 'cell': 100, 'dem': {'level': 2},
        'regions': 'gemeinden', 'kanton': [20], 'rivers': RIVERS_THURGAU,
        'canton': 'thurgau', 'windows': {'fine': ['frauenfeld', 'arbon', 'tobel']},
    },
    # Urschweiz (seit 0.10.0): je Kanton eine Regionskarte à 200 m, um die Startorte 10-m-Höhen
    'uri': {
        'extent': (2670000, 1209000, 2719000, 1150000), 'cell': 100, 'dem': {'level': 2},
        'regions': 'gemeinden', 'kanton': [4], 'rivers': RIVERS_URSCHWEIZ,
        'canton': 'uri', 'windows': {'fine': ['altdorf', 'silenen', 'andermatt']},
        'marshes': [MARSH_REUSS], 'natural_lakes': NATURAL_LAKES,
    },
    'schwyz': {
        'extent': (2669000, 1234000, 2722000, 1190000), 'cell': 100, 'dem': {'level': 2},
        'regions': 'gemeinden', 'kanton': [5], 'rivers': RIVERS_URSCHWEIZ,
        'canton': 'schwyz', 'windows': {'fine': ['schwyz', 'arth', 'muotathal']},
        'marshes': [MARSH_LINTH], 'natural_lakes': NATURAL_LAKES,
    },
    'unterwalden': {
        'extent': (2643000, 1211000, 2690000, 1175000), 'cell': 100, 'dem': {'level': 2},
        'regions': 'gemeinden', 'kanton': [6, 7], 'rivers': RIVERS_URSCHWEIZ,
        'canton': 'unterwalden', 'windows': {'fine': ['sarnen', 'stans', 'engelberg']},
        'natural_lakes': NATURAL_LAKES,
    },
    'zug': {
        'extent': (2669000, 1237000, 2699000, 1212000), 'cell': 100, 'dem': {'level': 2},
        'regions': 'gemeinden', 'kanton': [9], 'rivers': RIVERS_URSCHWEIZ,
        'canton': 'zug', 'windows': {'fine': ['zug', 'huenenberg', 'aegeri']},
        'natural_lakes': NATURAL_LAKES,
    },
    'glarus': {
        'extent': (2706000, 1230000, 2741000, 1180000), 'cell': 100, 'dem': {'level': 2},
        'regions': 'gemeinden', 'kanton': [8], 'rivers': RIVERS_URSCHWEIZ,
        'canton': 'glarus', 'windows': {'fine': ['glarus', 'naefels', 'elm']},
        'marshes': [MARSH_LINTH], 'natural_lakes': NATURAL_LAKES,
    },
    # Luzern und Zürich (seit 0.11.0)
    'luzern': {
        'extent': (2628000, 1240000, 2684000, 1178000), 'cell': 100, 'dem': {'level': 2},
        'regions': 'gemeinden', 'kanton': [3], 'rivers': RIVERS_LUZERN,
        'canton': 'luzern', 'windows': {'fine': ['luzern', 'sempach', 'entlebuch']},
        'marshes': [MARSH_SEMPACH, MARSH_WAUWIL], 'natural_lakes': NATURAL_LAKES,
    },
    'zuerich': {
        'extent': (2667000, 1286000, 2719000, 1222000), 'cell': 100, 'dem': {'level': 2},
        'regions': 'gemeinden', 'kanton': [1], 'rivers': RIVERS_ZUERICH,
        'canton': 'zuerich', 'windows': {'fine': ['zuerich', 'kyburg', 'fischenthal']},
        'marshes': [MARSH_LINTH], 'natural_lakes': NATURAL_LAKES,
    },
    # Freiburg und Solothurn (seit 0.12.0); vor der Juragewässerkorrektion wie Bern (historic)
    'freiburg': {
        'extent': (2544000, 1208000, 2598000, 1141000), 'cell': 100, 'dem': {'level': 2},
        'regions': 'gemeinden', 'kanton': [10], 'rivers': RIVERS_FREIBURG,
        'canton': 'freiburg', 'windows': {'fine': ['freiburg', 'murten', 'jaun']},
        'historic': True,
    },
    'solothurn': {
        'extent': (2590000, 1263000, 2646000, 1212000), 'cell': 100, 'dem': {'level': 2},
        'regions': 'gemeinden', 'kanton': [11], 'rivers': RIVERS_SOLOTHURN,
        'canton': 'solothurn', 'windows': {'fine': ['solothurn', 'olten', 'beinwil']},
        'historic': True,
    },
    # Basel, Schaffhausen, Appenzell (seit 0.13.0)
    'basel': {
        'extent': (2589000, 1274000, 2642000, 1241000), 'cell': 100, 'dem': {'level': 2},
        'regions': 'gemeinden', 'kanton': [12, 13], 'rivers': RIVERS_BASEL,
        'canton': 'basel', 'windows': {'fine': ['basel', 'liestal', 'langenbruck']},
    },
    'schaffhausen': {
        'extent': (2670000, 1298000, 2710000, 1265000), 'cell': 100, 'dem': {'level': 2},
        'regions': 'gemeinden', 'kanton': [14], 'rivers': RIVERS_SCHAFFHAUSEN,
        'canton': 'schaffhausen', 'windows': {'fine': ['schaffhausen', 'stein-am-rhein', 'merishausen']},
    },
    'appenzell': {
        'extent': (2730000, 1262000, 2768000, 1231000), 'cell': 100, 'dem': {'level': 2},
        'regions': 'gemeinden', 'kanton': [15, 16], 'rivers': RIVERS_APPENZELL,
        'canton': 'appenzell', 'windows': {'fine': ['appenzell', 'herisau', 'urnaesch']},
    },
    # St. Gallen (seit 0.13.1); Linthebene als Sumpf wie in Glarus
    'stgallen': {
        'extent': (2700000, 1270000, 2771000, 1191000), 'cell': 100, 'dem': {'level': 2},
        'regions': 'gemeinden', 'kanton': [17], 'rivers': RIVERS_STGALLEN,
        'canton': 'stgallen', 'windows': {'fine': ['st-gallen', 'rapperswil', 'grabs']},
        'marshes': [MARSH_LINTH], 'natural_lakes': NATURAL_LAKES,
    },
    # Die letzten Kantone (seit 0.14.0); Waadt und Neuenburg vor der Juragewässerkorrektion (historic)
    'aargau': {
        'extent': (2619000, 1276000, 2679000, 1219000), 'cell': 100, 'dem': {'level': 2},
        'regions': 'gemeinden', 'kanton': [19], 'rivers': RIVERS_AARGAU,
        'canton': 'aargau', 'windows': {'fine': ['baden', 'lenzburg', 'habsburg']},
        'natural_lakes': NATURAL_LAKES,
    },
    'graubuenden': {
        'extent': (2691000, 1217000, 2836000, 1112000), 'cell': 100, 'dem': {'level': 2},
        'regions': 'gemeinden', 'kanton': [18], 'rivers': RIVERS_GRAUBUENDEN,
        'canton': 'graubuenden', 'windows': {'fine': ['chur', 'disentis', 'davos']},
        'natural_lakes': NATURAL_LAKES_SUED,
    },
    'tessin': {
        'extent': (2670000, 1168000, 2735000, 1073000), 'cell': 100, 'dem': {'level': 2},
        'regions': 'gemeinden', 'kanton': [21], 'rivers': RIVERS_TESSIN,
        'canton': 'tessin', 'windows': {'fine': ['bellinzona', 'locarno', 'airolo']},
        'marshes': [MARSH_MAGADINO], 'natural_lakes': NATURAL_LAKES_SUED,
    },
    'waadt': {
        'extent': (2492000, 1206000, 2588000, 1113000), 'cell': 100, 'dem': {'level': 2},
        'regions': 'gemeinden', 'kanton': [22], 'rivers': RIVERS_WAADT,
        'canton': 'waadt', 'windows': {'fine': ['lausanne', 'moudon', 'chateau-doex']},
        'marshes': [MARSH_CHABLAIS, MARSH_ORBE], 'historic': True,
    },
    'wallis': {
        'extent': (2546000, 1170000, 2682000, 1076000), 'cell': 100, 'dem': {'level': 2},
        'regions': 'gemeinden', 'kanton': [23], 'rivers': RIVERS_WALLIS,
        'canton': 'wallis', 'windows': {'fine': ['sitten', 'st-maurice', 'zermatt']},
        'marshes': [MARSH_CHABLAIS], 'natural_lakes': NATURAL_LAKES_SUED,
    },
    'neuenburg': {
        'extent': (2521000, 1226000, 2576000, 1186000), 'cell': 100, 'dem': {'level': 2},
        'regions': 'gemeinden', 'kanton': [24], 'rivers': RIVERS_NEUENBURG,
        'canton': 'neuenburg', 'windows': {'fine': ['neuenburg', 'valangin', 'le-locle']},
        'historic': True,
    },
    'genf': {
        'extent': (2483000, 1138000, 2515000, 1107000), 'cell': 100, 'dem': {'level': 2},
        'regions': 'gemeinden', 'kanton': [25], 'rivers': RIVERS_GENF,
        'canton': 'genf', 'windows': {'fine': ['genf', 'hermance', 'jussy']},
    },
    # Schweizer Karte (120 × 76 Tiles à 3 km); Höhen 320 m
    'schweiz': {
        'extent': (2480000, 1300000, 2840000, 1072000), 'cell': 500, 'dem': {'level': 4},
        'regions': 'kantone', 'rivers': RIVERS_SCHWEIZ,
    },
}
WINDOW_CELL = 20
WINDOW_HALF = 1900  # Ortskarte 160 × 20 m = 3.2 km, dazu Rand für Hangneigung und Strassen

E0 = N0 = E1 = N1 = CELL = W = H = 0


def use_extent(e0, n0, e1, n1, cell):
    global E0, N0, E1, N1, CELL, W, H
    E0, N0, E1, N1, CELL = e0, n0, e1, n1, cell
    W = (E1 - E0) // CELL
    H = (N0 - N1) // CELL


TLM = 'swissTLMRegio_Product_LV95.gpkg'
BOUNDARIES = 'swissBOUNDARIES3D_1_5_LV95_LN02.gpkg'

# Moderne Eingriffe zurücknehmen (Stand um 1300). Regeln je Linie aus swissTLMRegio:
#   name, optional box (minE, minN, maxE, maxN: ganze Linie darin), drop / rename, drop_north_of, starts_near
HISTORIC = [
    # Kanderdurchstich 1714: Stollen und Delta in den Thunersee entfallen
    {'name': 'Kander', 'drop_north_of': 1172980},
    # Alter Kanderlauf: der untere Glütschbach (ab der Abzweigung) war die Kander
    {'name': 'Glütschbach', 'starts_near': (2614595, 1172689), 'rename': 'Kander'},
    # … und mündete unterhalb von Uttigen (heute Amletebach) in die Aare
    {'name': 'Amletebach', 'starts_near': (2610560, 1182077), 'rename': 'Kander'},
    # Juragewässerkorrektion: Hagneckkanal (Aarberg–Bielersee) entfällt …
    {'name': 'Aare', 'box': (2579000, 1209400, 2587400, 1212400), 'drop': True},
    # … die Aare fliesst im alten Lauf über Lyss und Busswil nach Meienried
    {'name': 'Alte Aare', 'rename': 'Aare'},
    # … und der Nidau-Büren-Kanal war die gewundene Zihl
    {'name': 'Aare', 'box': (2584000, 1218600, 2592990, 1222000), 'rename': 'Zihl'},
    {'name': 'Alte Zihl', 'rename': 'Zihl'},
    {'name': 'La Thielle', 'rename': 'Zihl'},
    # Linthkorrektion: der Escherkanal (1811, Mollis–Walensee) entfällt …
    {'name': 'Linth', 'box': (2723000, 1214300, 2727600, 1221000), 'keep_south_of': 1217500},
    # … der Linthkanal (1816) war die verwilderte alte Linth durch die Ebene zum Zürichsee
    {'name': 'Linthkanal', 'rename': 'Linth'},
    # Fussacher Durchstich (1900): der Rhein floss über Rheineck (heute Alter Rhein) in den Bodensee
    {'name': 'Rhein', 'box': (2766000, 1257700, 2770000, 1266000), 'drop': True},
    {'name': 'Alter Rhein', 'box': (2758000, 1257000, 2768000, 1268000), 'rename': 'Rhein'},
]
# Alte Läufe, die es heute nicht mehr gibt: die Linth floss von Näfels direkt nach Ziegelbrücke
HISTORIC_ADD = [
    {'name': 'Linth', 'line': [(2723932, 1217443), (2723700, 1218100), (2723300, 1218700), (2723150, 1219500),
                               (2723050, 1220300), (2723150, 1221000), (2723210, 1221490)]},
    # Rhein: vom heutigen Knie bei Au in den alten Lauf
    {'name': 'Rhein', 'line': [(2767448, 1257711), (2767083, 1258262)]},
]
# Moderne Kanäle, die es um 1300 nicht gab
DROP_NAMES = {'Schifffahrtkanal', 'Kanal', 'Unterwasserkanal', 'Lyssbachstollen', 'Grand Canal', 'Canal Stockalper'}

# Seespiegel vor der Juragewässerkorrektion (m ü. M.; heute rund 429 m): ein Punkt im See, Höhe und
# ein Rahmen, über den das Wasser nicht hinausgeht (sonst liefe es über die Zihl ins tiefere Aaretal)
LAKE_LEVELS = [
    # Die Kästen halten die Seen getrennt: Zihl- und Broyeebene dazwischen werden Sumpf, nicht See
    ((2578000, 1215000), 431.5, (2573500, 1207000, 2586300, 1222000)),  # Bielersee, bis Nidau
    ((2555000, 1195000), 432.1, (2525000, 1170000, 2567000, 1215000)),  # Neuenburgersee
    ((2573000, 1198000), 432.0, (2569500, 1192000, 2578500, 1204000)),  # Murtensee
]
# Sumpf: Seeland-Ebene unter MARSH_MAX_M (Grosses Moos, Aareebene bei Meienried), nicht an den Orten.
# Der Torfboden lag vor der Korrektion bis 2 m höher, darum gilt heute bis 438 m als damaliger Sumpf.
MARSH_BOX = (2560000, 1195000, 2598000, 1224000)
MARSH_MAX_M = 438
MARSH_FREE_M = 700

COVER = {'Wald': 1, 'Fels': 2, 'Geroell': 4}
LAKE = 3
SCREE = 4  # nur vorläufig: Geröll zählt erst ab SCREE_MIN_M als Fels, darunter sind es heutige Kiesgruben
MARSH = 5
SCREE_MIN_M = 1000


def log(*a):
    print(*a, flush=True)


def extract(zip_name, member):
    target = os.path.join(EXTRACT, member)
    if not os.path.exists(target):
        os.makedirs(EXTRACT, exist_ok=True)
        zipfile.ZipFile(os.path.join(DOWNLOAD, zip_name)).extract(member, EXTRACT)
    return target


def read_places(canton):
    """Orte eines Kantons aus src/data/places.js: id → Mitte der Ortskarte (localCenter, sonst lv95)."""
    text = open(PLACES_JS, encoding='utf-8').read()
    text = text[text.index('export const PLACES'):]
    starts = [m.start() for m in re.finditer(r"\{\s*\n?\s*id: '", text)]
    out = {}
    for k, s in enumerate(starts):
        block = text[s: starts[k + 1] if k + 1 < len(starts) else len(text)]
        pid = re.search(r"id: '([^']+)'", block).group(1)
        c = re.search(r"canton: '([^']+)'", block)
        if (c.group(1) if c else 'bern') != canton:
            continue
        lv = re.search(r'lv95: \[(\d+), (\d+)\]', block)
        lc = re.search(r'localCenter: \[(\d+), (\d+)\]', block)
        center = lc or lv
        if center:
            out[pid] = {'center': (int(center.group(1)), int(center.group(2))),
                        'lv95': (int(lv.group(1)), int(lv.group(2)))}
    return out


# ---------------------------------------------------------------------------
# Höhenmodell

def elevation_xyz(box):
    """10-m-Punkte im Ausschnitt `box` zu 20-m-Zellen mitteln (einmal, dann zwischengespeichert)."""
    e0, n0, e1, n1 = box
    cache = os.path.join(MODEL, f'xyz20_{e0}_{n0}_{e1}_{n1}.u16')
    w, h = (e1 - e0) // 20, (n0 - n1) // 20
    if os.path.exists(cache):
        out = array.array('H')
        with open(cache, 'rb') as f:
            out.fromfile(f, w * h)
        return out, w, h
    total = array.array('d', bytes(8 * w * h))
    count = array.array('H', bytes(2 * w * h))
    files = sorted(f for f in os.listdir(DOWNLOAD) if f.startswith('swissaltiregio_') and f.endswith('.xyz.zip'))
    for k, name in enumerate(files):
        z = zipfile.ZipFile(os.path.join(DOWNLOAD, name))
        data = z.read(z.namelist()[0]).split()
        # erste drei Tokens sind die Kopfzeile „x y z"
        for t in range(3, len(data) - 2, 3):
            x = int(data[t])
            y = int(data[t + 1])
            if x < e0 or x >= e1 or y >= n0 or y < n1:
                continue
            c = ((n0 - y) // 20) * w + (x - e0) // 20
            total[c] += float(data[t + 2])
            count[c] += 1
        log(f'  10-m-Höhen {k + 1}/{len(files)}: {name}')
    out = array.array('H', bytes(2 * w * h))
    for c in range(w * h):
        if count[c]:
            out[c] = int(round(total[c] / count[c] * 10))
    os.makedirs(MODEL, exist_ok=True)
    with open(cache, 'wb') as f:
        out.tofile(f)
    return out, w, h


def sample(grid, res, nw, e, n):
    """Bilinear zwischen den Pixelmitten eines Höhenrasters (None = keine Daten)."""
    fx = (e - nw[0]) / res - 0.5
    fy = (nw[1] - n) / res - 0.5
    i = min(max(int(math.floor(fx)), 0), len(grid[0]) - 2)
    j = min(max(int(math.floor(fy)), 0), len(grid) - 2)
    tx = min(max(fx - i, 0), 1)
    ty = min(max(fy - j, 0), 1)
    vals = ((grid[j][i], (1 - tx) * (1 - ty)), (grid[j][i + 1], tx * (1 - ty)),
            (grid[j + 1][i], (1 - tx) * ty), (grid[j + 1][i + 1], tx * ty))
    s = w = 0.0
    for v, k in vals:
        if v is not None:
            s += v * k
            w += k
    return s / w if w > 0 else None


def elevation_cog(level):
    out = array.array('H', bytes(2 * W * H))
    have = bytearray(W * H)
    pad = 2 * cog._index()[level]['res']
    grid, res, nw = cog.read_window(level, E0 - pad, N0 + pad, E1 + pad, N1 - pad)
    for j in range(H):
        n = N0 - (j + 0.5) * CELL
        for i in range(W):
            v = sample(grid, res, nw, E0 + (i + 0.5) * CELL, n)
            if v is not None:
                out[j * W + i] = int(round(max(v, 0) * 10))
                have[j * W + i] = 1
    fill_gaps(out, have)
    return out


def elevation_from_xyz(xyz):
    """Fenster aus dem 20-m-Raster der 10-m-Kacheln (gleiche Zellgrösse, nur ausschneiden)."""
    grid, w, h, (xe0, xn0) = xyz
    out = array.array('H', bytes(2 * W * H))
    di, dj = (E0 - xe0) // 20, (xn0 - N0) // 20
    for j in range(H):
        src = (j + dj) * w + di
        out[j * W: j * W + W] = grid[src: src + W]
    return out


def fill_gaps(out, have):
    missing = W * H - sum(have)
    if missing:
        # Lücken (fehlende Kacheln, Ausland) senkrecht aus der nächsten Zeile mit Daten auffüllen
        log(f'  Hinweis: {missing} Zellen ohne Höhe – aus der nächsten Zeile aufgefüllt')
        for i in range(W):
            col = [j for j in range(H) if have[j * W + i]]
            if not col:
                continue
            k = 0
            for j in range(H):
                if not have[j * W + i]:
                    while k + 1 < len(col) and abs(col[k + 1] - j) <= abs(col[k] - j):
                        k += 1
                    out[j * W + i] = out[col[k] * W + i]


# ---------------------------------------------------------------------------
# Rasterisieren

def bbox_of(rings):
    es = [p[0] for r in rings for p in r]
    ns = [p[1] for r in rings for p in r]
    return (min(es), min(ns), max(es), max(ns))


def overlaps(b):
    return b[2] >= E0 and b[0] <= E1 and b[3] >= N1 and b[1] <= N0


def fill_polygon(raster, rings, value, only_empty=False):
    """Polygon (mit Löchern, gerade-ungerade-Regel) in das Raster malen (Zellmittelpunkte)."""
    edges = []
    for ring in rings:
        for a, b in zip(ring, ring[1:] + ring[:1]):
            if a[1] != b[1]:
                edges.append((a[0], a[1], b[0], b[1]))
    if not edges:
        return
    ns = [p[1] for r in rings for p in r]
    j0 = max(0, int((N0 - max(ns)) // CELL))
    j1 = min(H - 1, int((N0 - min(ns)) // CELL))
    for j in range(j0, j1 + 1):
        n = N0 - (j + 0.5) * CELL
        xs = []
        for (ae, an, be, bn) in edges:
            if (an <= n) != (bn <= n):
                xs.append(ae + (n - an) * (be - ae) / (bn - an))
        xs.sort()
        row = j * W
        for k in range(0, len(xs) - 1, 2):
            i0 = max(0, math.ceil((xs[k] - E0) / CELL - 0.5))
            i1 = min(W - 1, math.floor((xs[k + 1] - E0) / CELL - 0.5))
            for i in range(i0, i1 + 1):
                if not only_empty or not raster[row + i]:
                    raster[row + i] = value


def paint_line(raster, line, half, value):
    """Fluss in seiner Breite malen: alle Zellen, deren Mitte näher als `half` an der Linie liegt."""
    for (ae, an), (be, bn) in zip(line, line[1:]):
        de, dn = be - ae, bn - an
        ll = de * de + dn * dn
        i0 = max(0, int((min(ae, be) - half - E0) // CELL))
        i1 = min(W - 1, int((max(ae, be) + half - E0) // CELL))
        j0 = max(0, int((N0 - max(an, bn) - half) // CELL))
        j1 = min(H - 1, int((N0 - min(an, bn) + half) // CELL))
        for j in range(j0, j1 + 1):
            n = N0 - (j + 0.5) * CELL
            for i in range(i0, i1 + 1):
                e = E0 + (i + 0.5) * CELL
                t = 0 if ll == 0 else max(0, min(1, ((e - ae) * de + (n - an) * dn) / ll))
                if math.hypot(e - (ae + t * de), n - (an + t * dn)) < half:
                    raster[j * W + i] = value


def simplify(pts, tol):
    """Douglas-Peucker."""
    if len(pts) < 3:
        return pts
    keep = [False] * len(pts)
    keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        (ae, an), (be, bn) = pts[a], pts[b]
        de, dn = be - ae, bn - an
        ll = math.hypot(de, dn) or 1
        best, idx = 0, None
        for k in range(a + 1, b):
            d = abs(de * (pts[k][1] - an) - dn * (pts[k][0] - ae)) / ll
            if d > best:
                best, idx = d, k
        if idx is not None and best > tol:
            keep[idx] = True
            stack += [(a, idx), (idx, b)]
    return [p for p, k in zip(pts, keep) if k]


def dist_to_line(p, line):
    best = math.inf
    for (ae, an), (be, bn) in zip(line, line[1:]):
        de, dn = be - ae, bn - an
        ll = de * de + dn * dn
        t = 0 if ll == 0 else max(0, min(1, ((p[0] - ae) * de + (p[1] - an) * dn) / ll))
        best = min(best, math.hypot(p[0] - (ae + t * de), p[1] - (an + t * dn)))
    return best


def point_in_rings(rings, e, n):
    inside = False
    for ring in rings:
        for (ae, an), (be, bn) in zip(ring, ring[1:] + ring[:1]):
            if (an > n) != (bn > n) and e < ae + (n - an) * (be - ae) / (bn - an):
                inside = not inside
    return inside


def clip_line(line, pad=500):
    """Teile einer Linie innerhalb des Ausschnitts (mit kleinem Rand)."""
    out, cur = [], []
    for p in line:
        if E0 - pad <= p[0] <= E1 + pad and N1 - pad <= p[1] <= N0 + pad:
            cur.append(p)
        else:
            if len(cur) > 1:
                out.append(cur)
            cur = []
    if len(cur) > 1:
        out.append(cur)
    return out


def historic_name(name, line):
    """Name einer Linie für 1300 (None = gab es nicht)."""
    if name in DROP_NAMES:
        return None
    nm = name
    for rule in HISTORIC:
        if rule['name'] != name:
            continue
        if 'keep_south_of' in rule:
            b = rule['box']
            if all(b[0] <= p[0] <= b[2] and b[1] <= p[1] <= b[3] for p in line):
                kept = [p for p in line if p[1] < rule['keep_south_of']]
                if len(kept) < 2:
                    return None
                line[:] = kept
        elif 'box' in rule:
            b = rule['box']
            if not all(b[0] <= p[0] <= b[2] and b[1] <= p[1] <= b[3] for p in line):
                continue
            if rule.get('drop'):
                return None
            nm = rule['rename']
        elif 'drop_north_of' in rule:
            if max(p[1] for p in line) > rule['drop_north_of']:
                return None
        elif 'starts_near' in rule:
            if math.dist(line[0], rule['starts_near']) < 50:
                nm = rule['rename']
        else:
            nm = rule['rename']
    return nm


# ---------------------------------------------------------------------------
# Quelldaten eines Gebiets (einmal lesen, dann für Gesamtraster und Fenster rastern)

def load_sources(area):
    tlm = extract('swisstlmregio_2026_2056.gpkg.zip', TLM)
    bnd = extract('swissboundaries3d_2026-01_2056_5728.gpkg.zip', BOUNDARIES)
    bbox = (E0, N1, E1, N0)
    src = {'cover': [], 'lakes': [], 'rivers': [], 'regions': [], 'region_polys': []}
    for a, g in features(tlm, 'tlmregio_landcover_landcover', ['objval'], bbox):
        v = COVER.get(a['objval'])
        if v:
            for poly in flatten(g, 'polygon'):
                src['cover'].append((v, poly, bbox_of(poly)))
    reservoirs = []
    for a, g in features(tlm, 'tlmregio_hydrography_lake', ['objval'], bbox):
        for poly in flatten(g, 'polygon'):
            natural = any(point_in_rings(poly, *pt) for pt in area.get('natural_lakes', []))
            if a['objval'] == 'Stausee' and not natural:
                reservoirs.append(poly)  # um 1300 gab es keine Stauseen
            else:
                src['lakes'].append((poly, bbox_of(poly)))
    RIVERS = area['rivers']
    for a, g in features(tlm, 'tlmregio_hydrography_flowingwater', ['namn', 'objval'], bbox):
        for line in flatten(g, 'line'):
            line = [p[:2] for p in line]
            if a['objval'] == 'Seeachse':
                # Seeachse nur in (heutigen) Stauseen: dort floss der Fluss
                # (Anfang, Mitte oder Ende im Stausee: auch das kurze Stück an der Staumauer)
                pts = (line[0], line[len(line) // 2], line[-1])
                if not any(point_in_rings(r, pt[0], pt[1]) for r in reservoirs for pt in pts):
                    continue
            nm = historic_name(a['namn'], line)
            if nm is None or nm not in RIVERS:
                continue
            for part in clip_line(line):
                src['rivers'].append({'name': nm, 'line': part})
    for add in HISTORIC_ADD:
        if add['name'] in RIVERS:
            for part in clip_line([tuple(p) for p in add['line']]):
                src['rivers'].append({'name': add['name'], 'line': part})
    table, cols = (('tlm_hoheitsgebiet', ['name', 'kantonsnummer']) if area['regions'] == 'gemeinden'
                   else ('tlm_kantonsgebiet', ['name', 'kantonsnummer']))
    for a, g in features(bnd, table, cols, bbox):
        polys = flatten(g, 'polygon')
        if not polys:
            continue
        idx = len(src['regions']) + 1 if area['regions'] == 'gemeinden' else a['kantonsnummer']
        se = sn = sa = 0.0
        for poly in polys:
            ring = poly[0]
            ar = ce = cn = 0.0
            for (ae, an), (be, bn) in zip(ring, ring[1:] + ring[:1]):
                cr = ae * bn - be * an
                ar += cr
                ce += (ae + be) * cr
                cn += (an + bn) * cr
            if ar:
                se += ce / 3
                sn += cn / 3
                sa += ar
            src['region_polys'].append((idx, poly, bbox_of(poly)))
        src['regions'].append({
            'name': a['name'],
            'kanton': a['kantonsnummer'],
            'lv95': [round(se / sa), round(sn / sa)] if sa else None,
        })
    return src


def rasterize(area, src, elev, places, out_dir, report=False):
    """Bodenbedeckung, Flüsse und Regionen für den aktuellen Ausschnitt; schreibt alles nach out_dir."""
    os.makedirs(out_dir, exist_ok=True)
    RIVERS = area['rivers']
    with open(os.path.join(out_dir, 'elevation.u16'), 'wb') as f:
        elev.tofile(f)

    cover = bytearray(W * H)
    for v, poly, b in src['cover']:
        if overlaps(b):
            fill_polygon(cover, poly, v)
    for c in range(W * H):
        if cover[c] == SCREE:
            cover[c] = 2 if elev[c] >= SCREE_MIN_M * 10 else 0
    lake_id = bytearray(W * H)
    lakes = [(k, poly) for k, (poly, b) in enumerate(src['lakes']) if overlaps(b)]
    for k, poly in lakes:
        fill_polygon(cover, poly, LAKE)
        fill_polygon(lake_id, poly, 1 + k % 250)

    if area.get('historic'):
        # Seen vor der Juragewässerkorrektion: tiefer liegende Zellen am Ufer gehören zum See
        for point, level, (be0, bn0, be1, bn1) in LAKE_LEVELS:
            lake = next((k for k, (poly, b) in enumerate(src['lakes']) if point_in_rings(poly, *point)), None)
            if lake is None:
                continue
            mark = 1 + lake % 250
            limit = int(level * 10)
            queue = deque(c for c in range(W * H) if lake_id[c] == mark)
            seen = bytearray(W * H)
            for c in queue:
                seen[c] = 1
            while queue:
                c = queue.popleft()
                i, j = c % W, c // W
                for nb in (c - 1 if i > 0 else -1, c + 1 if i < W - 1 else -1, c - W if j > 0 else -1, c + W if j < H - 1 else -1):
                    if nb < 0 or seen[nb] or elev[nb] >= limit:
                        continue
                    if be0 <= E0 + (nb % W + 0.5) * CELL <= be1 and bn0 <= N0 - (nb // W + 0.5) * CELL <= bn1:
                        seen[nb] = 1
                        cover[nb] = LAKE
                        queue.append(nb)
    # Sumpf in den Ebenen vor den Flusskorrektionen (Grosses Moos, Linthebene …), nicht an den Orten selbst
    marshes = [(MARSH_BOX, MARSH_MAX_M)] if area.get('historic') else []
    free = [p['lv95'] for p in places.values()]
    for mb, max_m in marshes + area.get('marshes', []):
        for j in range(H):
            n = N0 - (j + 0.5) * CELL
            if not mb[1] <= n <= mb[3]:
                continue
            for i in range(W):
                c = j * W + i
                e = E0 + (i + 0.5) * CELL
                if mb[0] <= e <= mb[2] and cover[c] in (0, 2) and elev[c] < max_m * 10:
                    if all(math.hypot(e - p[0], n - p[1]) > MARSH_FREE_M for p in free):
                        cover[c] = MARSH
    with open(os.path.join(out_dir, 'cover.u8'), 'wb') as f:
        f.write(cover)

    tol = max(8, CELL / 4)
    rivers = []
    for r in src['rivers']:
        for part in clip_line(r['line'], pad=max(500, CELL * 5)):
            rivers.append({'name': r['name'], 'line': simplify(part, tol)})
    river_ids = sorted({r['name'] for r in rivers}, key=lambda nm: -RIVERS[nm][0])
    river_raster = bytearray(W * H)
    for r in sorted(rivers, key=lambda r: RIVERS[r['name']][0]):
        half = max(RIVERS[r['name']][0] / 2, 0.71 * CELL)
        paint_line(river_raster, r['line'], half, river_ids.index(r['name']) + 1)
    with open(os.path.join(out_dir, 'river.u8'), 'wb') as f:
        f.write(river_raster)

    region = array.array('H', bytes(2 * W * H))
    for idx, poly, b in src['region_polys']:
        if overlaps(b):
            fill_polygon(region, poly, idx)
    with open(os.path.join(out_dir, 'region.u16'), 'wb') as f:
        region.tofile(f)

    meta = {
        'origin': {'crs': 'LV95', 'e': E0, 'n': N0},
        'cell': CELL,
        'width': W,
        'height': H,
        'rivers': [
            {'id': i + 1, 'name': nm, 'width': RIVERS[nm][0], 'overview': RIVERS[nm][1],
             'lines': [[[round(p[0]), round(p[1])] for p in r['line']] for r in rivers if r['name'] == nm]}
            for i, nm in enumerate(river_ids)
        ],
    }
    if report:
        share = lambda raster, v: round(100 * sum(1 for x in raster if x == v) / (W * H), 1)  # noqa: E731
        log(f'  Wald {share(cover, 1)} %, Fels {share(cover, 2)} %, See {share(cover, LAKE)} %, Sumpf {share(cover, MARSH)} %')
        log(f'  Flüsse: {", ".join(river_ids)}')
        # Anschluss prüfen: swissTLMRegio digitalisiert in Fliessrichtung, das letzte Linienende ist
        # die Mündung – sie muss an einem anderen Fluss, in (oder an) einem See oder am Rand liegen
        loose = []
        near = max(40, CELL * 2)
        for r in src['rivers']:
            end = r['line'][-1]
            if not (E0 + 300 < end[0] < E1 - 300 and N1 + 300 < end[1] < N0 - 300):
                continue
            if any(o is not r and dist_to_line(end, o['line']) < near for o in src['rivers']):
                continue
            c = int((N0 - end[1]) // CELL) * W + int((end[0] - E0) // CELL)
            if 0 <= c < W * H and cover[c] == LAKE:
                continue
            if any(point_in_rings(l, end[0], end[1]) or min(dist_to_line(end, ring + ring[:1]) for ring in l) < near for l, b in src['lakes']):
                continue
            loose.append((r['name'], [round(end[0]), round(end[1])]))
        meta['looseEnds'] = loose
        if loose:
            log(f'  Warnung: Mündungen ohne Anschluss: {loose}')
    return meta


# ---------------------------------------------------------------------------

def convert(name):
    t0 = time.time()
    area = AREAS[name]
    out = os.path.join(MODEL, name)
    use_extent(*area['extent'], area['cell'])
    log(f'== {name}: {W}×{H} Zellen à {CELL} m')
    src = load_sources(area)
    log(f'  Quellen gelesen ({time.time() - t0:.0f} s): {len(src["regions"])} {area["regions"].capitalize()}')
    elev = elevation_cog(area['dem']['level'])
    places = read_places(area['canton']) if 'canton' in area else {}
    meta = rasterize(area, src, elev, places, out, report=True)

    # Feine Fenster um jeden Ort (Ortskarten)
    windows = []
    spec = area.get('windows')
    if spec:
        xyz = None
        if 'xyz' in spec:
            grid, w, h = elevation_xyz(spec['xyz'])
            xyz = (grid, w, h, spec['xyz'][:2])
        for k, (pid, p) in enumerate(sorted(places.items())):
            ce, cn = p['center']
            e0 = int(round((ce - WINDOW_HALF) / WINDOW_CELL)) * WINDOW_CELL
            n0 = int(round((cn + WINDOW_HALF) / WINDOW_CELL)) * WINDOW_CELL
            use_extent(e0, n0, e0 + 2 * WINDOW_HALF, n0 - 2 * WINDOW_HALF, WINDOW_CELL)
            box = spec.get('xyz')
            if box and box[0] <= E0 and E1 <= box[2] and box[3] <= N1 and N0 <= box[1]:
                welev, source = elevation_from_xyz(xyz), '10 m (Kacheln)'
            else:
                level = 0 if pid in spec.get('fine', []) else 1
                welev, source = elevation_cog(level), f'{cog._index()[level]["res"]:.0f} m'
            wmeta = rasterize(area, src, welev, places, os.path.join(out, 'win', pid))
            windows.append({'id': pid, **{k2: wmeta[k2] for k2 in ('origin', 'cell', 'width', 'height')}})
            with open(os.path.join(out, 'win', pid, 'model.json'), 'w', encoding='utf-8') as f:
                json.dump(wmeta, f, ensure_ascii=False)
            log(f'  Fenster {k + 1}/{len(places)} {pid}: Höhen {source}')
        use_extent(*area['extent'], area['cell'])

    model = {
        'format': 3,
        'area': name,
        **meta,
        'cover': {'wald': 1, 'fels': 2, 'see': LAKE, 'sumpf': MARSH},
        'sources': ['swissALTIRegio', 'swissTLMRegio 2026', 'swissBOUNDARIES3D 2026-01'],
        'regionKind': area['regions'],
        'kanton': area.get('kanton', []),
        # gemeinden: Index+1 im Raster; kantone: Raster = Kantonsnummer
        'gemeinden' if area['regions'] == 'gemeinden' else 'kantone': src['regions'],
        'windows': windows,
    }
    with open(os.path.join(out, 'model.json'), 'w', encoding='utf-8') as f:
        json.dump(model, f, ensure_ascii=False)
    log(f'Fertig in {time.time() - t0:.0f} s')


def main():
    names = sys.argv[1:] or list(AREAS)
    for name in names:
        if name not in AREAS:
            raise SystemExit(f'Unbekanntes Gebiet {name} – bekannt: {", ".join(AREAS)}')
        convert(name)


if __name__ == '__main__':
    main()
