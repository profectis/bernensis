// Rivalen im Kanton: Grosse Herren, die wie der Spieler Burgrechte schliessen und Rechte kaufen.
// Wie viele mitspielen und wie schnell sie sind, hängt von der Spielweise ab (RIVALRY).
// Nur Daten – Rechnung in src/core/rivals.js.
//
// Rivale:
//   id, name (mit Artikel für Sätze), short (kurz für Karte und Listen)
//   color      Farbe auf der Regionskarte (Palette, src/render/palette.js)
//   seats      Orte, die ihm beim Spielbeginn gehören (ausser dem Startort des Spielers)
//   arms       Wappen (src/render/sprites/arms.js)
//   info       ein Satz für das Orts-Fenster
//   canton     Kanton (src/data/cantons.js), ohne Angabe Bern – mit dem Kanton des Startorts spielen
//              dessen Rivalen in der Reihenfolge hier

export const RIVALS = [
  {
    id: 'kyburg',
    name: 'die Grafen von Kyburg',
    short: 'Kyburg',
    color: 'F',
    seats: ['thun', 'steffisburg', 'burgdorf', 'wangen'],
    arms: 'kyburg',
    info: 'Die Grafen halten Thun, Burgdorf und Wangen – und wollen mehr.',
  },
  {
    id: 'basel',
    name: 'der Fürstbischof von Basel',
    short: 'Fürstbischof',
    color: 'q',
    seats: ['biel', 'porrentruy', 'delemont', 'laneuveville'],
    arms: 'fuerstbistum-basel',
    info: 'Der Bischof herrscht über Biel und die Jurahöhen und sieht Bern mit Sorge wachsen.',
  },
  {
    id: 'savoyen',
    name: 'die Grafen von Savoyen',
    short: 'Savoyen',
    color: 'P',
    seats: ['schwarzenburg'],
    arms: 'savoyen',
    info: 'Von der Grasburg aus greift Savoyen nach dem Land zwischen Sense und Aare.',
  },
  {
    id: 'neuenburg',
    name: 'die Grafen von Neuenburg-Nidau',
    short: 'Nidau',
    color: 'H',
    seats: ['nidau', 'erlach'],
    arms: 'neuenburg',
    info: 'Von Nidau und Erlach aus beherrschen die Grafen das Seeland zwischen den Seen.',
  },
  {
    id: 'habsburg',
    name: 'die Herzöge von Habsburg',
    short: 'Habsburg',
    color: 'r',
    seats: ['muensingen'],
    arms: 'habsburg',
    info: 'Habsburg sammelt Herrschaften im ganzen Land, sein Arm reicht bis ins Aaretal.',
  },
  // --- Thurgau ---
  {
    id: 'konstanz',
    canton: 'thurgau',
    name: 'der Bischof von Konstanz',
    short: 'Konstanz',
    color: 'P',
    seats: ['bischofszell', 'arbon'],
    arms: 'konstanz',
    info: 'Der Bischof jenseits des Sees hält Bischofszell und Arbon und will das Land am Bodensee.',
  },
  {
    id: 'habsburg-thurgau',
    canton: 'thurgau',
    name: 'die Herzöge von Habsburg',
    short: 'Habsburg',
    color: 'r',
    seats: ['diessenhofen', 'frauenfeld'],
    arms: 'habsburg',
    info: 'Als Landgrafen im Thurgau sammeln die Habsburger Gerichte und Vogteien.',
  },
  {
    id: 'stgallen',
    canton: 'thurgau',
    name: 'der Abt von St. Gallen',
    short: 'St. Gallen',
    color: 'F',
    seats: ['romanshorn'],
    arms: 'abtei-stgallen',
    info: 'Der Fürstabt hat Höfe bis an den See und streckt die Hand nach dem Oberthurgau aus.',
  },
  // --- Uri ---
  {
    id: 'fraumuenster', canton: 'uri', name: 'die Äbtissin des Fraumünsters', short: 'Fraumünster', color: 'P',
    seats: ['buerglen-ur', 'schattdorf'],
    info: 'Die Zürcher Abtei besitzt seit Jahrhunderten Meierhöfe in Uri und will ihre Leute und Zinsen nicht hergeben.',
  },
  {
    id: 'habsburg-uri', canton: 'uri', name: 'die Herzöge von Habsburg', short: 'Habsburg', color: 'r',
    seats: ['hospental'], arms: 'habsburg',
    info: 'Über ihre Vögte im Urserental halten die Habsburger die Hand am Gotthardweg.',
  },
  {
    id: 'wettingen', canton: 'uri', name: 'das Kloster Wettingen', short: 'Wettingen', color: 'F',
    seats: ['erstfeld'],
    info: 'Die Zisterzienser aus dem Aargau haben im Reusstal Höfe und Leute gekauft.',
  },
  // --- Schwyz ---
  {
    id: 'habsburg-schwyz', canton: 'schwyz', name: 'die Herzöge von Habsburg', short: 'Habsburg', color: 'r',
    seats: ['kuessnacht', 'arth', 'gersau'], arms: 'habsburg',
    info: 'Von Küssnacht und Arth aus wollen die Habsburger die freien Schwyzer wieder unter ihre Vögte bringen.',
  },
  {
    id: 'einsiedeln', canton: 'schwyz', name: 'der Fürstabt von Einsiedeln', short: 'Einsiedeln', color: 'q',
    seats: ['einsiedeln', 'pfaeffikon'], arms: 'einsiedeln',
    info: 'Seit Generationen streitet das Kloster mit den Schwyzern um Wälder und Alpen an der March.',
  },
  {
    id: 'rapperswil', canton: 'schwyz', name: 'die Grafen von Habsburg-Laufenburg', short: 'Rapperswil', color: 'F',
    seats: ['lachen', 'altendorf'],
    info: 'Als Erben der Rapperswiler halten sie die March am oberen Zürichsee.',
  },
  // --- Unterwalden ---
  {
    id: 'habsburg-unterwalden', canton: 'unterwalden', name: 'die Herzöge von Habsburg', short: 'Habsburg', color: 'r',
    seats: ['alpnach'], arms: 'habsburg',
    info: 'Mit den Höfen des Klosters Murbach haben die Habsburger 1291 auch Rechte in Obwalden gekauft.',
  },
  {
    id: 'engelberg', canton: 'unterwalden', name: 'der Abt von Engelberg', short: 'Engelberg', color: 'P',
    seats: ['engelberg', 'wolfenschiessen'],
    info: 'Das Kloster im Hochtal hat Höfe, Alpen und Leute bis hinunter an den See.',
  },
  {
    id: 'rudenz', canton: 'unterwalden', name: 'die Herren von Rudenz', short: 'Rudenz', color: 'F',
    seats: ['giswil'],
    info: 'Das Adelsgeschlecht auf seinem Turm in Giswil hält es lieber mit den Herren als mit den Talleuten.',
  },
  // --- Zug ---
  {
    id: 'habsburg-zug', canton: 'zug', name: 'die Herzöge von Habsburg', short: 'Habsburg', color: 'r',
    seats: ['zug', 'baar'], arms: 'habsburg',
    info: 'Die Stadt am See ist habsburgisch, und von ihr aus verwalten die Herzöge das Amt Zug.',
  },
  {
    id: 'huenenberg', canton: 'zug', name: 'die Herren von Hünenberg', short: 'Hünenberg', color: 'P',
    seats: ['huenenberg', 'risch'],
    info: 'Das mächtigste Adelsgeschlecht am Zugersee: Ritter, Burgherren und Dienstleute der Habsburger.',
  },
  {
    id: 'einsiedeln-zug', canton: 'zug', name: 'der Fürstabt von Einsiedeln', short: 'Einsiedeln', color: 'q',
    seats: ['aegeri'], arms: 'einsiedeln',
    info: 'Im Ägerital gehört dem Kloster ein grosser Hof, und es will mehr.',
  },
  // --- Glarus ---
  {
    id: 'saeckingen', canton: 'glarus', name: 'die Fürstäbtissin von Säckingen', short: 'Säckingen', color: 'P',
    seats: ['glarus', 'schwanden'],
    info: 'Seit dem heiligen Fridolin gehört das Land dem Stift am Rhein – so sagt es jedenfalls die Äbtissin.',
  },
  {
    id: 'habsburg-glarus', canton: 'glarus', name: 'die Herzöge von Habsburg', short: 'Habsburg', color: 'r',
    seats: ['naefels', 'bilten'], arms: 'habsburg',
    info: 'Als Kastvögte und Meier des Stifts machen die Habsburger aus Glarus Schritt für Schritt ihr eigenes Land.',
  },
  {
    id: 'windegg', canton: 'glarus', name: 'das Stift Schänis', short: 'Schänis', color: 'F',
    seats: ['niederurnen'],
    info: 'Das Frauenstift jenseits der Linth ist Grundherr in Niederurnen und Bilten und hält seine Zinsen fest.',
  },
  // --- Luzern (seit 0.11.0) ---
  {
    id: 'habsburg-luzern', canton: 'luzern', name: 'die Herzöge von Habsburg', short: 'Habsburg', color: 'r',
    seats: ['sursee', 'rothenburg', 'sempach'], arms: 'habsburg',
    info: 'Seit sie 1291 Luzern vom Kloster Murbach gekauft haben, wollen die Habsburger das ganze Land an der Reuss.',
  },
  {
    id: 'hasenburg', canton: 'luzern', name: 'die Freiherren von Hasenburg', short: 'Hasenburg', color: 'F',
    seats: ['willisau'],
    info: 'Von Willisau aus mehren die Freiherren aus dem Jura ihre Herrschaft im Luzerner Hinterland.',
  },
  {
    id: 'beromuenster', canton: 'luzern', name: 'das Stift Beromünster', short: 'Beromünster', color: 'q',
    seats: ['beromuenster'],
    info: 'Die Chorherren auf dem Hügel ziehen Zehnten aus vielen Dörfern und kaufen gern noch mehr.',
  },
  // --- Zürich (seit 0.11.0) ---
  {
    id: 'habsburg-zuerich', canton: 'zuerich', name: 'die Herzöge von Habsburg', short: 'Habsburg', color: 'r',
    seats: ['kyburg', 'winterthur', 'grueningen'], arms: 'habsburg',
    info: 'Mit dem Erbe der Kyburger halten die Habsburger fast das ganze Land rings um die Reichsstadt.',
  },
  {
    id: 'regensberg', canton: 'zuerich', name: 'die Freiherren von Regensberg', short: 'Regensberg', color: 'F',
    seats: ['regensberg', 'regensdorf'],
    info: 'Das alte Geschlecht auf der Lägern hat viel verloren, doch es will sich noch einmal behaupten.',
  },
  {
    id: 'johanniter', canton: 'zuerich', name: 'die Johanniter von Bubikon', short: 'Johanniter', color: 'P',
    seats: ['bubikon', 'waedenswil'],
    info: 'Die Ritter vom Spital haben eben Wädenswil gekauft und sammeln Höfe am oberen Zürichsee.',
  },
  // --- Freiburg (seit 0.12.0) ---
  {
    id: 'savoyen-fr', canton: 'freiburg', name: 'die Grafen von Savoyen', short: 'Savoyen', color: 'P',
    seats: ['romont', 'rue', 'chatel-st-denis'], arms: 'savoyen',
    info: 'Von Romont aus hält Savoyen die Waadt; Murten hatte es schon einmal in der Hand.',
  },
  {
    id: 'greyerz', canton: 'freiburg', name: 'die Grafen von Greyerz', short: 'Greyerz', color: 'F',
    seats: ['greyerz', 'broc'], arms: 'greyerz',
    info: 'Die Grafen mit dem Kranich herrschen über das obere Saanetal und seine Weiden.',
  },
  {
    id: 'lausanne', canton: 'freiburg', name: 'der Bischof von Lausanne', short: 'Bischof', color: 'q',
    seats: ['bulle'],
    info: 'Aus Bulle zieht der Bischof seine Abgaben und hält Markt mitten im Greyerzerland.',
  },
  // --- Solothurn (seit 0.12.0) ---
  {
    id: 'frohburg', canton: 'solothurn', name: 'die Grafen von Frohburg', short: 'Frohburg', color: 'r',
    seats: ['olten', 'oensingen', 'trimbach'],
    info: 'Das alte Grafenhaus am Hauenstein hält Olten und die Wege über den Jura.',
  },
  {
    id: 'buchegg', canton: 'solothurn', name: 'die Grafen von Buchegg', short: 'Buchegg', color: 'F',
    seats: ['buchegg', 'messen'],
    info: 'Vom Bucheggberg aus richten die Grafen als Landgrafen über das Land an der Aare.',
  },
  {
    id: 'thierstein', canton: 'solothurn', name: 'die Grafen von Thierstein', short: 'Thierstein', color: 'P',
    seats: ['buesserach', 'dornach'],
    info: 'Von ihrer Burg über der Lüssel herrschen die Grafen jenseits des Passwangs.',
  },
  // --- Basel (seit 0.13.0) ---
  {
    id: 'bischof-basel', canton: 'basel', name: 'der Fürstbischof von Basel', short: 'Bischof', color: 'q',
    seats: ['laufen', 'arlesheim'], arms: 'fuerstbistum-basel',
    info: 'Stadtherr von Basel; kauft im Birseck, im Sisgau und an der Birs Herrschaften und gibt sie als Lehen aus.',
  },
  {
    id: 'homberg', canton: 'basel', name: 'die Grafen von Homberg', short: 'Homberg', color: 'r',
    seats: ['laeufelfingen', 'muttenz'],
    info: 'Frohburger Zweig auf Neu-Homberg über Läufelfingen; Liestal, Muttenz und der Wartenberg gehören ihnen.',
  },
  {
    id: 'thierstein-bs', canton: 'basel', name: 'die Grafen von Thierstein', short: 'Thierstein', color: 'P',
    seats: ['pfeffingen'],
    info: 'Lehensleute des Bischofs auf Burg Pfeffingen, Pfalzgrafen des Domstifts; Rechte bis ins obere Ergolztal.',
  },
  // --- Schaffhausen (seit 0.13.0) ---
  {
    id: 'konstanz-sh', canton: 'schaffhausen', name: 'der Bischof von Konstanz', short: 'Konstanz', color: 'P',
    seats: ['neunkirch', 'hallau'], arms: 'konstanz',
    info: 'Er kaufte Neunkirch und baute dort ein Städtchen; nun will er auch über Hallau Schirmherr sein.',
  },
  {
    id: 'laufenburg-sh', canton: 'schaffhausen', name: 'die Grafen von Habsburg-Laufenburg', short: 'Laufenburg', color: 'r',
    seats: ['wilchingen', 'gaechlingen'], arms: 'habsburg',
    info: 'Als Landgrafen im Klettgau halten sie das Hochgericht über die Dörfer der Ebene.',
  },
  {
    id: 'hohenklingen', canton: 'schaffhausen', name: 'die Freiherren von Hohenklingen', short: 'Klingen', color: 'F',
    seats: ['stein-am-rhein', 'hemishofen'],
    info: 'Von ihrer Burg über Stein sind sie Vögte des Klosters St. Georgen und Herren am Untersee.',
  },
  // --- Appenzell (seit 0.13.0) ---
  {
    id: 'stgallen-ap', canton: 'appenzell', name: 'der Abt von St. Gallen', short: 'St. Gallen', color: 'F',
    seats: ['hundwil', 'trogen'], arms: 'abtei-stgallen',
    info: 'Abt Wilhelm von Montfort ist Herr der Gotteshausleute; seine Ammänner sitzen in den Ämtern des Landes.',
  },
  {
    id: 'rosenberg', canton: 'appenzell', name: 'die Herren von Rosenberg', short: 'Rosenberg', color: 'r',
    seats: ['herisau', 'schwellbrunn'],
    info: 'Die Rorschacher Dienstleute des Abts halten das Meieramt Herisau und bauen sich eine eigene Hausmacht auf.',
  },
  // --- St. Gallen (seit 0.13.1) ---
  {
    id: 'abt-sg', canton: 'stgallen', name: 'der Abt von St. Gallen', short: 'St. Gallen', color: 'F',
    seats: ['rorschach', 'altstaetten'], arms: 'abtei-stgallen',
    info: 'Abt Wilhelm von Montfort ist Reichsfürst und Herr vieler Höfe; mit Habsburg liegt er um Wil im Krieg.',
  },
  {
    id: 'toggenburg', canton: 'stgallen', name: 'die Grafen von Toggenburg', short: 'Toggenburg', color: 'r',
    seats: ['lichtensteig', 'uznach'],
    info: 'Vom oberen Thurtal bis an die Linth sammeln die Grafen Burgen, Städtchen und Vogteien.',
  },
  {
    id: 'werdenberg', canton: 'stgallen', name: 'die Grafen von Werdenberg', short: 'Werdenberg', color: 'P',
    seats: ['sargans', 'buchs-sg'],
    info: 'Zwei Linien der Grafen halten am Alpenrhein Werdenberg und Sargans und den Weg nach Chur.',
  },
  {
    id: 'habsburg-sg', canton: 'stgallen', name: 'die Herzöge von Habsburg', short: 'Habsburg', color: 'q',
    seats: ['weesen', 'walenstadt'], arms: 'habsburg',
    info: 'Zwischen Zürichsee und Walensee sichern die Habsburger den Weg nach Glarus und Chur.',
  },
  // --- Aargau (seit 0.14.0) ---
  {
    id: 'habsburg-ag', canton: 'aargau', name: 'die Herzöge von Habsburg', short: 'Habsburg', color: 'r',
    seats: ['brugg', 'aarau'], arms: 'habsburg',
    info: 'König Albrecht und seine Söhne halten das Stammland: Städte, Burgen und Klostervogteien im ganzen Aargau.',
  },
  {
    id: 'habsburg-laufenburg', canton: 'aargau', name: 'die Grafen von Habsburg-Laufenburg', short: 'Laufenburg', color: 'P',
    seats: ['laufenburg', 'biberstein'],
    info: 'Die jüngere Linie des Hauses sitzt am Laufen des Rheins, schwächer als die königlichen Vettern.',
  },
  {
    id: 'konstanz-ag', canton: 'aargau', name: 'der Bischof von Konstanz', short: 'Konstanz', color: 'F',
    seats: ['klingnau', 'kaiserstuhl'], arms: 'konstanz',
    info: 'Der Bischof hat Klingnau, Zurzach und Kaiserstuhl gekauft und lässt sie von seinen Vögten verwalten.',
  },
  // --- Graubünden (seit 0.14.0) ---
  {
    id: 'chur', canton: 'graubuenden', name: 'der Bischof von Chur', short: 'Chur', color: 'F',
    seats: ['fuerstenau', 'zuoz'], arms: 'gotteshausbund',
    info: 'Bischof Siegfried hat eben die Reichsvogtei zurückgeholt; ihm gehören Burgen und Höfe in fast allen Tälern.',
  },
  {
    id: 'vaz', canton: 'graubuenden', name: 'die Freiherren von Vaz', short: 'Vaz', color: 'r',
    seats: ['lantsch', 'thusis'],
    info: 'Neben dem Bischof die stärkste Macht im Land: Herren in Davos, im Schams, Rheinwald und Prättigau.',
  },
  {
    id: 'matsch', canton: 'graubuenden', name: 'die Herren von Matsch', short: 'Matsch', color: 'P',
    seats: ['tarasp', 'poschiavo'],
    info: 'Vögte des Bischofs im Engadin und Münstertal, Vögte Tirols auf Tarasp und Herren im Puschlav.',
  },
  // --- Tessin (seit 0.14.0) ---
  {
    id: 'como', canton: 'tessin', name: 'die Kommune Como', short: 'Como', color: 'P',
    seats: ['lugano', 'mendrisio'],
    info: 'Como schickt Podestà nach Lugano und herrscht über Mendrisio; seine Ghibellinen, die Rusca, bauen Burgen.',
  },
  {
    id: 'mailand', canton: 'tessin', name: 'das Domkapitel von Mailand', short: 'Mailand', color: 'F',
    seats: ['faido', 'giornico'],
    info: 'Vier Domherren aus Mailand sind Herren und Grafen von Leventina und Blenio; ihre Vögte halten Gericht.',
  },
  {
    id: 'orelli', canton: 'tessin', name: 'die Capitanei von Locarno', short: 'Capitanei', color: 'r',
    seats: ['ascona', 'biasca'],
    info: 'Der Adel von Locarno mit den Orelli an der Spitze; Simone Orelli streitet mit Como um die Herrschaft.',
  },
  // --- Waadt (seit 0.14.0) ---
  {
    id: 'savoyen-vd', canton: 'waadt', name: 'Ludwig von Savoyen', short: 'Savoyen', color: 'r',
    seats: ['yverdon', 'morges'], arms: 'savoyen',
    info: 'Der Herr der Waadt gründet Städte, prägt Münzen und nennt sich Graf; mit dem Bischof liegt er im Streit.',
  },
  {
    id: 'lausanne-vd', canton: 'waadt', name: 'der Bischof von Lausanne', short: 'Lausanne', color: 'F',
    seats: ['lutry', 'avenches'],
    info: 'Bischof Wilhelm von Champvent stützt sich aufs Reich und hat den Adel der Waadt gegen Savoyen geeint.',
  },
  {
    id: 'grandson', canton: 'waadt', name: 'die Herren von Grandson', short: 'Grandson', color: 'P',
    seats: ['grandson', 'sainte-croix'],
    info: 'Otto von Grandson, Ritter des Königs von England, und seine Vettern halten Burgen im Nordwesten der Waadt.',
  },
  // --- Wallis (seit 0.14.0) ---
  {
    id: 'sitten', canton: 'wallis', name: 'der Bischof von Sitten', short: 'Sitten', color: 'F',
    seats: ['leuk', 'naters'],
    info: 'Bischof Boniface de Challant ist Graf des Wallis; seine Meier und Viztume sitzen in Leuk, Naters und Visp.',
  },
  {
    id: 'savoyen-vs', canton: 'wallis', name: 'die Grafen von Savoyen', short: 'Savoyen', color: 'r',
    seats: ['monthey', 'conthey'], arms: 'savoyen',
    info: 'Die Grafen halten das Chablais und bauen Conthey und Saillon zu festen Plätzen gegen den Bischof aus.',
  },
  {
    id: 'turn', canton: 'wallis', name: 'die Freiherren vom Turn', short: 'Turn', color: 'P',
    seats: ['niedergesteln', 'kippel'],
    info: 'Peter vom Turn, Freiherr von Niedergesteln und savoyischer Landvogt, führte eben den Adel gegen den Bischof.',
  },
  // --- Neuenburg (seit 0.14.0) ---
  {
    id: 'neuenburg-graf', canton: 'neuenburg', name: 'die Grafen von Neuenburg', short: 'Neuenburg', color: 'r',
    seats: ['boudry', 'travers'], arms: 'neuenburg',
    info: 'Graf Rudolf, genannt Rollin, hat die Aarberger besiegt und will die ganze Grafschaft in seiner Hand.',
  },
  {
    id: 'valangin', canton: 'neuenburg', name: 'die Herren von Valangin', short: 'Valangin', color: 'P',
    seats: ['dombresson'],
    info: 'Die Aarberger in Valangin wollen keinem Grafen dienen und suchen Hilfe beim Bischof von Basel.',
  },
  {
    id: 'staeffis-ne', canton: 'neuenburg', name: 'die Herren von Stäffis', short: 'Stäffis', color: 'F',
    seats: ['saint-aubin', 'bevaix'],
    info: 'Die Herren von Stäffis halten Gorgier in der Béroche und die Vogtei an der Areuse, gestützt auf Savoyen.',
  },
  // --- Genf (seit 0.14.0) ---
  {
    id: 'bischof-genf', canton: 'genf', name: 'der Bischof von Genf', short: 'Bischof', color: 'F',
    seats: ['jussy', 'peney'],
    info: 'Der Bischof ist Stadtherr und Fürst des Reiches, doch Savoyen und die eigenen Bürger bedrängen ihn.',
  },
  {
    id: 'savoyen-ge', canton: 'genf', name: 'die Grafen von Savoyen', short: 'Savoyen', color: 'r',
    seats: ['versoix'], arms: 'savoyen',
    info: 'Amadeus von Savoyen hält die Inselburg in Genf und das Gericht des Bischofs und stützt sich auf die Bürger.',
  },
  {
    id: 'faucigny', canton: 'genf', name: 'die Herren von Faucigny', short: 'Faucigny', color: 'P',
    seats: ['hermance'],
    info: 'Beatrix, Herrin des Faucigny, hält Hermance am Südufer; mit Genfer Grafen und Dauphin steht sie gegen Savoyen.',
  },
];

