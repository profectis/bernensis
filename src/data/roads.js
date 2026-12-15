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

  // Seeland: Bern – Aarberg – Lyss/Biel, am Jurasüdfuss Biel – Twann – La Neuveville
  { id: 'aarberg', name: 'Landstrasse Bern–Aarberg', via: ['bern', 'bremgarten', 'frienisberg', 'aarberg', 'ins', 'erlach'] },
  { id: 'bern-biel', name: 'Landstrasse Bern–Biel', via: ['bern', 'muenchenbuchsee', 'lyss', 'nidau', 'biel'] },
  { id: 'jurafuss', name: 'Weg am Jurasüdfuss', via: ['biel', 'twann', 'laneuveville'] },
  { id: 'bueren', name: 'Weg nach Büren', via: ['lyss', 'bueren'] },
  { id: 'laupen', name: 'Weg nach Laupen', via: ['bern', 'laupen'] },
  // Nach Norden und ins Emmental: Bern – Burgdorf – Kirchberg, Emme aufwärts
  { id: 'fraubrunnen', name: 'Weg nach Fraubrunnen', via: ['muenchenbuchsee', 'jegenstorf', 'fraubrunnen', 'utzenstorf'] },
  { id: 'bern-burgdorf', name: 'Landstrasse Bern–Burgdorf', via: ['bolligen', 'burgdorf', 'kirchberg', 'utzenstorf'] },
  { id: 'emme', name: 'Weg die Emme hinauf', via: ['burgdorf', 'sumiswald', 'langnau', 'trub'] },
  { id: 'signau', name: 'Weg über Signau', via: ['worb', 'signau', 'langnau'] },
  // Oberaargau: die alte Landstrasse Bern – Solothurn/Aargau
  { id: 'oberaargau', name: 'Landstrasse in den Oberaargau', via: ['burgdorf', 'herzogenbuchsee', 'langenthal', 'aarwangen'] },
  { id: 'wangen', name: 'Weg nach Wangen', via: ['herzogenbuchsee', 'wangen', 'wiedlisbach'] },
  { id: 'huttwil', name: 'Weg nach Huttwil', via: ['langenthal', 'huttwil', 'sumiswald'] },
  // Oberland: über das Bödeli zum Brünig, in die Lütschinentäler, Kandertal und Simmental
  { id: 'boedeli', name: 'Weg ins Bödeli', via: ['sigriswil', 'unterseen', 'aarmuehle'] },
  { id: 'bruenig', name: 'Weg zum Brünig', via: ['aarmuehle', 'brienz', 'meiringen'] },
  { id: 'luetschine', name: 'Weg in die Lütschinentäler', via: ['aarmuehle', 'lauterbrunnen'] },
  { id: 'grindelwald', name: 'Weg nach Grindelwald', via: ['aarmuehle', 'grindelwald'] },
  { id: 'kandertal', name: 'Weg durchs Kandertal', via: ['spiez', 'frutigen', 'adelboden'] },
  { id: 'simmental', name: 'Weg durchs Simmental', via: ['wimmis', 'erlenbach', 'zweisimmen', 'saanen'] },
  { id: 'lenk', name: 'Weg an die Lenk', via: ['zweisimmen', 'lenk'] },
  // Jura: Pierre Pertuis – Tavannes – Moutier – Delsberg – Pruntrut, St-Imier-Tal
  { id: 'pierre-pertuis', name: 'Strasse über Pierre Pertuis', via: ['biel', 'tavannes', 'bellelay', 'moutier', 'delemont', 'porrentruy'] },
  { id: 'erguel', name: 'Weg ins St. Immertal', via: ['biel', 'courtelary', 'saintimier'] },
  { id: 'freiberge', name: 'Weg in die Freiberge', via: ['tavannes', 'saignelegier', 'saintursanne', 'porrentruy'] },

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
  // --- Urschweiz (seit 0.10.0); zwischen Uri und Schwyz ging man über den See (die Axenstrasse kam erst 1865)
  // Uri: Gotthardweg von der Sust in Flüelen durchs Reusstal und über die Schöllenen ins Urserental
  { id: 'gotthard', name: 'Gotthardweg', via: ['fluelen', 'altdorf', 'schattdorf', 'erstfeld', 'silenen', 'wassen', 'andermatt', 'hospental'] },
  { id: 'klausen', name: 'Weg ins Schächental', via: ['altdorf', 'buerglen-ur', 'unterschaechen'] },
  { id: 'reuss-links', name: 'Weg am linken Reussufer', via: ['fluelen', 'seedorf', 'attinghausen', 'erstfeld'] },
  // Schwyz: vom Flecken an den See, nach Arth und Küssnacht, über Sattel nach Einsiedeln und in die March
  { id: 'schwyz-brunnen', name: 'Weg nach Brunnen', via: ['schwyz', 'brunnen'] },
  { id: 'schwyz-arth', name: 'Landstrasse Schwyz–Küssnacht', via: ['schwyz', 'steinen', 'arth', 'kuessnacht'] },
  { id: 'muotatal', name: 'Weg ins Muotatal', via: ['schwyz', 'muotathal'] },
  { id: 'pilgerweg', name: 'Pilgerweg nach Einsiedeln', via: ['steinen', 'sattel', 'einsiedeln', 'pfaeffikon'] },
  { id: 'march', name: 'Weg durch die March', via: ['pfaeffikon', 'altendorf', 'lachen'] },
  { id: 'gersau', name: 'Weg nach Gersau', via: ['brunnen', 'gersau'] },
  // Unterwalden: vom Brünig durchs Sarneraatal nach Alpnach, von Stansstad nach Stans und ins Engelbergertal
  { id: 'bruenig', name: 'Brünigweg', via: ['lungern', 'giswil', 'sachseln', 'sarnen', 'alpnach'] },
  { id: 'kerns', name: 'Weg nach Kerns', via: ['sarnen', 'kerns', 'stans'] },
  { id: 'engelbergertal', name: 'Weg ins Engelbergertal', via: ['stansstad', 'stans', 'wolfenschiessen', 'engelberg'] },
  { id: 'nidwalden-see', name: 'Weg am Seeufer', via: ['stans', 'buochs', 'beckenried'] },
  // Zug: Stadt, Baar und das Ennetsee, hinauf ins Ägerital
  { id: 'zug-baar', name: 'Weg Zug–Baar–Menzingen', via: ['zug', 'baar', 'menzingen'] },
  { id: 'ennetsee', name: 'Weg ins Ennetsee', via: ['zug', 'steinhausen', 'cham', 'huenenberg'] },
  { id: 'risch', name: 'Weg nach Risch', via: ['cham', 'risch'] },
  { id: 'aegerital', name: 'Weg ins Ägerital', via: ['zug', 'aegeri'] },
  { id: 'walchwil', name: 'Weg nach Walchwil', via: ['zug', 'walchwil'] },
  // Glarus: Landstrasse durchs Linthtal, ins Sernftal
  { id: 'linthtal', name: 'Landstrasse durchs Glarnerland', via: ['bilten', 'niederurnen', 'naefels', 'netstal', 'glarus', 'schwanden', 'linthal'] },
  { id: 'sernftal', name: 'Weg ins Sernftal', via: ['schwanden', 'matt', 'elm'] },  // Luzern: Gotthardstrasse nach Norden über Sempach und Sursee, ins Entlebuch, ins Seetal, am See
  { id: 'luzern-sursee', name: 'Landstrasse Luzern–Sursee', via: ['luzern', 'emmen', 'rothenburg', 'sempach', 'sursee'] },
  { id: 'entlebuch', name: 'Weg ins Entlebuch', via: ['luzern', 'malters', 'wolhusen', 'entlebuch', 'schuepfheim', 'escholzmatt'] },
  { id: 'seetal', name: 'Weg durchs Seetal', via: ['emmen', 'eschenbach-lu', 'hochdorf', 'hitzkirch'] },
  { id: 'luzern-root', name: 'Weg der Reuss entlang', via: ['luzern', 'ebikon', 'root'] },
  { id: 'luzern-kriens', name: 'Weg nach Kriens und Horw', via: ['luzern', 'kriens', 'horw'] },
  { id: 'luzern-weggis', name: 'Weg am Seeufer', via: ['luzern', 'meggen', 'weggis', 'vitznau'] },
  { id: 'willisau', name: 'Weg nach Willisau', via: ['sursee', 'ettiswil', 'willisau', 'wolhusen'] },
  { id: 'st-urban', name: 'Weg nach St. Urban', via: ['willisau', 'st-urban'] },
  { id: 'wiggertal', name: 'Weg durchs Wiggertal', via: ['sursee', 'reiden'] },
  { id: 'surental', name: 'Weg ins Surental', via: ['sursee', 'triengen'] },
  { id: 'beromuenster', name: 'Weg nach Beromünster', via: ['sursee', 'beromuenster', 'hochdorf'] },
  { id: 'ruswil', name: 'Weg über Ruswil', via: ['wolhusen', 'ruswil', 'buttisholz', 'sursee'] },
  { id: 'neuenkirch', name: 'Weg nach Neuenkirch', via: ['rothenburg', 'neuenkirch', 'sempach'] },
  // Zürich: Landstrassen nach Winterthur, Baden und Eglisau, die Ufer des Sees, ins Oberland und Weinland
  { id: 'zuerich-winterthur', name: 'Landstrasse Zürich–Winterthur', via: ['zuerich', 'toess', 'winterthur'] },
  { id: 'limmattal', name: 'Weg durchs Limmattal', via: ['zuerich', 'dietikon'] },
  { id: 'glattal', name: 'Landstrasse nach Eglisau', via: ['zuerich', 'kloten', 'buelach', 'eglisau'] },
  { id: 'embrach', name: 'Weg nach Embrach', via: ['buelach', 'embrach'] },
  { id: 'wehntal', name: 'Weg nach Regensberg', via: ['zuerich', 'regensdorf', 'regensberg'] },
  { id: 'rechtes-ufer-zh', name: 'Weg am rechten Seeufer', via: ['zuerich', 'kuesnacht-zh', 'meilen', 'maennedorf', 'staefa'] },
  { id: 'linkes-ufer-zh', name: 'Weg am linken Seeufer', via: ['zuerich', 'thalwil', 'horgen', 'waedenswil', 'richterswil'] },
  { id: 'oberland', name: 'Weg ins Oberland', via: ['zuerich', 'greifensee', 'uster', 'wetzikon', 'hinwil', 'wald-zh'] },
  { id: 'grueningen', name: 'Weg nach Grüningen', via: ['uster', 'grueningen', 'bubikon', 'rueti-zh'] },
  { id: 'toesstal', name: 'Weg durchs Tösstal', via: ['winterthur', 'turbenthal', 'fischenthal', 'wald-zh'] },
  { id: 'kyburg', name: 'Weg zur Kyburg', via: ['winterthur', 'kyburg', 'pfaeffikon-zh', 'wetzikon'] },
  { id: 'elgg', name: 'Weg nach Elgg', via: ['winterthur', 'elgg'] },
  { id: 'weinland', name: 'Weg ins Weinland', via: ['winterthur', 'andelfingen', 'rheinau'] },
  { id: 'stammheim', name: 'Weg nach Stammheim', via: ['andelfingen', 'stammheim'] },
  { id: 'knonauer-amt', name: 'Weg über den Albis', via: ['zuerich', 'birmensdorf', 'affoltern-zh', 'knonau'] },
  { id: 'kappel', name: 'Weg nach Kappel', via: ['affoltern-zh', 'kappel'] },
  // --- Freiburg (seit 0.12.0) ---
  { id: 'freiburg-bern', name: 'Landstrasse Freiburg–Bern', via: ['freiburg', 'duedingen', 'wuennewil'] },
  { id: 'freiburg-murten', name: 'Landstrasse Freiburg–Murten', via: ['freiburg', 'belfaux', 'murten', 'kerzers'] },
  { id: 'vully', name: 'Weg in den Wistenlach', via: ['murten', 'vully'] },
  { id: 'freiburg-bulle', name: 'Landstrasse ins Greyerzerland', via: ['freiburg', 'hauterive', 'pont-en-ogoz', 'marsens', 'bulle', 'greyerz', 'grandvillard'] },
  { id: 'jaunpass', name: 'Weg über den Jaunpass', via: ['greyerz', 'broc', 'charmey', 'jaun'] },
  { id: 'corbieres', name: 'Weg rechts der Saane', via: ['pont-en-ogoz', 'corbieres', 'broc'] },
  { id: 'freiburg-romont', name: 'Landstrasse Freiburg–Romont', via: ['freiburg', 'romont', 'rue', 'attalens', 'chatel-st-denis'] },
  { id: 'bulle-romont', name: 'Weg Bulle–Romont', via: ['bulle', 'romont'] },
  { id: 'bulle-chatel', name: 'Weg Bulle–Châtel', via: ['bulle', 'chatel-st-denis'] },
  { id: 'broye', name: 'Weg an die Broye', via: ['freiburg', 'montagny', 'estavayer', 'cheyres'] },
  { id: 'surpierre', name: 'Weg nach Surpierre', via: ['romont', 'surpierre', 'estavayer'] },
  { id: 'sense', name: 'Weg ins Senseland', via: ['freiburg', 'marly', 'giffers', 'rechthalten', 'plaffeien'] },
  { id: 'tafers', name: 'Weg nach Tafers', via: ['freiburg', 'tafers', 'ueberstorf'] },
  { id: 'boesingen', name: 'Weg nach Bösingen', via: ['duedingen', 'boesingen', 'gurmels', 'belfaux'] },
  { id: 'treyvaux', name: 'Weg nach Treyvaux', via: ['marly', 'treyvaux'] },
  // --- Solothurn (seit 0.12.0) ---
  { id: 'jurasuedfuss', name: 'Landstrasse am Jurasüdfuss', via: ['grenchen', 'bettlach', 'selzach', 'solothurn', 'oensingen', 'egerkingen', 'haegendorf', 'olten'] },
  { id: 'bucheggberg', name: 'Weg in den Bucheggberg', via: ['solothurn', 'biberist', 'buchegg', 'messen'] },
  { id: 'kriegstetten', name: 'Weg nach Kriegstetten', via: ['biberist', 'kriegstetten'] },
  { id: 'gaeu', name: 'Weg durchs Gäu', via: ['oensingen', 'kestenholz', 'wolfwil', 'fulenbach', 'olten'] },
  { id: 'hauenstein', name: 'Weg zum Unteren Hauenstein', via: ['olten', 'trimbach'] },
  { id: 'olten-aarau', name: 'Weg die Aare hinab', via: ['olten', 'schoenenwerd', 'lostorf', 'kienberg'] },
  { id: 'klus', name: 'Weg durch die Klus', via: ['oensingen', 'balsthal', 'laupersdorf', 'matzendorf', 'welschenrohr'] },
  { id: 'passwang', name: 'Weg über den Passwang', via: ['balsthal', 'muemliswil', 'beinwil', 'buesserach', 'kleinluetzel'] },
  { id: 'dornach', name: 'Weg nach Dornach', via: ['buesserach', 'seewen', 'dornach', 'rodersdorf'] },
];
