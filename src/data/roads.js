// Landstrassen und Wege zwischen den Orten um 1300 – vereinfacht, aber dem historischen
// Verlauf nachempfunden (unbefestigte Karrwege; viel Verkehr lief zudem auf der Aare).
// via: Orte (ids aus places.js) in Reihenfolge; der Kartengenerator (tools/mapgen) sucht
// dazwischen einen Weg durchs Gelände – Flüsse werden auf Brücken überquert, Seen umgangen.
// Neue Strasse = neuer Eintrag hier, danach die Karten neu erzeugen (tools/README.md).

export const ROADS = [
  // Landstrasse Bern–Thun auf dem rechten Aareufer (Muri, Münsingen, Wichtrach, Kiesen)
  { id: 'bern-thun', name: 'Landstrasse Bern–Thun', via: ['bern', 'muri', 'muensingen', 'wichtrach', 'kiesen', 'steffisburg', 'thun'] },
  // Von Thun ins Stockental und weiter Richtung Simmental
  { id: 'stockental', name: 'Weg ins Stockental', via: ['thun', 'thierachern', 'amsoldingen', 'reutigen', 'wimmis'] },
  { id: 'thun-spiez', name: 'Seeweg Thun–Spiez', via: ['thun', 'spiez', 'wimmis'] },
  { id: 'rechtes-ufer', name: 'Weg am rechten Seeufer', via: ['thun', 'hilterfingen', 'sigriswil'] },
  // Gürbetal und Längenberg
  { id: 'guerbetal', name: 'Weg durchs Gürbetal', via: ['bern', 'belp', 'wattenwil', 'blumenstein', 'thierachern'] },
  { id: 'laengenberg', name: 'Weg über den Längenberg', via: ['belp', 'riggisberg'] },
  { id: 'schwarzenburg', name: 'Weg nach Schwarzenburg', via: ['bern', 'koeniz', 'schwarzenburg'] },
  // Richtung Emmental und Norden
  { id: 'emmental', name: 'Weg Richtung Emmental', via: ['bern', 'worb', 'konolfingen', 'oberdiessbach'] },
  { id: 'bolligen', name: 'Weg nach Bolligen', via: ['bern', 'bolligen'] },
  { id: 'bremgarten', name: 'Weg nach Bremgarten', via: ['bern', 'bremgarten'] },
  { id: 'uetendorf', name: 'Weg nach Uetendorf', via: ['thun', 'uetendorf'] },
  { id: 'gerzensee', name: 'Weg nach Gerzensee', via: ['muensingen', 'gerzensee'] },

  // --- Thurgau ---
  // Alte Römerstrasse Vitudurum – Ad Fines (Pfyn) – Arbor Felix (Arbon)
  { id: 'roemerstrasse', name: 'Landstrasse Frauenfeld–Arbon', via: ['frauenfeld', 'pfyn', 'weinfelden', 'buerglen', 'sulgen', 'amriswil', 'arbon'] },
  { id: 'hinterthurgau', name: 'Weg in den Hinterthurgau', via: ['frauenfeld', 'matzingen', 'lommis', 'tobel', 'affeltrangen', 'weinfelden'] },
  { id: 'murgtal', name: 'Weg durchs Murgtal', via: ['matzingen', 'waengi', 'sirnach', 'fischingen'] },
  { id: 'bischofszell', name: 'Weg nach Bischofszell', via: ['sulgen', 'bischofszell'] },
  { id: 'konstanz', name: 'Weg nach Konstanz', via: ['weinfelden', 'berg', 'kreuzlingen'] },
  { id: 'untersee', name: 'Weg am Untersee', via: ['kreuzlingen', 'taegerwilen', 'ermatingen', 'steckborn', 'mammern', 'eschenz'] },
  { id: 'seeufer', name: 'Weg am Bodensee', via: ['kreuzlingen', 'altnau', 'guettingen', 'uttwil', 'romanshorn', 'arbon'] },
  { id: 'diessenhofen', name: 'Weg nach Diessenhofen', via: ['frauenfeld', 'herdern', 'basadingen', 'diessenhofen'] },
  { id: 'thur', name: 'Weg an der Thur', via: ['frauenfeld', 'ittingen', 'uesslingen'] },
];