// Spielweise → Anzahl Rivalen (in der Reihenfolge oben) und Tempo
export const RIVALRY = {
  gemuetlich: { count: 1, pace: 0.5 },
  normal: { count: 2, pace: 1 },
  rau: { count: 3, pace: 1.5 },
};
// Grosse Kantone: so viele Rivalen mehr (viele Orte, sonst wird es zu ruhig)
export const RIVALRY_EXTRA = { bern: 1 };

export const RIVAL_RULES = {
  firstWeeks: 24, // so lange schauen die Rivalen zuerst nur zu
  courtPerWeek: 3, // Werben um einen Ort pro Woche (mal Tempo)
  courtFactor: 0.8, // nötiges Werben = Einfluss für ein Burgrecht ohne Entfernung × Faktor
  rightWeeks: 16, // danach kauft ein Rivale alle so viele Wochen ein Recht (geteilt durch Tempo)
  buyBackFactor: 1.5, // Rechte eines Rivalen kosten dich so viel mehr
  contestFactor: 1.5, // Burgrecht mit einem Ort, der einem Rivalen gehört oder verbunden ist
  warnShare: 0.5, // ab diesem Anteil des Werbens gibt es eine Warnung
  defeatInfluence: 40, // Ansehen, wenn ein Rivale keinen Ort und kein Burgrecht mehr hat (besiegt)
};
