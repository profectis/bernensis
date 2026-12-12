// Handgestaltete Platzhalter-Geografie des Kantons Bern (um 1300).
//
// Alles in LV95-Koordinaten [E, N] (Meter), grob nach der Landeskarte.
// Diese Datei ersetzt vorläufig die swisstopo-Rohdaten:
//   Höhenmodell (DHM25)       → hills + ridges + rivers/lakes (Talformung)
//   Gewässer (swissTLM3D)     → rivers + lakes
//   Wald (swissTLM3D)         → forests + Rauschen
// Der Generator (generate.js) erzeugt daraus dasselbe Kartenformat wie später der Import.
//
// Historisch: Die Kander floss vor dem Kanderdurchstich (1714) nicht in den Thunersee,
// sondern hinter dem Strättlighügel nordwärts und mündete unterhalb von Thun in die Aare.

function ellipse(e, n, rx, ry, rot = 0, steps = 24) {
  const pts = [];
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const x = Math.cos(a) * rx;
    const y = Math.sin(a) * ry;
    pts.push([
      Math.round(e + x * Math.cos(rot) - y * Math.sin(rot)),
      Math.round(n + x * Math.sin(rot) + y * Math.cos(rot)),
    ]);
  }
  return pts;
}

export const GEO = {
  attribution: 'Platzhalterkarte – vereinfacht und handgestaltet',

  // Flüsse: Punkte [E, N, Wasserspiegel m, Talsohle-Halbbreite m, Talflanken-Reichweite m].
  // Fehlende Werte werden vom vorherigen Punkt übernommen.
  // from / to: Gewässer, aus dem der Fluss kommt bzw. in das er mündet (See oder Fluss).
  // Der Generator prüft, dass Anfangs- bzw. Endpunkt wirklich in diesem Gewässer liegen.
  rivers: [
    {
      id: 'aare', name: 'Aare', width: 80, from: 'thunersee',
      points: [
        [2614750, 1177950, 558, 250, 1000], // im See: Ausfluss bei Thun
        [2614600, 1178300, 558],
        [2614450, 1178900, 556, 400, 1400],
        [2614000, 1179800, 554, 1000, 2500],
        [2613300, 1180900, 552, 1400, 3000],
        [2612200, 1182000, 548],
        [2611000, 1183100, 545],
        [2610200, 1184600, 540],
        [2609500, 1186800, 534],
        [2609000, 1189000, 528],
        [2608400, 1191500, 522, 1300, 2800],
        [2607400, 1193300, 517, 1000, 2400],
        [2606000, 1194400, 514, 800, 2000],
        [2604500, 1195300, 510, 500, 1400],
        [2603300, 1195800, 508, 300, 1000],
        [2602300, 1196800, 506, 150, 700],
        [2601400, 1197900, 504, 80, 500],
        [2600700, 1198600, 503, 60, 420],
        // Aareschlaufe um die Altstadt von Bern
        [2600300, 1199050, 502, 50, 380],
        [2600600, 1199300, 502, 40, 330],
        [2601050, 1199350, 501],
        [2601450, 1199500, 501],
        [2601650, 1199750, 500],
        [2601500, 1199900, 500],
        [2601150, 1199990, 500],
        [2600800, 1200080, 499],
        [2600350, 1200350, 499, 50, 380],
        [2599900, 1200650, 498],
        [2599700, 1201100, 497],
        // Engehalbinsel
        [2599900, 1201550, 496],
        [2600450, 1201900, 496],
        [2600500, 1202450, 495],
        [2600050, 1202850, 494, 70, 450],
        [2599350, 1203050, 493],
        [2598700, 1202750, 492, 100, 700],
        [2597600, 1202100, 491],
        [2596400, 1201900, 489, 150, 900],
        [2594500, 1202300, 486, 200, 1000],
        [2592000, 1203000, 482, 250, 1100],
        [2589500, 1204000, 479],
        [2586000, 1205200, 476],
      ],
    },
    {
      id: 'kander', name: 'Kander', width: 40, to: 'aare',
      points: [
        [2618300, 1162000, 700, 250, 1100],
        [2618100, 1164500, 680],
        [2617800, 1166500, 650],
        [2617000, 1168000, 630],
        [2615500, 1169200, 615],
        [2614700, 1170300, 605],
        [2613900, 1171700, 595],
        [2613100, 1173300, 585],
        [2612600, 1175000, 575],
        [2612700, 1176800, 568],
        [2613000, 1178500, 560],
        [2613300, 1180000, 555],
        [2613300, 1180900, 552],
      ],
    },
    {
      id: 'simme', name: 'Simme', width: 30, to: 'kander',
      points: [
        [2601500, 1165000, 780, 200, 1000],
        [2606500, 1166000, 700],
        [2609000, 1166900, 670],
        [2611500, 1167700, 640],
        [2613500, 1168500, 625],
        [2615500, 1169200, 615],
      ],
    },
    {
      id: 'guerbe', name: 'Gürbe', width: 14, to: 'aare',
      points: [
        [2602800, 1175800, 1000, 80, 600],
        [2603400, 1177000, 800, 150, 900],
        [2604600, 1179300, 610, 300, 1400],
        [2605600, 1181800, 580],
        [2605700, 1184200, 560],
        [2604500, 1187200, 540],
        [2603700, 1190000, 525],
        [2604400, 1192600, 517],
        [2605200, 1194300, 513],
        [2606000, 1194400, 513],
      ],
    },
  ],

  // Seen: Wasserspiegel, Uferzone (m), Umriss.
  lakes: [
    {
      id: 'thunersee', name: 'Thunersee', level: 558, shore: 900,
      points: [
        [2614600, 1178100], [2614850, 1178220], [2615150, 1178150], [2615500, 1177900],
        [2616300, 1176600], [2617200, 1175600],
        [2618500, 1174500], [2619800, 1173500], [2621500, 1172700], [2623500, 1171900],
        [2626000, 1171300], [2629500, 1170600],
        [2629500, 1167300], [2627000, 1167000], [2625000, 1167000], [2623000, 1167900],
        [2621000, 1168600], [2619300, 1169100], [2618300, 1170000], [2617600, 1171200],
        [2616600, 1172700], [2615400, 1173800], [2614000, 1174700], [2613500, 1175500],
        [2613900, 1176700], [2614100, 1177450], [2614350, 1177850],
      ],
    },
    { id: 'amsoldingersee', name: 'Amsoldingersee', level: 641, shore: 300, points: ellipse(2611000, 1175100, 480, 260, 0.3) },
    { id: 'uebeschisee', name: 'Uebeschisee', level: 641, shore: 300, points: ellipse(2610450, 1176250, 320, 200, -0.2) },
    { id: 'gerzensee', name: 'Gerzensee', level: 603, shore: 300, points: ellipse(2607100, 1187400, 280, 190, 0.5) },
  ],

  // Bergketten: Punkte [E, N, Höhe über Grundniveau], Halbbreite in m.
  ridges: [
    {
      name: 'Stockhornkette', halfWidth: 2300,
      points: [
        [2593500, 1177500, 700], [2597500, 1175500, 1100], [2600400, 1173400, 1500],
        [2604500, 1172700, 1250], [2607600, 1171400, 1500], [2610200, 1170300, 950],
        [2611800, 1169400, 450],
      ],
    },
    { name: 'Niesen', halfWidth: 3000, points: [[2616300, 1165900, 1650]] },
    {
      name: 'Sigriswiler Rothorn', halfWidth: 2000,
      points: [[2619500, 1179800, 650], [2622500, 1178200, 1250], [2625500, 1176800, 1200], [2628500, 1175500, 1000]],
    },
    { name: 'Niederhorn', halfWidth: 1800, points: [[2627500, 1174500, 1050]] },
    {
      name: 'Diemtigtaler Berge', halfWidth: 2600,
      points: [[2588000, 1168500, 800], [2596000, 1165500, 1300], [2603000, 1163500, 1300], [2610000, 1163200, 1100], [2613000, 1163000, 800]],
    },
    {
      name: 'Morgenberghorn', halfWidth: 2200,
      points: [[2621500, 1164500, 1200], [2626500, 1164000, 1450]],
    },
  ],

  // Hügel: [E, N, Höhe m, Radius m] (Gauss-Form).
  hills: [
    [2600500, 1196400, 250, 700],   // Gurten
    [2606800, 1203200, 380, 1500],  // Bantiger
    [2604500, 1201000, 150, 900],   // Ostermundigenberg
    [2601200, 1189500, 280, 2200],  // Längenberg
    [2606700, 1189200, 300, 1200],  // Belpberg
    [2597600, 1197800, 120, 700],   // Könizberg
    [2597200, 1194800, 250, 1100],  // Ulmizberg
    [2592000, 1186000, 300, 4000],  // Schwarzenburgerland
    [2601500, 1178000, 650, 2300],  // Gurnigel
    [2619500, 1185500, 450, 3500],  // Kurzenberg / Buchholterberg
    [2614000, 1195000, 250, 2500],  // Hügel bei Konolfingen
    [2605500, 1206000, 200, 1500],  // Grauholz
    [2614200, 1174500, 110, 600],   // Strättlighügel
    [2612400, 1172300, 180, 800],   // Zwieselberg
    [2617200, 1172000, 120, 600],   // Spiezberg
    [2616800, 1169600, 200, 700],   // Hondrich
    [2614650, 1178850, 35, 140],    // Schlossberg Thun
    [2607800, 1186500, 150, 1500],  // Gerzensee-Plateau
    [2591500, 1197500, 120, 2500],  // Forst
    [2593500, 1201000, 150, 2000],  // Hügel bei Wohlen
  ],

  // Benannte Wälder: [E, N, Radius E m, Radius N m].
  forests: [
    [2597800, 1202300, 1500, 900],  // Bremgartenwald
    [2591500, 1197500, 2500, 1800], // Forst
    [2597600, 1197900, 700, 500],   // Könizbergwald
    [2604500, 1205000, 1500, 1000], // Grauholz
    [2601500, 1189500, 1800, 900],  // Längenberg
    [2601300, 1198500, 450, 350],   // Dählhölzli
    [2602500, 1199900, 450, 450],   // Schosshaldenwald
    [2615800, 1179500, 600, 450],   // Grüsisberg
  ],

  // Beschriftungen auf der Karte.
  labels: [
    { text: 'Aare', kind: 'wasser', lv95: [2608100, 1190600] },
    { text: 'Thunersee', kind: 'wasser', lv95: [2621800, 1170300] },
    { text: 'Kander', kind: 'wasser', lv95: [2611700, 1176400] },
    { text: 'Simme', kind: 'wasser', lv95: [2607600, 1165700] },
    { text: 'Gürbe', kind: 'wasser', lv95: [2606600, 1183300] },
    { text: 'Stockhorn', kind: 'berg', lv95: [2607600, 1171900] },
    { text: 'Gantrisch', kind: 'berg', lv95: [2600400, 1173900] },
    { text: 'Niesen', kind: 'berg', lv95: [2616300, 1166400] },
    { text: 'Gurten', kind: 'berg', lv95: [2600500, 1196000] },
    { text: 'Belpberg', kind: 'berg', lv95: [2606700, 1189600] },
    { text: 'Längenberg', kind: 'berg', lv95: [2600600, 1188600] },
    { text: 'Bantiger', kind: 'berg', lv95: [2606800, 1203700] },
    { text: 'Rothorn', kind: 'berg', lv95: [2624300, 1177800] },
    { text: 'Bremgartenwald', kind: 'wald', lv95: [2596800, 1202000] },
  ],
};
