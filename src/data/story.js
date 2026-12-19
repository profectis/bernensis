// Story: Einleitungen der Startorte, Ereignisse und Texte zu den Siedlungsstufen. Nur Daten –
// ausgewertet in src/story/events.js. {ort} wird durch den Namen des eigenen Ortes ersetzt.
//
// Ereignis:
//   id, title, text            Kopf und Text (2–3 Sätze)
//   places                     nur in diesen Startorten (ids aus places.js); fehlt = überall
//   tags                       nur in Orten dieser Landschaften (LANDSCAPES in places.js: see, berg, jura …)
//   when                       Bedingungen, alle müssen gelten:
//     months [0–11], minYear, minPopulation, maxPopulation, freeHousing (freie Wohnplätze),
//     buildings [[typ, …], …]  (je Gruppe mindestens eines), notFlag, flag
//   weight                     relative Häufigkeit (Standard 1)
//   bad                        Unglück: häufiger bei der Spielweise „Rau", seltener bei „Gemütlich"
//   once / cooldownYears       höchstens einmal bzw. frühestens nach so vielen Jahren wieder
//   effects                    Folgen ohne Wahl (Knopf „Weiter")
//   choices                    [{ label, cost, effects }] – cost wird abgezogen und muss vorrätig sein
// effects:
//   resources { nahrung: 20 }  fester Betrag   share { nahrung: -0.1 }  Anteil des Vorrats
//   perBuilding { hof: { nahrung: 8 } }       je Gebäude dieses Typs
//   population 4 · populationShare -0.03 · influence 10 (Ansehen, zählt zum Einfluss) · flag 'name'
//   money 60 (Pfennig; als Kosten: cost.money)

export const INTROS = {
  bern: {
    title: 'Bern, im Frühjahr 1300',
    text: [
      'Vor über hundert Jahren gründete Herzog Berchtold V. von Zähringen die Stadt auf dem Sporn in der Aareschlaufe. Der Legende nach war das erste Tier, das er in den Wäldern erlegte, ein Bär – daher ihr Name.',
      'Seit die Zähringer ausgestorben sind, untersteht Bern nur noch dem König. Die Bürger sind stolz und anspruchsvoll, rings um die Stadt liegt fruchtbares Ackerland, und auf der Aare und den Landstrassen kommen Händler.',
      'Führe Bern zu Grösse – bis der ganze Kanton auf die Stadt hört.',
    ],
  },
  thun: {
    title: 'Thun, im Frühjahr 1300',
    text: [
      'Wo die Aare den Thunersee verlässt, wacht die Burg der Zähringer über das Städtchen. Seit 1218 gehört sie den Grafen von Kyburg, die über Fischer, Schiffleute und Händler herrschen.',
      'Wer ins Oberland will, kommt an Thun nicht vorbei: Schiffe und Flösse legen hier an, und an der Brücke wird Zoll erhoben. Doch unter den Kyburgern keimt ein Streit, der dereinst im Schloss blutig enden wird.',
      'Mache Thun stark, bevor es andere tun.',
    ],
  },
  reutigen: {
    title: 'Rötingen, im Frühjahr 1300',
    text: [
      'Am Fuss der Stockhornkette, nahe der Kander, liegt das kleine Dorf Rötingen. Die Winter sind lang, der Boden ist steinig – doch Wald und Fels gibt es im Überfluss.',
      'Die Herren von Strättligen sind weit, und bald geht die Herrschaft in neue Hände über. Nur die alte Marienkapelle lockt ab und zu Pilger ins Tal.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  frauenfeld: {
    title: 'Frauenfeld, im Frühjahr 1300',
    text: [
      'Über der Murg steht die Burg, um die unter den Kyburgern ein kleines Städtchen gewachsen ist. Seit ihr Geschlecht 1264 erlosch, gebieten die Habsburger über die Stadt; auf der Burg sitzen Ritter, die sich nach Frauenfeld nennen.',
      'Der Boden gehörte einst dem Kloster Reichenau, und noch setzt der Abt den Pfarrer der Stadtkirche ein. Seit wenigen Jahren hält die Stadt ein eigenes Gericht. Die meisten Bürger leben von ihren Äckern an Thur und Murg.',
      'Mache Frauenfeld zum Herz des Thurgaus – bis das ganze Land auf die Stadt hört.',
    ],
  },
  arbon: {
    title: 'Arbon, im Frühjahr 1300',
    text: [
      'Wo die Römer am Bodensee ihr Kastell Arbor Felix bauten, steht heute die Burg des Bischofs von Konstanz. Das Städtchen hinter seiner Mauer lebt vom See, vom Markt und vom Landeplatz der Schiffe.',
      'Seit der junge Konradin hier Hof hielt, richten die Bürger innerhalb der Mauern selbst. Doch der Bischof sitzt fern in Konstanz, und der Abt von St. Gallen schaut begehrlich herüber.',
      'Mache Arbon stark, bevor es andere tun.',
    ],
  },
  tobel: {
    title: 'Tobel, im Frühjahr 1300',
    text: [
      'In einem stillen Tal im Hinterthurgau haben die Grafen von Toggenburg vor siebzig Jahren den Johannitern ein Haus gestiftet. Die Kommende Tobel liegt am Jakobsweg und nimmt Pilger auf.',
      'Ringsum ist hügeliges Land mit kargen Böden und langen Wintern, die Höfe sind klein.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  // --- recherchierte Einleitungen (HLS u. a.), der Schlusssatz nach Art des Ortes ---
  koeniz: {
    title: 'Köniz, im Frühjahr 1300',
    text: [
      'Südwestlich von Bern liegt Köniz an alten Wegen, umgeben von Hügeln, Weilern und Einzelhöfen. Seit 1226 gehört das Haus der Augustiner dem Deutschen Orden, der im Dorf Gericht hält und von Zinsen und Zehnten lebt.',
      'Eine Ringmauer umschliesst den befestigten Wirtschaftshof des Ordenshauses. Die Kirche Peter und Paul war lange auch Pfarrkirche für Bern, bis die Deutschherren der Stadt 1276 eine eigene Pfarrei gewährten.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  muri: {
    title: 'Muri, im Frühjahr 1300',
    text: [
      'Auf sonnigen Terrassen über dem rechten Ufer der Aare liegen Muri und Gümligen. Die Freiherren von Montenach haben Güter und Kirchensatz an das Kloster Interlaken verkauft, und seit 1298 gebietet hier die Stadt Bern.',
      'Im Boden bei der Michaelskirche liegen Mauern einer römischen Villa. Muri zählt zu den vier Kirchspielen rund um die Stadt, deren Markt nur eine Wegstunde entfernt ist.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  bolligen: {
    title: 'Bolligen, im Frühjahr 1300',
    text: [
      'An der Strasse von Bern nach Burgdorf liegt Bolligen, Mitte eines grossen Kirchspiels mit vielen Weilern und Höfen. Die Burg Gerenstein der Herren von Montenach hat Bern 1298 gebrochen; seither reicht der Arm der Stadt bis hierher.',
      'Im Dorf treffen sich Boten Berns und der Grafen von Kyburg zu Verhandlungen. Den Kirchensatz hat Ulrich vom Stein 1274 dem Kloster Interlaken geschenkt.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  bremgarten: {
    title: 'Bremgarten, im Frühjahr 1300',
    text: [
      'In einer Schlaufe der Aare, unterhalb von Bern, sitzen die Herren von Bremgarten. Ihre Burg und das ummauerte Städtchen daneben hat Bern vor zwei Jahren nach dem Gefecht am Donnerbühl zerstört.',
      'Ausserhalb der Mauern steht die alte Michaelskirche, und eine Fähre führt über den Fluss. Die Herren sind geschwächt, und bald könnten die Johanniter von Münchenbuchsee Herrschaft, Kirche und Fähre übernehmen.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  worb: {
    title: 'Worb, im Frühjahr 1300',
    text: [
      'Im oberen Worblental, umgeben von Ackerdörfern, wacht die alte Burg Worb mit Bergfried und Palas. Herrschaft und Burg haben vor einigen Jahrzehnten die Freiherren von Kien geerbt.',
      'Neben der Mauritiuskirche leben Bauern, die mit Trimstein und Richigen die Weiden im Gschneitwald teilen. Noch sind die Kien nicht Burger von Bern, doch die Stadt rückt näher.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  belp: {
    title: 'Belp, im Frühjahr 1300',
    text: [
      'Wo die Gürbe aus ihrem Tal ins Belpmoos tritt, liegt Belp links der Aare. Hier herrschen die Freiherren von Belp-Montenach, doch ihre Burg am Belpberg hat Bern 1298 nach dem Gefecht am Donnerbühl zerstört.',
      'Die Gürbe überschwemmt oft das Dorf, die Aare die Allmend. Bern drängt die Freiherren in ein Burgrecht, und sie hoffen, bald im Dorf eine neue Burg bauen zu dürfen.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  muensingen: {
    title: 'Münsingen, im Frühjahr 1300',
    text: [
      'Am Hang über dem Talboden der Aare liegt Münsingen, eine Station am Weg von Bern ins Oberland. Die Grafen von Kyburg haben die Herrschaft ihren Dienstleuten, den Senn von Münsingen, zu Lehen gegeben; deren Burg steht im Dorf.',
      'Die Martinskirche ist Mitte einer grossen Pfarrei, und im Boden liegen Reste eines römischen Bades. Noch steht die Burg der Senn, doch Bern blickt misstrauisch auf die Leute der Kyburger.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  konolfingen: {
    title: 'Konolfingen, im Frühjahr 1300',
    text: [
      'Am Hang über einem moorigen Talboden liegt das Bauerndorf Konolfingen an der Hohsträss. Hier tagt das Landgericht der Grafen von Kyburg, mit Landstuhl und Richtstätte; das Dorfgericht gehört zur Herrschaft Münsingen.',
      'Zur Kirche gehen die Leute nach Münsingen. Die nasse Weide im Moos am Kiesenbach teilt man mit Stalden, Niederhünigen und Ursellen.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  wichtrach: {
    title: 'Wichtrach, im Frühjahr 1300',
    text: [
      'Rechts der Aare, an der Landstrasse von Bern nach Thun, liegt Wichtrach mit seiner Mauritiuskirche. Grund, Gericht und Kirche gehören dem fernen Kloster Einsiedeln, das Landgericht den Grafen von Kyburg.',
      'Auch die Klöster Interlaken, Fraubrunnen und Frienisberg haben hier Güter. Bei der Kirche liegen Reste einer grossen römischen Villa im Boden, und der breite Talboden bietet Acker und Weide.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  gerzensee: {
    title: 'Gerzensee, im Frühjahr 1300',
    text: [
      'Auf einer Terrasse über einem kleinen See liegt Gerzensee, zwischen dem Belpberg und der Aare. Die Herrschaft ist unter mehrere Herren geteilt; auf dem Hügel Festi steht die Burg der Freiherren von Kramburg.',
      'Mittelpunkt des Dorfes ist die Marienkirche, schon 1228 genannt. Auf dem Bergrücken liegen verstreute Höfe, und das Ackerland ist knapp.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  oberdiessbach: {
    title: 'Oberdiessbach, im Frühjahr 1300',
    text: [
      'Im Tal der Chise, am Fuss der Falkenfluh, liegt Diessbach. Der Hof kam 1218 aus dem Erbe der Zähringer an die Grafen von Kyburg, und über dem Tal steht die Burg Diessenberg.',
      'Zur Herrschaft gehören Höfe in Hauben, Aeschlen, Bleiken und am Kurzenberg. Das Land ist hügelig, die Höfe liegen verstreut zwischen Wald und Weide.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  kiesen: {
    title: 'Kiesen, im Frühjahr 1300',
    text: [
      'Wo Chise und Rotache in die Aare münden, liegt das kleine Dorf Kiesen mit seinen Einzelhöfen. Das Kloster Interlaken besitzt hier Güter und Vogteirechte, und bei einem Hof steht eine Burg.',
      'Zur Kirche gehen die Leute nach Wichtrach. Die Aare bringt Fische, aber auch Hochwasser in die Au.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  riggisberg: {
    title: 'Riggisberg, im Frühjahr 1300',
    text: [
      'Zwischen Längenberg und Gurnigel liegt Riggisberg über dem Gürbetal. Das Priorat Rüeggisberg besitzt hier Güter, und die Herrschaft ist mit Burgistein verbunden.',
      'Kirchlich gehört das Dorf zur grossen Pfarrei Thurnen, hat aber eine Kapelle mit romanischem Chorturm. Die Herren von Riggisberg sind Burger von Freiburg geworden und haben hier kaum noch Besitz.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  schwarzenburg: {
    title: 'Schwarzenburg, im Frühjahr 1300',
    text: [
      'Zwischen Sense und Schwarzwasser liegt das Land der Grasburg, die auf einem Sandsteinsporn über der Sense steht. Die Burg ist Reichslehen; das Haus Habsburg lässt sie durch Ritter aus Freiburg als Reichsvögte verwalten.',
      'Zur Kirche gehen die Leute nach Wahlern, auf den Hügel. Manche Vögte halten die Burg als Pfand, und bald könnte sie an die Grafen von Savoyen verpfändet werden.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  wattenwil: {
    title: 'Wattenwil, im Frühjahr 1300',
    text: [
      'Am Osthang des Gurnigels, im oberen Gürbetal, verteilen sich die Höfe von Wattenwil. Der Ort gehört zur Landgrafschaft Burgund links der Aare, über die die Grafen von Neuenburg-Nidau gebieten.',
      'Eine Burg gibt es nicht, wohl aber eine Richtstätte mit Galgen, und die Pfarrkirche steht in Thurnen. Die wilde Gürbe und Erdrutsche plagen den Talboden.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  blumenstein: {
    title: 'Bluomenstein, im Frühjahr 1300',
    text: [
      'Im obersten Gürbetal, am Rand des Stockentals, liegt Bluomenstein. Über dem Fallbach steht die Stammburg der Herrschaft, unterhalb davon ihre Eigenkirche.',
      'Die alte Niklauskirche soll bald einem Neubau weichen. Ringsum steigt das Land zu Wald und Weiden an.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  uetendorf: {
    title: 'Uetendorf, im Frühjahr 1300',
    text: [
      'Auf Moränenhügeln westlich der Aare liegt Uetendorf, einst ein burgundischer Königshof, den Kaiser Otto III. 994 dem Kloster Selz im Elsass schenkte. Nach dem Ort nennen sich Herren, die im Rat von Bern sitzen.',
      'Zur Kirche gehen die Leute nach Amsoldingen. Kander und Glütschbach überschwemmen die gemeinsamen Weiden, und man muss Wehre bauen.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  thierachern: {
    title: 'Thierachern, im Frühjahr 1300',
    text: [
      'Am linken Ufer der Aare, unweit von Thun, liegt Thierachern mit Wahlen und Egg. Das Dorfgericht gehört zur Herrschaft der Freiherren von Strättligen.',
      'Die Martinskirche zählt zu den alten Kirchen rund um den Thunersee. Die Kander fliesst durch die Allmend zur Aare, und gegen ihr Hochwasser braucht es mühsame Verbauungen.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  amsoldingen: {
    title: 'Amsoldingen, im Frühjahr 1300',
    text: [
      'Am kleinen Amsoldingersee, zwischen Thun und Stockhorn, bestimmt das Chorherrenstift das Leben im Dorf. Die Chorherren von Sankt Mauritius haben Pfründen, Güter und Rechte bis an den Thunersee.',
      'Ihre grosse Kirche ist alt und zum Teil aus Steinen der Römerstadt Aventicum gebaut. Bald gibt sich das Stift neue Satzungen und eine Schule.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  steffisburg: {
    title: 'Steffisburg, im Frühjahr 1300',
    text: [
      'Am Ausgang des Zulgtals, nördlich von Thun, liegt Steffisburg. Es gehört zum Äusseren Amt der Grafschaft Thun der Grafen von Kyburg, deren Dienstleute hier Güter haben.',
      'Den Kirchensatz der Stephanskirche hält das Kloster Interlaken. Bald werden am Gewerbekanal Mühlen klappern, und an den Hängen wachsen erste Reben.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  hilterfingen: {
    title: 'Hilterfingen, im Frühjahr 1300',
    text: [
      'Am rechten Ufer des Thunersees, neben Oberhofen, liegt Hilterfingen. Die Freiherren von Oberhofen haben den Ort dem Stift Amsoldingen übergeben; ein Ammann aus dem Dorf verwaltet Grund und Gericht für die Chorherren.',
      'Um die Andreaskirche, eine der zwölf alten Thunerseekirchen, streiten das Stift und das Kloster Interlaken. Zwischen Wasser und Hang ist das Ackerland knapp, umso wichtiger sind Fischfang und Reben.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  sigriswil: {
    title: 'Sigriswil, im Frühjahr 1300',
    text: [
      'Hoch über dem rechten Ufer des Thunersees verteilen sich die Bäuerten von Sigriswil. Das Land gehört zum Äusseren Amt der Grafschaft Thun der Grafen von Kyburg; Gericht hält man im Freigericht an der Lauenen.',
      'Die Galluskirche und die Alpen im Justistal gehören dem Kloster Interlaken. Die Leute roden den Bergwald, um neue Weiden zu gewinnen.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  spiez: {
    title: 'Spiez, im Frühjahr 1300',
    text: [
      'Auf einem Rücken zwischen Kander und Thunersee liegt Spiez, ein Städtchen mit Mauer und Tor am Fuss der Burg. Burg und Ort sind Reichslehen in der Hand Thürings von Brandis; Anteile an der Burg haben auch die Freiherren von Strättligen und andere Adlige.',
      'Seit 1280 hält das Städtchen jede Woche Markt, und die Laurentiuskirche zählt zu den zwölf alten Thunerseekirchen. Im Südwesten bedroht die wilde Kander die Felder.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  wimmis: {
    title: 'Wimmis, im Frühjahr 1300',
    text: [
      'Vor der Simmenporte, zwischen Simmenfluh und Burgfluh und unter dem Niesen, liegt Wimmis mit Burg und Städtchen. Burg und Vogtei gehören den Freiherren von Weissenburg, die weit ins Simmental gebieten.',
      'Wer mit Vieh, Salz, Korn oder Wein ins Simmental zieht, muss hier vorbei. Doch vor zwei Jahren haben Berner Truppen das Städtchen geplündert, und der Streit ist nicht beigelegt.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  laupen: {
    title: 'Laupen, im Frühjahr 1300',
    text: [
      'Auf einem Sandsteinsporn über der Sense, nahe ihrer Mündung in die Saane, wacht die Reichsburg Laupen über das Städtchen. Seit 1275 hat es ein Stadtrecht nach Berner Vorbild; die Burg verwalten Vögte für den König aus dem Haus Habsburg.',
      'Laupen liegt an der Strasse zwischen Bern und Freiburg, mitten zwischen zwei Rivalen. Bald sucht das Städtchen ein Bündnis mit Bern.',
      'Mache Laupen stark, bevor es andere tun.',
    ],
  },
  biel: {
    title: 'Biel, im Frühjahr 1300',
    text: [
      'Am Fuss des Juras, zwischen See und der Schlucht der Schüss, liegt Biel auf seinem Felsvorsprung. Der Bischof von Basel hat das Städtchen vor gut siebzig Jahren gegründet; sein Meier wacht über die Bürger, denen er vor vier Jahren eine Handfeste gab.',
      'Am Jurahang wachsen Reben, im See wird gefischt, die Handwerker bilden Zünfte. Seit 1279 ist Biel mit Bern im Burgrecht verbunden, ein Band, das den Bischof noch beschäftigen wird.',
      'Führe Biel zu Grösse – bis das ganze Land auf die Stadt hört.',
    ],
  },
  nidau: {
    title: 'Nidau, im Frühjahr 1300',
    text: [
      'Wo die Zihl den Bielersee verlässt, steht die Burg Nidau mitten im Wasser, von Flussarmen umschlossen. Hier sitzen die Grafen von Neuenburg-Nidau; die Burg tragen sie vom Bischof von Basel zu Lehen.',
      'Um die Burg wächst ein kleines Burgstädtchen, noch ohne geschriebenes Stadtrecht. Das Wasser schützt gut, doch ringsum ist nasses Land und fester Boden knapp.',
      'Mache Nidau stark, bevor es andere tun.',
    ],
  },
  bueren: {
    title: 'Büren, im Frühjahr 1300',
    text: [
      'Unter dem Städtiberg drängt sich Büren in den Engpass zwischen Berg und Aare. Oben steht die Burg Strassberg; ihre Herren, ein Zweig des Hauses Neuenburg, gaben dem Ort vor vierzig Jahren das Stadtrecht.',
      'Am Ufer legen die Aareschiffe an, an der Landstrasse wird umgeladen, und am Fluss erhebt man Zoll. Einen Markt gibt es, doch zwischen Berg und Wasser bleibt wenig Land.',
      'Mache Büren stark, bevor es andere tun.',
    ],
  },
  aarberg: {
    title: 'Aarberg, im Frühjahr 1300',
    text: [
      'Auf einer Insel zwischen der Aare und einem Nebenarm liegt das ummauerte Städtchen Aarberg. Die Grafen von Aarberg, ein Zweig des Hauses Neuenburg, halten hier den einzigen Übergang über die Aare zwischen Bern und Büren.',
      'Händler und Pilger ziehen über die Brücken, und unweit des Brückenkopfs steht das alte Pilgerspital Bargenbrück. Jahrmärkte beleben die Gasse zwischen den Holzhäusern, doch auf der Insel ist kaum Platz für Äcker.',
      'Mache Aarberg stark, bevor es andere tun.',
    ],
  },
  erlach: {
    title: 'Erlach, im Frühjahr 1300',
    text: [
      'Auf einem Sporn des Jolimont am oberen Ende des Bielersees liegen Burg und Städtchen Erlach. Die Grafen von Neuenburg-Nidau gaben ihm Handfeste und Markt; die Burg hüten ihre Kastlane aus dem Geschlecht von Erlach.',
      'An den Hängen reift Wein, Fischer und Schiffleute leben vom See. Draussen im Wasser liegt die St. Petersinsel, und unweit beten die Mönche von St. Johannsen.',
      'Mache Erlach stark, bevor es andere tun.',
    ],
  },
  ins: {
    title: 'Ins, im Frühjahr 1300',
    text: [
      'Ins liegt am südlichen Ausläufer des Schaltenrains, hoch über dem weiten Grossen Moos. Das Dorf gehört zur Herrschaft Erlach der Grafen von Neuenburg-Nidau; auf dem Hügel stand einst die Hasenburg der Grafen von Fenis.',
      'Unten dehnt sich das Moos, nass und unwegsam, bis an den Neuenburgersee. Die Marienkirche ist alt, und am Hügel liegen Grabhügel aus uralter Zeit.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  lyss: {
    title: 'Lyss, im Frühjahr 1300',
    text: [
      'Lyss liegt am Lyssbach, wo er aus den Hügeln in die Ebene der Aare tritt. Das Dorf gehört zur Herrschaft der Grafen von Aarberg, eine Wegstunde flussaufwärts.',
      'Zwei Kirchen hat der Ort, in Ober- und in Niederlyss; die Marienkirche auf dem Kirchhübeli gehört seit 1282 dem Frauenkloster Interlaken. Aare und Bach haben die Ebene aufgeschüttet, und Hochwasser ist hier nichts Neues.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  twann: {
    title: 'Twann, im Frühjahr 1300',
    text: [
      'Am Nordufer des Bielersees, zwischen steilen Rebhängen und dem Wasser, liegt Twann. Die Herren von Twann, die auf der Fluh über dem Dorf sassen, sind ausgestorben; durch Erbe ist die Herrschaft an die Freiherren von Diesse gekommen.',
      'Man lebt vom Wein, vom Fisch und vom Vieh, und auch Klöster von weit her besitzen hier Reben. Zwischen Fels und See bleibt kaum Platz für Äcker.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  muenchenbuchsee: {
    title: 'Münchenbuchsee, im Frühjahr 1300',
    text: [
      'Am Rand des Moosseetals liegt Buchsee, wo vor hundertzwanzig Jahren der Jerusalempilger Cuno seine Dörfer den Johannitern schenkte. Seither gebietet hier der Komtur über Dorf, Gericht und Kirche.',
      'Hinter der Mauer der Komturei, um die alte Burg Cunos, finden Pilger Herberge und Arme ihr Brot, und im Chor leuchtet farbiges Glas. Die Brüder haben Güter weit herum, bis Wankdorf vor Bern und an den Bielersee.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  jegenstorf: {
    title: 'Jegenstorf, im Frühjahr 1300',
    text: [
      'Nördlich von Bern steht die Wasserburg der Herren von Jegistorf, einst Dienstleute der Zähringer. Ihr Geschlecht neigt sich dem Ende zu, und schon fassen die Berner von Erlach hier Fuss.',
      'Die Herren haben ihre eigene Kirche im Dorf, über schwere Fälle richtet das kyburgische Landgericht in Zollikofen. Ringsum liegt offenes Ackerland, und die Stadt Bern ist nur wenige Wegstunden entfernt.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  fraubrunnen: {
    title: 'Fraubrunnen, im Frühjahr 1300',
    text: [
      'Wo das kyburgische Gut Mülinen lag, haben die Grafen Hartmann von Kyburg vor über fünfzig Jahren ein Kloster für Zisterzienserinnen gestiftet, den Brunnen der seligen Maria. Der Abt von Frienisberg wacht über die Schwestern, die Kyburger über ihren Schutz.',
      'Die Nonnen stammen aus Familien von Bern, Solothurn und Burgdorf, und das Kloster sammelt Höfe, Gerichte und Reben am Bielersee. Nach dem Brand vor zwanzig Jahren ist es erneuert worden.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  frienisberg: {
    title: 'Frienisberg, im Frühjahr 1300',
    text: [
      'Im Hügelland westlich von Bern liegt die Zisterzienserabtei Frienisberg, die man auch Aurora nennt. Graf Udelhard von Saugern hat sie gestiftet, und vor über hundertsechzig Jahren kamen die ersten Mönche aus Lützel.',
      'Das Kloster ist reich: Es hat Güter in fünfundvierzig Dörfern, Kirchen weit herum und Reben am Bielersee. Die Mönche pflügen kaum noch selbst, sie leben von Zinsen und Zehnten.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  utzenstorf: {
    title: 'Utzenstorf, im Frühjahr 1300',
    text: [
      'An der Emme liegt Utzenstorf, nahe beim Dorf die Burg Landshut. Sie ist Mittelpunkt eines kyburgischen Amtes, und die Grafen von Kyburg haben Grund und Gericht im ganzen Dorf.',
      'Auf der Burg sitzen die Herren von Uzansdorf. Die Emme ist launisch und tritt oft über die Ufer, eine Brücke gibt es nicht.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  burgdorf: {
    title: 'Burgdorf, im Frühjahr 1300',
    text: [
      'Wo die Emme aus ihrem Tal ins offene Land tritt, steht die Zähringerburg auf dem Fels über Burgdorf. Seit 1218 gehören Burg und Stadt den Grafen von Kyburg, die den Bürgern ihre Handfeste bestätigen.',
      'Die Mauern umschliessen nun auch die Unterstadt. Burgdorf hat den einzigen Markt weit und breit, und über die Emmebrücke läuft Verkehr und Zoll. Noch sitzen die Grafen fest, doch die Stadt Bern ist ein mächtiger Nachbar.',
      'Führe Burgdorf zu Grösse – bis das ganze Land auf die Stadt hört.',
    ],
  },
  kirchberg: {
    title: 'Kirchberg, im Frühjahr 1300',
    text: [
      'Kirchberg liegt am rechten Ufer der Emme, auf altem Königsgut, das vor rund dreihundert Jahren an das ferne Kloster Selz im Elsass kam. Die Vogtei führen die Herren von Thorberg.',
      'Ulrich von Thorberg hat den Ort befestigt und vor siebzehn Jahren von König Rudolf Stadtrecht, Wochenmarkt und volles Gericht erhalten. Noch ist Kirchberg aber mehr Dorf als Stadt.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  sumiswald: {
    title: 'Sumiswald, im Frühjahr 1300',
    text: [
      'Im Hügelland des Emmentals an der Grüne liegt Sumiswald. Vor fünfundsiebzig Jahren schenkte der letzte Freiherr Lütold seine Herrschaft dem Deutschen Orden, und nun gebietet der Komtur von der Ordensburg über dem Dorf.',
      'Dafür müssen die Ordensbrüder ein Spital für Arme und Pilger führen. Zur Herrschaft gehören Kirchen, Talgüter, Alpen und Wälder bis an den Napf, doch Äcker sind rar im steilen Land.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  langnau: {
    title: 'Langnau, im Frühjahr 1300',
    text: [
      'Beidseits der Ilfis, auf Terrassen über dem Hochwasser, liegen die Höfe von Langnau. Eine geschlossene Herrschaft gibt es nicht: Die Abtei Trub, die Kyburger und die Habsburger teilen sich Höfe und Rechte.',
      'Von der Burg Spitzenberg aus verwalten die Habsburger ihre Höfe, die Martinskirche besetzt Trub mit eigenen Mönchen. Das Land ist hügelig und erst spät gerodet, die Äcker sind klein.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  signau: {
    title: 'Signau, im Frühjahr 1300',
    text: [
      'Im oberen Emmental liegt Signau, Kern der Freiherrschaft der Herren von Signau. Von ihrer Burg aus gebieten sie über Dorf und Höfe, und die Kirche ist ihre Eigenkirche.',
      'Lange folgten die Freiherren den Kyburgern, nun suchen sie die Nähe Habsburgs. Das Land ist hoch und hügelig, das Vieh weidet auf der Allmend, und für Äcker bleibt wenig Platz.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  trub: {
    title: 'Trub, im Frühjahr 1300',
    text: [
      'Tief im Trubertal hat Thüring von Lützelflüh vor rund hundertfünfundsiebzig Jahren ein Kloster gestiftet. Die Benediktinerabtei zum Heiligen Kreuz ist Grund- und Gerichtsherrin im Tal, Kastvögte sind die Nachfahren des Stifters.',
      'Seit vierzehn Jahren steht Trub im Burgrecht mit Bern. Die Mönche betreuen Pfarreien weit im Emmental, doch das Tal ist eng, steil und abgelegen.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  langenthal: {
    title: 'Langenthal, im Frühjahr 1300',
    text: [
      'An der Langete im Oberaargau liegt Langenthal. Die Zisterzienser von St. Urban haben vor einem Vierteljahrhundert den Herren von Luternau ihre Rechte im Dorf abgekauft, mussten Gericht und festes Haus aber den Grünenbergern zu Lehen geben.',
      'Die Mönche leiten das Wasser der Langete auf die Wiesen und halten einen Fischweiher. Die Kirche gehört ihnen schon lange, um die Rechte im Dorf wird noch gestritten.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  herzogenbuchsee: {
    title: 'Herzogenbuchsee, im Frühjahr 1300',
    text: [
      'Auf altem Gut der Zähringer im Oberaargau liegt Buchsee. Seit über zweihundert Jahren gehören Güter und Kirche dem Kloster St. Peter im Schwarzwald, das hier eine Propstei mit einem Meierhof hält.',
      'Kastvögte sind die Grafen von Kyburg, deren Amt Buchsee hohe und niedere Gerichte hält. Die Martinskirche ist alt, und bald nennt man den Ort Herzogenbuchsee, damit man ihn nicht mit dem anderen Buchsee bei Bern verwechselt.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  wangen: {
    title: 'Wangen, im Frühjahr 1300',
    text: [
      'Am rechten Ufer der Aare, gegenüber von Wiedlisbach, haben die Kyburger das Städtchen Wangen angelegt. Eine Burg bewacht den Flussübergang, und ein Schultheiss führt die Bürger.',
      'Älter als die Stadt ist die Propstei der Mönche von Trub, deren Kirche grösser ist als jene im Mutterkloster. Wer vom Jura her nach Süden will, quert hier die Aare.',
      'Mache Wangen stark, bevor es andere tun.',
    ],
  },
  aarwangen: {
    title: 'Aarwangen, im Frühjahr 1300',
    text: [
      'Am Ufer der Aare liegt das Dorf Aarwangen bei einem alten Flussübergang. Hier bauen die Herren von Aarwangen, einst Dienstleute der Kyburger und nun im Dienst Habsburgs, ihre kleine Herrschaft auf.',
      'Ritter Walter war Schultheiss von Burgdorf und zog mit König Rudolf in den Krieg. Am Ufer wacht die Wasserburg der Herren über die Brücke, auf der die Strasse von Langenthal nach Basel die Aare quert.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  huttwil: {
    title: 'Huttwil, im Frühjahr 1300',
    text: [
      'Am Oberlauf der Langete liegt Huttwil, ein kleiner Ort mit Mauern. Er gehört den Grafen von Kyburg, und ein Schultheiss spricht für die Bürger.',
      'Seit den Kämpfen zwischen Habsburg und Savoyen ist der Ort befestigt, die Mauern sind noch jung. Ringsum liegt Hügelland, die Äcker sind klein, und ob die Mauern halten, wird sich noch zeigen.',
      'Mache Huttwil stark, bevor es andere tun.',
    ],
  },
  wiedlisbach: {
    title: 'Wiedlisbach, im Frühjahr 1300',
    text: [
      'Am Jurasüdfuss, nahe der Aare bei Wangen, liegt das Mauerstädtchen Wiedlisbach. Die Grafen von Froburg haben es als Stützpunkt ihrer Herrschaft Bipp gegründet, nun ist Bipp an die Grafen von Neuenburg-Nidau gekommen.',
      'Mauern und Tore schützen das Städtchen, ein Schultheiss führt die Bürger. Sie beten in der Kapelle der heiligen Katharina, die Pfarrkirche steht in Oberbipp.',
      'Mache Wiedlisbach stark, bevor es andere tun.',
    ],
  },
  aarmuehle: {
    title: 'Aarmühle, im Frühjahr 1300',
    text: [
      'Auf dem Bödeli zwischen Thuner- und Brienzersee steht bei der Aarebrücke das Augustinerkloster Interlaken. Ringsum bestellen Bauern die Zelgen des Klosters, Kastvögte sind die Freiherren von Eschenbach.',
      'Das Kloster ist die grösste geistliche Grundherrschaft im Oberland, neben den Chorherren leben hier viele Schwestern. Doch jenseits der Aare ist auf Klosterboden das Städtchen Unterseen entstanden, gegen den Willen der Chorherren.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  unterseen: {
    title: 'Unterseen, im Frühjahr 1300',
    text: [
      'Zwischen den Seen, an der Aarebrücke der alten Strasse ins Oberland, hat Freiherr Berchtold von Eschenbach vor zwanzig Jahren ein Städtchen mit Mauer und Graben gegründet. König Rudolf hat den Bau erlaubt, und seit letztem Jahr gilt hier Berner Stadtrecht.',
      'Schifflände und Sust machen Unterseen zum Umschlagplatz zwischen den Seen. Doch der Boden gehört dem Kloster Interlaken, das die neue Stadt nur widerwillig duldet.',
      'Mache Unterseen stark, bevor es andere tun.',
    ],
  },
  brienz: {
    title: 'Brienz, im Frühjahr 1300',
    text: [
      'Am oberen Ende des Brienzersees liegt Brienz, die Kirche steht auf einem Hügel über dem Wasser. Die Freiherren von Ringgenberg halten die Reichsvogtei am See und sprechen hier Recht über Leib und Leben.',
      'Die Leute leben vom Vieh auf Alpen wie der Planalp, dazu von Fischfang und Schifffahrt. Zwischen Fels und Wasser bleibt nur wenig Ackerland.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  meiringen: {
    title: 'Meiringen, im Frühjahr 1300',
    text: [
      'Im Haslital, wo die Wege über Brünig, Grimsel, Susten und Joch zusammenkommen, ist Meiringen der Hauptort. Das Land untersteht direkt dem König, ein Amtmann sitzt im Dorf, und seit 1275 sind die Landleute mit Bern verbündet.',
      'Säumer und Händler machen hier Halt, auf den Alpen weidet Kleinvieh. Doch die Könige brauchen Geld, und ein freies Reichsland lässt sich leicht verpfänden.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  grindelwald: {
    title: 'Grindelwald, im Frühjahr 1300',
    text: [
      'Im Tal der Schwarzen Lütschine liegt Grindelwald zu Füssen gewaltiger Berge und Gletscher. Schon 1146 hat der König dem Kloster Interlaken hier Reichsgut überlassen, und Stück um Stück kauft es den Freiherren ihre Rechte ab.',
      'Die Talleute leben von Vieh und Alpen, die steinerne Marienkirche gehört dem Kloster. Als Gotteshausleute schulden sie Interlaken Zins und Heerfolge.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  lauterbrunnen: {
    title: 'Luterbrunnen, im Frühjahr 1300',
    text: [
      'Im engen Trogtal der Weissen Lütschine stürzen Bäche über hohe Felswände, die Urkunden nennen den Ort «an der klaren Quelle». Ein Teil des Tals gehört noch zur Herrschaft Unspunnen, doch das Kloster Interlaken kauft Leute, Güter und Alpen nach und nach auf.',
      'Der Talboden ist schmal, eine eigene Kirche gibt es nicht. Bald werden Walliser über die Berge kommen und das hintere Tal besiedeln.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  frutigen: {
    title: 'Frutigen, im Frühjahr 1300',
    text: [
      'Wo Kander und Engstligen zusammenfliessen, liegt Frutigen am Weg ins Wallis. Die Talleute führen ein eigenes Siegel, Herren sind die Freiherren von Wädenswil als Erben der Kien.',
      'Über Gemmi und Lötschenpass führen uralte Wege ins Wallis, und Burgen wachen über das Tal. Die Kirche des heiligen Quirinus ist uralt, doch das Tal ist eng und steil.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  adelboden: {
    title: 'Adelboden, im Frühjahr 1300',
    text: [
      'Zuhinterst im Engstligental, hoch über Frutigen, roden Bauern den Bergwald. Das Land gehört zur Talschaft und Pfarrei Frutigen und damit den Freiherren von Wädenswil.',
      'Auf den Alpen Engstligen und Sillern weidet schon lange Vieh, und auch die Walliser haben ein Auge darauf. Eine Kirche gibt es nicht, der Weg nach Frutigen ist weit.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  erlenbach: {
    title: 'Erlenbach, im Frühjahr 1300',
    text: [
      'Im Niedersimmental, am Fuss des Stockhorns, liegt Erlenbach mit seiner alten Michaelskirche. Die Herrschaft ist wohl durch Erbe an die Freiherren von Weissenburg gekommen, die von ihrer Burg talaufwärts das untere Tal beherrschen.',
      'Alte Wehrbauten sichern das Dorf, und die Kirche versorgt auch die Leute aus dem Diemtigtal. Zwischen Simme und steilen Hängen gibt es Weide und Wald, aber wenig flaches Land.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  zweisimmen: {
    title: 'Zweisimmen, im Frühjahr 1300',
    text: [
      'Wo Grosse und Kleine Simme zusammenfliessen, gabeln sich die Saumwege ins Wallis und an den Genfersee. Über dem Dorf wacht die Burg Mannenberg, sie gehört den Walliser Freiherren von Raron.',
      'Die Marienkirche ist Mittelpunkt eines weiten Kirchspiels bis an die Lenk, und Säumer ziehen mit ihren Lasten durch. Doch bald geht die Herrschaft an die Freiherren von Strättligen.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  saanen: {
    title: 'Saanen, im Frühjahr 1300',
    text: [
      'Im oberen Saanetal ist Saanen der Hauptort einer weiten Landschaft, in den Urkunden heisst es Gissinay. Herren sind die Grafen von Greyerz, die das Land als Vasallen Savoyens halten.',
      'Die Mauritiuskirche ist Mittelpunkt einer grossen Pfarrei, mehrere Priester versehen sie. Saumwege führen ins Wallis und in die Waadt, die Leute leben von Vieh, Alpen und Wald, doch Ackerland ist knapp.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  lenk: {
    title: 'Lenk, im Frühjahr 1300',
    text: [
      'Zuhinterst im Obersimmental, unter Wildstrubel und Gletschern, liegen verstreute Höfe an der jungen Simme. Das Land gehört zur Herrschaft Mannenberg und zum Eigengut der Walliser Freiherren von Raron.',
      'Eine Pfarrkirche gibt es nicht, zur Messe ist der Weg weit. Die Winter sind lang, und Ackerland ist rar.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  laneuveville: {
    title: 'La Neuveville, im Frühjahr 1300',
    text: [
      'Über dem Ufer des Bielersees hat der Fürstbischof von Basel vor wenigen Jahren die Burg Schlossberg erbauen lassen. Sie sichert die Südgrenze seines Landes gegen die Grafen von Neuenburg.',
      'Unten am See, im umstrittenen Nugerol, steht noch keine Stadt. Doch der Bischof will den Neuenburgern einen Riegel vorschieben, und bald soll hier eine neue Stadt entstehen.',
      'Mache La Neuveville stark, bevor es andere tun.',
    ],
  },
  moutier: {
    title: 'Moutier, im Frühjahr 1300',
    text: [
      'Im Birstal zwischen zwei Felsklusen liegt Moutier um das alte Kloster, das um 640 gegründet wurde. Heute leben hier Chorherren, ihr Propst gebietet über die Propstei, Landesherr ist der Fürstbischof von Basel.',
      'Die Stiftskirche und ein Spital prägen den Flecken. Vor einer Generation hat ein grosser Brand ihn heimgesucht, und in den engen Klusen ist wenig Platz für Äcker.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  saintimier: {
    title: 'Saint-Imier, im Frühjahr 1300',
    text: [
      'Hoch im Tal der Schüss steht die romanische Stiftskirche von Saint-Imier, wo einst der heilige Himerius als Einsiedler gelebt haben soll. Seit 1264 ist das Erguel bischöflich, der Meier von Biel übt die Vogtei für den Fürstbischof von Basel aus.',
      'Zur Stiftskirche kommt die alte Pfarrkirche St. Martin, und der Meier von Saint-Imier ist der erste unter den Meiern des Erguel. Das Tal ist rau und waldig, die Winter sind lang.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  tavannes: {
    title: 'Tavannes, im Frühjahr 1300',
    text: [
      'Nahe der Birsquelle, unter dem Felsentor von Pierre Pertuis, liegt Tavannes an der alten Römerstrasse über den Jura. Das Dorf ist eine Meierei der Propstei Moutier-Grandval, Landesherr ist der Fürstbischof von Basel.',
      'Die Pfarrei gehört der Abtei Bellelay, und die Herren von Tavannes zählen zu den mächtigen Familien des Bistums. Die Kapelle im Dorf ist schon seit über vierhundert Jahren bezeugt.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  courtelary: {
    title: 'Courtelary, im Frühjahr 1300',
    text: [
      'Im Tal der Schüss, unter den Höhen des Chasseral, liegt Courtelary mit seiner kleinen Kirche, die man zu Ehren des heiligen Himerius baute. Das Dorf gehört zum Erguel, die Vogtei führt der Meier von Biel für den Fürstbischof von Basel.',
      'Die Kirche trägt Wandbilder aus alter Zeit, und die Stifte von Moutier-Grandval und Saint-Imier haben hier Güter. Die Höfe liegen verstreut bis hinauf auf die Juraweiden.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  bellelay: {
    title: 'Bellelay, im Frühjahr 1300',
    text: [
      'Auf einer stillen Jurahöhe, abseits der Täler, steht die Prämonstratenserabtei Bellelay. Ein Propst von Moutier soll sie vor rund 160 Jahren nach einem Jagdunfall gestiftet haben, wohl stand aber der Bischof von Basel dahinter.',
      'Die Chorherren halten Niedergerichte in den Dörfern ringsum und Pfarreien wie Tavannes. Bald entsteht unter ihrer Obhut bei Basel die Abtei Himmelspforte.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  porrentruy: {
    title: 'Porrentruy, im Frühjahr 1300',
    text: [
      'In der Ajoie, im Tal der Allaine, liegt Porrentruy unter seinem Schloss. Es gehörte den Grafen von Pfirt, die es an Mömpelgard verpfändeten. Vor siebzehn Jahren belagerte ein königliches Heer die Stadt, bis der Graf von Mömpelgard sie dem Fürstbischof von Basel übergab.',
      'König Rudolf gab ihr damals Freiheiten nach dem Recht von Colmar und einen Markt am Donnerstag. Die Pfarrkirche Saint-Germain steht vor den Mauern, und der Graf von Mömpelgard ist ein unruhiger Nachbar.',
      'Führe Porrentruy zu Grösse – bis das ganze Land auf die Stadt hört.',
    ],
  },
  delemont: {
    title: 'Delémont, im Frühjahr 1300',
    text: [
      'Auf einer Terrasse über dem Zusammenfluss von Sorne und Birs liegt Delémont, deutsch Delsberg. Einst gehörte das Tal den Grafen von Pfirt, 1271 hat es der Fürstbischof von Basel gekauft.',
      'Vor elf Jahren gab Bischof Peter Reich dem Ort einen Freiheitsbrief, Mauern und Tore umschliessen das fast viereckige Städtchen. Über der Klus von Vorbourg wachen zwei Burgen.',
      'Mache Delémont stark, bevor es andere tun.',
    ],
  },
  saintursanne: {
    title: 'Saint-Ursanne, im Frühjahr 1300',
    text: [
      'Tief im Tal des Doubs, zwischen steilen Waldhängen, liegt Saint-Ursanne um seine Stiftskirche. Hier soll um 610 der Einsiedler Ursicinus gestorben sein, heute gebietet das Chorherrenstift über die ganze Propstei.',
      'Ein Jahrmarkt lockt Händler in das abgelegene Tal. Doch Adelige der Umgebung streiten mit dem Bischof um die Herrschaft über Stift und Land.',
      'Mache Saint-Ursanne stark, bevor es andere tun.',
    ],
  },
  saignelegier: {
    title: 'Saignelégier, im Frühjahr 1300',
    text: [
      'Auf der rauen Hochfläche über dem Doubs, zwischen Tannen, Weiden und Mooren, liegen erst wenige Höfe. 1294 wird Saignelégier zum ersten Mal genannt, das Land gehört zum Fürstbistum Basel.',
      'Die Pfarrkirche steht weit weg in Montfaucon, und der Wald muss erst gerodet werden. Nur zögernd wagen sich Siedler auf die raue Höhe.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  weinfelden: {
    title: 'Weinfelden, im Frühjahr 1300',
    text: [
      'Am Fuss des Ottenbergs, über der breiten Thurebene, steht die Burg Weinfelden. Einst sassen hier Dienstleute der Kyburger, nun gehören Burg, Güter und Rechte den Freiherren von Bussnang.',
      'Die Johanneskirche hat einen eigenen Leutpriester, ist aber noch eine Tochter der Kirche von Bussnang. Am Ottenberg reihen sich mehrere Burgsitze, und auch Reichenau, St. Gallen und das Domstift haben hier Güter.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  bischofszell: {
    title: 'Bischofszell, im Frühjahr 1300',
    text: [
      'Wo Sitter und Thur zusammenfliessen, liegt auf einer Terrasse das Städtchen des Bischofs von Konstanz. Sein Obervogt wohnt auf der Burg, gleich neben dem Chorherrenstift St. Pelagius.',
      'Vor einer Generation haben die Herren von Montfort die Stadt erobert und niedergebrannt, nun schützt sie eine Ringmauer. Der Markt gewinnt an Gewicht, und eine hölzerne Brücke führt über die Thur.',
      'Führe Bischofszell zu Grösse – bis das ganze Land auf die Stadt hört.',
    ],
  },
  diessenhofen: {
    title: 'Diessenhofen, im Frühjahr 1300',
    text: [
      'Am Südufer des Hochrheins, zwischen Schaffhausen und Stein am Rhein, liegt das Städtchen, das einst ein Kyburger gründete. Seit 1264 gehört es den Habsburgern; ihre Truchsessen sitzen als Vögte auf der Burg Unterhof.',
      'Eine hölzerne Brücke führt über den Rhein, Mauern und ein Brückenkopf sichern den Übergang. Ackerbürger bestellen ihre Felder, der Strom nährt die Fischer, und jede Woche ist Markt.',
      'Führe Diessenhofen zu Grösse – bis das ganze Land auf die Stadt hört.',
    ],
  },
  steckborn: {
    title: 'Steckborn, im Frühjahr 1300',
    text: [
      'Auf einem Bachdelta am Untersee drängen sich die Häuser um die Jakobskirche. Grund und Kirche gehören der Abtei Reichenau, die Steckborn zum Mittelpunkt ihrer Güter im Thurgau gemacht hat; ein Ammann des Abts hält Gericht.',
      'Ein Turm wacht über das Ufer, und seit einigen Jahren spricht man von einer Stadt. Bald sollen Mauern, Türme und ein Turmhof des Abts den Markt schützen.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  kreuzlingen: {
    title: 'Kreuzlingen, im Frühjahr 1300',
    text: [
      'Vor den Toren von Konstanz steht das Augustiner-Chorherrenstift Kreuzlingen. Bischof Ulrich gründete es 1125 neu und knüpfte dabei an das alte Hospiz Crucelin an, das einst in der Stadt lag.',
      'Die Chorherren betreuen die Bauern von Egelshofen und Kurzrickenbach als ihre Pfarrei. Doch die Stadt ist nah, und das Dorf liegt in der bischöflichen Vogtei Eggen.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  romanshorn: {
    title: 'Romanshorn, im Frühjahr 1300',
    text: [
      'Am Ufer des Bodensees liegt Romanshorn, wo wohl noch bis ins 7. Jahrhundert Romanen lebten. Seit Waldrata ihren Besitz dem Kloster St. Gallen schenkte, ist der Abt hier Herr.',
      'Ein Leutpriester betreut die Kirche, die schon in jener Schenkung von 779 genannt wird. Die Vogtei aber liegt in weltlichen Händen, und zwischen Abt und Vogt muss das Dorf sich behaupten.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  amriswil: {
    title: 'Amriswil, im Frühjahr 1300',
    text: [
      'Im Tal der Aach liegt das Bauerndorf Amriswil, das schon vor fünfhundert Jahren als Amalgeriswilare genannt wird. Zusammen mit Brüschwil ist es ein Lehen des Bischofs von Konstanz.',
      'Eine eigene Kirche hat das Dorf noch nicht; zur Messe gehen die Leute nach Sommeri. Ringsum liegen Weiler und Höfe, die Felder sind weit.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  sulgen: {
    title: 'Sulgen, im Frühjahr 1300',
    text: [
      'Auf einer Moräne am Übergang vom Thur- ins Aachtal liegt Sulgen, Mittelpunkt einer grossen Pfarrei, die bis Bürglen, Erlen und Berg reicht. Die Gerichtsrechte teilen sich die Herren von Bürglen und das Stift Kreuzlingen.',
      'Den Kirchensatz und manche Güter hält das Chorherrenstift Bischofszell. So reden viele Herren mit, und keiner von ihnen wohnt im Dorf.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  buerglen: {
    title: 'Burgelon, im Frühjahr 1300',
    text: [
      'An der Thur, unweit von Weinfelden, steht die Burg der Freiherren von Bürglen, eines Geschlechts, das schon seit über hundert Jahren genannt wird. Unter ihr legen die Herren eine befestigte Siedlung an.',
      'Eine eigene Pfarrei hat der Ort nicht, die Leute gehören zur Kirche von Sulgen. Ob aus dem befestigten Platz wirklich ein Städtchen wird, ist noch offen.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  pfyn: {
    title: 'Pfyn, im Frühjahr 1300',
    text: [
      'Auf dem Städtlihügel an der Thur standen einst die Mauern des römischen Kastells Ad Fines, an der Grenze zweier Provinzen. Heute ist das Domstift Konstanz hier Grundherr, die Vogtei halten die Herren von Klingenberg.',
      'Mitten im alten Kastell steht die Bartholomäuskirche, Mutterkirche einer weiten Pfarrei. Die alte Römerstrasse Richtung Arbon führt noch durch den Ort.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  ittingen: {
    title: 'Ittingen, im Frühjahr 1300',
    text: [
      'Über dem Thurtal bei Warth liegt das Chorherrenstift Ittingen. Drei Herren von Ittingen haben es vor bald hundertfünfzig Jahren in ihrer eigenen Burg gegründet und sind selbst eingetreten.',
      'Der Konvent ist klein, kaum zehn Männer, und nicht reich. Die Vogtei ist umstritten, seit die Habsburger Anspruch erheben, und der Bischof von Konstanz und der Abt von St. Gallen ringen um Einfluss.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  matzingen: {
    title: 'Matzingen, im Frühjahr 1300',
    text: [
      'Wo Lauche und Lützelmurg in die Murg fliessen, liegt Matzingen, eine Wegstunde vor Frauenfeld. Die niederen Gerichte gehören den Freiherren von Matzingen, und am Wasser dreht sich seit langem eine Mühle.',
      'Eine eigene Pfarrei hat das Dorf nicht, seine Kirche gehört zu Wängi. Die Bauern pflügen ihre Äcker, auf den Hängen wachsen Obst und Reben.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  stettfurt: {
    title: 'Stettfurt, im Frühjahr 1300',
    text: [
      'Am Südfuss des Immenbergs liegt Stettfurt, und über dem Dorf steht die Burg Sonnenberg. Ihre Herren, Lehensleute der Abtei Reichenau, halten hier das Gericht.',
      'Das Dorf selbst haben die Grafen von Toggenburg vor gut siebzig Jahren den Johannitern von Tobel geschenkt. Die Bauern bestellen ihre drei Zelgen, an den Hängen gedeihen Reben, und zur Kirche geht man nach Wängi.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  thundorf: {
    title: 'Thundorf, im Frühjahr 1300',
    text: [
      'Östlich von Frauenfeld liegt Thundorf am Hang des Wellenbergs, mit den Weilern Aufhofen und Rüti. Die Abtei Reichenau ist hier seit Jahrhunderten begütert, Vogtei und Kehlhof aber liegen wohl in der Hand der Habsburger.',
      'Die Kirche steht etwas abseits in Kirchberg; wohl haben sie einst die Grafen im Thurgau gegründet. Schon vor einer Generation wird hier ein Leutpriester genannt.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  aadorf: {
    title: 'Aadorf, im Frühjahr 1300',
    text: [
      'An der Lützelmurg zwischen Winterthur und Wil liegt Aadorf. Seine Kirche St. Alexander war einst die Eigenkirche der Grafen im Linzgau, die sie dem Kloster St. Gallen übertrugen; seither ist der Abt hier der grosse Grundherr.',
      'Den Pfarrer aber setzen die Herren von Bernegg ein. Zwischen dem fernen Abt, den Herren und dem nahen Frauenkloster Tänikon muss das Dorf seinen Weg finden.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  waengi: {
    title: 'Wängi, im Frühjahr 1300',
    text: [
      'Im Murgtal südöstlich von Frauenfeld liegt Wängi, wo man schon vor Jahrhunderten Gericht hielt. Das Dorf gehört den Grafen von Toggenburg, und Dienstleute aus Wängi führen für sie die Vogtei.',
      'Die alte Georgskirche ist Mutterkirche auch für Matzingen und Stettfurt. Ringsum haben die Toggenburger viel Land an die Johanniter von Tobel gegeben.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  sirnach: {
    title: 'Sirnach, im Frühjahr 1300',
    text: [
      'Im Murgtal, am Eingang ins hügelige Hinterland, liegt Sirnach, schon vor gut fünfhundert Jahren als Sirinach genannt. Der Bischof von Konstanz hat hier alte Güter, und seine Burg Tannegg wacht über die Gegend.',
      'Das Kloster Fischingen hat vor einem halben Jahrhundert den Kehlhof erworben und gewinnt an Einfluss. Die Kirche hat schon lange einen eigenen Leutpriester.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  fischingen: {
    title: 'Fischingen, im Frühjahr 1300',
    text: [
      'Hoch oben an der Murg, am Nordfuss des Hörnli, liegt die Benediktinerabtei Fischingen. Bischof Ulrich von Konstanz hat sie vor über hundertsechzig Jahren als sein eigenes Kloster gegründet.',
      'Einst lebten hier auch Nonnen, doch ihr Konvent ist erloschen. Um das Kloster wächst ein kleines Dorf in einem engen, waldreichen Tal.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  lommis: {
    title: 'Lommis, im Frühjahr 1300',
    text: [
      'Im Hinterthurgau liegt Lommis, das schon zur Karolingerzeit als Loubmeissa genannt wird. Die Herrschaft ist ein Lehen der Abtei Reichenau und der Grafen von Toggenburg; einst hielten sie Dienstleute, die sich nach dem Ort nannten.',
      'Die Toggenburger sind mächtige Nachbarn, und ihre Johanniter in Tobel sind nah. Schon vor bald hundert Jahren wird hier ein Priester genannt.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  bettwiesen: {
    title: 'Bettwiesen, im Frühjahr 1300',
    text: [
      'Nördlich von Wil liegt Bettwiesen, ein kleines Dorf im Amt Tannegg. Hier gebietet der Bischof von Konstanz, dessen Burg Tannegg seit gut sechzig Jahren über die Gegend wacht.',
      'Kirchlich gehört das Dorf zu Wil, doch eine kleine Marienkapelle steht schon im Ort. Die Bauern bestellen Äcker und pflegen Reben.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  affeltrangen: {
    title: 'Affeltrangen, im Frühjahr 1300',
    text: [
      'Nahe der Kommende Tobel liegt Affeltrangen, schon vor über fünfhundert Jahren als Affaltrawangas genannt. Seit etwa zwanzig Jahren halten die Johanniter von Tobel hier das ganze Gericht.',
      'Stück um Stück kam das Dorf von den Grafen von Toggenburg und ihren Dienstleuten an den Orden. Auch den Kirchensatz haben die Toggenburger den Rittern geschenkt.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  wigoltingen: {
    title: 'Wigoltingen, im Frühjahr 1300',
    text: [
      'Auf einer Anhöhe des Seerückens zwischen Müllheim und Weinfelden liegt Wigoltingen. Hof und Kirche gehören seit langem dem Domkapitel von Konstanz, dessen Pfarrei von der Thur bis auf den Seerücken reicht.',
      'Nahe steht die Burg Altenklingen, der Stammsitz der Freiherren von Altenklingen. Unten fliesst die Thur, an den Hängen wachsen Korn und Reben.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  muellheim: {
    title: 'Müllheim, im Frühjahr 1300',
    text: [
      'Am Fuss des Seerückens, wo die Thurebene beginnt, liegt Müllheim. Grund und Gericht gehören der Abtei Reichenau, die Schirmvogtei üben die Habsburger als Erben der Kyburger aus.',
      'Erst seit einem halben Jahrhundert taucht das Dorf als Mulhain in den Urkunden auf. Zwischen dem fernen Abt auf der Insel und dem mächtigen Vogt muss es sich behaupten.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  herdern: {
    title: 'Herdern, im Frühjahr 1300',
    text: [
      'Am Südhang des Seerückens, nördlich von Frauenfeld, liegt Herdern, schon vor zweihundert Jahren als Harderin genannt. Auf der Burg, die man auch Barbenstein nennt, sitzt die Familie Bettler.',
      'Kirche und Herrschaft sind eng miteinander verbunden. Die Bauern bestellen ihre Äcker am sonnigen Hang, und darüber beginnt der Wald.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  uesslingen: {
    title: 'Uesslingen, im Frühjahr 1300',
    text: [
      'Am rechten Ufer der Thur, an der Strasse von Frauenfeld nach Schaffhausen, liegt Uesslingen. Seine Kirche gehört seit 1152 den Chorherren von Ittingen, denen Herzog Welf sie geschenkt hat.',
      'Das Stift ist klein und nicht reich, und um seine Vogtei streiten mächtige Herren. Was dort entschieden wird, spürt auch das Dorf.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  basadingen: {
    title: 'Basadingen, im Frühjahr 1300',
    text: [
      'Im Ackerland südlich von Diessenhofen liegt Basadingen, schon im 8. Jahrhundert als Pasnandingas genannt. Die Dominikanerinnen von St. Katharinental haben den Kehlhof der Reichenau gekauft und erwerben Stück um Stück das niedere Gericht.',
      'Auch die Martinskirche gehört dem Frauenkloster, das Jahr um Jahr weitere Güter kauft. Die hohen Gerichte liegen wohl bei der habsburgischen Vogtei in Diessenhofen.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  eschenz: {
    title: 'Eschenz, im Frühjahr 1300',
    text: [
      'Wo der Rhein den Untersee verlässt, gegenüber von Stein, liegt Eschenz. Dorf und Insel Werd gehören seit 958 dem Kloster Einsiedeln, und vor wenigen Jahren wurde das Dorfrecht aufgeschrieben.',
      'Hier lag zur Römerzeit die Siedlung Tasgetium bei einer Brücke über den Rhein. Heute leben die Leute vom Fischfang und von ihren Äckern am Ufer.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  mammern: {
    title: 'Mammern, im Frühjahr 1300',
    text: [
      'Am Südufer des Untersees, eine Wegstunde östlich von Stein, liegt Mammern. Seit langem gebietet hier die Abtei St. Gallen; über dem Ufer haben die Herren von Klingen vor rund dreissig Jahren die Neuburg gebaut.',
      'Die Kirche hat der Abt selbst gegründet und das Recht, den Pfarrer zu wählen, dem Gerichtsherrn gegeben. Funde zeigen, dass am Ufer schon in uralter Zeit Menschen wohnten.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  ermatingen: {
    title: 'Ermatingen, im Frühjahr 1300',
    text: [
      'Am Untersee, gerade gegenüber der Insel Reichenau, liegt Ermatingen, das schon vor bald sechshundert Jahren als Erfmotingas genannt wird. Seit jeher gehört es zum Besitz der Abtei Reichenau.',
      'Alte Gräber erzählen von den ersten Alemannen am Ufer. Das Dorf liegt offen am See, ohne Mauer und ohne Burg.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  taegerwilen: {
    title: 'Tägerwilen, im Frühjahr 1300',
    text: [
      'Zwischen Konstanz und dem Seerücken liegt Tägerwilen, einst Teil der bischöflichen Höri. Über dem Dorf steht die Burg Kastell; die Herren von Kastell, einst Schenken des Bischofs, halten sie als sein Lehen und gebieten über den grössten Teil des Ortes.',
      'Die Pfarrei ist alt, ihre Anfänge reichen wohl bis um 900 zurück. Die Stadt Konstanz mit Markt und Bischofshof liegt nur einen kurzen Fussweg entfernt.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  berg: {
    title: 'Berg, im Frühjahr 1300',
    text: [
      'Berg liegt mit dem Nachbardorf Andhausen auf einer Anhöhe im mittleren Thurgau. Seit alter Zeit gehört die Gegend dem Bischof von Konstanz und seinem Domstift.',
      'Vielleicht stand schon früh eine Befestigung über dem Dorf, sicher weiss es niemand. Zur Kirche gehen die Leute nach Sulgen, in die grosse Pfarrei.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  altnau: {
    title: 'Altnau, im Frühjahr 1300',
    text: [
      'Am Bodensee zwischen Konstanz und Romanshorn liegt Altnau rund um seine alte Kirche. Hof und Kirche gehören dem Domkapitel Konstanz, die Vogtei halten die Freiherren von Altenklingen.',
      'Schon im 8. Jahrhundert hatte das Kloster St. Gallen hier Güter. Auf den sanften Hängen zum See wachsen Korn und Reben.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  guettingen: {
    title: 'Güttingen, im Frühjahr 1300',
    text: [
      'Am Bodenseeufer zwischen Altnau und Romanshorn liegt Güttingen. Grundherren und Vögte sind die Freiherren von Güttingen, ein angesehenes Geschlecht, das schon einen Abt von St. Gallen gestellt hat.',
      'Auch der Bischof von Konstanz hat hier alte Güter und Rechte. Doch seit die Habsburger aufsteigen, verliert das Geschlecht an Boden, und bald könnte seine Herrschaft in andere Hände gehen.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  uttwil: {
    title: 'Uttwil, im Frühjahr 1300',
    text: [
      'Am Bodensee nahe Romanshorn liegt Uttwil, das zur Pfarrei Romanshorn gehört. Grundherren sind der Bischof und das Heiliggeistspital von Konstanz, doch seit 1280 setzt das Kloster Münsterlingen hier Vögte ein.',
      'Die Nonnen haben vor einer Generation Land von St. Gallen gekauft, und bald gehört ihnen auch die Adelheidkapelle. Viele Herren teilen sich das kleine Dorf.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  erlen: {
    title: 'Erlen, im Frühjahr 1300',
    text: [
      'Zwischen Thur und Aach, am Weg von Weinfelden nach Amriswil, liegt Erlen. Einen eigenen Dorfherrn hat es wohl nicht; das Dorf untersteht unmittelbar dem Landgrafen im Thurgau.',
      'In der Kirche ist Erlen ein Teil der grossen Pfarrei Sulgen. Der Weiler Ehstegen nebenan wird schon vor über vierhundert Jahren genannt und hängt am Abt von St. Gallen.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  egnach: {
    title: 'Egnach, im Frühjahr 1300',
    text: [
      'Zwischen Arbon und Romanshorn liegen am Bodensee die verstreuten Höfe und Weiler des Egnach. Das Land gehört seit alters dem Bischof von Konstanz und wird wohl von seinem Vogt in Arbon verwaltet.',
      'Seine Kehlhöfe in Egnach, Erdhausen und Wiedehorn lässt der Bischof bald in ein Urbar schreiben. Ein Dorf mit Platz gibt es kaum, zur Kirche geht man nach Arbon.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  // --- Uri ---
  altdorf: {
    title: 'Altdorf, im Frühjahr 1300',
    text: [
      'Am Ende des Urnersees, wo die Reuss ins weite Tal tritt, liegt Altdorf mit der Kirche St. Martin, der Mutterkirche für einen grossen Teil des Landes Uri. Seit König Heinrich (VII.) das Tal 1231 aus der Hand der Habsburger gelöst hat, untersteht es unmittelbar dem Reich.',
      'Vor neun Jahren haben sich die Leute von Uri mit Schwyz und Unterwalden verbündet, einander gegen jeden beizustehen. Seit der Weg durch die Schöllenen offen ist, ziehen Säumer über den Gotthard – und die Urner verdienen an jeder Last, die durchs Tal geht.',
      'Führe Altdorf zu Grösse – bis das ganze Land Uri auf den Flecken hört.',
    ],
  },
  silenen: {
    title: 'Silenen, im Frühjahr 1300',
    text: [
      'Im engen Reusstal, wo der Weg zum Gotthard steil zu werden beginnt, steht in Obersilenen der Meierturm der Herren von Silenen. Sie verwalten die Zinsgüter und den Schweighof der Fraumünsterabtei in Zürich, der auch die alte Kirche St. Albin gehört.',
      'Silenen ist Rastort der Säumer, bevor es durch die Schluchten hinauf nach Urseren geht. Die Pfarrei reicht bis in die Schöllenen. Holz und Stein gibt es genug, ebenes Ackerland kaum.',
      'Mache Silenen stark, bevor es andere tun.',
    ],
  },
  andermatt: {
    title: 'Andermatt, im Frühjahr 1300',
    text: [
      'Hinter der Schöllenenschlucht öffnet sich das hohe Tal Urseren, und mitten darin liegt Andermatt, von eingewanderten Walsern gegründet. Grundherr ist das Kloster Disentis; es hat den Walsern den Boden zu freier Erbleihe überlassen, und die Pfarrkirche St. Kolumban gehört ihm.',
      'Die Reichsvogtei über das Tal hielten die Grafen von Rapperswil; seit sie 1283 ausgestorben sind, liegt sie bei den Habsburgern. Wald wächst kaum, der Winter dauert lange – doch jeder Saumzug über den Gotthard kommt durchs Dorf.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  fluelen: {
    title: 'Flüelen, im Frühjahr 1300',
    text: [
      'Am Ufer des Urnersees liegt Flüelen, der Hafen des Landes Uri. Hier werden die Lasten vom Gotthard auf Schiffe verladen, die sie über den See nach Luzern bringen.',
      'Die Fraumünsterabtei in Zürich besitzt hier Land, zwei Fähren und den Zehnten; die Leute gehen in Altdorf zur Kirche. Zwischen See und Felsen ist wenig Platz für Äcker, dafür fangen die Fischer reichlich.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  'buerglen-ur': {
    title: 'Bürglen, im Frühjahr 1300',
    text: [
      'Am Eingang ins Schächental, über dem Talboden der Reuss, liegt Bürglen. Die Fraumünsterabtei in Zürich hat hier grossen Besitz und lässt ihren Hof von einem Meier verwalten, der im Meierturm wohnt; neben ihm stehen weitere Wohntürme reicher Familien.',
      'Die Pfarrei reicht über das ganze Schächental bis zum Urnerboden. Die Bauern leben von Vieh und den Alpen hinter dem Tal; nach Gewittern bringt der Schächenbach Geröll.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  schattdorf: {
    title: 'Schattdorf, im Frühjahr 1300',
    text: [
      'Zwischen Altdorf und Erstfeld, am Fuss steiler Bergflanken, liegt Schattdorf. Die Grafen von Rapperswil hatten hier einen Turm und viel Land; beides gehört heute dem Kloster Wettingen, und die Hörigen zinsen dorthin. Daneben besitzt die Fraumünsterabtei Zinsgüter.',
      'Die Kapelle gehört zur Pfarrei Bürglen. Nahe am Weg zum Gotthard gedeiht das Vieh auf den Wiesen am Talboden. Doch die Bäche aus den Bergen bringen nach Gewittern Schutt und Steine.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  attinghausen: {
    title: 'Attinghausen, im Frühjahr 1300',
    text: [
      'Am Westufer der Reuss, gegenüber von Altdorf, steht die Burg der Freiherren von Attinghausen. Werner von Attinghausen ist Landammann von Uri und eines der angesehensten Häupter im Land.',
      'Das Geschlecht besitzt auch die Herrschaft Schweinsberg im Emmental. Über dem Dorf liegen die Alpen am Surenenpass, um die die Urner mit dem Kloster Engelberg streiten.',
      'Mache Attinghausen stark, bevor es andere tun.',
    ],
  },
  seedorf: {
    title: 'Seedorf, im Frühjahr 1300',
    text: [
      'Am Südende des Urnersees, links der Reuss, liegt Seedorf. Freiherr Arnold von Brienz hat hier vor Jahrzehnten ein Haus der Lazariter gestiftet, in dem Brüder und Schwestern unter einem Meister leben; der meiste Adelsbesitz im Dorf ist an das Haus gekommen.',
      'Seit der Verkehr über den Gotthard zunimmt, wächst auch das Dorf. Im Ried am See wächst wenig Korn, doch das Wasser gibt Fisch.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  erstfeld: {
    title: 'Erstfeld, im Frühjahr 1300',
    text: [
      'Wo das Reusstal enger wird und der Weg zum Gotthard zu steigen beginnt, liegt Erstfeld. Mehrere Höfe und der Zehnt gehören der Fraumünsterabtei in Zürich, die hier ein Meieramt eingerichtet hat; auch das Kloster Wettingen hat Güter erworben.',
      'Die Bauern leben von Vieh und den Alpen in den Seitentälern. Im Winter donnern Lawinen von den steilen Hängen.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  unterschaechen: {
    title: 'Unterschächen, im Frühjahr 1300',
    text: [
      'Hoch im Schächental, unter steilen Felswänden, liegt der Weiler Unterschächen. Von hier steigt der Weg zum Klausen, über den die Urner Alpen bis an die Grenze zum Glarnerland reichen.',
      'Der meiste Boden gehört den Bauern selbst, die Fraumünsterabtei hat eine Schweig und Zinsgüter. Zur Kirche geht man weit hinab nach Bürglen. Die Sommer sind kurz, die Winter lang und schneereich.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  wassen: {
    title: 'Wassen, im Frühjahr 1300',
    text: [
      'Hoch über der Reuss, am Weg zum Gotthard, liegt Wassen. Die Säumer rasten hier, bevor sie zur Schöllenen hinaufsteigen, und durchs Meiental führt ein Weg über den Susten ins Haslital.',
      'Wassen ist schon eine eigene Kirchgemeinde der Pfarrei Silenen, zu der auch Göschenen gehört. Land besitzen hier das Kloster Wettingen und die Herren von Wiler. Holz und Stein gibt es genug, aber kaum einen ebenen Acker.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  hospental: {
    title: 'Hospental, im Frühjahr 1300',
    text: [
      'Wo sich die Wege über Gotthard und Furka treffen, liegt Hospental im Tal Urseren. Das Kloster Disentis hat hier wohl einst eine Herberge für Reisende gegründet, die dem Ort den Namen gab.',
      'Über dem Dorf steht der Turm der Herren von Hospental, die im Tal als Amtleute des Klosters Disentis walten; die Reichsvogtei halten die Habsburger. Wald wächst kaum, die Winter sind lang und hart.',
      'Mache Hospental stark, bevor es andere tun.',
    ],
  },
  // --- Schwyz ---
  schwyz: {
    title: 'Schwyz, im Frühjahr 1300',
    text: [
      'Am Fuss der beiden Mythen liegt Schwyz mit der Kirche St. Martin, der Mutterkirche des Tals. 1240 hat Kaiser Friedrich II. den Schwyzern die Reichsfreiheit zugestanden – doch die Habsburger erheben hier weiter Ansprüche auf Güter und Rechte.',
      'Vor neun Jahren hat Schwyz mit Uri und Unterwalden einen Bund geschworen. Mit dem Kloster Einsiedeln streiten die Landleute seit Menschengedenken um Alpen und Wälder an der Grenze.',
      'Führe Schwyz zu Grösse – bis das ganze Land auf den Flecken hört.',
    ],
  },
  arth: {
    title: 'Arth, im Frühjahr 1300',
    text: [
      'Am Südende des Zugersees, zwischen Rigi und Rossberg, liegt Arth mit dem Hof und der Kirche St. Georg und einer Kapelle des heiligen Zeno. Über das Erbe der Kyburger erheben die Habsburger und die Herren von Hünenberg Ansprüche auf den Ort.',
      'Hier führt der Weg von Zug nach Schwyz vorbei. Zum Land Schwyz gehört Arth noch nicht, doch die Schwyzer Nachbarn schauen genau herüber.',
      'Mache Arth stark, bevor es andere tun.',
    ],
  },
  muotathal: {
    title: 'Muotathal, im Frühjahr 1300',
    text: [
      'Tief im engen Tal der Muota, zwischen steilen Wäldern und Kalkfelsen, liegt Muotathal mit seiner alten Pfarrkirche. Eine Gemeinschaft frommer Frauen lebt hier seit 1288 nach der Regel des heiligen Franziskus.',
      'Die Leute gehören zur Talgemeinde Schwyz und leben von Vieh und Alpen. Hinter den Alpen grenzt das Tal an Uri und Glarus, doch im Winter ist es oft abgeschnitten.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  brunnen: {
    title: 'Brunnen, im Frühjahr 1300',
    text: [
      'Wo die Muota in den See fliesst und sich der Urnersee nach Süden öffnet, liegt Brunnen, der Hafen von Schwyz. Pfahlreihen im Wasser halten die Stege, an denen die Schiffe anlegen.',
      'Weil die Muota oft über die Ufer tritt, stehen die Häuser an den Hängen. Das Kloster Einsiedeln besitzt hier viele Güter; zur Kirche gehören die Leute nach Schwyz. Fischer und Schiffleute bestimmen das Leben im Dorf.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  steinen: {
    title: 'Steinen, im Frühjahr 1300',
    text: [
      'Zwischen Schwyz und dem Sattel liegt Steinen, eines der alten Dörfer des Landes, mit einer Kirche, die schon die Grafen von Lenzburg gestiftet haben, und einem Frauenkloster. Hier steht der Wohnturm der Stauffacher, die mehrere Landammänner von Schwyz stellen.',
      'Durch das Dorf führt der Weg über den Sattel an den Zürichsee. Die Bauern sind freie Landleute der Talgemeinde Schwyz; manche ziehen auf Raubzüge gegen die Leute des Klosters Einsiedeln.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  kuessnacht: {
    title: 'Küssnacht, im Frühjahr 1300',
    text: [
      'Am Ende eines Seearms, zwischen Rigi und Luzern, liegt Küssnacht. Über dem Dorf steht die Burg der Herren von Küssnacht, die hier als Vögte walten; die Oberhand haben die Habsburger, die Vögte des Klosters Luzern und seines Hofes im Dorf.',
      'Zum Zugersee ist es nur ein kurzer Weg, und Händler ziehen zwischen Luzern, Zug und Schwyz hindurch. Den Ton gibt hier noch Luzern an, nicht Schwyz.',
      'Mache Küssnacht stark, bevor es andere tun.',
    ],
  },
  gersau: {
    title: 'Gersau, im Frühjahr 1300',
    text: [
      'Am Fuss der Rigi, zwischen steilen Hängen und dem See, liegt Gersau. Seit alter Zeit hat hier das Kloster Muri einen Hof, doch nach und nach kommen die Güter an die Habsburger. Gut zu erreichen ist das Dorf nur über das Wasser.',
      'Auf dem schmalen Uferstreifen ist kaum Platz für Äcker. Bauern und Fischer zinsen mit Käse, Fleisch, Fisch und Wolle.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  sattel: {
    title: 'Sattel, im Frühjahr 1300',
    text: [
      'Auf dem Übergang zwischen dem Tal von Schwyz und dem Ägerital liegt Sattel. Hier teilt sich der Weg: der eine Ast führt an den Zürichsee, der andere hinunter zum Ägerisee und weiter nach Zug.',
      'Die Bauern gehören zur Talgemeinde Schwyz und gehen in Steinen zur Kirche. Wald und Weiden gibt es genug, doch der Schnee bleibt lange liegen.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  einsiedeln: {
    title: 'Einsiedeln, im Frühjahr 1300',
    text: [
      'Im rauen Finstern Wald über dem Zürichsee steht das Kloster Einsiedeln, dort, wo einst der heilige Meinrad als Einsiedler lebte. Der Abt ist ein Fürst des Reiches, die Habsburger sind seine Schirmvögte.',
      'Die Legende erzählt, Christus selbst habe die Kapelle geweiht, und Pilger kommen ihretwegen ins Kloster. Mit den Schwyzern streitet das Kloster seit bald zweihundert Jahren um Alpen und Wälder an der Grenze – eben ist der Streit von Neuem entbrannt.',
      'Mache Einsiedeln stark, bevor es andere tun.',
    ],
  },
  pfaeffikon: {
    title: 'Pfäffikon, im Frühjahr 1300',
    text: [
      'Am Ufer des Zürichsees liegt Pfäffikon mit dem Hof und dem festen Turm des Klosters Einsiedeln, den Abt Anselm vor einigen Jahrzehnten bauen liess. Von hier verwaltet das Kloster seine Güter am See und die Insel Ufenau mit der Mutterkirche.',
      'Fischer und Schiffleute leben am Wasser, an den Hängen liegen Weiden, Wald und Reben. Über den See ist Zürich nicht weit.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  lachen: {
    title: 'Lachen, im Frühjahr 1300',
    text: [
      'Am oberen Zürichsee, in der Landschaft March, liegt Lachen. Das Land gehörte zur Grafschaft der Grafen von Rapperswil; seit sie 1283 im Mannesstamm ausgestorben sind, ist die March in der Hand der Habsburger.',
      'Fischer fahren hinaus auf den See, und gegen die Linth hin liegen Weiden und Äcker. Schwyz und Einsiedeln sind gleich hinter den Hügeln.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  altendorf: {
    title: 'Altendorf, im Frühjahr 1300',
    text: [
      'Auf einem Hügelsporn über Altendorf steht die alte Stammburg der Grafen von Rapperswil. Seit sie kurz nach 1200 ihren Sitz über den See in die neue Burg und Stadt Rapperswil verlegt haben, heisst sie Alt-Rapperswil.',
      'Seit die Rapperswiler 1283 ausgestorben sind, gehört die March den Habsburgern. Durchs Dorf ziehen Pilger nach Einsiedeln, und unten am See liegen Äcker, Weiden und Wald.',
      'Mache Altendorf stark, bevor es andere tun.',
    ],
  },
  // --- Unterwalden ---
  sarnen: {
    title: 'Sarnen, im Frühjahr 1300',
    text: [
      'Am Nordende des Sarnersees liegt Sarnen. Seine Peterskirche ist die Mutterkirche von ganz Obwalden, und schon 1247 nennt der Papst die Leute von Sarnen eine Gemeinde. In der unteren Burg am Fuss des Landenbergs, um 1285 erbaut, sitzen die Kellner von Sarnen.',
      'Vor neun Jahren haben die Habsburger die Rechte des Klosters Murbach-Luzern im Land gekauft, doch fest im Griff haben sie es nicht. An der Aa klappert eine Mühle, und um die Burg wächst das Dorf.',
      'Führe Sarnen zu Grösse – bis ganz Unterwalden auf den Ort hört.',
    ],
  },
  stans: {
    title: 'Stans, im Frühjahr 1300',
    text: [
      'Zwischen Stanserhorn und Bürgenstock liegt Stans mit St. Peter, der ältesten Kirche Nidwaldens. Den grossen Hof des Klosters Murbach-Luzern verwalten die Meier von Stans vom Wohnturm der Rosenburg aus. Vor neun Jahren hat König Rudolf von Habsburg diese Rechte gekauft.',
      'Die Pfarrgenossen haben ein eigenes Siegel und haben sich dagegen gewehrt, dass das Kloster Engelberg ihre Kirche an sich zieht. Einmal im Jahr ist Markt, und aus dem Tal der Aa kommt das Vieh.',
      'Führe Stans zu Grösse – bis ganz Unterwalden auf den Flecken hört.',
    ],
  },
  engelberg: {
    title: 'Engelberg, im Frühjahr 1300',
    text: [
      'Hoch im Tal unter dem Titlis hat Konrad von Sellenbüren 1120 ein Kloster gestiftet und Mönche aus Muri hergeholt. Der Abt ist Herr über das ganze Tal bis hinauf unter die Surenen, und nahe beim Männerkloster lebt ein Konvent von Frauen.',
      'Die Winter sind lang, die Leute leben von Vieh und Milch. Jenseits der Surenen streiten die Urner mit dem Kloster um die Alpweiden, und unten am See verwaltet das Kloster von Buochs aus seine Güter.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  kerns: {
    title: 'Kerns, im Frühjahr 1300',
    text: [
      'Auf einer Terrasse östlich von Sarnen, unter dem Stanserhorn, liegt Kerns mit der Kirche St. Gallus. Von hier zieht das Melchtal in die Berge. Hof und Kirche gehören dem Stift Beromünster, dem einst die Grafen von Lenzburg ihre Güter gaben.',
      'Die Bauern pflügen Äcker und treiben ihr Vieh auf die Weiden. Wald gibt es genug, und im Winter liegt der Schnee lange.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  sachseln: {
    title: 'Sachseln, im Frühjahr 1300',
    text: [
      'Am Ostufer des Sarnersees liegt Sachseln. Seine romanische Kirche St. Theodul und Mauritius gilt als die ärmste der Innerschweiz; den Kirchensatz haben seit neun Jahren die Habsburger.',
      'Güter im Dorf gehören dem Stift Beromünster und den Klöstern St. Blasien und Murbach-Luzern. Die Bauern pflügen Äcker und halten Vieh, und nach Gewittern bringen die Wildbäche Geröll.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  alpnach: {
    title: 'Alpnach, im Frühjahr 1300',
    text: [
      'Am Alpnachersee, einem Arm des Vierwaldstättersees, liegt Alpnach am Fuss des Pilatus. Der Hof gehörte lange dem Kloster Murbach-Luzern, bis es vor neun Jahren seine Rechte den Habsburgern verkaufte. Auch die Freiherren von Wolhusen haben hier Rechte.',
      'Die Marienkirche ist alt, und neben den Herren gibt es viele freie Bauern. Am Pilatus wächst viel Holz, auf den Wiesen weidet das Vieh.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  giswil: {
    title: 'Giswil, im Frühjahr 1300',
    text: [
      'Am Südende des Sarnersees liegt Giswil, seit alter Zeit ein Meierhof des Klosters Murbach, den vor neun Jahren die Habsburger gekauft haben. Auf der Burg Rosenberg sassen die Verwalter des Klosters, und die Herren von Rudenz, Dienstleute im Land, haben hier ihre eigene Burg.',
      'Die Bauern pflügen noch viel Acker, doch das Vieh wird wichtiger. Vom Dorf führt der Weg hinauf zum Brünig, und nach Gewittern bringt die Laui Geröll auf die Wiesen.',
      'Mache Giswil stark, bevor es andere tun.',
    ],
  },
  lungern: {
    title: 'Lungern, im Frühjahr 1300',
    text: [
      'Am Lungerersee, unter dem Brünig, liegt Lungern mit seiner Kirche der heiligen Katharina. Die Freiherren von Wolhusen haben sie gestiftet; neben ihren Gütern gehört vielen Landleuten das Land selbst.',
      'Die Bauern pflügen Äcker, halten Vieh und schlagen Holz. Über den Brünig führt ein Weg ins Haslital an der Aare, und die Winter sind lang.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  buochs: {
    title: 'Buochs, im Frühjahr 1300',
    text: [
      'Am Ufer des Vierwaldstättersees, unter dem Buochserhorn, liegt Buochs mit der Kirche St. Martin, der zweitältesten Pfarrei Nidwaldens. Das Kloster Engelberg hält hier einen Hof mit eigenem Gericht, verwaltet von den Herren von Buochs aus ihren Wohntürmen.',
      'Daneben leben freie Leute, die als Gemeinde von Buochs auftreten. Auf dem Schwemmland der Aa liegen Wiesen, und die Fischenzen am Ufer gehören dem Kloster.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  beckenried: {
    title: 'Beckenried, im Frühjahr 1300',
    text: [
      'Am Ufer des Vierwaldstättersees, gegenüber von Gersau, liegen die Höfe von Beckenried verstreut am Hang unter der Klewenalp. In zwei Wohntürmen, Retschrieden und Isenringen, sitzen angesehene Familien.',
      'Die Klöster Engelberg und Steinen und die Habsburger haben hier Güter, zur Kirche gehen die Leute nach Buochs. Am steilen Hang gibt es Wald und Alpweiden, aber wenig Ackerland.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  stansstad: {
    title: 'Stansstad, im Frühjahr 1300',
    text: [
      'Wo der See zwischen Bürgenstock und Lopper am engsten ist, liegt Stansstad, das Ufer von Stans. Hier landet, wer über den See nach Nidwalden, nach Engelberg oder zum Brünig will.',
      'Am Ufer steht ein fester Wehr- und Wohnturm, und Pfähle im Wasser sollen Feinde vom Land fernhalten. Die Leute fischen und bauern; zwischen Fels und Wasser ist wenig Platz für Äcker.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  wolfenschiessen: {
    title: 'Wolfenschiessen, im Frühjahr 1300',
    text: [
      'Im Engelbergertal, auf halbem Weg zwischen Stans und dem Kloster, liegt Wolfenschiessen. Viele Güter gehören dem Kloster Engelberg, das hier einen Hof hält; die Herren von Wolfenschiessen sind seine Ammänner und wohnen im Turm im Dörfli.',
      'Die Kirche ist eine Filiale von Stans. Die Aa rauscht durch das enge Tal, an den Hängen stehen dichte Wälder; Ackerland gibt es wenig, Alpweiden umso mehr.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  // --- Zug ---
  zug: {
    title: 'Zug, im Frühjahr 1300',
    text: [
      'Am Ostufer des Zugersees liegt die kleine Stadt Zug, mit Mauer und Graben direkt am Wasser. Wer sie gegründet hat, weiss man nicht genau. Nun gehört sie den Habsburgern, und hier sitzen ihr Ammann und das Gericht für das Amt Zug.',
      'Zug ist seit langem Markt und Umschlagplatz für die Schiffe auf dem See. Vor einigen Jahren hat ein Brand die Stadt heimgesucht. Über ihr, am Hang des Zugerbergs, steht die Burg.',
      'Mache Zug zum Herz des Landes am See – bis alle Orte ringsum auf die Stadt hören.',
    ],
  },
  huenenberg: {
    title: 'Hünenberg, im Frühjahr 1300',
    text: [
      'Im Westen des Zuger Landes, zwischen Reuss und Zugersee, steht die Burg der Herren von Hünenberg. Ihr Geschlecht ist das wichtigste der Gegend und trägt Lehen der Habsburger und der Herren von Rüssegg.',
      'Wo die Habsburger kaum hinschauen, bauen die Hünenberger ihre eigene Herrschaft auf. Ringsum liegen Äcker, Weiden und Wälder, und die Klöster Muri, Kappel und Schänis haben einzelne Güter.',
      'Mache Hünenberg stark, bevor es andere tun.',
    ],
  },
  aegeri: {
    title: 'Ägeri, im Frühjahr 1300',
    text: [
      'Hoch über Zug, am Ägerisee, liegt das Tal Ägeri. Das Kloster Einsiedeln ist hier der wichtigste Grundherr und hält das niedere Gericht, die Vogtei haben die Habsburger. Noch gelten die Hofleute auch als Eigenleute der Fraumünsterabtei in Zürich.',
      'Die Bauern leben von Vieh, Fisch und Wald; das Korn reift spät. Am Südende des Sees beginnt der Weg nach Schwyz, und mit den Schwyzer Nachbarn ist man eng verbunden.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  baar: {
    title: 'Baar, im Frühjahr 1300',
    text: [
      'Am Ausgang des Lorzentals, auf der weiten Ebene nördlich von Zug, liegt Baar mit seiner grossen Pfarrkirche St. Martin. Kirche und viele Güter gehören dem Kloster Kappel, die Vogtei halten die Habsburger, und die Herren von Hünenberg tragen Rechte davon zu Lehen.',
      'Ein Bach, von der Lorze abgezweigt, treibt die Mühlen. Die Ebene trägt Korn, und nach Zug und seinem Markt ist es nur ein kurzer Weg.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  cham: {
    title: 'Cham, im Frühjahr 1300',
    text: [
      'Am Nordufer des Zugersees, wo die Lorze den See verlässt, liegt Cham. Einst schenkte König Ludwig den grossen Königshof der Fraumünsterabtei in Zürich; heute hat sie hier nur noch verstreute Güter, und die Kirche gehört dem Grossmünster.',
      'Den Hof Niedercham und die Herrschaft St. Andreas am See halten die Herren von Hünenberg als Lehen. An der Lorze klappern Mühlen, und Fischer fahren auf den See.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  steinhausen: {
    title: 'Steinhausen, im Frühjahr 1300',
    text: [
      'Zwischen Zug und Cham, auf flachen Hügeln am Rand des Riedes, liegt Steinhausen mit einer Kapelle des Klosters St. Blasien. Grund und Gericht gehören den Habsburgern, die Herren von Hünenberg tragen sie zu Lehen.',
      'Auch das Fraumünster, Muri und das Kloster Kappel haben hier Güter. Die Bauern leben von Äckern und Weiden, im nassen Ried schneiden sie Streu für das Vieh.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  risch: {
    title: 'Risch, im Frühjahr 1300',
    text: [
      'Am Westufer des Zugersees liegt Risch mit seiner alten Kirche St. Verena nahe am Wasser. Das Kloster Muri hat hier den Hof Gangolfswil, und auf der Burg Buonas sitzen seit einigen Jahrzehnten die Herren von Hertenstein aus Luzern.',
      'Die Herren von Hünenberg dehnen ihre Macht auch hierher aus. Fischer fahren auf den See, auf den Hügeln dahinter liegen Äcker und Wälder.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  menzingen: {
    title: 'Menzingen, im Frühjahr 1300',
    text: [
      'Auf dem hügeligen Hochland zwischen Lorze und Sihl, gut 800 Meter hoch, liegt Menzingen. Die Bergleute gehören zum Hof des Klosters Einsiedeln in Neuheim, die Vogtei im Amt Zug halten die Habsburger.',
      'Zur Pfarrkirche gehen die Leute weit hinunter nach Baar, näher liegt die Kapelle Schönbrunn. Die Bauern roden Wald, halten Vieh, und die Winter sind rau.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  walchwil: {
    title: 'Walchwil, im Frühjahr 1300',
    text: [
      'Am Ostufer des Zugersees, am steilen Hang unter dem Zugerberg, liegt Walchwil, darüber auf der Höhe Emmeten. Die Herrschaft haben die Habsburger von den Kyburgern geerbt.',
      'Zur Kirche gehen die Leute nach Zug. Auf dem schmalen Ufer ist wenig Platz für Äcker, dafür gibt der See Fisch und der Berg Holz.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  // --- Glarus ---
  glarus: {
    title: 'Glarus, im Frühjahr 1300',
    text: [
      'Am Fuss des Glärnisch liegt Glarus mit der Kirche St. Fridolin und Hilarius, lange die einzige Pfarrkirche im Tal. Viel Land gehört seit alter Zeit dem Frauenstift Säckingen, doch die meisten Bauern sind frei. Im letzten Jahr hat ein Feuer das Dorf heimgesucht.',
      'Die Habsburger sind Vögte im Tal und haben 1288, als die Meier von Windegg ausstarben, auch das Meieramt erhalten. Nun liegt alle Gewalt in ihrer Hand, und die Talleute fürchten, dass aus den Vögten bald Herren werden.',
      'Führe Glarus zu Grösse – bis das ganze Tal auf den Flecken hört.',
    ],
  },
  naefels: {
    title: 'Näfels, im Frühjahr 1300',
    text: [
      'Gegenüber von Mollis, wo die Linth aus dem Tal in die Ebene tritt, liegt Näfels. Über dem Dorf steht die Burg Näfels; einst sassen hier eigene Ritter, nun gehört sie den Habsburgern.',
      'Die Bauern zinsen dem Kloster Säckingen und halten vor allem Schafe und Ziegen. Zur Kirche gehen sie nach Mollis, wo sie am Gotteshaus mitbauen. Die Ebene ist nass und oft überschwemmt.',
      'Mache Näfels stark, bevor es andere tun.',
    ],
  },
  elm: {
    title: 'Elm, im Frühjahr 1300',
    text: [
      'Zuhinterst im Sernftal, unter hohen Felswänden, liegt Elm. Seit langer Zeit treiben die Leute ihre Schafe auf die Alpen, und Walser haben sich im Tal niedergelassen.',
      'Zur Kirche gehen sie talaus nach Matt. Über den Panixer führt ein Weg nach Rätien, doch im Winter ist das Tal abgeschnitten, und auf den kleinen Äckern reift wenig.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  netstal: {
    title: 'Netstal, im Frühjahr 1300',
    text: [
      'Am Fuss des Wiggis, wo die Löntsch aus dem Klöntal in die Linth fällt, liegt Netstal, wenig unterhalb von Glarus. Die Bauern zinsen dem Kloster Säckingen und gehen in Glarus zur Kirche.',
      'Den Turm der Herren von Netstal auf dem Bühl hat man eben verlassen. Die Leute halten Schafe, säen etwas Korn und treiben das Vieh auf die Alpen.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  niederurnen: {
    title: 'Niederurnen, im Frühjahr 1300',
    text: [
      'Am Rand der Linthebene, auf einem Felssporn des Hirzli über dem Dorf Niederurnen, steht die Burg Oberwindegg. Bis vor zwölf Jahren sassen hier die Meier von Windegg; seit sie ausgestorben sind, haben die Habsburger ihr Amt.',
      'Das Dorf selbst gehört zum Stift Schänis, wohin die Leute auch zur Kirche gehen. Vor der Burg liegt die nasse Ebene der Linth; Hirten weiden ihr Vieh im Ried, und bei Hochwasser steht das Land unter Wasser.',
      'Mache Niederurnen stark, bevor es andere tun.',
    ],
  },
  bilten: {
    title: 'Bilten, im Frühjahr 1300',
    text: [
      'Am Rand der Linthebene, am Fuss steiler Hänge, liegt Bilten. Es gehört nicht zum Land Glarus, sondern zum Gaster. Grundherr ist das Stift Schänis, wohin die Leute auch zur Kirche gehen.',
      'Über das Gaster herrschen die Habsburger. Die Ebene ist nass und oft überschwemmt, die Bauern weiden ihr Vieh im Ried und am Hang.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  schwanden: {
    title: 'Schwanden, im Frühjahr 1300',
    text: [
      'Wo Sernf und Linth zusammenfliessen, liegt Schwanden mitten im Glarner Hinterland. Die Leute zinsen dem Kloster Säckingen und gehen talaus nach Glarus zur Kirche.',
      'Im Weiler Thon steht ein gemauerter Turm. Die Leute halten vor allem Schafe und Ziegen; Wald und Weide gibt es genug, Ackerland wenig.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  matt: {
    title: 'Matt, im Frühjahr 1300',
    text: [
      'Im Sernftal, zwischen steilen Hängen am Eingang zum Krauchtal, liegt Matt. Seit 1273 steht hier die Pfarrkirche des Tals, mit Erlaubnis der Äbtissin von Säckingen gebaut; auch die Leute von Elm kommen hierher zur Messe.',
      'Die Leute leben von Vieh und Holz und säen etwas Gerste. Im Winter steht die Sonne kaum über den Bergen, und Lawinen drohen.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  linthal: {
    title: 'Linthal, im Frühjahr 1300',
    text: [
      'Zuhinterst im Glarnerland, wo die Linth aus den Bergen kommt, liegt Linthal mit seiner Kapelle. Über den Klausen geht es nach Uri; die Grenze zu den Urnern wurde dort schon vor gut hundert Jahren festgelegt.',
      'Die Bauern zinsen dem Kloster Säckingen und halten vor allem Schafe. Wald und Alpen gibt es viel, aber der Sommer ist kurz.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  // --- Luzern ---
  luzern: {
    title: 'Luzern, im Frühjahr 1300',
    text: [
      'Wo die Reuss den Vierwaldstättersee verlässt, liegt Luzern rund um das Kloster im Hof und die Brücke über den Fluss. Vor neun Jahren hat der verschuldete Abt von Murbach seine Rechte an der Stadt dem Haus Habsburg verkauft.',
      'Seit der Weg über den Gotthard offen ist, ziehen Kaufleute zwischen Rhein und Mailand durch die Stadt. Die Bürger haben Rat und Siegel, doch die neuen Herren schauen genau hin.',
      'Mache Luzern zur ersten Stadt am See, bis das ganze Land auf sie hört.',
    ],
  },
  sempach: {
    title: 'Sempach, im Frühjahr 1300',
    text: [
      'Am Südostufer des Sempachersees haben die Habsburger vor gut sechzig Jahren auf dem alten Meierhof ein Städtchen angelegt. Schultheiss und Rat führen die Bürger, seit kurzem siegeln sie selbst.',
      'Oben auf dem Kirchbühl steht die Martinskirche, ihr Kirchensatz gilt als der einträglichste im ganzen Dekanat. Seit die Gotthardstrasse über Sursee führt, ziehen mehr Händler vorbei, und Dienstleute der Herrschaft lassen sich nieder.',
      'Baue das kleine Sempach zu einer Stadt aus, mit der man rechnen muss.',
    ],
  },
  entlebuch: {
    title: 'Entlebuch, im Frühjahr 1300',
    text: [
      'Über der Mündung der Entlen in die Kleine Emme steht die alte Kirche des Tals, wohl von den Ahnen der Wolhuser gestiftet. Güter hat hier das ferne Kloster St. Blasien, Herrschaft und Kirchensatz aber haben die Wolhuser an die Herzöge von Österreich verkauft.',
      'Das Klima zwischen Napf und Voralpen ist rau, auf den Äckern gedeiht wenig. Die Höfe liegen verstreut an steilen Hängen.',
      'Bring das Tal durch die langen Winter und zeig, was in den Leuten am Berg steckt.',
    ],
  },
  kriens: {
    title: 'Kriens, im Frühjahr 1300',
    text: [
      'Zwischen Pilatus und See liegt Kriens auf dem Schwemmland der Bäche, die Geröll vom Berg bringen. Meier- und Kellerhof gehörten dem Kloster in Luzern, seit 1291 vergeben die Habsburger die Ämter als Lehen.',
      'Viele Bauern setzen auf Vieh, und über dem Dorf hat Ritter Rudolf von Schauensee, ein Luzerner Bürger, seine Burg gebaut. Schwellen die Bäche vom Pilatus an, sind Felder und Wege in Gefahr.',
      'Mach aus dem Dorf am Pilatus mehr als einen Vorhof der Stadt.',
    ],
  },
  horw: {
    title: 'Horw, im Frühjahr 1300',
    text: [
      'Auf der Halbinsel zwischen Pilatus und See liegen die Höfe von Horw, verwaltet vom Meierhof Langensand. Seit 1291 gehören Herrschaft und Kirchensatz den Habsburgern, die das Erbe des Klosters Murbach angetreten haben.',
      'Die Talsohle ist nass und sumpfig, darum reisen die Leute meist mit dem Boot. Die Bauern pflanzen Korn und halten Vieh, die Fischenzen sind ein Lehen des Klosters im Hof.',
      'Bring Horw voran, Boot um Boot und Acker um Acker.',
    ],
  },
  malters: {
    title: 'Malters, im Frühjahr 1300',
    text: [
      'Malters liegt beidseits der Kleinen Emme, am Fuss von Schwarzenberg und Pilatus. Den alten Dinghof des Klosters Murbach haben 1291 die Habsburger erworben, ihre Vögte verwalten ihn nun vom Amt Rothenburg aus.',
      'An der Emme drehen sich Mühlen, denn hier wächst gutes Korn. Doch der Fluss und die Bäche vom Pilatus treten immer wieder über die Ufer.',
      'Halte das Wasser im Zaum und lass Malters wachsen.',
    ],
  },
  emmen: {
    title: 'Emmen, im Frühjahr 1300',
    text: [
      'Wo die Kleine Emme in die Reuss mündet, liegt der Dinghof Emmen, einst Gut des Klosters Murbach. Seit 1291 gehört er mit der Kirche St. Mauritius den Habsburgern, die das Meieramt als Lehen vergeben.',
      'Die Höfe ringsum haben verschiedene Herren: Manche gehören den Freiherren von Eschenbach, andere sind frei. Bei Waldibrücke an der Reuss liegt eine alte Erdburg aus fernen Zeiten.',
      'Mach Emmen am Zusammenfluss zu einem Ort, an dem keiner vorbeikommt.',
    ],
  },
  ebikon: {
    title: 'Ebikon, im Frühjahr 1300',
    text: [
      'An der alten Strasse von Luzern nach Zürich liegt Ebikon, oberhalb des Rotsees. Die Vogtei gehört dem Deutschordenshaus Hitzkirch, das sie den Herren von Heidegg weiterverleiht.',
      'Das Dorf hat eine eigene Kirche und heisst schon Pfarrei, bleibt aber eine Filiale der Mutterkirche St. Leodegar in Luzern. Die Bauern leben auf einzelnen Höfen.',
      'Mach Ebikon gross, bevor die Stadt nebenan es verschluckt.',
    ],
  },
  root: {
    title: 'Root, im Frühjahr 1300',
    text: [
      'Im Rontal am rechten Ufer der Reuss liegt Root mit seiner Martinskirche. Die Herrschaft ist verschachtelt: Einen Teil haben Alix von Burgund und Hugo von Chalon dem Kloster Hauterive geschenkt, die übrigen Rechte aus dem Erbe der Kyburger sind an die Habsburger gefallen.',
      'Die Bauern bestellen ihre Äcker in Zelgen, daneben gibt es kleine Steckhöfe. An der Reuss setzt eine Fähre über, und wer hier etwas erreichen will, muss mit mehreren Herren rechnen.',
      'Bring Ordnung ins Rontal und mach Root zu seinem Mittelpunkt.',
    ],
  },
  meggen: {
    title: 'Meggen, im Frühjahr 1300',
    text: [
      'Am Küssnachter Arm des Sees liegt Meggen, wo die Boote zwischen Luzern und Küssnacht vorbeiziehen. Hoch über dem Ufer steht Neu-Habsburg, die Burg, von der aus die Habsburger wohl ihre Güter in der Innerschweiz verwalten.',
      'Den alten Murbacher Dinghof besitzen sie seit 1291 als Eigen, daneben hat das Kloster Muri Güter. Das Seeklima ist mild, die Fischenzen hält das Stift St. Leodegar.',
      'Im Schatten der Burg kann Meggen wachsen – sorge dafür.',
    ],
  },
  weggis: {
    title: 'Weggis, im Frühjahr 1300',
    text: [
      'Am steilen Südwestfuss der Rigi liegt Weggis am See, seine Höfe verstreut über die Terrassen. Grundherr ist das ferne Kloster Pfäfers, Vogtei und Blutgericht aber üben die Habsburger aus.',
      'Die Leute sind freie Gotteshausleute des Klosters. An den sonnigen Hängen wachsen Reben, oben am Berg weidet das Vieh.',
      'Mach aus den verstreuten Höfen ein Dorf, das man am ganzen See kennt.',
    ],
  },
  vitznau: {
    title: 'Vitznau, im Frühjahr 1300',
    text: [
      'Zwischen Rigi und See, wo kaum ein ebener Fleck bleibt, liegen die Höfe von Vitznau. Sie gehören zum Kelnhof des Klosters Pfäfers in Weggis, über den die Habsburger als Vögte wachen.',
      'Die Leute leben von Fischfang, Holz und Vieh, für Äcker bleibt wenig Raum. Ein eigenes Gericht hat das Dorf nicht, alles läuft über Weggis.',
      'Gib dem kleinen Dorf am Seeufer eine eigene Stimme.',
    ],
  },
  rothenburg: {
    title: 'Rothenburg, im Frühjahr 1300',
    text: [
      'Auf einem Felssporn über dem Tobel des Rotbachs steht die Burg Rothenburg. Die Freiherren, die sie erbaut haben, sind ausgestorben, und seit kurzem gehört die Herrschaft den Habsburgern.',
      'Um die Burg formen sie ein grosses Amt zwischen Reuss und Emme, aus den Gütern der Freiherren und den Murbacher Höfen bei Luzern. Unter der Burg wächst eine kleine Siedlung mit Mühle, und die neuen Herren haben noch viel mit ihr vor.',
      'Mache aus dem Burgflecken ein Städtchen, auf das das ganze Amt schaut.',
    ],
  },
  sursee: {
    title: 'Sursee, im Frühjahr 1300',
    text: [
      'Wo die Suhre den Sempachersee verlässt, haben die Grafen von Kyburg ein Städtchen gegründet, das nun den Habsburgern gehört. Im letzten Jahr hat König Albrecht den Bürgern ein Stadtrecht verliehen, ihr Siegel zeigt den heiligen Georg.',
      'Sursee ist Rastort an der Gotthardstrasse, und auf dem Markt wird gehandelt. Doch die Häuser sind fast alle aus Holz, und ein Funke kann viel anrichten.',
      'Mach das Städtchen an der Gotthardstrasse zum Marktplatz der ganzen Gegend.',
    ],
  },
  beromuenster: {
    title: 'Beromünster, im Frühjahr 1300',
    text: [
      'Auf einem Hügel im oberen Wynental steht das Chorherrenstift St. Michael, einst von den Grafen von Lenzburg reich beschenkt. In der Mulde darunter liegt der Flecken Münster, dessen Leute dem Stift zinsen.',
      'Die Güter der Chorherren reichen bis an Sempacher- und Baldeggersee, und eine Stiftsschule bildet junge Kleriker aus. Schirmvögte sind die Habsburger, und ihr Wort hat Gewicht.',
      'Führe den Flecken unter dem Stift zu Wohlstand und Ansehen.',
    ],
  },
  hochdorf: {
    title: 'Hochdorf, im Frühjahr 1300',
    text: [
      'Am Südende des Baldeggersees, im oberen Seetal, liegt das grosse Pfarrdorf Hochdorf. Die Kirche gehört seit alter Zeit dem Stift Beromünster, das hohe Gericht den Habsburgern als Landesherren.',
      'Zur weiten Pfarrei zählt auch Hohenrain. Die Bauern leben vor allem vom Ackerbau, und im Weiler Ligschwil hat seit kurzem das Kloster Einsiedeln einen Dinghof.',
      'Mach Hochdorf zum Marktort des ganzen Seetals.',
    ],
  },
  hitzkirch: {
    title: 'Hitzkirch, im Frühjahr 1300',
    text: [
      'Am Nordende des Baldeggersees, am Fuss des Lindenbergs, liegt Hitzkirch. Vor gut sechzig Jahren kamen der Sitz der Herren von Hitzkirch und die Kirche an den Deutschen Orden, der hier eine Kommende führt.',
      'Die Ordensbrüder feiern ihre Messen in der romanischen Ordenskirche. Der Konvent ist klein, kaum mehr als ein Komtur und eine Handvoll Ritterbrüder, obwohl die wichtige Strasse durchs Seetal vorbeiführt; daneben lebt noch eine kleine Schwesterngemeinschaft.',
      'Mehre den Besitz der Kommende und mach Hitzkirch zum Mittelpunkt am See.',
    ],
  },
  'eschenbach-lu': {
    title: 'Eschenbach, im Frühjahr 1300',
    text: [
      'Auf einer eiszeitlichen Geländeschwelle zwischen Reuss und Seetal liegen Kirche und Herrenhof von Eschenbach. Die Freiherren von Eschenbach gebieten hier, unten am Fluss haben sie ein Städtchen mit einem Turm aus grossen Steinen angelegt.',
      'Um 1285 stifteten sie an der Reuss ein Kloster für Augustinerinnen. Am Übergang über den Fluss nimmt ein Zöllner Abgaben von den Reisenden.',
      'Mach Eschenbach zu mehr als dem Stammsitz eines Hauses.',
    ],
  },
  willisau: {
    title: 'Willisau, im Frühjahr 1300',
    text: [
      'Am Fuss der Napfhügel, am Rand des Mittellandes, liegt das grosse Pfarrdorf Willisau an der Strasse von Luzern nach Bern. Den Boden besitzen die Freiherren von Hasenburg, die Kirche St. Peter und Paul ist Mutterkirche vieler Dörfer.',
      'Noch ist Willisau ein Bauerndorf mit Äckern in Zelgen. Doch die Hasenburger suchen Rückhalt bei Habsburg und hoffen bald auf Markt und Mauern.',
      'Bring Willisau vom Dorf zur Stadt – und darüber hinaus.',
    ],
  },
  wolhusen: {
    title: 'Wolhusen, im Frühjahr 1300',
    text: [
      'Am Knie der Kleinen Emme wachen zwei Burgen über die Wege ins Entlebuch und ins Mittelland. Die innere Burg und den Markt haben die älteren Wolhuser an Habsburg verkauft, auf der äusseren, der grössten Burg weit und breit, sitzt noch der jüngere Zweig.',
      'Wer die Burgen hält, hält den Weg ins Tal. Wie lange die Freiherren eigenständig bleiben, weiss niemand.',
      'Halte die Burgen an der Emme und mach Wolhusen wieder zur ersten Adresse im Tal.',
    ],
  },
  ruswil: {
    title: 'Ruswil, im Frühjahr 1300',
    text: [
      'Im oberen Rottal liegt Ruswil, Mittelpunkt einer weiten Pfarrei bis hinunter nach Wolhusen. Die meisten Rechte gehören dem jüngeren Zweig der Freiherren von Wolhusen, die in der Kirche ihre Gräber haben.',
      'Die Pfarrei ist reich, und ihr Leutpriester hält ein Kanzelgericht und wacht sogar über Mass und Gewicht. Das hohe Gericht aber haben die älteren Wolhuser an Habsburg verkauft.',
      'Mach aus dem reichen Pfarrdorf einen Ort mit eigener Kraft.',
    ],
  },
  schuepfheim: {
    title: 'Schüpfheim, im Frühjahr 1300',
    text: [
      'Im oberen Entlebuch, auf sonnigen Terrassen über der Kleinen Emme, liegt Schüpfheim mit seiner Pfarrkirche, die sich von der grossen Pfarrei Entlebuch gelöst hat. Seit die Wolhuser ihre innere Burg verkauft haben, gebieten hier die Herzöge von Österreich.',
      'Schon unter den Wolhusern tagte im Dorf das Gericht der Grafschaft. Das Land ist hoch und rau, die Winter sind lang.',
      'Bring Schüpfheim durch die Winter und mach es zum Hauptort des Tals.',
    ],
  },
  escholzmatt: {
    title: 'Escholzmatt, im Frühjahr 1300',
    text: [
      'Hoch im Entlebuch, auf der Wasserscheide zwischen Grosser und Kleiner Emme, liegt Escholzmatt im weiten Tal. Diethelm von Wolhusen hat das Dorf an die Habsburger verkauft, die Burg aber hält noch Freiherr Johann von Wolhusen.',
      'Die Pfarrkirche stifteten einst die Herren von Sumiswald, heute gehört sie den Herren von Thorberg. Westwärts geht es ins Emmental, ostwärts ins Entlebuch.',
      'Trotze der Höhe und dem Winter und mach Escholzmatt zum Tor des Entlebuchs.',
    ],
  },
  'st-urban': {
    title: 'St. Urban, im Frühjahr 1300',
    text: [
      'Am rechten Ufer der Rot, nicht weit von Langenthal, steht die Zisterzienserabtei St. Urban. Vor gut hundert Jahren stifteten die Freiherren von Langenstein und Kapfenberg sie auf eigenem Land, die ersten Mönche kamen aus Lützel.',
      'Mönche und Laienbrüder wässern die Matten an Rot und Langeten und bestellen ihre Höfe. Weit herum bekannt sind die verzierten Backsteine aus der Klosterziegelei.',
      'Mehre den Besitz der Abtei, bis ihre Ziegel auf allen Dächern ringsum liegen.',
    ],
  },
  reiden: {
    title: 'Reiden, im Frühjahr 1300',
    text: [
      'Im Wiggertal liegt Reiden, wo einst die Ritter Walter und Ulrich von Reiden gesessen haben sollen. Vor zwanzig Jahren verkauften die Herren von Ifenthal ihren Besitz wohl an die Johanniter, die oberhalb des Dorfes eine Kommende mit Wall und Graben angelegt haben.',
      'Der Twing ist geteilt: Eine Hälfte kam mit dem Ifenthaler Besitz an den Orden, die andere hält ein anderer Herr. Die junge Kommende untersteht dem Ordenshaus Thunstetten, und im Dorf arbeiten Mühle und Schmiede.',
      'Bau die Kommende aus und gib Reiden Gewicht im Wiggertal.',
    ],
  },
  ettiswil: {
    title: 'Ettiswil, im Frühjahr 1300',
    text: [
      'Südlich des Wauwilermooses liegt Ettiswil mit Mühle, Herberge und dem Meierhof des Klosters Einsiedeln. Twing und Bann halten die Freiherren von Wediswil, wohl Erben der Wolhuser, die Habsburger wachen als Schirmvögte über das Klostergut.',
      'Die Wediswiler sitzen in ihrer Burg zem Wiger, die ein Weiher umgibt. Händler kehren in der Herberge ein, und das Dorf hat das Zeug zum Marktort.',
      'Mach Ettiswil zum Marktort, den man im ganzen Amt kennt.',
    ],
  },
  triengen: {
    title: 'Triengen, im Frühjahr 1300',
    text: [
      'Am östlichen Hang des Suhrentals liegt Triengen mit seiner Laurentiuskirche. Das Dorf gehört zur Herrschaft Büron, die die Freiherren von Aarburg, einst nach Büron benannt, seit dem 12. Jahrhundert als freies Eigen besitzen.',
      'Die Höfe liegen am Hang über der Suhre. Ringsum wächst die Macht der Habsburger, und die Aarburger müssen gut mit ihnen auskommen.',
      'Behaupte Triengen zwischen den grossen Herren und lass es wachsen.',
    ],
  },
  buttisholz: {
    title: 'Buttisholz, im Frühjahr 1300',
    text: [
      'Am Ostrand des Rottals, wo der Talboden feucht ist, liegt Buttisholz mit seiner Kirche St. Verena. Die Wolhuser haben ihre Herrschaftsrechte vor etwa zehn Jahren an die Habsburger verkauft.',
      'Den Kirchensatz hält noch das Stift Beromünster, bald soll er an das Domstift Konstanz gehen. In Luternau und am Soppensee sitzen Dienstleute mit eigenen Höfen.',
      'Mach aus dem Dorf am Rand des Rottals einen Ort, der zählt.',
    ],
  },
  neuenkirch: {
    title: 'Neuenkirch, im Frühjahr 1300',
    text: [
      'Am oberen Ende des Sempachersees liegt Neuenkirch mit der Kirche St. Ulrich. Das Land gehört grösstenteils zum habsburgischen Amt Sempach.',
      'Vor achtzehn Jahren schenkten die Herren von Küssnacht die Kirche den Reuerinnen, die hier ein Frauenkloster führen. Seit kurzem hat das Dorf einen eigenen Leutpriester, doch die Zehnten gehen weiter nach Sursee und Muri.',
      'Mach Neuenkirch zu einem Ort, auf den man am See hört.',
    ],
  },
  // --- Zürich ---
  zuerich: {
    title: 'Zürich, im Frühjahr 1300',
    text: [
      'Wo die Limmat den Zürichsee verlässt, liegt Zürich, seit dem Ende der Zähringer 1218 eine Stadt des Reiches. Die Äbtissin des Fraumünsters ist Reichsfürstin und ernennt den Schultheissen, doch Rat und Bürger regieren immer selbständiger.',
      'Im Helmhaus wird Tuch gehandelt und geprüft, das Seidengewerbe knüpft Handel bis in die Ferne, und Bettelorden haben Klöster gebaut. Seit dem gescheiterten Zug gegen Winterthur 1292 steht die Stadt zwischen mächtigen Nachbarn und muss klug handeln.',
      'Führe Zürich vom Markt an der Limmat zur Herrin über Stadt und Land.',
    ],
  },
  kyburg: {
    title: 'Kyburg, im Frühjahr 1300',
    text: [
      'Auf einem Sporn hoch über der Töss steht die Kyburg, Stammburg der Grafen, die 1264 ausgestorben sind. Ihr Neffe Rudolf von Habsburg hat das Erbe an sich gezogen, und nun verwalten habsburgische Vögte von hier aus das weite Land.',
      'Man erzählt, unter König Rudolf seien die Reichskleinodien auf der Burg verwahrt worden. Heute kommen die Könige kaum noch, und das kleine Burgstädtchen hinter seinen zwei Gräben lebt von seinen Äckern.',
      'Mache Kyburg stark, damit die alte Grafenburg wieder ein Land beherrscht.',
    ],
  },
  fischenthal: {
    title: 'Fischenthal, im Frühjahr 1300',
    text: [
      'Im obersten Tösstal, wo die Hänge steil sind und die Höfe weit verstreut liegen, ist Fischenthal zu Hause. Schon 878 wurde hier Land an St. Gallen geschenkt; die Freien des Tals stehen unter dem Schirm der Habsburger.',
      'Bei der Galluskirche weidet das Vieh auf kargen Matten, nur weiter unten gedeiht etwas Korn. Pilger auf dem Jakobsweg ziehen durch, doch der Winter kommt früh und bleibt lange.',
      'Bring die Leute im Tal durch die Winter – und zeig, was in ihnen steckt.',
    ],
  },
  winterthur: {
    title: 'Winterthur, im Frühjahr 1300',
    text: [
      'Nicht weit vom alten römischen Vitudurum haben die Kyburger Niederwinterthur zur befestigten Stadt ausgebaut. Rudolf von Habsburg gab ihr 1264 das Stadtrecht; Schultheiss und Rat regieren unter habsburgischer Herrschaft.',
      'Händler und Handwerker beleben den Markt, im Eschenberg holen die Bürger ihr Holz. 1292 schlugen die Truppen Herzog Albrechts die Zürcher vor der Stadt, doch die Kriege der Herren lassen Schulden zurück.',
      'Mache Winterthur zur ersten Stadt im Land – und lass Zürich staunen.',
    ],
  },
  toess: {
    title: 'Töss, im Frühjahr 1300',
    text: [
      'Bei der Brücke über die Töss, nahe Winterthur, steht das Kloster der Dominikanerinnen. Graf Hartmann IV. von Kyburg schenkte den frommen Frauen 1233 Hofstatt und Mühle; seit 1245 gehören sie zum Predigerorden.',
      'Das Kloster wächst und hat Güter in vielen Dörfern, bald auch das Gericht in Dättlikon. Die Prediger aus Zürich betreuen die Schwestern, Landesherren sind nun die Habsburger.',
      'Führe das Kloster an der Töss zu Ansehen und Wohlstand.',
    ],
  },
  grueningen: {
    title: 'Grüningen, im Frühjahr 1300',
    text: [
      'Im Zürcher Oberland liegt das befestigte Städtchen Grüningen mit seiner Burg. Die Regensberger haben es wohl als Verwaltungsort angelegt, das Kloster St. Gallen kaufte es 1269 zurück, und seit gut zwanzig Jahren gehören Burg und Amt den Habsburgern.',
      'Von hier aus verwaltet ein Amtmann die alten St. Galler Höfe Dürnten und Mönchaltorf, und die Freien der Gegend kommen in Binzikon zu Gericht. Die Bürger sind wenige und die Mauern eng, doch die Burg bietet Schutz.',
      'Mache aus dem Amtsstädtchen den Mittelpunkt des Oberlands.',
    ],
  },
  regensberg: {
    title: 'Regensberg, im Frühjahr 1300',
    text: [
      'Auf einem Sporn der Lägern erhebt sich Regensberg mit seinem runden Turm. Wohl um 1244 liess Lütold VI. von Regensberg Burg und Städtchen anlegen, und noch sitzen die Freiherren hier oben.',
      'Doch ihre Macht schwindet, und die Habsburger warten nur darauf, die Herrschaft zu kaufen. Wasser gibt es auf dem Grat nur aus einem tiefen Ziehbrunnen, die Bürger führen schon ein eigenes Siegel.',
      'Halte Regensberg fest, bevor die Habsburger zugreifen.',
    ],
  },
  eglisau: {
    title: 'Eglisau, im Frühjahr 1300',
    text: [
      'Wo sich zwei Verkehrswege kreuzen und die Strasse vom Zürichgau in den Klettgau den Rhein quert, haben die Freiherren von Tengen das Städtchen Eglisau mit einer Brücke angelegt. Seit bald fünfzig Jahren ist es befestigt, und die Tengener halten hier Grund und Gericht.',
      'Die Leute leben vom Fischfang, auch von Lachsen, von Reben und Feldern und von der Schifffahrt auf dem Rhein. Die Brücke bringt Händler und Verkehr, doch das Städtchen am steilen Hang ist klein.',
      'Mache Eglisau zum Tor am Rhein, an dem niemand vorbeikommt.',
    ],
  },
  buelach: {
    title: 'Bülach, im Frühjahr 1300',
    text: [
      'Am alten Weg von Zürich über Kloten nach Eglisau liegt Bülach, schon 811 als Pulacha genannt. Die Freiherren von Tengen halten die Vogtei und vergeben die Pfarrstelle an der Laurentiuskirche.',
      'Eine Mauer umschliesst den ovalen Ort, ringsum liegen weites Ackerland und Wald. Händler ziehen auf dem Weg zum Rhein vorbei, doch Stadtrecht und Markt hat Bülach noch nicht.',
      'Mache Bülach zum Marktort, auf den das ganze Unterland hört.',
    ],
  },
  kloten: {
    title: 'Kloten, im Frühjahr 1300',
    text: [
      'Am Rand der Glattebene liegt Kloten, wo sich schon zur Römerzeit zwei grosse Strassen kreuzten. Seit dem Ende der Kyburger 1264 halten die Habsburger hier das hohe und das niedere Gericht.',
      'Neben der Marienkirche stand einst ein römisches Kastell. Ringsum liegen Felder und das nasse Ried, in dem die Herren von Rümlang auf ihrer Burg Rohr sitzen.',
      'Bring Kloten an der alten Kreuzung zu neuem Leben.',
    ],
  },
  embrach: {
    title: 'Embrach, im Frühjahr 1300',
    text: [
      'In einem Seitental der Töss liegt Embrach um das Chorherrenstift St. Peter. Der Propst ist zugleich Pfarrer eines weiten Kirchspiels, und zwölf Chorherren haben hier ihre Pfründen.',
      'Die Schirmvogtei über das Stift, einst ein Strassburger Lehen der Toggenburger, ist vor kurzem durch Kauf an die Herren der Kyburg, die Habsburger, gekommen. Daneben sitzen die Bochsler als kleine Herren im Tal.',
      'Mache Embrach zum geistlichen Mittelpunkt des Unterlands.',
    ],
  },
  greifensee: {
    title: 'Greifensee, im Frühjahr 1300',
    text: [
      'Am Ufer des Sees, den manche noch Glattsee nennen, steht der Turm der Grafen von Rapperswil. Eben hat Gräfin Elisabeth Burg, Städtchen und See für 600 Mark Silber an Hermann von Landenberg verpfändet.',
      'Die Landenberger wollen bleiben, den Ort befestigen und sich nach ihm nennen. Die Fischer leben vom See, und zur Herrschaft gehören viele Höfe ringsum und der Kirchensatz von Uster.',
      'Mache Greifensee zur festen Stadt am See.',
    ],
  },
  uster: {
    title: 'Uster, im Frühjahr 1300',
    text: [
      'Am Aabach, nicht weit vom Greifensee, liegt Uster, schon 775 als Ustra genannt. Über dem Dorf steht die Burg, welche die Freiherren von Bonstetten von den Habsburgern zu Lehen tragen.',
      'Die Pfarrkirche St. Andreas haben einst die Rapperswiler gestiftet, und am Aabach drehen sich Mühlräder. Doch viele Höfe ringsum hören auf andere Herren: auf Greifensee, Kyburg und Grüningen.',
      'Mache Uster zum Mittelpunkt zwischen den Seen.',
    ],
  },
  waedenswil: {
    title: 'Wädenswil, im Frühjahr 1300',
    text: [
      'Über dem linken Ufer des Zürichsees steht die Burg Wädenswil. Der verarmte Freiherr Rudolf hat sie 1287 mit seiner Herrschaft an die Johanniter von Bubikon verkauft, die hier ein eigenes Ordenshaus gründen.',
      'Seit 1291 gehört den Ordensrittern auch die Marienkirche, und nach Rudolfs Tod übernehmen sie in diesem Jahr Burg, Hochgericht und Mühlen ganz. Die Höfe reichen vom Seeufer bis hinauf nach Hütten und Schönenberg.',
      'Mache Wädenswil zur starken Herrschaft zwischen See und Bergen.',
    ],
  },
  richterswil: {
    title: 'Richterswil, im Frühjahr 1300',
    text: [
      'Am linken Ufer des Zürichsees, am Weg nach Einsiedeln, liegt Richterswil. Es gehört zur Herrschaft Wädenswil, die 1287 an die Johanniter gekommen ist.',
      'Die Kirche St. Martin war einst die Eigenkirche der Freiherren von Wädenswil. Pilger auf dem Weg nach Einsiedeln kommen hier durch, und Schiffleute und Wirte verdienen an ihnen.',
      'Mache Richterswil zum Hafen der Pilger und Händler.',
    ],
  },
  horgen: {
    title: 'Horgen, im Frühjahr 1300',
    text: [
      'Am linken Ufer des Zürichsees, am Hang des Zimmerbergs, liegt Horgen. Die Fraumünsterabtei besitzt hier Land, eine Mühle und die Kirche, die Vogtei aber halten die Freiherren von Eschenbach-Schnabelburg.',
      'Seit der Weg über den Gotthard offen ist, laden die Leute hier Waren vom Schiff auf Saumpferde, die über den Hirzel nach Zug ziehen. Der Umschlag am Ufer bringt Verdienst, doch der Weg ist steil.',
      'Mache Horgen zum Hafen am Weg nach Süden.',
    ],
  },
  thalwil: {
    title: 'Thalwil, im Frühjahr 1300',
    text: [
      'Am linken Ufer des Zürichsees liegen die Dorfteile von Thalwil zwischen Ufer und Hang. Grund und Boden gehören vielen Herren, vor allem dem Kloster Muri, dazu Wettingen und Zürcher Gotteshäusern.',
      'Die Martinskirche gilt als die erste am linken Seeufer; seit 1253 gehört sie dem Kloster Wettingen. Die Leute leben von Feldern und Reben, und im Bannegg-Wald schlagen sie ihr Holz.',
      'Füge die verstreuten Dorfteile zu einem Ort zusammen, der am See Gewicht hat.',
    ],
  },
  'kuesnacht-zh': {
    title: 'Küsnacht, im Frühjahr 1300',
    text: [
      'Am rechten Ufer des Zürichsees, auf dem Schwemmfächer des Küsnachter Tobels, liegt Küsnacht. Die Vogtei ist wohl eben durch Kauf an die Mülner gekommen, eine reiche Ritterfamilie aus Zürich.',
      'Im Dorf stehen die Kirche St. Georg und ein steinerner Wohnturm, und seit einigen Jahren wird eine Zehntentrotte genannt – die Reben am Hang tragen. Die Stadt Zürich ist nur eine kurze Schifffahrt entfernt.',
      'Mache Küsnacht zum reichsten Dorf am See.',
    ],
  },
  meilen: {
    title: 'Meilen, im Frühjahr 1300',
    text: [
      'Am Hang des Pfannenstiels, am rechten Ufer des Zürichsees, liegt Meilen mit seiner Martinskirche. Kirche und Zehnten gehören seit Kaiser Ottos Zeiten dem Kloster Einsiedeln.',
      'Über dem Dorf steht die Burg Friedberg, die den Freiherren von Regensberg gehört. An den Hängen ziehen sich die Reben, und der Wein ist der Reichtum des Dorfes.',
      'Mache Meilen zum ersten Weindorf am See.',
    ],
  },
  maennedorf: {
    title: 'Männedorf, im Frühjahr 1300',
    text: [
      'Am rechten Ufer des Zürichsees liegt Männedorf, schon 933 als Mannidorf genannt. Grundherr ist das ferne Kloster Pfäfers, das hohe Gericht aber gehört dem Haus Rapperswil.',
      'Zwischen Reben und Ufer leben Bauern und Fischer, im Dorf steht die Kirche St. Stephan. Von Grüningen und Rapperswil schauen mächtige Nachbarn herüber.',
      'Mache Männedorf zu mehr als einem Fischerdorf.',
    ],
  },
  staefa: {
    title: 'Stäfa, im Frühjahr 1300',
    text: [
      'Am rechten Ufer des oberen Zürichsees liegt Stäfa mit seinen Weilern Ötikon und Uerikon. Grundherr ist das Kloster Einsiedeln; die Hofleute sind Gotteshausleute, und der Meier wohnt im Kelnhof.',
      'Die Verenakirche hat sich einst von der Kirche auf der Insel Ufenau gelöst. In Uerikon haben Ritter ihre Burg, und an den Hängen bestellen die Bauern ihre Äcker.',
      'Mache Stäfa zum stolzen Dorf am oberen See.',
    ],
  },
  'rueti-zh': {
    title: 'Rüti, im Frühjahr 1300',
    text: [
      'Wo Jona und Schwarz zusammenfliessen, haben die Freiherren von Regensberg vor fast hundert Jahren das Kloster Rüti gestiftet. Die Prämonstratenser führen es seit einigen Jahrzehnten als Abtei und mehren ihren Besitz.',
      'In ihrer Kirche lassen sich die Grafen von Toggenburg und manche Ritter des Oberlands begraben. Ringsum bestellen Bauern die Höfe der Chorherren.',
      'Mache Rüti zum geistlichen Herz des Oberlands.',
    ],
  },
  bubikon: {
    title: 'Bubikon, im Frühjahr 1300',
    text: [
      'Im Zürcher Oberland, unweit von Rüti, steht die Kommende der Johanniter mit Kapelle und Komturhaus. Diethelm von Toggenburg hat sie vor gut hundert Jahren gestiftet und liegt in der Kapelle begraben.',
      'Von hier aus haben die Ordensritter Häuser in Tobel und Wädenswil gegründet. Zur Kommende gehören viele Höfe und das niedere Gericht in Bubikon und Wangen.',
      'Mache das Ritterhaus zum Mittelpunkt einer reichen Herrschaft.',
    ],
  },
  'wald-zh': {
    title: 'Wald, im Frühjahr 1300',
    text: [
      'In einem Tal südöstlich des Bachtels liegt das Dorf Wald mit seiner Pfarrkirche. Hohes und niederes Gericht gehören den Habsburgern.',
      'Das Kloster Schänis hat hier grundherrliche Rechte. Die Höfe liegen verstreut an den Hängen des Oberlands, Wald gibt es reichlich, gutes Ackerland weniger.',
      'Mach aus dem Dorf im Tal einen Ort, den man im ganzen Oberland kennt.',
    ],
  },
  hinwil: {
    title: 'Hinwil, im Frühjahr 1300',
    text: [
      'Am Fuss des Bachtels liegt Hinwil, schon 745 in einer Schenkung an St. Gallen genannt. Das hohe Gericht gehört zur Herrschaft Grüningen und damit den Habsburgern, im Dorf selbst haben die Ritter von Hinwil ihre Rechte.',
      'Um 1280 ging die Herrschaft der Ritter von Bernegg nach Streit um Besitz zu Ende. Ihre Güter kamen an die Johanniter von Bubikon und an das Kloster Rüti. Die Kirche steht auf den Mauern eines römischen Gutshofs.',
      'Mache Hinwil stark, wo die Ritter gescheitert sind.',
    ],
  },
  wetzikon: {
    title: 'Wetzikon, im Frühjahr 1300',
    text: [
      'Südlich des Pfäffikersees, zwischen Riedland und Hügeln, liegt Wetzikon. Die Gerichtsherrschaft geht auf die Freiherren von Wetzikon zurück, das hohe Gericht teilen sich Grüningen, Greifensee und Kyburg.',
      'Auf der Burg Kempten sitzen die gleichnamigen Freiherren, und die alte Ratpoldskirche hütet das Dorf. Die Bauern bauen Getreide und holen Streue aus dem Ried.',
      'Mache Wetzikon zum Mittelpunkt zwischen See und Bachtel.',
    ],
  },
  'pfaeffikon-zh': {
    title: 'Pfäffikon, im Frühjahr 1300',
    text: [
      'Am nördlichen Ende des Pfäffikersees liegt Pfäffikon, schon 811 als Faffinchova genannt. Als Erben der Kyburger halten die Habsburger hier fast überall die volle Gerichtsherrschaft.',
      'In ihrer Wasserburg am See sitzen die Herren von Landenberg als habsburgische Lehensleute. Bei Irgenhausen liegen die Reste eines römischen Kastells, und die Leute leben von Acker, Vieh und Fisch.',
      'Mache Pfäffikon zum Markt zwischen Winterthur und Rapperswil.',
    ],
  },
  kappel: {
    title: 'Kappel, im Frühjahr 1300',
    text: [
      'Am Fuss des Albis, nahe der Grenze zum Zugerland, liegt das Zisterzienserkloster Kappel. Die Freiherren von Eschenbach haben es gestiftet, 1185 wird es erstmals genannt, und sie sind seine Kastvögte.',
      'Die weissen Mönche kaufen und tauschen Hof um Hof, Laienbrüder bestellen die Felder, und die neue Klosterkirche ist bald vollendet. Das niedere Gericht im Dorf gehört dem Kloster.',
      'Führe Kappel mit Gebet und Arbeit zu Wohlstand.',
    ],
  },
  'affoltern-zh': {
    title: 'Affoltern, im Frühjahr 1300',
    text: [
      'Westlich der Albiskette, an der Jonen, liegt Affoltern, 1190 als Afiltre im Urbar des Klosters Engelberg genannt. Das Dorf gehört zum Freiamt, dessen hohes Gericht die Habsburger halten.',
      'Kleine Edle nennen sich nach dem Ort, doch einen festen Sitz haben sie nicht. Die Kirche steht seit alter Zeit, und ringsum bestellen die Bauern ihre Äcker.',
      'Mache Affoltern zum Mittelpunkt des Landes am Albis.',
    ],
  },
  knonau: {
    title: 'Knonau, im Frühjahr 1300',
    text: [
      'Im flachen Land Richtung Zug liegt Knonau, um 1045 als Chnonowa genannt. Grundherren sind die Klöster Schänis und Luzern, und eine Familie von Meiern verwaltet die Höfe für Schänis.',
      'Das hohe Gericht gehört zum habsburgischen Amt Zug. Die Bauern leben von Feldern und Vieh, und die Kirche steht seit frühen Zeiten im Dorf.',
      'Mache Knonau zu mehr als einem Meierhof.',
    ],
  },
  birmensdorf: {
    title: 'Birmensdorf, im Frühjahr 1300',
    text: [
      'Im Reppischtal, am Weg von Zürich nach Bremgarten, liegt Birmensdorf, 876 als Piripoumesdorf genannt. Den Fronhof und viel Land besitzt das Kloster St. Blasien im Schwarzwald.',
      'Die Martinskirche ist der Mittelpunkt des Dorfes. An den Übergängen über Reppisch und Wüeribach ziehen Reisende nach Westen.',
      'Mache aus dem Klosterdorf an der Reppisch einen Ort mit eigener Stimme.',
    ],
  },
  dietikon: {
    title: 'Dietikon, im Frühjahr 1300',
    text: [
      'An der Limmat, wo die Reppisch einmündet, liegt Dietikon unterhalb von Zürich. Seit 1259 besitzt das Kloster Wettingen hier Twing, Bann und Vogtei, gekauft vom späteren König Rudolf und seinen Vettern von Habsburg-Laufenburg.',
      'Das Patronat der Kirche halten noch die Laufenburger. Am Fluss gibt es Mühlen, eine Schmiede und eine Taverne, und die Mönche fordern von den Bauern ihre Zinsen.',
      'Mache Dietikon zum Ort an der Limmat, auf den man hört.',
    ],
  },
  regensdorf: {
    title: 'Regensdorf, im Frühjahr 1300',
    text: [
      'Im Furttal, an der sumpfigen Niederung des Furtbachs, liegt Regensdorf. Bei dem Dorf steht die Burg Alt-Regensberg, von der aus die Freiherren einst das Land zwischen Limmat und Furttal beherrschten.',
      'Seit der Teilung von 1255 gehört Regensdorf der älteren Linie, doch sie ist schwach geworden. Die Nikolauskapelle ist noch eine Tochter der Kirche Höngg.',
      'Halte Regensdorf zusammen, wenn das alte Geschlecht vergeht.',
    ],
  },
  andelfingen: {
    title: 'Andelfingen, im Frühjahr 1300',
    text: [
      'In der Niederung der Thur liegt Andelfingen, Mittelpunkt einer grossen Pfarrei mit fünf Kapellen. Als Erben der Kyburger sind die Habsburger hier die Herren.',
      'Die Fähre über die Thur verleiht das Kloster Rheinau, und im Fluss haben Fischer ihre Rechte. Auf dem Plateau im Süden wächst Getreide, und die Mühlen mahlen das Korn.',
      'Mache Andelfingen zum Tor des Weinlands an der Thur.',
    ],
  },
  stammheim: {
    title: 'Stammheim, im Frühjahr 1300',
    text: [
      'Am Südfuss des Stammerbergs, im Weinland nahe dem Nussbaumersee, liegt Stammheim. Die Abtei St. Gallen hat hier Fronhöfe und das niedere Gericht, und an den Hängen wachsen Reben.',
      'Die Galluskapelle wird eben erweitert und mit leuchtenden Bildern ausgemalt. Doch der Abt ist fern, und es heisst, er wolle seine Rechte bald verkaufen.',
      'Mache Stammheim zum stolzesten Dorf im Weinland.',
    ],
  },
  rheinau: {
    title: 'Rheinau, im Frühjahr 1300',
    text: [
      'In einer weiten Schleife des Rheins, unterhalb von Schaffhausen, liegt das Benediktinerkloster Rheinau auf seiner Insel. Daneben steht das ummauerte Städtchen mit Schultheiss und Bürgern, und eine Brücke führt über den Strom.',
      'Das Städtchen gehört dem Kloster, Vögte sind die Grafen von Habsburg-Laufenburg. Fischer holen ihren Fang aus dem Rhein, und die Bergkirche St. Nikolaus ist eben dem Kloster zugefallen.',
      'Führe Kloster und Städtchen gemeinsam zu neuer Blüte.',
    ],
  },
  elgg: {
    title: 'Elgg, im Frühjahr 1300',
    text: [
      'Am Oberlauf der Eulach liegt Elgg, die Burg auf dem Steilhang darüber. Die Abtei St. Gallen hat die Herrschaft 1289 den Habsburgern zu Lehen gegeben.',
      'Die Herren von Elgg dienten einst dem Kloster, nun gebieten die Habsburger. Die Georgskirche steht auf spätrömischen Mauerresten.',
      'Mache Elgg zu dem Städtchen, das es noch nicht ist.',
    ],
  },
  turbenthal: {
    title: 'Turbenthal, im Frühjahr 1300',
    text: [
      'Im Tössbergland, zwischen der Töss und dem Thurgau, liegt Turbenthal mit seiner alten Galluskirche. Die Abtei St. Gallen hält das niedere Gericht, das hohe Gericht haben seit 1264 die Habsburger.',
      'Die Höfe ziehen sich in die Seitentäler hinauf. Wald gibt es genug, gutes Ackerland weniger, und der Winter ist lang.',
      'Bring das Dorf im Tösstal durch die Winter und zum Blühen.',
    ],
  },
  // --- Freiburg ---
  freiburg: {
    title: 'Freiburg, im Frühjahr 1300',
    text: [
      'Auf einem Felsgrat, den die Saane in tiefen Schlaufen umfliesst, gründete Herzog Berchtold IV. von Zähringen vor bald 150 Jahren die Stadt. Nach den Kyburgern gehört sie seit 1277 dem Haus Habsburg, das sie gekauft hat.',
      'Gerber und Tuchmacher bringen Wohlstand, und hier führt der wichtigste Weg über die Saane. Doch vor zwei Jahren ist ein Zug gegen Bern bei Oberwangen gescheitert, und den Schultheissen setzen noch die Habsburger ein.',
      'Mache Freiburg zur Herrin über Saane und Sense – bis das ganze Land auf die Stadt hört.',
    ],
  },
  murten: {
    title: 'Murten, im Frühjahr 1300',
    text: [
      'Auf einer Terrasse über dem Murtensee liegt die Zähringerstadt mit dem Schloss, das Peter II. von Savoyen erbaute. Savoyen und die Könige aus dem Haus Habsburg ringen um die Stadt; zuletzt musste Graf Amadeus V. sie König Albrecht herausgeben.',
      'Mit Freiburg ist Murten seit 1245 verbündet, wohl ebenso lange mit Bern. Die Mauern sind fest – doch wer Murten am Ende hält, entscheiden andere.',
      'Halte Murten in fester Hand – bis alle Orte ringsum auf die Stadt am See hören.',
    ],
  },
  jaun: {
    title: 'Jaun, im Frühjahr 1300',
    text: [
      'Hoch oben im Tal des Jaunbachs, am Weg zum Pass, liegt Jaun mit seiner Pfarrkirche. Seit einer Erbteilung 1249 ist es die eigene Herrschaft einer Seitenlinie der Herren von Corbières, die hier eine Burg haben. Seit 1285 stehen sie unter der Oberhoheit Savoyens.',
      'Auf tausend Metern sind die Winter lang und das Ackerland ist knapp. Bis zum nächsten Markt in Bulle ist es ein weiter Weg.',
      'Bring das Bergdorf durch die Winter – und zeig dem Tal, was in ihm steckt.',
    ],
  },
  greyerz: {
    title: 'Greyerz, im Frühjahr 1300',
    text: [
      'Ganz oben auf einem Hügel über dem linken Saaneufer steht die Burg der Grafen von Greyerz, darunter ein ummauertes Städtchen. Von hier überwachen die Grafen das obere Saanetal bis hinauf nach Saanen; seit 1244 sind sie Lehensleute Savoyens.',
      'Seit bald fünfzig Jahren hat Greyerz eine eigene Pfarrkirche, dem heiligen Theodul geweiht, und einen Markt. Doch gegenüber liegt Bulle, mit dessen Herrn, dem Bischof, die Grafen lange streiten.',
      'Mache Greyerz zur Herrin des Saanetals, bevor es andere tun.',
    ],
  },
  bulle: {
    title: 'Bulle, im Frühjahr 1300',
    text: [
      'Am Fuss der Voralpen, wo sich wichtige Wege gabeln, liegt das Städtchen des Bischofs von Lausanne. Bischof Bonifaz liess es vor sechzig Jahren ummauern; die Burg hat vielleicht erst der jetzige Bischof erbaut.',
      'Der Markt von Bulle ist älter als jener von Greyerz, und die Bürger haben dieselben Rechte wie jene von Lausanne. Mit den Grafen von Greyerz gibt es immer wieder Streit, doch bisher hat stets der Bischof gewonnen.',
      'Mache Bulle zum Marktort des ganzen Greyerzerlands – bis alle Orte ringsum auf die Stadt hören.',
    ],
  },
  romont: {
    title: 'Romont, im Frühjahr 1300',
    text: [
      'Auf dem Hügel über dem Glanetal hat Peter II. von Savoyen vor sechzig Jahren eine Burg und daneben eine neue Stadt angelegt. Heute gehört Romont zur Herrschaft der Herren von Savoyen-Waadt, die hier einen Kastlan halten.',
      'Über tausend Menschen leben schon hinter den Mauern, und vor vier Jahren wurde die neue Kirche Notre-Dame geweiht. Pilger, Reisende und Händler zwischen Freiburg und dem Genfersee kehren im Spital ein.',
      'Mache Romont zur Stadt, auf die das ganze Glanetal hört.',
    ],
  },
  estavayer: {
    title: 'Estavayer, im Frühjahr 1300',
    text: [
      'Am Südufer des Neuenburgersees liegt Estavayer mit drei Burgen in einer Stadt: Drei Zweige der Herren von Estavayer teilen sich die Herrschaft. Ihr Lehen stammt vom Bischof von Lausanne, doch seit 1244 sind sie den Grafen von Savoyen unterworfen.',
      'Seit wenigen Jahren treten auch Bürger auf, und die Pfarrkirche St. Laurentius ist alt. Doch wo drei Herren gemeinsam regieren, ist Einigkeit selten.',
      'Bring Estavayer unter ein Banner – und dann das ganze Ufer.',
    ],
  },
  rue: {
    title: 'Rue, im Frühjahr 1300',
    text: [
      'Rechts der Broye, zwischen Broye- und Glanetal, wacht eine Burg über das kleine Städtchen. Peter II. von Savoyen liess sie wieder aufbauen, nachdem sie im Krieg gegen den Grafen von Genf gefallen war; seit 1258 sitzt hier ein savoyischer Kastlan.',
      'Vor rund dreissig Jahren entstand die Neustadt, und seit wenigen Jahren gelten die Freiheiten von Moudon, mit Wochenmarkt und Jahrmärkten. Eine eigene Pfarrkirche hat Rue nicht, man geht nach Promasens.',
      'Mache das kleine Rue gross – bis entlang der Broye alle auf dich hören.',
    ],
  },
  'chatel-st-denis': {
    title: 'Châtel-Saint-Denis, im Frühjahr 1300',
    text: [
      'An der Veveyse, am Weg vom Oberlauf der Broye zum Genfersee, entsteht eine neue Stadt. Vor vier Jahren hat Graf Amadeus V. von Savoyen die Herrschaft Fruence gekauft, und nun wächst über der Neustadt sein Schloss.',
      'Das alte Fruence verödet nach und nach, und wer kann, zieht in die neuen Gassen. Das Land ringsum ist dem Wald abgerungen, und an Mauern und Schloss ist noch viel zu tun.',
      'Bau die junge Stadt auf – und mache sie zum Herz des Tals.',
    ],
  },
  hauterive: {
    title: 'Hauterive, im Frühjahr 1300',
    text: [
      'In einer Saaneschlaufe südwestlich von Freiburg liegt die Zisterzienserabtei, die Freiherr Wilhelm von Glâne vor gut 160 Jahren stiftete. Ihre Schirmvögte sind die Grafen von Aarberg; König Albrecht hat ihnen dieses Recht im letzten Jahr bestätigt.',
      'Die Mönche betreiben Mühlen an Kanälen und eine Walke, schreiben Bücher und liefern Wolle in die Stadt. Neun Höfe gehören dazu, vom Weinberg am Genfersee bis zur Weide in den Voralpen.',
      'Führe die Abtei zu neuem Glanz – bis das ganze Land ihr verpflichtet ist.',
    ],
  },
  kerzers: {
    title: 'Kerzers, im Frühjahr 1300',
    text: [
      'Am Ostrand des Grossen Mooses, an einer alten Strasse durch das Mittelland, liegt Kerzers. Kirche, Hof und Zehnt gehören seit alters dem Cluniazenserkloster Payerne; die Vogtei tragen kyburgische Dienstleute zu Lehen.',
      'Früher hatten die Mönche hier eine kleine Pilgerstation, doch sie ist längst aufgehoben. Die Äcker liegen auf den erhöhten Zelgen, unten im Moos teilen sich die Dörfer Weide und Wiesen.',
      'Mache Kerzers zum Tor zum Moos – bis die Dörfer ringsum auf dich hören.',
    ],
  },
  duedingen: {
    title: 'Düdingen, im Frühjahr 1300',
    text: [
      'Nördlich von Freiburg, im Land zwischen Saane und Sense, liegt das Pfarrdorf Düdingen mit seiner Kirche St. Peter und Paul. Die Herren von Düdingen halten hier viel Land und das Patronat, als Lehensleute der Grafen von Thierstein.',
      'Alemannische Siedler haben das Land vor Jahrhunderten urbar gemacht. Die Herren sind Bürger in Freiburg und eng mit der Abtei Hauterive verbunden, wo manche von ihnen begraben liegen.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  tafers: {
    title: 'Tafers, im Frühjahr 1300',
    text: [
      'Östlich von Freiburg steht in Tafers die alte Mutterkirche des Senselands, zu der Alterswil, Heitenried, St. Antoni und St. Ursen gehören. Nahebei liegt die Stammburg der Herren von Maggenberg, treuer Gefolgsleute der Habsburger.',
      'Die Maggenberger stellen Schultheissen in Freiburg, und Richard von Maggenberg ist Pfarrer von Tafers. Ringsum liegen Höfe und Weiler.',
      'Mache Tafers zum Herz des Senselands – bis alle Pfarrdörfer auf dich hören.',
    ],
  },
  plaffeien: {
    title: 'Plaffeien, im Frühjahr 1300',
    text: [
      'Im oberen Senseland, südöstlich von Freiburg, liegt Plaffeien, dessen Name an eine Ebene mit Buchen erinnern soll. Die Pfarrei teilt es mit Rechthalten, und das Kloster Rüeggisberg hat hier Grundbesitz.',
      'Weiter hinten im Tal steht am Schwarzsee seit über 150 Jahren eine Kapelle. Auf den Alpen weiden im Sommer Schafe, und die Winter sind lang.',
      'Bring das Dorf im Voralpental durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  giffers: {
    title: 'Giffers, im Frühjahr 1300',
    text: [
      'An der Ärgera, südöstlich von Freiburg, liegt das Strassendorf Giffers. Der Grund gehörte einst den Freiherren von Glâne; heute ist die Abtei Hauterive die Herrin.',
      'Zur Kirche gehen die Leute bis nach Marly, eine eigene Pfarrei gibt es nicht. Die Abtei ist ein ferner Herr, und wer weiss, wie lange sie das Dorf noch behält.',
      'Bring das Dorf an der Ärgera durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  ueberstorf: {
    title: 'Ueberstorf, im Frühjahr 1300',
    text: [
      'Im Nordosten des Senselands, an der Strasse von Flamatt nach Schwarzenburg, liegt das alemannische Dorf Ueberstorf. Seine Pfarrkirche, Johannes dem Täufer geweiht, gehört seit 1226 den Deutschordensherren von Köniz.',
      'Die Felder werden bäuerlich bestellt, und die Herren sitzen anderswo. Wer hier etwas werden will, braucht Geduld.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  boesingen: {
    title: 'Bösingen, im Frühjahr 1300',
    text: [
      'Im Norden des Senselands liegt Bösingen bei den Resten eines römischen Gutshofs, mit der Pfarrkirche St. Jakob und der Kapelle St. Syrus. Das Patronat haben die Deutschordensherren von Köniz.',
      'Viel Land haben die Herren von Fendringen, die Maggenberger und die Herren von Praroman dem Kloster Magerau und dem Spital in Freiburg überlassen. So haben im Dorf viele Herren etwas zu sagen.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  gurmels: {
    title: 'Gurmels, im Frühjahr 1300',
    text: [
      'Nördlich von Freiburg liegt Gurmels, das die Welschen Cormunec und die Deutschen Gurmols nennen, mit seiner Kirche St. German. Dorf und Rechte gehören den Grafen von Thierstein.',
      'Die Grafen sind fern und die Stadt Freiburg ist nah. Wer hier einst das Sagen haben wird, ist noch offen.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  belfaux: {
    title: 'Belfaux, im Frühjahr 1300',
    text: [
      'An der alten Strasse nach Avenches liegt das Pfarrdorf Belfaux, das die Deutschen Gumschen nennen. Einst gehörte es den Herren von Montagny; 1283 trat Richard von Corbières es an König Rudolf von Habsburg ab.',
      'Seither sind die Habsburger hier Herren, wie in der nahen Stadt. Die Pfarrei ist alt und die Äcker sind gut – doch die Herren sind weit weg.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  marly: {
    title: 'Marly, im Frühjahr 1300',
    text: [
      'An der Ärgera, eine Stunde südlich von Freiburg, liegt Marly mit seiner Pfarrkirche St. Peter, zu der auch Giffers, St. Silvester und Tentlingen gehören. Kleine Vasallenfamilien wie die Herren von Marly sitzen hier und beschenken die Abtei Hauterive.',
      'Am Bach arbeiten Mühlen und Hammerwerke, eine Schmiede und eine Säge. Das Wasser der Ärgera ist hier so viel wert wie Ackerland.',
      'Mache Marly zum fleissigsten Ort an der Ärgera – bis die Dörfer ringsum auf dich hören.',
    ],
  },
  montagny: {
    title: 'Montagny, im Frühjahr 1300',
    text: [
      'Über einem kleinen Städtchen steht die Burg Montagny, Sitz eines Zweigs der Herren von Belp, den einst die Zähringer hier einsetzten. Seit 1265 tragen die Herren von Montagny ihr Land als Lehen der savoyischen Waadt.',
      'Über zwanzig Dörfer gehören ihnen, Weinberge am Genfersee und Rechte an Zöllen, Zehnten und Fischerei. Die meisten Leute auf dem Land sind leibeigen, und nahe vorbei führt die Strasse vom Genfersee zum Rhein.',
      'Mache Montagny stark, bevor es andere tun.',
    ],
  },
  corbieres: {
    title: 'Corbières, im Frühjahr 1300',
    text: [
      'Auf einer Kuppe über dem Übergang über die Saane wacht die Burg der Herren von Corbières; darunter haben sie schon vor 1200 ein Städtchen gegründet. Seit 1250 sind sie Lehensleute Savoyens.',
      'Das Geschlecht hat sich geteilt: Vettern sitzen in Charmey und Jaun, und die Ahnen stifteten einst die Abtei Humilimont. Doch das Land ist unter viele Erben verteilt.',
      'Mache Corbières stark, bevor es andere tun.',
    ],
  },
  charmey: {
    title: 'Charmey, im Frühjahr 1300',
    text: [
      'Im Tal des Jaunbachs liegt Charmey, das die Deutschen Galmis nennen. Seit der Teilung von 1249 gehört es einer Seitenlinie der Corbières; die Herren Girard I. und Girard II. wohnen in der Burg Sur la Roche, die die Dorfleute unterhalten müssen.',
      'Vor fünf Jahren haben die beiden Herren im Tal des Javroz eine Kartause gestiftet und reich mit Land und Rechten ausgestattet. Seither leben Kartäuser in der Stille des Bergtals.',
      'Bring das Dorf im Bergtal durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  broc: {
    title: 'Broc, im Frühjahr 1300',
    text: [
      'Am Eingang des Jauntals liegt Broc mit seiner alten Pfarrkirche und einem kleinen Priorat der Benediktiner. Über der Jaunschlucht wacht die Burg Montsalvens der Grafen von Greyerz, die Graf Peter vor gut 25 Jahren stark befestigen liess.',
      'Im Dorf selbst sitzen die Herren von Broc in ihrem Schloss. Vor über zwanzig Jahren hielten die Freiburger Montsalvens schon einmal besetzt – sicher ist der Friede hier nie.',
      'Mache Broc zum Tor des Jauntals, bevor es andere tun.',
    ],
  },
  grandvillard: {
    title: 'Grandvillard, im Frühjahr 1300',
    text: [
      'Im Tal der oberen Saane, hinter Greyerz, liegt das Dorf, das die Schreiber Vilar nennen. Es hat eine eigene Pfarrei und gehört zur Kastlanei Montsalvens der Grafen von Greyerz.',
      'Die Bauern leben von Feld und Vieh, und stirbt einer, schulden sie den Herren den Todfall. Rundum ragen die Berge, und der Winter kommt früh.',
      'Bring das Dorf im Saanetal durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  surpierre: {
    title: 'Surpierre, im Frühjahr 1300',
    text: [
      'Auf einer Terrasse über der Broye steht die Burg Surpierre, die die Deutschen Überstein nennen. Die Herrschaft ist von der alten gleichnamigen Familie an die Herren von Cossonay gekommen, deren Schloss seit Kurzem steht.',
      'Die Kirche Notre-Dame des Champs ist erst seit einigen Jahrzehnten Pfarrkirche. Das Land ringsum ist bäuerlich, und im Broyetal haben viele Herren das Sagen.',
      'Mache Surpierre stark, bevor es andere tun.',
    ],
  },
  cheyres: {
    title: 'Cheyres, im Frühjahr 1300',
    text: [
      'Am Südufer des Neuenburgersees, im äussersten Westen des Landes um Estavayer, liegt das Dorf Cheyres. Es gehört zur Herrschaft Font, deren Lehnsherr seit 1267 Savoyen ist; auch die Herren von Estavayer haben dort Rechte.',
      'Eine eigene Kirche hat Cheyres nicht, die Leute gehen nach Yvonand. Das Dorf ist klein und die Herrschaft fern, doch der See ist nah.',
      'Bring das Dorf am See durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  'pont-en-ogoz': {
    title: 'Pont-en-Ogoz, im Frühjahr 1300',
    text: [
      'In einer Schlaufe der Saane stehen die Burg der Herren von Pont, eine kleine Siedlung und die Kapelle St. Theodul. Den Namen hat der Ort von einer Brücke über den Fluss; drei Mitherren teilen sich die Herrschaft und huldigten 1250 Savoyen.',
      'Die Kapelle gehört zur Pfarrei Avry, deren Rechte das Hospiz auf dem Grossen St. Bernhard hält. Noch blüht der Ort; dass er eines Tages verlassen sein wird, ahnt niemand.',
      'Mache Pont stark, bevor es andere tun.',
    ],
  },
  attalens: {
    title: 'Attalens, im Frühjahr 1300',
    text: [
      'Schon vor über 400 Jahren wird Attalens als Haltningum genannt. Heute gehört es den Herren von Oron, die hier um 1200 eine Burg errichtet haben; ihre Geschicke sind eng mit der Burg Bossonnens verbunden.',
      'Die Marienkirche ist alt, und das Dorf gehörte einst der Abtei Saint-Maurice. Nun hat ringsum Savoyen das Sagen, und die Herren von Oron müssen klug zwischen den Mächten stehen.',
      'Mache Attalens stark, bevor es andere tun.',
    ],
  },
  treyvaux: {
    title: 'Treyvaux, im Frühjahr 1300',
    text: [
      'Am rechten Ufer der Saane liegt Treyvaux, das die Deutschen Treffels nennen; die Marienkapelle im Dorf ist seit Kurzem Pfarrkirche. Es gehört zur Herrschaft Arconciel, die der Freiburger Bürger Niklaus von Englisberg vor wenigen Jahren gekauft hat.',
      'Die alte Kirche St. Peter steht auf einer Halbinsel in der Saaneschlaufe und gehört der Abtei Hauterive. Die Familie von Treyvaux dient den Herren von Arconciel, Gewerbe gibt es kaum.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  marsens: {
    title: 'Marsens, im Frühjahr 1300',
    text: [
      'Bei Marsens, dessen Name an einen alten Tempel des Mars erinnern soll, steht die Prämonstratenserabtei Humilimont, von den Herren von Corbières vor über 160 Jahren gestiftet. Das Dorf selbst gehört seit 1224 den Herren von Vuippens.',
      'Mit der Abtei ist das Dorf aufgeblüht. Zur Kirche aber gehen die Leute bis nach Bulle.',
      'Bring das Dorf bei der Abtei durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  wuennewil: {
    title: 'Wünnewil, im Frühjahr 1300',
    text: [
      'Wünnewil liegt an der Taferna, nicht weit von der Sense, in einem Land, das Alemannen vor Jahrhunderten besiedelten. Seine Pfarrei gehört zum Dekanat Freiburg, die Kirche ist der heiligen Margaretha geweiht.',
      'Unten an der Sense liegt Flamatt an der Strasse. Das Land ist bäuerlich, und die Stadt Freiburg ist nicht weit.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  rechthalten: {
    title: 'Rechthalten, im Frühjahr 1300',
    text: [
      'Auf der rechten Halde südöstlich von Freiburg liegt Rechthalten mit seiner Kirche St. German und einer grossen Pfarrei bis hinauf in die Schrote. Einst sassen hier eigene Ritter, heute gehört das Dorf den Rittern von Maggenberg.',
      'Um das Dorf liegen Weiler und einzelne Höfe. Die Maggenberger sind in Freiburg mächtig, hier aber zählt, was die Höfe am Hang hergeben.',
      'Bring das Dorf am Hang durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  vully: {
    title: 'Vully, im Frühjahr 1300',
    text: [
      'Zwischen Broye, Murtensee und Neuenburgersee erhebt sich der Mont Vully, den die Deutschen Wistenlach nennen. Das Land ist unter mehrere Herren geteilt; Savoyen hat hier seit Peter II. Fuss gefasst.',
      'Die Pfarrkirche steht in Môtier, an den Hängen wächst Wein, und die Dörfer liegen dort, wo kein Hochwasser hinreicht.',
      'Mache den Vully zu einem Land – bis die Dörfer an beiden Seen auf dich hören.',
    ],
  },
  // --- Solothurn ---
  solothurn: {
    title: 'Solothurn, im Frühjahr 1300',
    text: [
      'Wo die alte Römerstrasse die Aare quert, liegt Solothurn in den Mauern des römischen Kastells. Seit dem Ende der Zähringer 1218 untersteht die Stadt allein dem König; Schultheiss, Rat und Burger siegeln mit eigenem Siegel.',
      'Über dem Grab des heiligen Ursus steht das Stift St. Ursen, die Stadt schlägt eigene Münzen und ist wohl schon mit Bern verbündet. Doch Adlige sitzen im Rat, und bald greifen die Grafen von Buchegg nach dem Schultheissenamt.',
      'Mache Solothurn zur Herrin an der Aare – bis alle Orte ringsum auf die Stadt hören.',
    ],
  },
  olten: {
    title: 'Olten, im Frühjahr 1300',
    text: [
      'Im Winkel zwischen Aare und Dünnern steht Olten auf den Mauern eines römischen Kastells. Die Grafen von Frohburg haben dem Städtchen ihr Stadtrecht gegeben; seit 1265 halten sie es als Lehen des Bischofs von Basel.',
      'Hier quert der Weg vom Unteren Hauenstein die Aare, und seit die Schöllenen offen ist, kommen mehr Händler. Schmiede und Wirte leben vom Verkehr, doch hinter den Mauern ist es eng.',
      'Mache Olten zum Tor zwischen Jura und Aare.',
    ],
  },
  beinwil: {
    title: 'Beinwil, im Frühjahr 1300',
    text: [
      'Hinter dem Passwang, im Tal der Lüssel, beten Benediktiner in ihrem Kloster. Um 1100 kamen die ersten Mönche mit Abt Esso aus Hirsau; als Kastvögte wachen die Grafen von Thierstein über Kloster und Tal.',
      'Einst war das Kloster reich an Büchern und hatte Güter an fast sechzig Orten. Nun gehen die Einkünfte zurück, und Burgrechte mit Solothurn und Basel drohen es in Fehden mit dem eigenen Vogt zu ziehen.',
      'Bring das Kloster durch die Winter und mache das Tal wieder reich.',
    ],
  },
  grenchen: {
    title: 'Grenchen, im Frühjahr 1300',
    text: [
      'Am Jurasüdfuss, wo das Land zur Aare hin flach wird, liegt Grenchen. Einst sassen hier die edelfreien Herren von Grenchen; nun gebieten die Herren von Strassberg aus dem Haus Neuenburg-Nidau.',
      'Die Kirche ist alt, schon vor 1100 gegründet, und seit über hundert Jahren mahlt eine Mühle im Dorf. Von der Ebene zieht sich das Land mit Äckern, Weiden und Wald bis hinauf auf den Grenchenberg.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  selzach: {
    title: 'Selzach, im Frühjahr 1300',
    text: [
      'Zwischen der Aareebene und der ersten Jurakette liegt Selzach. Seit 1280 gehört das Dorf den Grafen von Strassberg; ihre Verwandten, die Grafen von Neuenburg-Nidau, haben hier 1228 die Pfarrei gegründet.',
      'Unten in der Ebene liegen die Äcker, am Hang der Wald und darüber die Weiden bis zur Hasenmatt. Noch ist Selzach ein stilles Bauerndorf im Schatten der Stadt Solothurn.',
      'Mache Selzach zum stärksten Dorf am Jurafuss.',
    ],
  },
  bettlach: {
    title: 'Bettlach, im Frühjahr 1300',
    text: [
      'Am Hang über der Aareebene liegt Bettlach, 1279 als Bettelage genannt. Auf der Schlossfluh steht die Burg der ausgestorbenen Herren von Grenchen; Dorf und Burg sind an die Herrschaft Strassberg gefallen.',
      'Die Bauern bestellen ihre Äcker in drei Zelgen und treiben das Vieh auf die Bergweiden. Eine eigene Kirche fehlt, zur Messe geht man nach Grenchen, und die Burg wird bald leer stehen.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  biberist: {
    title: 'Biberist, im Frühjahr 1300',
    text: [
      'Zwischen Emme und Aare, südlich von Solothurn, liegen die beiden Dörfer, die man 1300 ze beiden Biberschon nennt. Gericht und Zehnt gehören dem Stift St. Ursen, für das die Grafen von Buchegg die Vogtei führen.',
      'Die Marienkirche zählt zu den ältesten Landkirchen weit und breit, schon 762 genannt. Die Strasse nach Burgdorf quert die Emme nur über eine Furt – eine Brücke gibt es nicht.',
      'Mache Biberist zum besten Dorf vor den Toren der Stadt.',
    ],
  },
  kriegstetten: {
    title: 'Kriegstetten, im Frühjahr 1300',
    text: [
      'Am Ostrand der Gerlafinger Ebene liegt Kriegstetten, 1256 Krechsteiten genannt. Das Dorf gehört zur Herrschaft Halten, deren Ritter den Grafen von Kyburg dienen; Peter von Halten steht eben im Dienst der Neu-Kyburger.',
      'Auf dem Kirchhof liegen noch Mauern eines römischen Gutshofs. Die Herren von Halten sind klein, und wenn die grossen Herren Krieg führen, trifft es das Dorf zuerst.',
      'Bring das Dorf durch unruhige Zeiten und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  messen: {
    title: 'Messen, im Frühjahr 1300',
    text: [
      'Auf einem Hügel über dem Limpachtal liegt Messen, das Hauptdorf des oberen Tals. Mit Etzelkofen bildet es eine eigene kleine Herrschaft; Landgrafen rechts der Aare sind die Grafen von Buchegg.',
      'Die Mauritiuskirche steht auf den Mauern römischer Häuser. Gute Böden liegen am Hang, unten breitet sich die Ebene des Limpachs aus.',
      'Mache Messen zum Herz des Bucheggbergs.',
    ],
  },
  buchegg: {
    title: 'Buchegg, im Frühjahr 1300',
    text: [
      'Über dem Limpachtal steht die Burg Buchegg, Stammsitz der Grafen von Buchegg. Sie sind Kastvögte des Stifts St. Ursen in Solothurn und Landgrafen in Burgund rechts der Aare.',
      'Die Grafen sind angesehen, doch ihr Besitz am Bucheggberg ist verstreut und bildet keine geschlossene Herrschaft. Und das Landgrafenamt wird ihnen nicht mehr lange gehören.',
      'Mache Buchegg stark, bevor es andere tun.',
    ],
  },
  balsthal: {
    title: 'Balsthal, im Frühjahr 1300',
    text: [
      'Wo der Weg über den Oberen Hauenstein aus der Klus ins Thal tritt, liegt Balsthal. Dorf und Kirche gehören den Freiherren von Bechburg, und über der Klus wachen die Burgen von Falkenstein.',
      'Schon die Römer zogen hier nach Augst, und der Weg nach Basel ist alt. Bald wird die Kirche grösser neu gebaut, doch zwischen den Juraketten ist das Ackerland knapp.',
      'Mache Balsthal zum Wächter am Hauenstein.',
    ],
  },
  oensingen: {
    title: 'Oensingen, im Frühjahr 1300',
    text: [
      'Am Jurasüdfuss, wo sich die Klus von Balsthal zum Gäu öffnet, liegt Oensingen. Darüber thront die Neu-Bechburg; die Grafen von Frohburg halten die Landgrafschaft im Buchsgau als Lehen des Bischofs von Basel.',
      'Die Kirche St. Georg ist Mutterkirche des westlichen Gäus, und das kleine Benken gehört bald zum Dorf. Vor den Häusern liegen die weiten Felder der Dünnernebene.',
      'Mache Oensingen zum ersten Ort im Gäu.',
    ],
  },
  egerkingen: {
    title: 'Egerkingen, im Frühjahr 1300',
    text: [
      'Auf dem Schuttkegel eines Baches am Jurafuss, zwischen Olten und Oensingen, liegt Egerkingen. Das Dorf gehört den Herren von Falkenstein; den Kirchensatz teilen sie mit den Johannitern von Thunstetten.',
      'Die Martinskirche steht auf römischen Fundamenten und ist Mutterkirche der Nachbardörfer, und Egerkingen ist ein Marktort. Doch die Falkensteiner verkaufen bald Güter, und das Dorf wechselt die Hand.',
      'Mache Egerkingen zum Markt, auf den das ganze Gäu hört.',
    ],
  },
  haegendorf: {
    title: 'Hägendorf, im Frühjahr 1300',
    text: [
      'Am Jurasüdfuss reiht sich Hägendorf entlang eines Baches. Es liegt in der Landgrafschaft Buchsgau der Grafen von Frohburg; den Kirchensatz hält seit rund zweihundert Jahren das Basler Kloster St. Alban.',
      'Einst standen römische Villen in der Flur. Die Leute leben von den Äckern am Hang und vom Wald dahinter, und über den Jura führt ein Weg nach Norden.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  trimbach: {
    title: 'Trimbach, im Frühjahr 1300',
    text: [
      'Zwischen der Aare und dem Unteren Hauenstein liegt Trimbach, 1244 Trinbach genannt. Hoch darüber steht die Frohburg, Stammburg der Grafen, die hier hohes und niederes Gericht halten.',
      'Unten mahlt die Mühle der Frohburger, und durchs Dorf führt der Weg über den Pass nach Basel. Doch die Grafen sind geschwächt: Bald verkaufen sie die Herrschaft an die Grafen von Nidau.',
      'Mache Trimbach zum Wächter am Hauenstein.',
    ],
  },
  schoenenwerd: {
    title: 'Schönenwerd, im Frühjahr 1300',
    text: [
      'Auf einem Hügelsporn über der Aare steht ein Stift weltlicher Chorherren, Maria und Leodegar geweiht. Es gehört seit alters dem Bischof von Strassburg, und Kastvögte sind die Freiherren von Gösgen.',
      'Die Kirche mit drei Schiffen steht seit über 250 Jahren, und der Propst richtet über das Dorf. Das Stift hat Güter weit herum, doch das Dorf selbst ist klein.',
      'Mache das Stiftsdorf an der Aare gross und angesehen.',
    ],
  },
  lostorf: {
    title: 'Lostorf, im Frühjahr 1300',
    text: [
      'Auf den Ausläufern des Dottenbergs liegt Lostorf, vor 150 Jahren als Loztorf genannt. Darüber steht die Burg Wartenfels, die sich die Freiherren von Wartenfels gebaut haben.',
      'Die Martinskirche steht dort, wo einst eine römische Villa lag. Am Hang gibt es Wald und Fels genug, doch das Ackerland ist knapp.',
      'Mache Lostorf stark, bevor es andere tun.',
    ],
  },
  kienberg: {
    title: 'Kienberg, im Frühjahr 1300',
    text: [
      'Ganz im Osten, an der Strasse über die Salhöhe, liegt Kienberg im Tafeljura. Das Dorf gehört dem Kloster Einsiedeln, doch als Kastvögte haben sich die Habsburger festgesetzt.',
      'Auf der Burg sitzen die Herren von Kienberg, seit über hundert Jahren bezeugt. Bald belehnt Habsburg sie mit Burg, Dorf und Gericht – wer hier aufsteigen will, muss mit beiden Mächten rechnen.',
      'Mache Kienberg stark, bevor es andere tun.',
    ],
  },
  wolfwil: {
    title: 'Wolfwil, im Frühjahr 1300',
    text: [
      'Über der Aare im Aaregäu zieht sich Wolfwil als Strassendorf hin, 1266 Wolfwiler genannt. Es gehört zu einer Herrschaft beidseits des Flusses, die das Haus der Bechburger und Falkensteiner innehat.',
      'Beim Weiler Far setzt eine Fähre über die Aare, und eine Mühle mahlt das Korn. Wer den Übergang hält, verdient an jedem, der ihn braucht.',
      'Mache Wolfwil zum Hafen im Aaregäu.',
    ],
  },
  kestenholz: {
    title: 'Kestenholz, im Frühjahr 1300',
    text: [
      'Am Südrand der Dünnernebene liegt Kestenholz, dazu das Nachbardorf Oberkappel. Grund- und Herrschaftsrechte haben die Grafen von Frohburg; Landesherr im Buchsgau ist der Bischof von Basel.',
      'Hier lebt man vom Ackerbau in der weiten Ebene. Gräber aus alemannischer Zeit zeigen, dass das Land schon lange bestellt wird.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  fulenbach: {
    title: 'Fulenbach, im Frühjahr 1300',
    text: [
      'Auf einer Terrasse über der Aare, an der Strasse von Olten nach Wolfwil, liegt Fulenbach. Gleich daneben haben die Grafen von Frohburg um 1230 das Städtchen Fridau gegründet, am Übergang über die Aare.',
      '1266 haben die Frohburger dem Dorf die Stephanskirche gestiftet. Doch Fridau will nicht recht gedeihen, denn der Verkehr nimmt lieber den Weg über Olten und Aarburg.',
      'Mache Fulenbach und Fridau zum belebten Übergang, den alle nehmen.',
    ],
  },
  laupersdorf: {
    title: 'Laupersdorf, im Frühjahr 1300',
    text: [
      'Im Dünnerntal des Thals liegt Laupersdorf, 968 Luiperestorf genannt. Das hohe Gericht gehört zur Landgrafschaft Buchsgau, Twing und Bann liegen bei den Herren von Falkenstein.',
      'Die Martinskirche ist alt und schon mehrmals erweitert worden. Die Bauern bestellen ihre Zelgen im Tal, auf den Einzelhöfen am Hang wächst Gras.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  matzendorf: {
    title: 'Matzendorf, im Frühjahr 1300',
    text: [
      'Im Dünnerntal, zwischen den Höhen des Jura, liegt Matzendorf. Der Dinghof mit seinen elf Höfen gehört seit rund 270 Jahren dem Stift St. Ursen in Solothurn.',
      'Im Dorf steht eine Marienkirche. Die Bauern pflügen ihre Zelgen und mähen auf den Einzelhöfen, doch zwischen den Juraketten ist das Ackerland knapp.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  muemliswil: {
    title: 'Mümliswil, im Frühjahr 1300',
    text: [
      'Im Guldental zwischen zwei Juraketten liegt Mümliswil, einst Mumliswilre genannt. Das Kloster Beinwil hat hier Grundrechte, und vom Tal führt der Weg über den Passwang hinüber ins Lüsseltal.',
      'Seit 1252 gilt der Passwang als öffentliche Strasse, doch grosser Verkehr bleibt aus, denn der Hauenstein ist bequemer. Das Tal ist weit und abgelegen.',
      'Bring das Tal durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  welschenrohr: {
    title: 'Welschenrohr, im Frühjahr 1300',
    text: [
      'Zuhinterst im oberen Dünnerntal, am Nordfuss des Weissensteins, liegt Welschenrohr, 1179 Rore genannt. Kirchensatz und Zehnt gehören dem Stift Moutier-Grandval; gebetet wird in der Kapelle St. Nikolaus.',
      'Ringsum stehen die Wälder der Jurahänge, das Ackerland ist knapp. Wer hier lebt, ist auf sich selbst gestellt.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  dornach: {
    title: 'Dornach, im Frühjahr 1300',
    text: [
      'Im unteren Birstal liegt Dornach, 1223 Tornacho genannt. Über dem Dorf steht auf einer Felsrippe die Burg Dorneck, die an die Grafen von Thierstein gekommen ist.',
      'Die Kirche St. Mauritius ist uralt, und an den Hängen wachsen Reben. Die Bauern bestellen ihre Äcker in drei Zelgen.',
      'Mache Dornach stark, bevor es andere tun.',
    ],
  },
  buesserach: {
    title: 'Büsserach, im Frühjahr 1300',
    text: [
      'An einem Hang über der Talstrasse zum Passwang liegt Büsserach. Darüber bauen die Grafen von Thierstein eben ihre Burg neu, von der aus sie die Vogtei über das Kloster Beinwil führen.',
      'Das Kloster besitzt Güter und die Kirche im Dorf und hat 1295 die Vogtei über seine Güter zurückgekauft. Die neue Burg gibt Schutz, doch auch sie will versorgt sein.',
      'Mache Büsserach stark, bevor es andere tun.',
    ],
  },
  seewen: {
    title: 'Seewen, im Frühjahr 1300',
    text: [
      'Im Jura südlich von Basel liegt Seewen an einem See, den die Eiszeit aufgestaut hat. Das Kloster Beinwil besitzt hier Güter, die Kapelle und seit 1252 die Kirche St. German.',
      'Am See gibt es Fische, ringsum Wald und Weide. Doch der Besitz ist zersplittert, und bald tauschen die Herren von Ramstein Güter mit dem Kloster.',
      'Bring das Dorf am See durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  rodersdorf: {
    title: 'Rodersdorf, im Frühjahr 1300',
    text: [
      'Im hinteren Leimental, an drei Seiten vom Sundgau umgeben, liegt Rodersdorf. Den Kirchensatz haben die Ritter von Rotberg aus Basel vor gut zwanzig Jahren von der Herrschaft Pfirt erworben.',
      'Römische Mauern und alte Gräber zeigen, dass hier schon lange Menschen wohnen. Als Grenzort ist das Dorf schutzlos, wenn die Herren ringsum Fehde führen.',
      'Bring das Dorf durch die Fehden und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  kleinluetzel: {
    title: 'Kleinlützel, im Frühjahr 1300',
    text: [
      'Im Lützeltal liegt Kleinlützel, 1288 Kleinen Lützel genannt. Über dem Dorf steht die Burg Blauenstein, Sitz der Herren von Biederthal-Blauenstein.',
      'Bei der Marienkirche lebte eine kleine Klostergemeinschaft; arm geworden, kam sie zum Stift St. Leonhard in Basel. Das Tal ist eng und waldig, das Ackerland karg.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  // --- Basel ---
  basel: {
    title: 'Basel, im Frühjahr 1300',
    text: [
      'Am Rhein, wo der Birsig mündet, steht das Münster des Bischofs oben auf dem Hügel, den man hier „auf Burg“ nennt. Der Fürstbischof ist Stadtherr und setzt den Rat ein; neben seinem Vogt und dem Schultheissen führt ein Bürgermeister die Gemeinde.',
      'Über die Rheinbrücke, die Bischof Heinrich von Thun bauen liess, geht es nach Kleinbasel am anderen Ufer. Rund 6000 Menschen leben hier, Basler Schiffe fahren rheinabwärts. Doch die Ritter sind in zwei Lager gespalten, und Habsburg wirbt um die Stadt.',
      'Mache Basel zum Haupt des Landes am Rheinknie – bis Sisgau und Birstal auf die Stadt hören.',
    ],
  },
  liestal: {
    title: 'Liestal, im Frühjahr 1300',
    text: [
      'Auf einem Sporn zwischen Ergolz und Orisbach liegt das ummauerte Städtchen, nahe der Stelle, wo die Frenke in die Ergolz fliesst. Die Frohburger haben es vor sechzig Jahren zur Stadt gemacht; heute gehört es Graf Hermann von Homberg, und ein Schultheiss spricht Recht.',
      'Bei der Kirche St. Martin halten die Bürger Markt, und innerhalb der Mauern dreht sich eine Mühle. Gleich vor der Stadt teilen sich die Wege über die beiden Hauensteinpässe. Doch Graf Hermann hat keinen Sohn, und der Bischof von Basel wartet schon.',
      'Mache Liestal zum festen Ort an der Ergolz, auf den bald das ganze Tal hört.',
    ],
  },
  langenbruck: {
    title: 'Langenbruck, im Frühjahr 1300',
    text: [
      'Oben am Oberen Hauenstein liegt das Dorf an der Passstrasse, die zum grossen Weg an den Gotthard gehört. Seit langem sind die Grafen von Frohburg hier Herren; vor gut 150 Jahren haben sie gleich nebenan das Kloster Schöntal gestiftet.',
      'Im Kloster beten heute Benediktinerinnen, ihre Kirche wurde 1187 geweiht. Die Johanneskapelle im Dorf ist noch weit älter, und alles Leben hier oben hängt an der Strasse über den Pass.',
      'Bring das Dorf am Pass durch die Winter und mache es zu mehr als einer Raststation.',
    ],
  },
  waldenburg: {
    title: 'Waldenburg, im Frühjahr 1300',
    text: [
      'Im felsigen Engpass des vorderen Frenkentals sperrt das Städtchen die Strasse zum Oberen Hauenstein. Darüber steht auf der Gerstelfluh die Burg der Frohburger, die Waldenburg seit 1265 als Lehen des Bischofs von Basel halten.',
      'Weil die Mauern das ganze Tal abriegeln, entgeht kein Fuhrmann dem Zoll. Wirte, Schmiede, Sattler und Seiler leben vom Verkehr über den Pass. Für Äcker bleibt zwischen den Felsen kaum Platz.',
      'Mache Waldenburg zum Schlüssel des Passes, an dem keiner vorbeikommt.',
    ],
  },
  sissach: {
    title: 'Sissach, im Frühjahr 1300',
    text: [
      'Im Talgrund an der Ergolz liegt Sissach, wo die Wege zur Schafmatt und zum Unteren Hauenstein abgehen. Hier ist der Hauptort des Sisgaus mit Gericht und Landtag; Rechte im Dorf haben Homberger, Frohburger, Thiersteiner, Habsburger und das Kloster Schöntal.',
      'Die Kirche St. Jakob ist eine der ältesten Landkirchen weit und breit. Über dem Dorf wacht seit einem halben Jahrhundert die Burg Bischofstein der Eptinger. Doch wo so viele Herren mitreden, ist jeder Schritt schwer.',
      'Mache Sissach zum Herz des Sisgaus, auf das alle Täler ringsum hören.',
    ],
  },
  gelterkinden: {
    title: 'Gelterkinden, im Frühjahr 1300',
    text: [
      'Wo der Eibach in die Ergolz fliesst, liegt Gelterkinden inmitten vieler Einzelhöfe. Ein Herrenhof mit Rechten und dem Kirchensatz gehört den Grafen von Frohburg und von Thierstein; auch das Basler Kloster St. Alban hat hier viel Land.',
      'Die Kirche St. Peter ist alt und Mutterkirche für mehrere Nachbardörfer. Getreide gedeiht hier gut, doch die Herren teilen sich das Dorf, und jeder will seinen Teil.',
      'Bring das Dorf durch die Winter und mache es zum ersten Ort im oberen Ergolztal.',
    ],
  },
  rothenfluh: {
    title: 'Rothenfluh, im Frühjahr 1300',
    text: [
      'Ringförmig drängen sich die Höfe dort, wo der Dübach in die Ergolz mündet. Das Dorf gehört dem Basler Domkapitel; als dessen Lehensleute teilen sich die Grafen von Thierstein und die Münch von Münchenstein die Herrschaft.',
      'Hier verläuft die Grenze zwischen Sisgau und Frickgau, und je nach Tatort richtet der eine oder der andere Landgraf. Zur Pfarrei gehören zwei Kirchen, eine davon St. Georg westlich des Dorfes.',
      'Bring das Grenzdorf durch die Winter und mache es stark, bevor andere es tun.',
    ],
  },
  oltingen: {
    title: 'Oltingen, im Frühjahr 1300',
    text: [
      'Am Fuss der Schafmatt, über die ein alter Weg ins Mittelland führt, liegt Oltingen. Die Grenze zwischen Sisgau und Frickgau teilt das Dorf: Die westliche Hälfte gehört zur Herrschaft der Thiersteiner, die östliche zur Herrschaft Kienberg.',
      'Etwas abseits des Dorfes steht die Kirche St. Nikolaus, vor vier Jahren erstmals in einer Urkunde genannt. Über die Schafmatt ziehen Händler, doch das Dorf ist zwischen zwei Herren geteilt.',
      'Mache Oltingen unter der Schafmatt zu einem Dorf, an dem keiner vorbeigeht.',
    ],
  },
  buus: {
    title: 'Buus, im Frühjahr 1300',
    text: [
      'In einer Mulde am Nordfuss des Farnsbergs liegt das Haufendorf mit seinen vielen Einzelhöfen. Das Hochgericht halten die Grafen von Frohburg, und zur Michaelskirche gehört ein eigener Hof.',
      'An den Hängen wachsen Reben; schon vor einem Vierteljahrhundert ist hier Weinbau bezeugt. Acker und Rebberg geben genug, wenn das Wetter mitspielt.',
      'Bring das Weindorf durch die Winter und mache es wohlhabend.',
    ],
  },
  maisprach: {
    title: 'Maisprach, im Frühjahr 1300',
    text: [
      'Am Südhang des Sonnenbergs liegt Maisprach mit seinen zwei Freihöfen. Kirchen und Adelige haben hier Güter und Lehen; das grösste Gewicht aber haben die Grafen von Thierstein.',
      'Die Marienkirche ist in diesem Jahrhundert über den Resten älterer Kirchen neu entstanden. Alte Steinhäuser zeugen von reichen Herren, doch die Rechte im Dorf wechseln oft die Hand.',
      'Mache Maisprach am Sonnenberg zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  wintersingen: {
    title: 'Wintersingen, im Frühjahr 1300',
    text: [
      'Entlang des Wintersingerbachs zieht sich das Dorf durch eine Talmulde nördlich des Kienbergs. Die Grafen von Thierstein gewinnen hier mehr und mehr Rechte.',
      'Den Kirchensatz hält das Basler Stift St. Leonhard; die Kirche im Oberdorf geht auf einen Bau von vor über fünfhundert Jahren zurück. Nahebei steht in Iglingen eine Kapelle.',
      'Bring das stille Tal durch die Winter und mache Wintersingen zu einem Dorf, das man kennt.',
    ],
  },
  ormalingen: {
    title: 'Ormalingen, im Frühjahr 1300',
    text: [
      'Im oberen Ergolztal liegt das Dorf an der alten Strasse zur Schafmatt, einem wichtigen Jurapass. Die Herren wechseln hier oft: Nach den Grafen von Frohburg haben die Homberger und die Thiersteiner Rechte.',
      'Eine eigene Kirche hat das Dorf noch nicht, die Leute gehören zur Pfarrei Gelterkinden. Wer zur Schafmatt will, zieht durch das Dorf.',
      'Mache das Dorf an der Passstrasse zu mehr als einer Station am Weg.',
    ],
  },
  laeufelfingen: {
    title: 'Läufelfingen, im Frühjahr 1300',
    text: [
      'In der obersten Talweite des Homburgerbachs liegt das Dorf an der Strasse über den Unteren Hauenstein. Darüber steht die Burg Neu-Homberg der Grafen von Homberg, denen Läufelfingen seit einem halben Jahrhundert gehört.',
      'Die Kirche St. Peter und Paul steht abseits am Hang, einst von den Frohburgern erbaut. Fuhrleute bringen Arbeit ins Dorf, doch die Homberger sind dem Bischof von Basel schon lehenspflichtig.',
      'Mache Läufelfingen am Pass stark, bevor es andere tun.',
    ],
  },
  diegten: {
    title: 'Diegten, im Frühjahr 1300',
    text: [
      'Lang zieht sich das Strassendorf durch das Diegtertal. Im unteren Teil herrschen die Herren von Diegten, der obere gehört mit den Burgen auf dem Ränggen zur Herrschaft der Eptinger.',
      'Auf einem Hügelsporn steht die Kirche St. Peter, daneben ein Wohnturm. Die Felder werden in drei Zelgen bestellt, und zwei Herren wollen ihren Anteil.',
      'Bring das Dorf durch die Winter und mache es zum ersten Ort im Diegtertal.',
    ],
  },
  eptingen: {
    title: 'Eptingen, im Frühjahr 1300',
    text: [
      'Am Fuss des Belchens, wo das Diegtertal endet, liegt Eptingen in einem Kessel des Kettenjuras. Hier sitzen die Herren von Eptingen auf ihren Burgen auf Schanz und bei Witwald.',
      'Eigentlich sind es zwei Dörfer: unten Ruch-Eptingen, weiter oben Wild-Eptingen. Die alte Grottenburg unter der Riedfluh ist vor hundert Jahren ausgebrannt, und ringsum steigen die Juraberge steil an.',
      'Mache Eptingen zum Stammsitz, auf den das ganze Tal hört.',
    ],
  },
  hoelstein: {
    title: 'Hölstein, im Frühjahr 1300',
    text: [
      'Seit über dreihundert Jahren besitzt das Kloster Payerne in Hölstein einen Hof, der Reisenden als Herberge dient. Heute haben ihn die Herren von Eptingen als Lehen inne.',
      'Auch das Basler Kloster St. Alban hat Güter im Dorf. Wer unterwegs ist, findet am Klosterhof ein Dach für die Nacht.',
      'Bring das Dorf durch die Winter und mache aus dem Klosterhof einen Ort mit Namen.',
    ],
  },
  bubendorf: {
    title: 'Bubendorf, im Frühjahr 1300',
    text: [
      'Am Eingang ins Reigoldswilertal zieht sich das lange Strassendorf hin. Sein Kern ist ein Dinghof der Basler Dompropstei, den ein Meier verwaltet; Dienstleute der Frohburger tragen ihn zu Lehen.',
      'Zum Dinghof gehört Land bis nach Ziefen und Lupsingen. Bei der alten Marienkirche treffen sich die Bauern, und die Felder reichen weit ins Tal.',
      'Mache Bubendorf zum Tor des Reigoldswilertals.',
    ],
  },
  ziefen: {
    title: 'Ziefen, im Frühjahr 1300',
    text: [
      'Entlang dem Bach im Tal der Hinteren Frenke reihen sich die Höfe von Ziefen. Das Dorf ist ein Lehen der Grafen von Frohburg und der Herren von Eptingen.',
      'Auf dem Kirchhügel steht die Kirche St. Blasius, deren Kern über vierhundert Jahre alt ist. Zwei Herren teilen sich die Rechte, und jeder will seinen Teil.',
      'Bring das Dorf durch die Winter und mache es zum Stolz des Frenkentals.',
    ],
  },
  reigoldswil: {
    title: 'Reigoldswil, im Frühjahr 1300',
    text: [
      'In einer Mulde im hinteren Frenkental liegen die drei Dorfteile von Reigoldswil. Es gehört zur Herrschaft Waldenburg der Grafen von Frohburg, und ihre Dienstleute sitzen östlich des Dorfes auf der Burg Reifenstein.',
      'Zur Messe gehen die Leute nach St. Romai bei Lauwil, einer der ältesten Kirchen der Gegend. Am Weg hinauf zur Wasserfalle steht das Gotteshaus St. Hilarius.',
      'Mache Reigoldswil zum Herz des hinteren Frenkentals.',
    ],
  },
  frenkendorf: {
    title: 'Frenkendorf, im Frühjahr 1300',
    text: [
      'Auf einer Terrasse über dem Ergolztal liegt Frenkendorf. Über dem Dorf sitzen die Herren von Schauenburg auf ihrer Burg, Lehensleute der Grafen von Frohburg.',
      'Neu-Schauenburg ist in diesem Jahrhundert neu gebaut worden, und seit einigen Jahren wohnen auch auf Alt-Schauenburg wieder Leute. Zur Messe geht man nach Munzach, denn im Dorf steht nur eine Kapelle.',
      'Bring das Dorf unter den Burgen durch die Winter und mache es stark.',
    ],
  },
  pratteln: {
    title: 'Pratteln, im Frühjahr 1300',
    text: [
      'Am Fuss des Adlerbergs, nicht weit von den Resten der Römerstadt Augusta Raurica, liegt das Bauerndorf Pratteln. Die Habsburger haben das Niedergericht und damit die Herren von Eptingen belehnt; das Hochgericht übt der Landgraf im Sisgau.',
      'Ein Zweig der Eptinger hat vor wenigen Jahrzehnten die Burg Madeln gebaut und unten im Dorf ein Weiherhaus. Für Taufe und hohe Feste ziehen die Leute bis zum Münster nach Basel.',
      'Mache Pratteln zum ersten Dorf vor den Toren Basels.',
    ],
  },
  muttenz: {
    title: 'Muttenz, im Frühjahr 1300',
    text: [
      'Zwischen Rütihard und Wartenberg liegt Muttenz, östlich vor der Stadt Basel. Dorf, Kirchensatz und die Burgen auf dem Wartenberg gehören dem Domstift Strassburg, das sie den Grafen von Homberg zu Lehen gibt.',
      'Die Kirche St. Arbogast ist alt, und auf dem Wartenberg stehen gleich mehrere Burgen. Die Leute leben von Acker und Reben. Doch bald werden die Homberger ihr Lehen verkaufen.',
      'Mache Muttenz unter dem Wartenberg zum Ort, auf den alle hören.',
    ],
  },
  augst: {
    title: 'Augst, im Frühjahr 1300',
    text: [
      'Nahe der Mündung der Ergolz in den Rhein liegt Augst an der Brücke über die Ergolz, wo man Zoll zahlt. Hier stand einst die Römerstadt Augusta Raurica mit Theater, Thermen und Forum.',
      'Zum Ort gehört auch die Siedlung im alten Römerkastell am Rhein. Wo einst Tausende wohnten, leben heute Bauern und Zöllner.',
      'Mache Augst an der Brücke wieder zu einem Ort, den man kennt.',
    ],
  },
  muenchenstein: {
    title: 'Münchenstein, im Frühjahr 1300',
    text: [
      'Auf einem Felsen über der Birs hat Ritter Hugo Münch vor rund dreissig Jahren seine Burg gebaut. Seither heisst das alte Geckingen Münchenstein, und die Münch halten das Dorf als Lehen der Grafen von Pfirt.',
      'Aus der Birs zweigt der St.-Alban-Teich ab, ein Kanal für die Werkstätten in Basel. Den Kirchensatz hält das Basler Domkapitel.',
      'Mache Münchenstein auf seinem Felsen stark, bevor es andere tun.',
    ],
  },
  arlesheim: {
    title: 'Arlesheim, im Frühjahr 1300',
    text: [
      'Am Westfuss des Gempenplateaus liegt Arlesheim im unteren Birstal. Vor sechzig Jahren hat das elsässische Odilienkloster seinen Dinghof an den Bischof von Basel verkauft, und seit die Frohburger verzichten mussten, ist der Bischof hier Herr.',
      'Zur Messe gehen die Leute noch bis nach Pfeffingen. Am Dinghof, der einst dem Odilienkloster gehörte, wird Gericht gehalten.',
      'Mache Arlesheim zum Mittelpunkt des Birsecks.',
    ],
  },
  'reinach-bl': {
    title: 'Reinach, im Frühjahr 1300',
    text: [
      'Reinach ist ein Dorf am Bach, wo wichtige Wege im Birseck sich kreuzen. Hohes und niederes Gericht hält der Bischof von Basel, der die Herrschaft Birseck vor sechzig Jahren gekauft hat.',
      'Schon vor sechshundert Jahren brannten hier Töpfer ihre Ware in grossen Öfen. Eine eigene Kirche fehlt noch; zur Messe geht man nach Pfeffingen.',
      'Bring das Dorf durch die Winter und mache es zum ersten im Birseck.',
    ],
  },
  'aesch-bl': {
    title: 'Aesch, im Frühjahr 1300',
    text: [
      'Am linken Ufer der Birs liegt Aesch, am Weg über den Plattenpass ins Laufental. Das Dorf gehört zur Herrschaft Pfeffingen und ist ein Erblehen der Grafen von Thierstein.',
      'Fruchtbare Böden, mildes Klima und sonnige Hänge machen Aesch zum Weindorf. Auf dem Tschöpperli steht seit kurzem die Burg Frohberg der Schaler.',
      'Mache Aesch an der Birs zu einem Dorf, das man weitherum kennt.',
    ],
  },
  pfeffingen: {
    title: 'Pfeffingen, im Frühjahr 1300',
    text: [
      'Auf einer Terrasse am Ausläufer der Blauenkette liegt Pfeffingen am Weg über den Plattenpass. Burg und Herrschaft haben die Grafen von Thierstein vom Bischof von Basel zu Lehen.',
      'Die Pfarrkirche ist die Mutterkirche des ganzen Birsecks; Aesch, Reinach und weitere Dörfer gehören zu ihr. Ringsum stehen noch mehr Burgen, gebaut von den Schalern und den Münch.',
      'Mache Pfeffingen zum Herrn über das Birseck.',
    ],
  },
  therwil: {
    title: 'Therwil, im Frühjahr 1300',
    text: [
      'Im mittleren Leimental reihen sich die Häuser von Therwil am Bach entlang. Twing und Bann gehören dem Kloster Reichenau, das Hochgericht dem Bischof von Basel; beide haben die Grafen von Thierstein belehnt.',
      'In einer Wasserburg in den Weihermatten wohnen wohl die Herren von Therwil. Die Kirche St. Stephan ist Pfarrkirche auch für Ettingen, und die Bauern bestellen Äcker und Reben.',
      'Bring das Dorf im Leimental durch die Winter und mache es gross.',
    ],
  },
  allschwil: {
    title: 'Allschwil, im Frühjahr 1300',
    text: [
      'Am Rand des Sundgauer Hügellands, gleich vor Basel, liegt Allschwil an der Strasse vom Elsass nach Solothurn. Das Dorf gehört zur Herrschaft Birseck des Bischofs von Basel.',
      'Hier wird Zoll erhoben und Ware umgeladen, denn wer Basel umgehen will, kommt durch Allschwil. Den Kirchensatz von St. Peter und Paul hält das Basler Domkapitel.',
      'Mache Allschwil zum Tor zwischen Basel und dem Elsass.',
    ],
  },
  binningen: {
    title: 'Binningen, im Frühjahr 1300',
    text: [
      'Am Unterlauf des Birsigs, kurz vor Basel, liegt Binningen. Am Dorf steht ein Weiherhaus, voriges Jahr erstmals in einer Urkunde genannt, das über das Dorf aber keine Rechte hat.',
      'Die Kirche St. Margarethen ist alt; ihr Patronat hält der Basler Dompropst. Die Bauern ziehen Korn und Reben, und der Boden ist reich an Lehm.',
      'Mache Binningen zum Dorf, auf das Basel nicht verzichten kann.',
    ],
  },
  riehen: {
    title: 'Riehen, im Frühjahr 1300',
    text: [
      'Am rechten Rheinufer, zwischen der Wiese und dem Chrischonahügel, liegt Riehen. Seit dreissig Jahren hält der Bischof von Basel hier Twing und Bann; den Kirchensatz hat das Kloster Wettingen.',
      'Die befestigte Kirche St. Martin gehört zum Bistum Konstanz. Auch das Kloster St. Blasien hat hier einen Dinghof mit eigener Mühle.',
      'Mache Riehen zum ersten Dorf jenseits des Rheins.',
    ],
  },
  laufen: {
    title: 'Laufen, im Frühjahr 1300',
    text: [
      'An der Birs, wo der Fluss über eine Felsstufe fällt, liegt Laufen. Vor fünf Jahren hat der Bischof von Basel dem Ort das Stadtrecht nach Basler Vorbild gegeben, und ein bischöflicher Meier verwaltet ihn.',
      'Auf der linken Flussseite steht eine Wasserburg, umflossen von einem Graben und einem Arm der Birs. Die Pfarrkirche St. Martin liegt drüben am rechten Ufer, wo das alte Dorf begann.',
      'Mache Laufen zur Stadt, auf die das ganze Tal der Birs hört.',
    ],
  },
  zwingen: {
    title: 'Zwingen, im Frühjahr 1300',
    text: [
      'In einer Schlaufe der Birs, wo die Lüssel einmündet, liegt Zwingen. Vor rund vierzig Jahren haben die Freiherren von Ramstein hier ihre Burg gebaut, die vom Wasser umgeben ist.',
      'Zur Messe gehen die Leute nach St. Martin in Laufen. Die Ramsteiner halten sich aus der Basler Politik heraus und bauen gerade an ihrer neuen Burg Gilgenberg.',
      'Mache Zwingen in der Birsschlaufe stark, bevor es andere tun.',
    ],
  },
  liesberg: {
    title: 'Liesberg, im Frühjahr 1300',
    text: [
      'Am Hang liegt das Haufendorf Liesberg mit seinen Weilern Riederwald und Oberrüti. Früher gehörte es dem Kloster St. Blasien im Schwarzwald, seit bald dreissig Jahren zur Vogtei Zwingen des Bischofs von Basel.',
      'Die Kirche des Dorfes ist den Aposteln Petrus und Paulus geweiht. Nach den Mönchen aus dem Schwarzwald hat das Dorf nun neue Herren in Zwingen.',
      'Bring das Dorf am Rand des Bistums durch die Winter und mache es zu mehr.',
    ],
  },
  // --- Schaffhausen ---
  schaffhausen: {
    title: 'Schaffhausen, im Frühjahr 1300',
    text: [
      'Wo der Rhein vor den Stromschnellen für Schiffe endet, ist Schaffhausen gewachsen. Lange war der Abt von Allerheiligen Stadtherr; seit dem Ende der Zähringer gehört die Stadt dem Reich, und Egbert von Randenburg ist ihr Schultheiss.',
      'Was rheinabwärts will, wird hier ausgeladen und auf Wagen um den Fall geführt – Zölle und Stapelrecht bringen Geld. Kaufleute tragen Leinwand bis zu den Messen der Champagne, doch der Abt sieht seine alten Rechte schwinden.',
      'Mache Schaffhausen zur Herrin am Rhein – bis alle Orte zwischen Randen und Rhein auf die Stadt hören.',
    ],
  },
  'stein-am-rhein': {
    title: 'Stein am Rhein, im Frühjahr 1300',
    text: [
      'Wo der Rhein den Untersee verlässt, liegt Stein, wohin König Heinrich II. vor fast dreihundert Jahren das Kloster St. Georgen vom Hohentwiel verlegt hat. Über Kloster und Städtchen wachen als Vögte die Freiherren von Klingen, von ihrer Burg Hohenklingen hoch über dem Ort.',
      'Seit einem halben Jahrhundert führt eine hölzerne Brücke über den Rhein, und Stein ist zum Handelsplatz geworden. Doch Abt, Vögte und Bürger wollen jeder ihren Teil, und bald wächst der Streit.',
      'Mache Stein zum Tor zwischen Untersee und Rhein – bis das ganze Land auf das Städtchen hört.',
    ],
  },
  merishausen: {
    title: 'Merishausen, im Frühjahr 1300',
    text: [
      'Im schmalen Tal der Durach, an der Strasse vom Randen hinab nach Schaffhausen, liegt Merishausen; schon 846 wird hier eine Kirche genannt. Klöster und Adlige teilen sich den Boden, die Oberherrschaft hat das Kloster Allerheiligen.',
      'Seit alters verarbeiten die Leute hier Eisen, und die Wälder des Randens liefern Holz. Doch das Tal ist eng, und viele Herren wollen ihre Zinsen.',
      'Bring das Dorf im Durachtal durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  neunkirch: {
    title: 'Neunkirch, im Frühjahr 1300',
    text: [
      'Vor vierzig Jahren hat Bischof Eberhard von Konstanz den Herren von Krenkingen die Vogtei abgekauft und gleich danach im Klettgau ein Städtchen angelegt. Seine Mauern umschliessen ein strenges Rechteck und sichern die Güter des Bischofs zwischen Randen und Rhein.',
      'Gut 170 Leute wohnen hier, mit Spital und Siechenhaus; vor den Mauern steht die alte Bergkirche, deren Glocke im letzten Jahr gegossen wurde. Noch haben die Bürger kaum mehr Rechte als die Bauern des Bischofs.',
      'Mache Neunkirch stark, bevor es andere tun.',
    ],
  },
  hallau: {
    title: 'Hallau, im Frühjahr 1300',
    text: [
      'Am Südfuss des Hallauerbergs liegen Ober- und Unterhallau, seit zweihundert Jahren unter dem gemeinsamen Namen bekannt. Zwei Drittel des Bodens gehören dem Kloster Allerheiligen in Schaffhausen.',
      'An den Hängen wachsen Reben; vor zwanzig Jahren nennt ein Kelhofbrief die ersten Weingärten. Und der Bischof von Konstanz, Herr im nahen Neunkirch, möchte bald auch hier der Schirmherr sein.',
      'Bring Hallau durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  oberhallau: {
    title: 'Oberhallau, im Frühjahr 1300',
    text: [
      'Oberhallau liegt oberhalb von Unterhallau am Fuss des Hallauerbergs; in den Urkunden erscheinen beide Dörfer seit 1095 zusammen. Den meisten Boden hat das Kloster Allerheiligen in Schaffhausen.',
      'Die Kapelle St. Peter ist eine Filiale der Mutterkirche in Neunkirch, und auf den Feldern finden sich die Reste eines römischen Gutshofs. Was in Hallau entschieden wird, gilt auch hier.',
      'Bring das kleine Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  wilchingen: {
    title: 'Wilchingen, im Frühjahr 1300',
    text: [
      'Westlich des Wannebergs zieht sich Wilchingen der Strasse entlang durch den Klettgau, 1049 als Wilechinga genannt. Das alte Gut des Klosters Rheinau ist an weltliche Herren gekommen, Landgrafen im Klettgau sind die Grafen von Habsburg-Laufenburg.',
      'Die Bauern leben von Acker und Reben, zur Pfarrkirche gehen sie hinüber nach Erzingen. Viele Herren haben hier Rechte, und jeder will seinen Teil.',
      'Bring Wilchingen durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  trasadingen: {
    title: 'Trasadingen, im Frühjahr 1300',
    text: [
      'Ganz im Westen des Klettgaus liegt Trasadingen, gleich neben Erzingen, wo die Leute zur Kirche gehen. Den Boden teilen sich die Klöster Rheinau, Allerheiligen und Paradies.',
      'Acker und Reben ernähren das Dorf, und Landgrafen sind die Grafen von Habsburg-Laufenburg. Bis zum Städtchen des Bischofs in Neunkirch ist es nicht weit.',
      'Bring Trasadingen durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  schleitheim: {
    title: 'Schleitheim, im Frühjahr 1300',
    text: [
      'In einem Seitental der Wutach, zwischen Staufenberg und Randen, liegt Schleitheim an der alten Römerstrasse, wo einst der Ort Iuliomagus stand. Grund und Gericht hat Herzog Burkhart von Schwaben vor über dreihundert Jahren dem Kloster Reichenau geschenkt.',
      'Die Marienkirche ist alt und angesehen, und die Ritter von Randenburg haben hier ihre Burg. Doch die Vogtei vergibt der ferne Abt an Adlige der Gegend, und die wollen mehr.',
      'Mache Schleitheim zum Herz des Tals – bis alle Dörfer am Randen auf dich hören.',
    ],
  },
  beggingen: {
    title: 'Beggingen, im Frühjahr 1300',
    text: [
      'Hinter Schleitheim, in einem Tal am Westfuss des Randens, liegt Beggingen; erst vor gut zwanzig Jahren erscheint es in einer Urkunde. Nach alter Überlieferung gehört es mit Schleitheim dem Kloster Reichenau.',
      'Viele haben hier Güter, Klöster wie Adlige, und die Ritter von Randenburg halten Rechte als Lehen der Reichenau. Über dem Dorf steigt der Randen zu seiner höchsten Höhe.',
      'Bring Beggingen durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  siblingen: {
    title: 'Siblingen, im Frühjahr 1300',
    text: [
      'Am Nordrand der Klettgauer Ebene, wo der Randen ansteigt, liegt Siblingen, seit 1049 bekannt. Den Boden teilen sich viele Herren; die Ritter von Randenburg halten hier Güter und Rechte als Lehen der Reichenau.',
      'Die Kirche St. Michael ist wohl noch jung, zur Pfarrei gehört das Dorf nach Neunkirch. Unter den Äckern liegen die Mauern eines römischen Gutshofs.',
      'Bring Siblingen durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  gaechlingen: {
    title: 'Gächlingen, im Frühjahr 1300',
    text: [
      'Am Südfuss des Randens liegt Gächlingen, 1049 als Gehtelinga genannt. Das Hochgericht halten die Landgrafen im Klettgau, das Niedergericht ritterliche Herren der Gegend.',
      'Zur Kirche gehen die Leute in die grosse Pfarrei Neunkirch, ihre eigene Kapelle ist dem heiligen Jakob geweiht. Oben auf dem Langen Randen finden sich Spuren einer uralten Siedlung.',
      'Bring Gächlingen durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  loehningen: {
    title: 'Löhningen, im Frühjahr 1300',
    text: [
      'Löhningen liegt am Südfuss des Randens an der Landstrasse von Schaffhausen in den Schwarzwald, 1112 als Loningen genannt. Nördlich der Strasse gilt die Mundat des Klosters Allerheiligen, südlich haben Klöster und Ritter ihre Güter.',
      'Die Kapelle steht seit einem Vierteljahrhundert in den Urkunden, und im Boden ruhen Gräber aus alemannischer Zeit. Wer hier gebietet, hängt davon ab, auf welcher Seite der Strasse man wohnt.',
      'Bring Löhningen durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  beringen: {
    title: 'Beringen, im Frühjahr 1300',
    text: [
      'Am Südfuss des Randens im oberen Klettgau liegt Beringen an Bach und Landstrasse. Hier sitzen die Hün von Beringen auf ihrer Stammburg; sie halten das Niedergericht als Lehen und vergeben die Pfarrei.',
      'Die Landstrasse nach Freiburg im Breisgau scheidet das Hochgericht: nördlich gebietet das Kloster Allerheiligen, südlich der Landgraf im Klettgau. Viele Adlige und Klöster haben hier Güter.',
      'Mache Beringen stark, bevor es andere tun.',
    ],
  },
  neuhausen: {
    title: 'Neuhausen, im Frühjahr 1300',
    text: [
      'Neuhausen liegt am rechten Rheinufer gleich beim Rheinfall, am Fuss des Randens vor den Toren Schaffhausens. Vor neun Jahren hat Egbert von Randenburg, der Schultheiss der Stadt, das Lehen der Frauen von Lindau mit dem Schlösschen Wörth erworben.',
      'Am Ufer drehen sich Mühlen und Schleifen, die das tosende Wasser antreibt. Schon die Römer luden hier ihre Waren um, wo der Strom für Schiffe endet.',
      'Bring Neuhausen durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  thayngen: {
    title: 'Thayngen, im Frühjahr 1300',
    text: [
      'In einer Senke im Bibertal, am Ostfuss des Reiats, liegt Thayngen, 995 als Togingen genannt. Grundherren sind die Klöster St. Blasien und Petershausen, das Niedergericht halten die Herren von Stoffeln und von Blumenegg.',
      'Die Kirche ist seit 1157 bezeugt, ihr Patronat ging vor gut fünfzig Jahren von St. Blasien an das Domkapitel Konstanz. Über das Hochgericht gebieten die Grafen von Nellenburg-Veringen.',
      'Bring Thayngen durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  ramsen: {
    title: 'Ramsen, im Frühjahr 1300',
    text: [
      'Ramsen ist ein Bauerndorf im Tal der Biber, nördlich von Stein am Rhein, schon 846 als Rammesheim genannt. Boden besitzen Adlige und die Klöster Allerheiligen, Reichenau, St. Georgen und St. Agnes.',
      'Die Kirche der Heiligen Nikolaus und Agatha erscheint vor einem Vierteljahrhundert in den Urkunden, steht aber gewiss schon länger. So viele Herren haben Anteil am Dorf, dass keiner es ganz besitzt.',
      'Bring Ramsen durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  ruedlingen: {
    title: 'Rüdlingen, im Frühjahr 1300',
    text: [
      'Rüdlingen liegt am Rheinknie oberhalb von Eglisau, 827 als Ruodiningun genannt. Seine Güter gehören dem Kloster Rheinau, seit die Herren von Weissenburg sie ihm 1123 geschenkt haben; als Lehen tragen sie die Freiherren von Tengen und Familien aus Schaffhausen.',
      'Die Kirche St. Margareta, einst Pfarrkirche, wurde mit der von Buchberg vereint und zerfällt. Weit ist es bis zur Stadt Schaffhausen, und der Rhein zieht in einer weiten Schlaufe vorbei.',
      'Bring Rüdlingen durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  doerflingen: {
    title: 'Dörflingen, im Frühjahr 1300',
    text: [
      'Dörflingen liegt östlich von Schaffhausen, erst 1264 als Dorfelingen genannt. Im selben Jahr starben die Grafen von Kyburg aus, und ihr Gut fiel an Habsburg, das die Truchsessen von Diessenhofen als Lehensträger einsetzte.',
      'Zur Kirche gehen die Leute nach Gailingen, der Mutterpfarrei. Acker und Reben ernähren das Dorf.',
      'Bring Dörflingen durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  'bargen-sh': {
    title: 'Bargen, im Frühjahr 1300',
    text: [
      'Hoch im Durachtal, wo die Landstrasse von Schaffhausen in die Baar steigt, liegen die Weiler von Bargen, 884 als Paragen genannt. Das Tal gehört zur Mundat des Klosters Allerheiligen, die meisten Güter halten die Roten von Randenburg.',
      'Die Kirche ist seit einem Vierteljahrhundert bezeugt, und im Tal wird Eisen geschmolzen. Vor dem steilen Bargemer Steig spannen die Fuhrleute frische Pferde vor.',
      'Bring Bargen durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  'lohn-sh': {
    title: 'Lohn, im Frühjahr 1300',
    text: [
      'Auf der Hochfläche des Reiats liegt das Haufendorf Lohn, 1238 als Lône genannt. Seit einem halben Jahrhundert ist es Mittelpunkt der Güter der Klarissen von Paradies, die sie vor allem den Grafen von Kyburg verdanken.',
      'Die Kirche St. Martin ist seit 1259 bezeugt und wohl viel älter. Alemannische Gräber zeigen, dass hier schon lange Bauern wohnen.',
      'Bring Lohn durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  hemishofen: {
    title: 'Hemishofen, im Frühjahr 1300',
    text: [
      'Hemishofen liegt am Rhein unterhalb von Stein, am Fuss des Wolkensteinerbergs; um 1100 heisst es Hammingeshoven. Den meisten Boden haben das Kloster St. Georgen und die Herren von Hohenklingen, die auch Gericht halten.',
      'Zur Kirche gehen die Leute nach Stein hinüber. Am Fuss des Schienerbergs liegen Dutzende alter Hügel, von denen niemand mehr weiss, wer sie aufgeschüttet hat.',
      'Bring Hemishofen durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  // --- Appenzell ---
  appenzell: {
    title: 'Appenzell, im Frühjahr 1300',
    text: [
      'Im Talkessel der Sitter haben Siedler im Auftrag der Äbte von St. Gallen den Wald gerodet. Der Name Abbacella erinnert an einen Hof des Abts, und seine Meier und Ammänner führen hier das Wort.',
      'Über den Häusern steht die Kirche St. Mauritius, die Mutterkirche des inneren Landes; eben wird sie neu gebaut. Vieh und Alpen im Alpstein nähren die Leute. Doch Abt Wilhelm liegt mit König Albrecht im Streit.',
      'Mache Appenzell zum Herz des Landes vor dem Alpstein – bis alle Höfe ringsum auf dich hören.',
    ],
  },
  herisau: {
    title: 'Herisau, im Frühjahr 1300',
    text: [
      'Im Hügelland an der Glatt steht eine der ältesten Kirchen des Landes, seit fast vier Jahrhunderten bezeugt. Grundherr ist der Abt von St. Gallen, doch sein Meieramt halten seit gut zwanzig Jahren die Herren von Rosenberg.',
      'Über dem Dorf liegen ihre Burgen Rosenberg und Rosenburg. Unten wächst Korn, oben weidet das Vieh für den Alpkäse. Wer hier gross werden will, muss mit Abt und Meier zugleich auskommen.',
      'Mache Herisau stark, bevor es andere tun.',
    ],
  },
  urnaesch: {
    title: 'Urnäsch, im Frühjahr 1300',
    text: [
      'Am Fluss Urnäsch, der dem Land den Namen gibt, liegen Weiler wie Färchen und verstreute Höfe am Rand der Berge. Das Land gehört dem Abt von St. Gallen, und zur Kirche gehen die Leute weit nach Herisau.',
      'Ein Dorf mit eigener Kirche gibt es hier noch nicht. Die Leute leben von Vieh, Wald und Alpen, und die Winter sind lang.',
      'Bring die Höfe durch die Winter und mache aus ihnen mehr, als ihnen irgendwer zutraut.',
    ],
  },
  hundwil: {
    title: 'Hundwil, im Frühjahr 1300',
    text: [
      'Hundwil ist der älteste Ort östlich der Urnäsch, gerodet von Gotteshausleuten des Klosters St. Gallen. Der Abt ist Herr, und Hundwil ist der Mittelpunkt eines seiner Ämter.',
      'Im Weiler Sonder wohnen wohl die Edlen von Hundwil, Dienstleute des Abts, in ihrem Turm. Seit kurzem dient ein Priester an der Kirche, und oben auf der Schwägalp weidet im Sommer das Vieh.',
      'Mache Hundwil zum Mittelpunkt des Landes an der Urnäsch.',
    ],
  },
  'teufen-ar': {
    title: 'Teufen, im Frühjahr 1300',
    text: [
      'Im Hügelland südlich von St. Gallen liegen die Höfe von Teufen, das erst vor knapp dreissig Jahren in den Urkunden erscheint. Der Abt von St. Gallen hat hier ein eigenes Amt mit einem Ammann.',
      'Eine eigene Pfarrei gibt es nicht; die Leute gehören zu St. Laurenzen oder St. Georgen in St. Gallen. Vieh und Milch tragen die Höfe.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  trogen: {
    title: 'Trogen, im Frühjahr 1300',
    text: [
      'Vom Hof Trogen aus lässt das Kloster St. Gallen seit über hundert Jahren das Land um den Gäbris roden. Der Hof ist Sitz eines äbtischen Amtes mit Ammann und mehreren Rhoden.',
      'Eine Kirche hat Trogen nicht; die Leute gehen weit, nach St. Gallen, Altstätten oder Goldach. Über die Vogtei wacht nicht der Abt, sondern ein Vogt des Reiches.',
      'Mache Trogen zum Mittelpunkt des Landes vor dem Gäbris.',
    ],
  },
  gais: {
    title: 'Gais, im Frühjahr 1300',
    text: [
      'Gais liegt auf der Höhe zwischen Appenzell und dem Rheintal und ist erst seit 1272 in den Urkunden bezeugt. Herr ist der Abt von St. Gallen, und Gais bildet ein eigenes kleines Amt mit Ammann und Gericht.',
      'Eine eigene Pfarrei hat Gais noch nicht; zur Kirche gehören die Leute nach Appenzell oder St. Gallen. Milch und Vieh bestimmen das Jahr.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  speicher: {
    title: 'Speicher, im Frühjahr 1300',
    text: [
      'An den Hängen zwischen St. Gallen und Trogen liegen verstreute Höfe, die zum Amt Trogen des Abts von St. Gallen gehören. Der Ort ist jung, sein Name taucht erst bald in den Urkunden auf.',
      'Wie überall im Land prägt das Vieh das Leben, daneben säen die Leute Hafer und Dinkel. Eine Kirche gibt es hier nicht.',
      'Bring die Höfe durch die Winter und mache aus ihnen mehr, als ihnen irgendwer zutraut.',
    ],
  },
  schwellbrunn: {
    title: 'Schwellbrunn, im Frühjahr 1300',
    text: [
      'Auf einem schmalen Hügelrücken hoch über dem Hinterland liegen die Höfe von Schwellbrunn, seit 1268 bezeugt. Sie gehören zur Kirche von Herisau, wo die Herren von Rosenberg als Meier des Abts von St. Gallen herrschen.',
      'Hier oben, höher als die Höfe ringsum, gibt es nur Einzelhöfe. Vieh und Wald sind da, Korn kaum, und der Winter kommt früh.',
      'Bring die Höfe durch die Winter und mache aus ihnen mehr, als ihnen irgendwer zutraut.',
    ],
  },
  gonten: {
    title: 'Gonten, im Frühjahr 1300',
    text: [
      'Westlich von Appenzell liegt Gonten, schon um 1200 als Gumbton bezeugt; der Name meint eine Wasserlache. Es ist spät gerodetes Land mit Einzelhöfen, und Herr ist der Abt von St. Gallen.',
      'Eine Kirche hat Gonten nicht, zur Messe geht man hinunter nach Appenzell. Die Höfe leben vom Vieh, und im Winter ist der Weg weit.',
      'Bring die Höfe durch die Winter und mache aus ihnen mehr, als ihnen irgendwer zutraut.',
    ],
  },
  schwende: {
    title: 'Schwende, im Frühjahr 1300',
    text: [
      'Hinter Appenzell steigt das Land gegen den Alpstein und den Säntis an; im Südwesten bildet die Sitter die Grenze. Die Rhode Schwende ist wohl vor knapp hundert Jahren entstanden, Herr ist der Abt von St. Gallen.',
      'Im Land steht ein Turm, der vielleicht den Herren von Doppelstein gehört, Dienstleuten des Abts. Das Vieh prägt das Leben, im Sommer zieht es auf die Alpen im Alpstein.',
      'Bring die Höfe unter dem Säntis durch die Winter – und mache aus ihnen mehr, als ihnen irgendwer zutraut.',
    ],
  },
  // --- St. Gallen ---
  'st-gallen': {
    title: 'St. Gallen, im Frühjahr 1300',
    text: [
      'Rund um das Kloster des heiligen Gallus ist eine Stadt gewachsen, mit Markt, Spital und Mauer. Herr ist Abt Wilhelm von Montfort; vor neun Jahren hat er den Bürgern eine Handfeste gegeben, und ihr Rat führt ein eigenes Siegel.',
      'Kaufleute tragen Leinwand vom Bodensee in ferne Länder. Doch der Abt liegt mit den Habsburgern im Streit, und Bürger und Kloster wollen nicht immer dasselbe.',
      'Mache St. Gallen zum Herz des Landes zwischen Bodensee und Säntis – bis alle Orte ringsum auf die Stadt hören.',
    ],
  },
  rapperswil: {
    title: 'Rapperswil, im Frühjahr 1300',
    text: [
      'Auf einer Landzunge am Zürichsee steht die Burg der Grafen von Rapperswil über ihrem Städtchen. Herrin ist Gräfin Elisabeth, die Letzte ihres Hauses; vor vier Jahren hat sie Graf Rudolf von Habsburg-Laufenburg geheiratet.',
      'Das Städtchen entstand, als der Weg über den Gotthard aufkam, und Bürger und Rat reden längst mit. Doch die Gräfin musste schon vieles verkaufen und hält ihre Herrschaft nur mit Mühe.',
      'Halte Rapperswil zusammen und mache es stark, bevor es andere tun.',
    ],
  },
  grabs: {
    title: 'Grabs, im Frühjahr 1300',
    text: [
      'Wo die Alviergruppe ins Rheintal abfällt, liegt das Dorf Grabs. Seit einem halben Jahrhundert gehört es den Grafen von Werdenberg-Heiligenberg, deren Burg über dem nahen Städtchen Werdenberg wacht.',
      'Die Kirche ist uralt, schon die Geschichten vom heiligen Gallus kennen sie, und auch die Leute aus Werdenberg gehen hier zur Messe. Man lebt von Vieh und Acker und muss das Land dem Berg und der Rheinebene abringen.',
      'Bring Grabs durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  'wil-sg': {
    title: 'Wil, im Frühjahr 1300',
    text: [
      'Über der Thurebene stand bis vor acht Jahren das Städtchen des Abts von St. Gallen. Im Krieg mit Habsburg ging es 1292 unter, und auf Befehl Herzog Albrechts mussten die Leute ins nahe Schwarzenbach ziehen.',
      'Wer hier neu beginnt, baut auf Trümmern und unter fremden Herren. Doch der Abt gibt seine Stadt nicht auf, und man spricht schon von Frieden.',
      'Baue Wil aus den Trümmern neu auf und mache es grösser, als es je war.',
    ],
  },
  rorschach: {
    title: 'Rorschach, im Frühjahr 1300',
    text: [
      'Am Ufer des Bodensees liegt Rorschach, wo Schiffer und Fischer ihre Boote an Land ziehen. Seit über dreihundertfünfzig Jahren darf der Abt von St. Gallen hier Markt halten, Münzen schlagen und Zoll erheben.',
      'Seine Dienstleute, die Herren von Rorschach, sind mächtig. Schifffahrt und Fischfang machen den Ort wichtig, doch eine Stadt ist er nie geworden.',
      'Mache Rorschach zum Hafen des ganzen Landes am See.',
    ],
  },
  altstaetten: {
    title: 'Altstätten, im Frühjahr 1300',
    text: [
      'Am Westrand der Rheinebene hat Abt Berchtold von St. Gallen das alte Dorf mit einer Mauer umgeben; seit zwei Jahren heisst Altstätten in den Urkunden ein Städtchen. Den Besitz des Klosters verwalten die Herren von Altstätten.',
      'Hier beginnt der Saumweg über den Stoss ins Appenzellerland. Zur Kirche St. Nikolaus kommt der Priester noch von Marbach, und über das Blutgericht wacht der Reichsvogt.',
      'Mache Altstätten zum Tor zwischen Rheintal und Appenzell – bis alle Orte ringsum auf dich hören.',
    ],
  },
  rheineck: {
    title: 'Rheineck, im Frühjahr 1300',
    text: [
      'Wo die Hügel nah an den alten Rhein treten, sperrt Rheineck den Weg zum Bodensee. Zwei Burgen wachen über das kleine Städtchen; es ist Reichsgut, und als Vögte sitzen die Herren von Rheineck, Dienstleute von Abt und Bischof.',
      'Händler zahlen hier Zoll, und seit neun Jahren setzt eine Fähre nach Gaissau über. Doch das Reich ist weit, und bald könnte die Vogtei an einen Grafen verpfändet werden.',
      'Mache Rheineck zum Schlüssel des Rheintals – bis alle Orte ringsum auf dich hören.',
    ],
  },
  berneck: {
    title: 'Berneck, im Frühjahr 1300',
    text: [
      'In einer geschützten Mulde am Rand des unteren Rheintals liegt Berneck zwischen Hügeln. Grundherr ist der Abt von St. Gallen: Ihm gehören das Dorfgericht, die meisten Güter und die Kirche.',
      'Über dem Dorf steht die Rosenburg. Die Kirche ist alt, doch das Dorf ist klein, und die Vögte im Rheintal wechseln oft.',
      'Mache aus dem stillen Berneck einen Ort, von dem man im ganzen Rheintal spricht.',
    ],
  },
  thal: {
    title: 'Thal, im Frühjahr 1300',
    text: [
      'Zwischen Buchberg, Bodensee und den Hügeln des Vorderlandes liegt der alte Hof Thal. Er gehört zur Reichsvogtei Rheineck, und seine grosse Pfarrei reicht bis Rheineck und hinauf ins Vorderland.',
      'Die Marienkirche ist uralt, und am Buchberg wachsen seit Jahrhunderten Reben. Doch Thal hat keine Burg, und entschieden wird in Rheineck.',
      'Mache Thal zum Herz der Pfarrei – bis alle Orte ringsum auf dich hören.',
    ],
  },
  'marbach-sg': {
    title: 'Marbach, im Frühjahr 1300',
    text: [
      'Zwischen Rebstein und Altstätten liegt der Hof Marbach am Rand der Rheinebene. Er gehört seit Jahrhunderten dem Kloster St. Gallen, das vor bald dreissig Jahren das Meieramt von den Herren von Hardegg zurückgekauft hat.',
      'Die Kirche ist seit dem 8. Jahrhundert bezeugt und Mittelpunkt einer grossen Pfarrei, zu der auch Altstätten gehört. Doch das neue Städtchen nebenan wird wichtiger.',
      'Mache Marbach stark, bevor es andere tun.',
    ],
  },
  oberriet: {
    title: 'Oberriet, im Frühjahr 1300',
    text: [
      'Am Westrand der Rheinebene, beim Montlingerberg, liegen die Höfe eines alten Reichshofs. Einst schenkte ihn der König dem Abt von St. Gallen, doch König Rudolf nahm ihn zurück und verpfändete ihn den Herren von Ramschwag.',
      'Am Fels hängt die Höhlenburg Wichenstein, und auf Blatten steht eine junge Burg. Die Höfe halten sich an den Rand der Ebene, wo der Rhein sie nicht erreicht.',
      'Bring Oberriet durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  sax: {
    title: 'Sax, im Frühjahr 1300',
    text: [
      'Am Fuss der Kreuzberge liegt Sax, Mittelpunkt der Herrschaft der Freiherren von Sax. Ihre Burgen Sax, Forstegg und Frischenberg wachen über das Rheintal; eine andere Linie der Familie herrscht jenseits der Alpen im Misox.',
      'Über die Saxerlücke führt ein Weg ins Appenzellerland. Die Herrschaft ist klein, doch der Weg und die Burgen geben ihr Gewicht.',
      'Mache Sax stark, bevor es andere tun.',
    ],
  },
  gams: {
    title: 'Gams, im Frühjahr 1300',
    text: [
      'Am Fuss des Alpsteins, wo der Zugang ins Toggenburg beginnt, liegt Gams. Es gehört den Freiherren von Sax, und die Leute sprechen noch romanisch.',
      'Die Kirche ist uralt, ihre Pfarrei reicht bis ins oberste Toggenburg. Ein Saumpfad führt über die Saxerlücke nach Appenzell und St. Gallen.',
      'Bring Gams durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  'buchs-sg': {
    title: 'Buchs, im Frühjahr 1300',
    text: [
      'In der Rheinebene unter dem Buchserberg liegt Buchs, alter Stammbesitz der Grafen von Werdenberg. Von ihrer Burg über dem nahen Städtchen Werdenberg aus herrschen sie über das Land.',
      'Seit Jahrhunderten setzt hier eine Fähre über den Rhein nach Schaan. Doch der Fluss tritt oft über die Ufer, und auch der Bach aus dem Tobel bringt Hochwasser.',
      'Mache Buchs zum Tor über den Rhein – bis alle Orte ringsum auf dich hören.',
    ],
  },
  sevelen: {
    title: 'Sevelen, im Frühjahr 1300',
    text: [
      'Am Hang der Alvierkette, wo sie in die Rheinebene ausläuft, liegt Sevelen. Über der Kirche hat der Bischof von Chur vor fast fünfzig Jahren die Burg Herrenberg bauen lassen; ihm gehört auch der Hof.',
      'Die Kirche vergibt das Kloster St. Luzi in Chur. Die Grafen von Werdenberg sind nah und mächtig, und bald könnte der Bischof Burg und Hof an sie verpfänden.',
      'Mache Sevelen stark, bevor es andere tun.',
    ],
  },
  wartau: {
    title: 'Wartau, im Frühjahr 1300',
    text: [
      'Zwischen Sargans und Sevelen erhebt sich ein Burgberg aus der Rheinebene, und darauf steht seit gut siebzig Jahren eine Burg. Mit dem Meierhof Gretschins, der Kirche und der Fähre am Schollberg bildet sie eine kleine Herrschaft.',
      'Wer die Burg gebaut hat, weiss man nicht sicher, wohl die Freiherren von Wildenberg. Die Grafen von Werdenberg in Sargans und in Werdenberg sind mächtige Nachbarn.',
      'Mache Wartau stark, bevor es andere tun.',
    ],
  },
  sargans: {
    title: 'Sargans, im Frühjahr 1300',
    text: [
      'Am Fuss des Gonzen, wo Rheintal und Seeztal sich treffen, liegt Sargans. Über dem jungen Städtchen mit eigenem Schultheissen steht das Schloss der Grafen von Werdenberg-Sargans.',
      'Die Kirche St. Cassian ist uralt. Wer von Chur zum Walensee will, kommt hier vorbei, doch die Märkte von Feldkirch und Chur sind grösser.',
      'Mache Sargans zum Herz des Landes zwischen Rhein und Walensee – bis alle Orte ringsum auf dich hören.',
    ],
  },
  mels: {
    title: 'Mels, im Frühjahr 1300',
    text: [
      'Wo das Weisstannental ins Seeztal mündet, liegt Mels unter der Grafschaft Sargans. Auf der Burg Nidberg sitzen die Meier von Windegg und verwalten den Hof des Klosters Pfäfers.',
      'Die Kirche St. Peter und Paul ist eine der ältesten im Land. Viele Klöster haben hier Güter, und jedes will mitreden.',
      'Bring Mels durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  flums: {
    title: 'Flums, im Frühjahr 1300',
    text: [
      'Im Seeztal unter den Flumserbergen liegt Flums, seit Jahrhunderten Besitz des Bischofs von Chur. Sein Vogt hat die Burg Gräpplang beim Dorf.',
      'Die Kirche St. Justus ist uralt, und in der Jakobskapelle bei der Burg leuchtet ein farbiges Glasfenster. Eben werden ihre Wände neu bemalt.',
      'Mache Flums stark, bevor es andere tun.',
    ],
  },
  walenstadt: {
    title: 'Walenstadt, im Frühjahr 1300',
    text: [
      'Am Ostende des Walensees, unter den Wänden der Churfirsten, liegt das Städtchen Walenstadt mit Markt und Schultheiss. Seit siebzehn Jahren gehört es den Habsburgern; nur zur Zeit der Märkte richten die Grafen von Werdenberg-Sargans.',
      'Hier wechseln die Waren vom Schiff auf den Weg nach Chur. Bald wird die neue Kirche geweiht, doch das Land zwischen See und Fels ist schmal.',
      'Mache Walenstadt zum Hafen zwischen Zürich und Chur – bis alle Orte ringsum auf dich hören.',
    ],
  },
  ragaz: {
    title: 'Ragaz, im Frühjahr 1300',
    text: [
      'Wo die Tamina aus ihrer Schlucht in die Rheinebene tritt, liegt der Hof Ragaz. Er gehört der Abtei Pfäfers; ihre Vögte, die Herren von Wildenberg, sitzen auf der Burg Freudenberg.',
      'Hier kreuzen sich die Wege über die Bündner Pässe. Weit hinten in der Schlucht quillt warmes Wasser aus dem Fels, doch noch steht dort kein Badehaus.',
      'Bring Ragaz durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  pfaefers: {
    title: 'Pfäfers, im Frühjahr 1300',
    text: [
      'Hoch auf einer Terrasse über dem Rheintal steht seit über fünfhundert Jahren das Kloster Pfäfers. Der Abt ist Reichsfürst und Herr über das Taminatal, und die Burg Wartenstein auf dem Felskopf schützt das Kloster.',
      'Seit einem halben Jahrhundert kennt man das warme Wasser, das tief in der Taminaschlucht aus dem Fels quillt. Doch die Wege hinauf sind steil, und Ackerland ist rar.',
      'Mache Pfäfers zum Herz des Taminatals – bis alle Orte ringsum auf dich hören.',
    ],
  },
  lichtensteig: {
    title: 'Liechtensteig, im Frühjahr 1300',
    text: [
      'Auf einem Felssporn über der Thur, am Fuss der Wasserfluh, haben die Grafen von Toggenburg ein Städtchen angelegt. Wil und ihre alte Stammburg haben sie an den Abt verloren; nun bauen sie hier, nahe ihrer Burg Neu-Toggenburg, ihre Macht neu auf.',
      'Noch gehört das Städtchen zur Pfarrei Wattwil, und der Markt ist klein. Doch es ist der einzige feste Ort im ganzen Tal.',
      'Mache Lichtensteig zum Herz des Toggenburgs – bis alle Orte ringsum auf dich hören.',
    ],
  },
  wattwil: {
    title: 'Wattwil, im Frühjahr 1300',
    text: [
      'Wo sich die Wege durch das Toggenburg kreuzen, liegt an der Thur der alte Meierhof Wattwil. Er ist Mittelpunkt der Gotteshausleute des Klosters St. Gallen, und über dem Dorf hat ein Dienstmann des Abts die Burg Iberg gebaut.',
      'Die Andreaskirche ist Mutterkirche vieler Orte, auch die Leute aus Lichtensteig gehen hier zur Messe. Im Wald darüber leben Einsiedler, und nebenan bauen die Toggenburger ihr Städtchen.',
      'Mache Wattwil stark, bevor es andere tun.',
    ],
  },
  'kirchberg-sg': {
    title: 'Kirchberg, im Frühjahr 1300',
    text: [
      'Auf einem Hochplateau im äussersten Norden des Toggenburgs liegt Kirchberg mit seiner Kirche. Ringsum leben Leute des Klosters St. Gallen, Leute der Grafen von Toggenburg und auch Freie, und Abt und Grafen ringen um jeden Hof.',
      'Viele kleine Dienstleute haben im Land ihre Burgen, und auf der Alt-Toggenburg sassen einst die Grafen selbst. Wer hier Herr sein will, muss mit beiden Seiten rechnen.',
      'Bring Kirchberg durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  buetschwil: {
    title: 'Bütschwil, im Frühjahr 1300',
    text: [
      'Links der Thur, im unteren Toggenburg, liegt der alte Hof Bütschwil. Er gehörte dem Kloster St. Gallen, doch vor zwanzig Jahren hat der Abt ihn den Grafen von Werdenberg verpfändet.',
      'Im Dorf steht eine Kapelle, zur Pfarrkirche geht man nach Ganterschwil. Die neuen Herren sitzen weit weg im Rheintal.',
      'Bring Bütschwil durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  mosnang: {
    title: 'Mosnang, im Frühjahr 1300',
    text: [
      'Im Hügelland westlich der Thur, unter der Hulftegg, liegt Mosnang. Die hohe Gerichtsbarkeit halten die Grafen von Toggenburg.',
      'Die Kirche St. Georg hat einen Turm aus der Zeit um 1200, und seit einem Vierteljahrhundert ist sie Pfarrkirche. Das Dorf ist bäuerlich und klein.',
      'Bring Mosnang durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  nesslau: {
    title: 'Nesslau, im Frühjahr 1300',
    text: [
      'Im oberen Toggenburg, wo die Thur zwischen Speer und Stockberg fliesst, liegen die Höfe Nesslau und Zum Wasser. Vor knapp vierzig Jahren hat Ritter Heinrich von Kempten Land und Gericht dem Kloster St. Johann verkauft.',
      'Die Kirche ist klein, das Tal eng, und das Kloster weiter oben ist nun Herr. Wer hier lebt, muss mit Wald und Berg auskommen.',
      'Bring Nesslau durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  'alt-st-johann': {
    title: 'St. Johann im Thurtal, im Frühjahr 1300',
    text: [
      'Im Talkessel der obersten Thur, zwischen Churfirsten und Alpstein, steht das Benediktinerkloster St. Johann. Seit 1231 ist es ein Reichskloster, und der Abt ist Herr über Gericht und Höfe im oberen Toggenburg.',
      'Seit dem Ende der Staufer hat das Kloster viel Besitz verloren, und die Grafen von Toggenburg sind nicht mehr seine Vögte. An den Hängen ringsum liegen weite Alpen.',
      'Mache das Kloster stark, bevor es andere tun.',
    ],
  },
  'gossau-sg': {
    title: 'Gossau, im Frühjahr 1300',
    text: [
      'In der Ebene zwischen Glatt und Sitter, wo sich die Wege nach Zürich und nach Appenzell kreuzen, liegt Gossau. Vom Kelnhof aus verwaltet das Kloster St. Gallen seit Jahrhunderten eine weite Mark; das Gericht gehört dem Abt, die Vogtei dem Reich.',
      'Die Kirche gehört dem Kloster seit Jahrhunderten. An der Glatt sitzen die Giel von Glattburg auf der Burg Helfenberg.',
      'Mache Gossau stark, bevor es andere tun.',
    ],
  },
  flawil: {
    title: 'Flawil, im Frühjahr 1300',
    text: [
      'Am Rand des Untertoggenburgs, wo die Glatt die Grenze zum Land des Abts zieht, liegt Flawil mit seiner Kapelle. Das Kloster St. Gallen hat hier seit alter Zeit Güter, doch auch die Grafen von Toggenburg reden mit.',
      'Zur Pfarrkirche gehen die Leute nach Oberglatt, wo ein Leutpriester wirkt. Das Dorf ist klein, und wer es zusammenhält, kann es weit bringen.',
      'Bring Flawil durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  oberbueren: {
    title: 'Oberbüren, im Frühjahr 1300',
    text: [
      'An Thur und Glatt liegt Oberbüren mit seiner alten Kirche. Die Pfarrei gehört den Schenken von Glattburg und von Landegg, die dem Abt von St. Gallen als Schenken dienen.',
      'Schon vor vierhundert Jahren stand hier eine Kirche. Auf dem Fels der Glattburg haben Menschen schon in ferner Vorzeit gewohnt.',
      'Mache Oberbüren stark, bevor es andere tun.',
    ],
  },
  niederbueren: {
    title: 'Niederbüren, im Frühjahr 1300',
    text: [
      'Am rechten Rand der Thurebene liegt Niederbüren, die Weiler dahinter in den Hügeln. Seit über dreissig Jahren hat das Dorf eine eigene Pfarrkirche.',
      'Ein grosser Herr ist nicht zu sehen, kleine Ritter wie die von Lindenberg und von Rätenberg teilen sich Güter und Rechte. Wer das Dorf zusammenhält, kann es weit bringen.',
      'Bring Niederbüren durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  waldkirch: {
    title: 'Waldkirch, im Frühjahr 1300',
    text: [
      'An der Strasse nach Bischofszell liegt Waldkirch mit seiner Kirche St. Blasius. Das Land gehört seit alter Zeit dem Kloster St. Gallen, doch seit gut zwanzig Jahren haben die Herren von Ramschwag hier das Sagen.',
      'Der Abt hat seine Rechte nicht vergessen. Zwischen Kloster und Rittern muss klug sein, wer hier etwas werden will.',
      'Mache Waldkirch stark, bevor es andere tun.',
    ],
  },
  wittenbach: {
    title: 'Witebach, im Frühjahr 1300',
    text: [
      'Nördlich der Stadt St. Gallen liegen die Höfe von Witebach im Hügelland. Sie gehören zu einem Meieramt des Klosters St. Gallen.',
      'Zur Messe gehen die meisten nach St. Laurenzen in der Stadt, im Kappelhof steht eine kleine Kirche. Noch sind es einzelne Höfe, bald sollen Weiler daraus werden.',
      'Bring Wittenbach durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  goldach: {
    title: 'Goldach, im Frühjahr 1300',
    text: [
      'Am alten Römerweg von Arbon nach Bregenz steigt Goldach vom Bodensee zum Rorschacherberg hinauf. Unten hat das Kloster St. Gallen Güter, und die Herren von Rorschach sind Vögte; oben herrschen für den Bischof von Konstanz die Herren von Sulzberg.',
      'Die Kirche St. Mauritius ist Mittelpunkt einer weiten Pfarrei. Auf der Burg Sulzberg sitzen die Verwalter des Bischofs.',
      'Mache Goldach stark, bevor es andere tun.',
    ],
  },
  steinach: {
    title: 'Steinach, im Frühjahr 1300',
    text: [
      'Wo die Steinach in den Bodensee fliesst, hat das Kloster St. Gallen seit Jahrhunderten einen Hafen für Pilger und Waren. Auf der Steinerburg sitzen die Herren von Steinach mit Gütern und Rechten im oberen Dorf.',
      'Die Kirche gehört auch den Leuten von Tübach. Die Schiffe bringen Leben, doch die Herrschaft ist geteilt.',
      'Mache Steinach zum Hafen des Klosters – bis alle Orte ringsum auf dich hören.',
    ],
  },
  uznach: {
    title: 'Uznach, im Frühjahr 1300',
    text: [
      'Auf einem Hügel am Nordrand der Linthebene haben die Grafen von Toggenburg ein Städtchen gebaut, unweit der alten Galluskirche. Seit zwei Jahren hat es einen Schultheissen, und ein Markt bringt Leben.',
      'Hier teilt sich der Weg zum Walensee und über den Ricken ins Toggenburg. Die Grafen bauen ihre Macht aus, doch die Habsburger im Gaster sind nah.',
      'Mache Uznach zum Herz des Landes an der Linth – bis alle Orte ringsum auf dich hören.',
    ],
  },
  schaenis: {
    title: 'Schänis, im Frühjahr 1300',
    text: [
      'Am Rand der Linthebene, unter den Alpen am Speer, steht das adlige Damenstift Schänis. Graf Hunfrid hat es vor fast fünfhundert Jahren zu Ehren von Reliquien des Heiligen Kreuzes gegründet; die Äbtissin ist Grundherrin im ganzen Gaster.',
      'Die Stiftsdamen stammen aus Rittergeschlechtern in Schwaben und im Elsass. Über Blut und Krieg aber gebieten die Habsburger, und ihr Ammann sitzt auf der Burg Niederwindegg.',
      'Mache Schänis stark, bevor es andere tun.',
    ],
  },
  weesen: {
    title: 'Wesen, im Frühjahr 1300',
    text: [
      'Wo die Maag den Walensee verlässt, liegt das ummauerte Städtchen Wesen, Hafen und Brückenort zugleich. Es gehört den Habsburgern: König Rudolf erbte die beiden Höfe Ober- und Niederweesen und hat das Städtchen wohl gefördert.',
      'Zwischen den Höfen steht ein Frauenkloster, das die Grafen von Rapperswil beschenkt haben. Seit alter Zeit legen hier Schiffe an, und der See nährt die Fischer.',
      'Mache Wesen zum Hafen am Walensee – bis alle Orte ringsum auf dich hören.',
    ],
  },
  kaltbrunn: {
    title: 'Kaltbrunn, im Frühjahr 1300',
    text: [
      'Auf Schuttkegeln am Rand der Linthebene liegt Kaltbrunn. Seit mehr als dreieinhalb Jahrhunderten gehört der Dinghof dem Kloster Einsiedeln, und seine Meier verwalten ihn.',
      'Die Georgskirche ist alt, und über dem Dorf steht die Burg Bibiton. Als einziges Dorf im Gaster gehört Kaltbrunn nicht dem Stift Schänis.',
      'Bring Kaltbrunn durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  'benken-sg': {
    title: 'Benken, im Frühjahr 1300',
    text: [
      'Am Fuss des Benkner Büchels zieht sich das Dorf Benken durch die Linthebene. Der Hof gehört dem Damenstift Schänis, Landesherren sind die Habsburger mit ihrem Sitz auf der Wandelburg.',
      'Vor Jahrhunderten stand hier ein Kloster, an dem der heilige Meinrad lehrte. Die Seen ringsum verlanden, und wo Wasser war, wird es Land.',
      'Bring Benken durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  schmerikon: {
    title: 'Schmerikon, im Frühjahr 1300',
    text: [
      'Am oberen Ende des Zürichsees liegt das Dorf Schmerikon. Grundherrin ist das Stift Schänis, doch das Dorf gehört zur Grafschaft Uznach der Grafen von Toggenburg.',
      'Seit fast fünfzig Jahren halten die Dorfleute als Genossenschaft zusammen. Über den See geht es nach Rapperswil und Zürich.',
      'Mache Schmerikon stark, bevor es andere tun.',
    ],
  },
  amden: {
    title: 'Amden, im Frühjahr 1300',
    text: [
      'Hoch über dem Nordufer des Walensees liegt Amden auf einer sonnigen Terrasse. Die Leute sind Gotteshausleute des Stifts Schänis, und über das Gaster herrschen die Habsburger.',
      'Im Dorf steht eine Galluskirche, doch zur Pfarrei gehört man nach Schänis. Die Alpen sind der Reichtum des Ortes, und um sie wird gestritten.',
      'Bring Amden durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  // --- Graubünden ---
  chur: {
    title: 'Chur, im Frühjahr 1300',
    text: [
      'Wo die Plessur aus dem Schanfigg ins Rheintal tritt, thront über der Stadt der Hof des Bischofs mit der Kathedrale, vor achtundzwanzig Jahren neu geweiht. Herr der Stadt ist Bischof Siegfried von Gelnhausen; eben hat er die Reichsvogtei von den Freiherren von Vaz zurückgeholt.',
      'Eine Mauer umschliesst Hof, Markt und Gassen, und die Bürger beginnen, sich einen Rat zu geben. Doch noch setzt der Bischof die Amtleute ein, und die mächtigen Vazer sitzen gleich nebenan.',
      'Mache Chur zum Herz der rätischen Täler – bis alle Orte zwischen den Pässen auf die Stadt hören.',
    ],
  },
  disentis: {
    title: 'Disentis, im Frühjahr 1300',
    text: [
      'Hoch im Vorderrheintal, wo sich die Wege zum Lukmanier und zur Oberalp teilen, steht die Abtei St. Martin. Der Abt ist Herr der Cadi, des Gotteshauslandes von Brigels bis zur Furka; seine Vögte sind die Grafen von Werdenberg.',
      'Konvent, Dienstleute und Gotteshausleute führen seit fünfzehn Jahren ein gemeinsames Siegel. Das Kloster hütet den Lukmanier mit seinen Hospizen, doch hier oben sind die Winter lang.',
      'Mache Disentis stark – vom Kloster bis zum letzten Hof der Cadi.',
    ],
  },
  davos: {
    title: 'Davos, im Frühjahr 1300',
    text: [
      'Im weiten Hochtal am Landwasser hat Walter von Vaz um 1280 Walser angesiedelt: zwölf neue Höfe neben zwei Höfen der Romanen. Ein Lehensbrief von 1289 gibt ihnen persönliche Freiheiten und einen eigenen Ammann für das niedere Gericht.',
      'Ihren Zins zahlen sie in Käse, Schafen und Tuch, und ruft der Herr, ziehen sie in den Krieg. Korn wächst hier kaum, und eine Kirche hat das Tal wohl noch nicht.',
      'Bring die Walser durch die Winter und mache aus dem Hochtal eine eigene Landschaft.',
    ],
  },
  maienfeld: {
    title: 'Maienfeld, im Frühjahr 1300',
    text: [
      'Am Fuss der Luziensteig, wo die Reichsstrasse mit der Fähre über den Rhein setzt, liegt der Ort, den die Römer Magia nannten. Vor einem Vierteljahrhundert haben die Herren von Aspermont, Dienstleute des Bischofs, hier eine Burg gebaut und Mauer und Graben gezogen.',
      'Die Pfarrkirche des heiligen Amandus ist alt. Noch ist Maienfeld kein Städtchen und hat keinen Rat, doch wer vom Bodensee nach Chur zieht, muss hier vorbei.',
      'Mache Maienfeld zur Stadt am Rhein, bevor es andere tun.',
    ],
  },
  malans: {
    title: 'Malans, im Frühjahr 1300',
    text: [
      'Wo die Strasse durch die Klus ins Prättigau abzweigt, liegt Malans am Hang über dem Rheintal. Über dem Dorf wacht die Burg Wynegg, und die Kirche St. Cassian gehört seit gut neunzig Jahren dem Bischof von Chur.',
      'Rebbau hat hier eine lange Geschichte: Schon König Otto schenkte dem Bischof Malanser Weinberge. Im Dorf arbeiten Schuhmacher, und wer ins Prättigau will, kommt hier vorbei.',
      'Bring Malans durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  zizers: {
    title: 'Zizers, im Frühjahr 1300',
    text: [
      'In der breiten Rheinebene unterhalb von Chur liegt Zizers an der Strasse, die das Tal hinaufführt. Den grossen Hof und die Kirche St. Peter und Paul hat einst König Otto dem Bischof von Chur geschenkt; von der Burg Friedau aus führt der Bischof die Herrschaft.',
      'Seit alters erhebt der Bischof hier Zoll, und hörige Töpfer arbeiten für ihn. Der Herr ist nah, und was auf der Burg beschlossen wird, gilt im Dorf.',
      'Bring Zizers durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  schiers: {
    title: 'Schiers, im Frühjahr 1300',
    text: [
      'Im untersten Talkessel des Prättigaus, wo der Schraubach mündet, steht die alte Talkirche St. Johann. Die Hoheitsrechte haben die Freiherren von Vaz; viel Land gehört den Domherren von Chur, manches den Rittern von Aspermont.',
      'Die Kirche ist seit bald zweihundert Jahren bezeugt, und zu ihr kommen die Leute aus dem vorderen Tal. Doch drei Herren teilen sich hier das Land, und jeder will seinen Zins.',
      'Bring Schiers durch die Winter und mache es zum Mittelpunkt des Prättigaus.',
    ],
  },
  klosters: {
    title: 'Klosters, im Frühjahr 1300',
    text: [
      'Hinten im Prättigau steht in den Wäldern die Propstei St. Jakob, eine Tochter des Stifts Churwalden. Die Freiherren von Vaz haben sie wohl gestiftet; sie sind ihre Vögte und die Herren des Tals.',
      'Die Chorherren sind Grundherren, und rund um ihr Haus entstehen Höfe auf gerodetem Land. Bald kommen wohl auch Walser aus Davos herüber, doch jedes Stück Wiese muss dem Wald erst abgerungen werden.',
      'Bring die Leute von St. Jakob durch die Winter und mache aus den Rodungen ein Dorf.',
    ],
  },
  thusis: {
    title: 'Thusis, im Frühjahr 1300',
    text: [
      'Am Ausgang der Viamala, wo die Nolla in den Hinterrhein fliesst, liegt Thusis; zur Kirche geht man hinauf nach St. Johann auf Hohenrätien. Landesherren sind die Freiherren von Vaz, doch auch Bischof, Kloster Cazis und Rhäzüns haben hier Güter.',
      'Eine Brücke führt nach Sils hinüber, und für ihren Unterhalt hat der Vitztum des Bischofs eigene Regeln erlassen. Wer nach Süden zum Splügen will, kommt durch Thusis und dann durch die enge Schlucht.',
      'Mache Thusis zum Tor der Viamala, bevor es andere tun.',
    ],
  },
  fuerstenau: {
    title: 'Fürstenau, im Frühjahr 1300',
    text: [
      'Im Domleschg hat der Bischof von Chur in den letzten Jahrzehnten eine grosse Burg errichtet, neben zwei älteren Türmen und seinem Hof. Von hier aus verwaltet er seine Güter im Domleschg und am Heinzenberg.',
      'Noch ist Fürstenau kein Städtchen, sondern Burg und Hof des Bischofs. Im inneren Domleschg haben auch andere Herren Rechte, und die bischöfliche Burg muss sich erst behaupten.',
      'Mache Fürstenau stark, bevor es andere tun.',
    ],
  },
  rhaezuens: {
    title: 'Rhäzüns, im Frühjahr 1300',
    text: [
      'Zwischen Bonaduz und der Enge zum Domleschg liegt das Strassendorf Rhäzüns am Weg nach Süden. Auf ihrer Burg sitzen die Freiherren von Rhäzüns, ein altes rätisches Geschlecht.',
      'Ihre Kirche St. Georg ist uralt und dient auch den Leuten von Bonaduz. Doch vor fünfundvierzig Jahren unterlag Heinrich von Rhäzüns mit anderen Adligen dem Bischof bei Ems, und noch sind die Freiherren nicht die Mächtigsten im Land.',
      'Mache Rhäzüns stark, bevor es andere tun.',
    ],
  },
  ems: {
    title: 'Ems, im Frühjahr 1300',
    text: [
      'Am rechten Rheinufer, zwischen den eigentümlichen Hügeln, den Tumas, liegt Ems. Auf der Tuma Casti steht die Burg, die die Freiherren von Belmont vom Bischof zu Lehen haben; auf der Tuma Turera wacht die Kirche des Täufers mit ihrem Wehrturm.',
      'Vor fünfundvierzig Jahren schlug hier der Bischof von Chur eine Koalition rätischer Adliger. Klöster und Herren besitzen verstreut Höfe, und jeder Bauer weiss, wem er den Zins schuldet.',
      'Bring Ems durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  flims: {
    title: 'Flims, im Frühjahr 1300',
    text: [
      'Auf einer Terrasse hoch über der Rheinschlucht liegt Flims, zwischen Wäldern, Seen und den Trümmern eines uralten Bergsturzes. Gericht und Herrschaft haben hier die Freiherren von Belmont, deren alte Stammburg bei Fidaz im Wald steht.',
      'Seit alters hat auch das Kloster Pfäfers hier einen Hof. Der Flimserwald trennt das Dorf vom Oberland, und bald werden Walser aus Vals in Fidaz siedeln.',
      'Bring Flims durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  ilanz: {
    title: 'Ilanz, im Frühjahr 1300',
    text: [
      'Am Vorderrhein, wo das Lugnez ins Tal mündet, ist um den Hof von St. Margarethen ein Städtchen gewachsen; seit elf Jahren nennen die Urkunden es eine Stadt. Die Vogtei haben die Freiherren von Belmont.',
      'Ringmauer, Tore und Marktrecht machen Ilanz zur ersten Stadt am Rhein, und in den Mauern gilt ein eigenes niederes Gericht. Doch die Stadt ist klein, und starke Herren sitzen rings auf ihren Burgen.',
      'Mache Ilanz zur ersten Stadt am Rhein – bis das ganze Oberland auf sie hört.',
    ],
  },
  trun: {
    title: 'Trun, im Frühjahr 1300',
    text: [
      'Im Talbecken von Trun, mitten in der Cadi, gehört das Land seit alters der Abtei Disentis; zusammen mit Sumvitg bildet Trun einen ihrer Höfe. Ringsum stehen Burgen wie Friberg an der Strasse nach Schlans und Ringgenberg.',
      'Schon vor über fünfhundert Jahren schenkte ein Bischof dem Kloster Leute aus Trun, und die Kirche St. Martin ist alt. Doch Lawinen, Rüfen und Hochwasser bedrohen das Dorf immer wieder.',
      'Bring Trun durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  vella: {
    title: 'Vella, im Frühjahr 1300',
    text: [
      'Auf einer Terrasse im mittleren Lugnez liegt Vella, und etwas tiefer in Pleif steht St. Vinzenz, die Kirche des ganzen Tals. Mehrere Herren teilen sich hier Rechte: die Freiherren von Belmont, die von Wildenberg und der Bischof mit seinen Meierhöfen.',
      'Die Talpfarrei ist gross, doch weiter hinten siedeln Walser, und Vals will sich von St. Vinzenz lösen. Vella liegt hoch, und die Winter sind lang.',
      'Mache Vella zum Herz des Lugnez, bevor es andere tun.',
    ],
  },
  splugen: {
    title: 'Splügen, im Frühjahr 1300',
    text: [
      'Im Rheinwald, wo sich die Wege zum Splügen und zum San Bernardino treffen, leben Romanen, die einst aus dem Schams kamen. Vor rund zehn Jahren sind vom Hinterrhein her Walser dazugekommen, die meisten aus dem Pomatt und vom Simplon.',
      'Die Freiherren von Vaz, die Herren des Tals, haben wohl deshalb westlich des Dorfes eine Burg gebaut. Zur Pfarrkirche ist es weit, und die Winter sind lang.',
      'Bring Romanen und Walser durch die Winter und mache Splügen zum Ort am Pass.',
    ],
  },
  andeer: {
    title: 'Andeer, im Frühjahr 1300',
    text: [
      'Am Hinterrhein im Schams, zwischen Viamala und Roflaschlucht, liegt das Strassendorf Andeer. Den grossen Hof hat der Bischof von Chur vor rund fünfzig Jahren den Freiherren von Vaz zu Lehen gegeben, und sie sind die Herren im Tal.',
      'Zur Messe geht man nach Zillis, denn Andeer gehört zur Pfarrei St. Martin. Wer durch die Viamala zum Splügen will, kommt hier vorbei.',
      'Bring Andeer durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  zillis: {
    title: 'Zillis, im Frühjahr 1300',
    text: [
      'Am Südende der Viamala, im Schams, steht die Kirche St. Martin, die Mutterkirche des ganzen Tals. Ihre Holzdecke ist Tafel an Tafel mit Bildern bemalt, seit mehr als anderthalb Jahrhunderten.',
      'Kirche und Höfe hat einst König Otto dem Bischof von Chur geschenkt, und der Bischof hat die Herrschaft im Tal den Freiherren von Vaz verliehen. Die Bauern leben von Vieh und Acker, und der Zehnt des ganzen Schams fliesst hierher.',
      'Mache Zillis zum Herz des Schams, bevor es andere tun.',
    ],
  },
  tiefencastel: {
    title: 'Tiefencastel, im Frühjahr 1300',
    text: [
      'Am Fuss von Albula- und Julierpass liegt Tiefencastel unter dem Kirchenhügel, auf dem einst ein römisches Kastell stand. Das Land gehört dem Bischof von Chur, der es den Freiherren von Vaz und anderen Vasallen zu Lehen gibt.',
      'An der Brücke wird Zoll erhoben, und wer zu den Pässen will, kommt vorbei. Die Kapelle St. Ambrosius ist uralt und erinnert an frühe Zeiten.',
      'Mache Tiefencastel zum Tor der Pässe, bevor es andere tun.',
    ],
  },
  lantsch: {
    title: 'Lenz, im Frühjahr 1300',
    text: [
      'Auf einer Terrasse über der Albula liegt Lenz, an der Strasse, die zu Septimer, Julier und Albula führt. Grundherren sind die Freiherren von Vaz, deren Burg Belfort Mittelpunkt ihrer Herrschaft ist.',
      'Schon vor Jahrhunderten zahlten hier zwei Herbergen ihren Zins an den König, und bei der Kirche St. Maria lag ein Königshof. Reisende kehren gern ein, doch auf dieser Höhe sind die Winter lang.',
      'Mache Lenz zur Raststation an der Oberen Strasse, bevor es andere tun.',
    ],
  },
  churwalden: {
    title: 'Churwalden, im Frühjahr 1300',
    text: [
      'Im Churwaldnertal, am Weg von Chur nach Süden, steht das Stift der Prämonstratenser, vor anderthalb Jahrhunderten gegründet. Die Freiherren von Vaz sind seine Vögte und grössten Wohltäter, und sie lassen sich hier begraben.',
      'Die Chorherren roden das Tal und legen neue Höfe an, und neben ihnen leben Chorfrauen. Wer hier wohnt, untersteht dem Gericht des Abtes, doch Wald und Winter machen die Arbeit schwer.',
      'Bring Churwalden durch die Winter und mache aus den Rodungen ein Dorf.',
    ],
  },
  savognin: {
    title: 'Savognin, im Frühjahr 1300',
    text: [
      'Im Oberhalbstein liegt Savognin, nicht weit von Riom. Lange gehörte der Hof dem Kloster St. Luzi in Chur, doch vor achtzehn Jahren ist er an den Bischof zurückgefallen, dessen Landvogt in Riom sitzt.',
      'Zur Kirche geht man nach Riom, denn eine eigene Pfarrei hat Savognin nicht. Der Landvogt ist nah, und er verlangt seinen Anteil.',
      'Bring Savognin durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  bivio: {
    title: 'Bivio, im Frühjahr 1300',
    text: [
      'Am Fuss von Julier und Septimer, zuoberst im Oberhalbstein, liegt Bivio, seit Jahrhunderten ein Rast- und Stapelplatz am Weg über die Pässe. Über den Septimer kamen Älpler und Siedler aus dem Bergell, und die meisten hier sprechen italienisch.',
      'Seit 1219 hat das Dorf einen eigenen Pfarrer. Ringsum stehen noch dichte Wälder, doch der Winter hier oben ist lang und hart.',
      'Bring Bivio durch die Winter und mache es zum Rastort der Säumer.',
    ],
  },
  berguen: {
    title: 'Bergün, im Frühjahr 1300',
    text: [
      'Im oberen Albulatal, an der Strasse zum Albulapass, liegt Bergün. Die Herrschaft der Greifensteiner ist an die Freiherren von Wildenberg übergegangen; ihr Amtssitz ist wohl der Wohnturm mitten im Dorf.',
      'Romanen haben den Wald hier erst spät gerodet, und die Mutterkirche St. Peter und Florin ist gut hundert Jahre alt. Das Tal ist hoch, und die Winter sind lang.',
      'Bring Bergün durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  sils: {
    title: 'Sils, im Frühjahr 1300',
    text: [
      'Am Ufer des Silsersees, im obersten Engadin, liegt Sils an der Route über Maloja und Julier, wo Reisende Rast machen. Landesherr im Oberengadin ist der Bischof von Chur.',
      'Die meisten Säumer nehmen den Septimer, und so bleibt Sils oft im Schatten. Doch der See gibt Fisch, und auf der Halbinsel Chastè liegen alte Mauern.',
      'Bring Sils durch die Winter und mache es zum Rastort am See.',
    ],
  },
  samedan: {
    title: 'Samedan, im Frühjahr 1300',
    text: [
      'Mitten im Oberengadin, am Inn, liegt Samedan, Sitz einer der drei alten Grosspfarreien des Tals. Landesherr ist der Bischof von Chur.',
      'Im oberen Dorfteil steht ein Wohnturm, und der romanische Kirchturm grüsst von weitem. Doch auf über 1700 Metern sind die Winter lang und hart.',
      'Bring Samedan durch die Winter und mache es zum Mittelpunkt des Engadins.',
    ],
  },
  pontresina: {
    title: 'Pontresina, im Frühjahr 1300',
    text: [
      'Am Eingang des Val Bernina, wo der Weg zum Berninapass ansteigt, liegt Pontresina. Das Dorf gehört zum Oberengadin, über das der Bischof von Chur herrscht.',
      'Über dem Weiler Giarsun steht ein Wohnturm, und im Val Minor graben Knappen nach Erz. Die Kirche St. Maria ist alt, doch die Pfarrei ist in Samedan.',
      'Bring Pontresina durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  zuoz: {
    title: 'Zuoz, im Frühjahr 1300',
    text: [
      'Am Hang über dem Inn liegt Zuoz, der Hauptort des Oberengadins. Vor gut hundertsechzig Jahren erwarb der Bischof von Chur hier den Grosshof der Grafen von Gamertingen samt der Kirche San Luzi.',
      'Seit 1244 stellt die Familie Planta aus Zuoz den Kanzler des Bischofs für das ganze Oberengadin, und ihr Einfluss wächst. Die Kirche wurde vor hundert Jahren neu gebaut.',
      'Mache Zuoz zum Hauptort des Engadins, bevor es andere tun.',
    ],
  },
  zernez: {
    title: 'Zernez, im Frühjahr 1300',
    text: [
      'Wo die Strasse vom Engadin zum Ofenpass abzweigt, liegt Zernez, ein Knoten der Wege. Viele Höfe gehören den Freiherren von Wildenberg, die im Unterengadin begütert sind.',
      'Im Dorf stehen ein Turm und mehrere Wohntürme. Rodungen haben dem Wald Wiesen abgerungen, doch ringsum ist noch viel Wald.',
      'Bring Zernez durch die Winter und mache es zum Knoten der Täler.',
    ],
  },
  ardez: {
    title: 'Ardez, im Frühjahr 1300',
    text: [
      'Links über dem Inn, im Unterengadin, liegt Ardez unter der Burg Steinsberg. Der Bischof von Chur hat sie vor bald hundert Jahren gekauft und zum Mittelpunkt seiner Herrschaft im Tal gemacht.',
      'Die Kirche St. Luzi gehört zur alten Burg, und ihre Pfarrei reicht weit über die Berge. Neben dem Bischof haben auch Tirol, die Vögte von Matsch und das Kloster Marienberg hier Rechte.',
      'Mache Ardez stark, bevor es andere tun.',
    ],
  },
  scuol: {
    title: 'Scuol, im Frühjahr 1300',
    text: [
      'Links des Inns, im Unterengadin, liegt das grosse Dorf Scuol. Die Herren von Tarasp gründeten hier einst ein Kloster, das längst nach Marienberg im Vinschgau gezogen ist.',
      'Die Kirche St. Georg untersteht nun dem Bischof von Chur. Doch auch die Grafen von Tirol, das Kloster Müstair und die Herren von Matsch haben hier Güter, und jeder will seinen Teil.',
      'Bring Scuol durch die Winter und mache es zum Mittelpunkt des Unterengadins.',
    ],
  },
  tarasp: {
    title: 'Tarasp, im Frühjahr 1300',
    text: [
      'Hoch auf ihrem Hügel rechts des Inns thront die Burg Tarasp, über zweihundert Jahre alt. Ihre Erbauer sind lange ausgestorben; seit einer Generation walten hier die Herren von Matsch als Vögte der Grafen von Tirol.',
      'Rund um den Burghügel liegen Höfe auf Land, das einst gerodet und trockengelegt wurde. Die Burg schützt, doch zur Kirche geht man hinüber nach Scuol.',
      'Mache Tarasp stark, bevor es andere tun.',
    ],
  },
  ramosch: {
    title: 'Ramosch, im Frühjahr 1300',
    text: [
      'Links des Inns im Unterengadin liegt Ramosch, wo der Weg aus dem Fimbertal das Inntal kreuzt. Über dem Dorf steht die Burg der Herren von Ramosch; vor einem halben Jahrhundert wurde sie erweitert, und eben erhält sie eine starke Schildmauer.',
      'Hier stand die erste Kirche des Engadins, und hier wirkte einst der heilige Florin, zu dessen Grab Pilger kommen. Kirche und Grosshof gehören dem Domkapitel von Chur.',
      'Mache Ramosch stark, bevor es andere tun.',
    ],
  },
  muestair: {
    title: 'Müstair, im Frühjahr 1300',
    text: [
      'Im Münstertal, nahe dem Vinschgau, steht das Kloster St. Johann, seit Karls des Grossen Zeiten. Heute leben hier Benediktinerinnen; das Kloster gehört dem Bischof von Chur, und die Herren von Matsch sind seine Vögte.',
      'Die Klosterkirche ist innen über und über bemalt, und schon feiern die Nonnen das neue Fronleichnamsfest. Auf dem Markt im Dorf wird vor allem graues Tuch verkauft.',
      'Bring Müstair durch die Winter und mache es zum Mittelpunkt des Münstertals.',
    ],
  },
  poschiavo: {
    title: 'Poschiavo, im Frühjahr 1300',
    text: [
      'Im weiten Becken des oberen Puschlavs, südlich des Berninas, liegt Poschiavo mit seiner Mutterkirche San Vittore. Die hohe Gerichtsbarkeit haben die Herren von Matsch-Venosta als Lehen des Bischofs von Chur; vor sechzehn Jahren liessen sie sich diese Rechte bestätigen.',
      'Für die niederen Händel setzt Como einen Podestà ein, und das Tal hat schon lange eigene Ordnungen. Man lebt von Acker und Vieh, doch zwei Herren reden mit.',
      'Mache Poschiavo zum Herz des Puschlavs, bevor es andere tun.',
    ],
  },
  vicosoprano: {
    title: 'Vicosoprano, im Frühjahr 1300',
    text: [
      'Im Bergell, an der Strasse nach Süden, liegt Vicosoprano, der Hauptort des Tals. Herr ist der Bischof von Chur; sein Vogt hält im runden Turm Gericht, wo auch der Strassenzoll erhoben wird.',
      'Hier sitzt die Port der Bergeller, die Säumer und Waren weiterführt, und Dienstleute des Bischofs wie die Castelmur wohnen im Dorf. Wer aus Italien kommt, muss hier Halt machen.',
      'Mache Vicosoprano zum Tor des Bergells, bevor es andere tun.',
    ],
  },
  soglio: {
    title: 'Soglio, im Frühjahr 1300',
    text: [
      'Auf einer Terrasse hoch über dem Bergell liegt Soglio, wo Wege über die Berge ins Avers und ins Val Madris führen. Das Dorf gehört zur Talgemeinde Bergell unter dem Bischof von Chur.',
      'In diesem Jahrhundert sind die Salis als Dienstleute des Bischofs hergezogen. Zur Pfarrkirche geht man hinunter nach Promontogno.',
      'Bring Soglio durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  mesocco: {
    title: 'Mesocco, im Frühjahr 1300',
    text: [
      'Zuoberst im Misox, am Weg zum San Bernardino, erhebt sich eine der grössten Burgen im Land. Sie ist der Sitz der Freiherren von Sax-Misox, die seit über hundert Jahren die Herren des Tals sind.',
      'Am Fuss der Burg steht die Kirche Santa Maria, im Dorf die Pfarrkirche St. Peter und Paul. Doch die Sax haben ihre Güter unter mehrere Linien verteilt, und nicht alle ziehen am selben Strick.',
      'Mache Mesocco stark, bevor es andere tun.',
    ],
  },
  'roveredo-gr': {
    title: 'Roveredo, im Frühjahr 1300',
    text: [
      'Im unteren Misox liegt Roveredo, eine Nachbarschaft im Hochgericht Misox. Seit langem haben die Freiherren von Sax den Ort zu Lehen, und sie haben hier einen Sitz.',
      'Die Kirche San Giulio gehört zum Stift San Vittore. Hier unten ist es wärmer als oben im Tal, und der Weg nach Süden ist nicht weit.',
      'Bring Roveredo voran und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  cazis: {
    title: 'Cazis, im Frühjahr 1300',
    text: [
      'Westlich des Hinterrheins steht das Frauenstift Cazis, das älteste im Bistum Chur. Es ist ein Eigenkloster des Bischofs und der grösste Grundbesitzer im Tal; Landesherren sind die Freiherren von Vaz.',
      'Fünf grosse Höfe in Cazis und am Heinzenberg gehören den Chorfrauen, dazu Güter bis ins Safiental. Doch das Stift hat keine eigene Immunität, und sein Vogt ist ein Amtmann des Bischofs.',
      'Bring Cazis durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  haldenstein: {
    title: 'Haldenstein, im Frühjahr 1300',
    text: [
      'Am linken Rheinufer nördlich von Chur, am Fuss des Calanda, liegt Haldenstein unter seiner Burg. Hier sitzen die Ritter von Haldenstein, Dienstleute des Bischofs; vor achtzehn Jahren fiel ihnen auch die Herrschaft der Lichtensteiner zu.',
      'Doch die Ritter stehen zwischen dem Bischof und den Freiherren von Vaz. Erst im letzten Jahr gab es Streit, weil die Burg ohne Erlaubnis ausgebaut worden war.',
      'Mache Haldenstein stark, bevor es andere tun.',
    ],
  },
  // --- Waadt ---
  lausanne: {
    title: 'Lausanne, im Frühjahr 1300',
    text: [
      'Auf dem Hügel der Cité über dem Genfersee steht die Kathedrale, vor fünfundzwanzig Jahren in Gegenwart König Rudolfs und des Papstes geweiht. Stadtherr ist der Bischof, ein Fürst des Reiches mit Markt, Zoll und Münze.',
      'Unten in Bourg, Palud, Pont und Saint-Laurent wollen die Bürger eigene Rechte, doch Bischof Wilhelm von Champvent hält sie kurz. Zugleich liegt er mit Ludwig von Savoyen im Streit.',
      'Mache Lausanne zum Herz der Waadt – bis alle Orte zwischen Jura und See auf die Stadt hören.',
    ],
  },
  moudon: {
    title: 'Moudon, im Frühjahr 1300',
    text: [
      'Im Tal der Broye wacht der grosse Burgturm der Zähringer über dem Städtchen. Seit 1219 gehört Moudon den Savoyern, heute Ludwig, dem Herrn der Waadt; der Bischof von Lausanne bleibt Lehensherr.',
      'Rund dreihundert Feuerstätten zählt der Ort an zwei alten Wegen, und sein junges Stadtrecht nehmen andere Städte zum Vorbild. An der Kirche Saint-Etienne wird gebaut. Doch Bischof und Savoyer belauern einander.',
      'Mache Moudon zum Mittelpunkt der Waadt, bevor es andere tun.',
    ],
  },
  'chateau-doex': {
    title: 'Château-d\'Oex, im Frühjahr 1300',
    text: [
      'Im oberen Saanetal, im Land, das man Ogo nennt, gebieten seit langem die Grafen von Greyerz. Auf dem Hügel La Motte steht ihre Burg, und mit Rossinière bildet der Ort eine Kastlanei.',
      'Die Kirche Saint-Donat untersteht dem Priorat Rougemont. Auf gerodetem Land wachsen Gerste, Heu und Hanf, aus der Milch wird Käse. Doch die Winter im Bergtal sind lang.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm die Grafen zutrauen.',
    ],
  },
  yverdon: {
    title: 'Yverdon, im Frühjahr 1300',
    text: [
      'Am Westende des Neuenburgersees, wo die Zihl in den See mündet, hat Peter II. von Savoyen vor vierzig Jahren Burg und Stadt angelegt. Heute gehört Yverdon zur Herrschaft Ludwigs von Savoyen, des Herrn der Waadt.',
      'Das viereckige Schloss schützt Markt und Mauern, am neuen Kanal drehen sich Mühlen, und Schiffer fahren auf der Zihl. Ringsum aber liegt eine sumpfige Ebene.',
      'Mache Yverdon zum Hafen der Waadt, bevor es andere tun.',
    ],
  },
  payerne: {
    title: 'Payerne, im Frühjahr 1300',
    text: [
      'Im Broyetal steht das reiche Kloster, das Königin Bertha beschenkte und in dem sie begraben liegt; seit langem ist es ein Priorat von Cluny. Der Prior ist Herr des Ortes, die Schutzvogtei hält seit 1282 das Reich.',
      'In der grossen Abteikirche wurde einst Konrad II. zum König von Burgund gekrönt. Nun wollen die Bürger einen eigenen Rat und ein eigenes Siegel, und der Prior sieht es ungern.',
      'Mache Payerne stark – bis alle Orte an der Broye auf dich hören.',
    ],
  },
  avenches: {
    title: 'Avenches, im Frühjahr 1300',
    text: [
      'Neben den Trümmern des römischen Aventicum liegt das Städtchen, das Bischof Burkhard vor über zweihundert Jahren hierher verlegt und ummauert hat. Herr ist der Bischof von Lausanne, für ihn walten Meier und Kastlan.',
      'Eben lässt der Bischof den alten Bergfried zur Burg ausbauen. Die Bürger haben verbriefte Rechte und dürfen ihre Bündnisse selbst wählen; mit Freiburg sind sie schon verbunden.',
      'Mache Avenches wieder gross, wie einst die Römerstadt.',
    ],
  },
  morges: {
    title: 'Morges, im Frühjahr 1300',
    text: [
      'Am Genfersee hat Ludwig von Savoyen vor vierzehn Jahren auf einer Weide, wo einst der Galgen stand, eine neue Stadt angelegt. Der Bischof, das Kloster Romainmôtier und die Herren von Vufflens sahen es ungern.',
      'Die Burg mit vier runden Ecktürmen wacht über Marktplatz und breite Gassen für die Jahrmärkte. In der Bucht legen Schiffe an, und Waren wechseln hier vom Wasser auf den Landweg.',
      'Mache Morges zur ersten Stadt am See, bevor es andere tun.',
    ],
  },
  nyon: {
    title: 'Nyon, im Frühjahr 1300',
    text: [
      'Wo einst die Römer ihre Kolonie bauten, gebietet heute Ludwig von Savoyen. Vor sieben Jahren hat er die Stadt mit seinem Bruder, Graf Amadeus, zu Land und zu Wasser belagert und den Herren von Prangins genommen.',
      'Seither baut er Nyon zum Mittelpunkt seiner Herrschaft aus: Er erneuert die Burg, lässt Münzen prägen und hat den Franziskanern ein Kloster gestiftet. Nyon zählt zu den guten Städten der Waadt.',
      'Mache Nyon zum Herz der Côte – bis alle Orte zwischen Jura und See auf dich hören.',
    ],
  },
  coppet: {
    title: 'Coppet, im Frühjahr 1300',
    text: [
      'Am Seeufer, an der Strasse von Lausanne nach Genf, haben die Herren von Thoire und Villars einen Marktort mit Burg angelegt. Das Gut dafür haben sie vor knapp dreissig Jahren von Savoyen erworben.',
      'Die junge Siedlung gehört zur Pfarrei Commugny, eine Kapelle Notre-Dame hat sie schon. Gleich nebenan beginnt das Land von Gex.',
      'Mache aus dem kleinen Marktort am See mehr, als ihm irgendwer zutraut.',
    ],
  },
  vevey: {
    title: 'Vevey, im Frühjahr 1300',
    text: [
      'Am Genfersee wachsen mehrere befestigte Flecken zu einer Stadt zusammen. Die Oberhoheit haben die Savoyer; Kastvögte sind die Herren von Blonay, Meier die Herren von Oron, und beide haben eigene Quartiere gegründet.',
      'An der Brücke über die Veveyse nimmt das Spital des Grossen St. Bernhard Reisende auf, und die Kirche Saint-Martin ist Sitz eines Dekanats. Eine gemeinsame Mauer aber fehlt noch.',
      'Mache Vevey zu einer Stadt aus einem Guss, bevor es andere tun.',
    ],
  },
  chillon: {
    title: 'Chillon, im Frühjahr 1300',
    text: [
      'Auf einem Kalkfelsen im Genfersee, an der Strasse nach Italien, steht die Wasserburg der Grafen von Savoyen. Hier wohnt der Landvogt des Chablais und verwaltet die Kastlanei; bisweilen hält auch der Graf hier Hof.',
      'Drei Türme wurden vor einer Generation erhöht, und die Keller dienen als Speicher. Markt und Zoll aber sind längst ins nahe Villeneuve gezogen, denn um die Burg ist kaum Platz.',
      'Mache aus der Burg am See den Schlüssel des Landes.',
    ],
  },
  'villeneuve-vd': {
    title: 'Villeneuve, im Frühjahr 1300',
    text: [
      'Östlich von Chillon hat Graf Thomas von Savoyen vor bald neunzig Jahren eine neue Stadt gegründet. Sie übernahm Markt und Zoll der Burg und führt ihre Rechnungen seit siebzehn Jahren schriftlich.',
      'Hier zieht die Strasse von Frankreich über den Grossen St. Bernhard nach Italien vorbei, und im Hafen müssen die Waren umgeladen werden. Fast tausend Menschen leben hier, das Spital nimmt Pilger und Kranke auf.',
      'Mache Villeneuve zum Tor nach Italien – bis alle Orte am See auf dich hören.',
    ],
  },
  aigle: {
    title: 'Aigle, im Frühjahr 1300',
    text: [
      'Unter zwei Burgen, der alten der Herren von Aigle und der jüngeren der Saillon, liegt der Flecken um die Kirche Saint-Jacques. Graf Thomas von Savoyen hat ihn 1231 zum Marktort erhoben; heute waltet der Landvogt des Chablais.',
      'Seit zwölf Jahren dürfen die Leute vier Prokuratoren wählen. Die Kapelle Saint-Pierre gehört dem Hospiz auf dem Grossen St. Bernhard, und um ein Priorat wächst ein eigener Ortsteil.',
      'Mache Aigle zum ersten Ort im Chablais, bevor es andere tun.',
    ],
  },
  bex: {
    title: 'Bex, im Frühjahr 1300',
    text: [
      'Am Avançon, wo das Land bis an die Rhone reicht, liegt Bex. Vor dreihundert Jahren kam es mit der Grafschaft Wallis an den Bischof von Sitten; seither ist die Herrschaft mehrfach geteilt worden.',
      'Schon vor über siebenhundert Jahren schlugen hier die Franken die Langobarden. Die Kirche Saint-Clément ist alt, und oben im Gebirge liegen Wälder und Alpweiden.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  ollon: {
    title: 'Ollon, im Frühjahr 1300',
    text: [
      'Im Chablais liegt Ollon, einst Gut der Abtei Saint-Maurice. Das Viztum halten die Herren de la Tour, als Lehensleute der Abtei, des Bischofs von Sitten und Savoyens, und die Savoyer greifen immer weiter aus.',
      'Dazu gehören die Burg La Roche und die Kirche Saint-Victor. Gut zweihundert Feuerstätten zählt die Pfarrei, in Chalex pflegt ein Siechenhaus die Kranken.',
      'Mache Ollon stark, bevor es die Savoyer tun.',
    ],
  },
  grandson: {
    title: 'Grandson, im Frühjahr 1300',
    text: [
      'Am Nordufer des Neuenburgersees erhebt sich die Burg der Herren von Grandson, eines der ältesten Geschlechter der Waadt. Ihr Herr Otto dient seit langem dem König von England und führte bei Akkon die englischen Kreuzfahrer.',
      'Er lässt die Burg ausbauen und hat den Franziskanern ein Kloster erlaubt; das Priorat erhält einen grösseren Chor. Mauern schützen das Städtchen, nur zum See hin ist es offen.',
      'Mache Grandson zur ersten Stadt am See, solange der Herr in der Ferne weilt.',
    ],
  },
  orbe: {
    title: 'Orbe, im Frühjahr 1300',
    text: [
      'An der Orbe, am alten Weg zum Jougnepass, hatten einst die burgundischen Könige eine Pfalz. Heute gebieten hier die Herren von Montfaucon; ihr Städtchen ist eine burgundische Insel zwischen Savoyen und dem Bistum.',
      'Der runde Bergfried der Burg überwacht die Strasse nach Lausanne. Eine hölzerne Brücke führt über den Fluss, und nahebei liegen die Mosaiken eines römischen Gutshofs.',
      'Mache Orbe stark, bevor es andere tun.',
    ],
  },
  romainmotier: {
    title: 'Romainmôtier, im Frühjahr 1300',
    text: [
      'In einem stillen Tal am Fuss des Juras liegt eines der ältesten Klöster des Landes, seit bald vierhundert Jahren ein Priorat von Cluny. Der Prior ist Herr über zwölf Dörfer, die man La Pôté nennt.',
      'Die grosse Kirche liess Abt Odilo nach dem Vorbild von Cluny bauen. Seit 1266 sind die Leute persönlich frei, schulden dem Prior aber Treue. Der Kastlan von Les Clées hat ein Auge auf das Kloster.',
      'Bring das Klosterdorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  'la-sarraz': {
    title: 'La Sarraz, im Frühjahr 1300',
    text: [
      'Auf dem Höhenrücken des Mormont steht der Turm, den die Herren von Grandson vor zweihundertfünfzig Jahren auf Klosterland bauten. Heute gebieten hier die Herren von Montferrand-La Sarraz.',
      'Unter dem Turm drängt sich ein befestigtes Städtchen mit verbrieften Freiheiten. Venoge und Nozon treiben Mühlen und Schmieden. Eine eigene Kirche fehlt, man geht nach Orny.',
      'Mache aus dem Städtchen am Mormont mehr, als ihm irgendwer zutraut.',
    ],
  },
  cossonay: {
    title: 'Cossonay, im Frühjahr 1300',
    text: [
      'Auf einem Plateau hoch über der Venoge liegt die befestigte Stadt der Herren von Cossonay, eines alten Adelsgeschlechts. Zwei Mauerringe schützen den Ort, die Burg steht an seinem Ostende.',
      'Die Kirche St. Peter und Paul gehört seit 1096 zu Romainmôtier, daneben leben einige Benediktiner. Unten am Fluss drehen sich Mühlen. Die Bürger haben ein Stadtrecht und einige Freiheiten.',
      'Mache Cossonay stark, bevor es andere tun.',
    ],
  },
  echallens: {
    title: 'Echallens, im Frühjahr 1300',
    text: [
      'Am Talent, an der Strasse von Lausanne nach Yverdon, steht etwas abseits des Dorfes eine Burg mit drei Türmen. Herren sind die von Montfaucon, die hier einen Kastlan und einen Steuereinnehmer halten.',
      'Der Ort ist klein und wächst nur langsam, eine eigene Pfarrei hat er aber schon. Die Savoyer schauen begehrlich herüber.',
      'Bring das Dorf voran und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  lucens: {
    title: 'Lucens, im Frühjahr 1300',
    text: [
      'Über dem Broyetal steht die Burg des Bischofs von Lausanne. Sie überwacht den wichtigen Durchgang im Tal und die vielen bischöflichen Güter ringsum.',
      'Bischof Wilhelm von Champvent hat sie wohl zu seinem Sitz ausgebaut. Das Dorf wächst auf Kosten des Nachbarorts Curtilles, zu dessen Pfarrei es noch gehört.',
      'Mache aus dem Dorf unter der Bischofsburg mehr, als ihm irgendwer zutraut.',
    ],
  },
  oron: {
    title: 'Oron, im Frühjahr 1300',
    text: [
      'Am rechten Ufer der Broye steht die Burg der Herren von Oron, erst in diesem Jahrhundert erbaut. Ihre Herrschaft umfasst Oron-la-Ville und mehrere Dörfer ringsum.',
      'Die Herren sind zugleich Meier in Vevey und haben dort einen eigenen Flecken gegründet. Doch ihre Herrschaft ist klein, und mächtige Nachbarn umgeben sie.',
      'Mache Oron stark, bevor es andere tun.',
    ],
  },
  cudrefin: {
    title: 'Cudrefin, im Frühjahr 1300',
    text: [
      'Am Neuenburgersee liegt das junge Städtchen Cudrefin, ein seltenes Viereck mit Graben und zwei Türmen. Peter II. von Savoyen kaufte den Ort einst vom Bischof von Sitten.',
      'Gegründet wurde es vor rund fünfzig Jahren; eine eigene Kirche hat es nicht, man geht nach Montet. Schon strecken die Herren von Grandson die Hand danach aus.',
      'Mache aus dem kleinen Städtchen am See mehr, als ihm irgendwer zutraut.',
    ],
  },
  lutry: {
    title: 'Lutry, im Frühjahr 1300',
    text: [
      'Am Genfersee liegt Lutry, seit über zweihundert Jahren Besitz des Bischofs von Lausanne. Um das Benediktinerpriorat St. Martin ist ein ummauertes Städtchen gewachsen, der Bischofsturm wacht darüber.',
      'Die Mönche haben rund um den Ort Reben gepflanzt, und oben in den Monts wird gerodet. Doch Bischof, Priorat und Mutterabtei Savigny streiten seit jeher um die Rechte.',
      'Mache Lutry zum ersten Ort im Lavaux, bevor es andere tun.',
    ],
  },
  cully: {
    title: 'Cully, im Frühjahr 1300',
    text: [
      'Am Seeufer im Lavaux liegt Cully, das ein König von Burgund einst der Kirche von Besançon schenkte. Seit gut fünfzig Jahren gehört es dem Bischof von Lausanne.',
      'Ringsum haben Zisterzienser die steilen Hänge zu Terrassen für den Wein gemacht. Eine eigene Kirche fehlt, man geht nach Villette, und die Herren von Lutry halten das Meieramt.',
      'Bring das Winzerdorf voran und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  'st-saphorin': {
    title: 'Saint-Saphorin, im Frühjahr 1300',
    text: [
      'Auf einem Felsen am Seeufer steht die Burg Glérolles, deren Name auch für das Dorf gilt. Sie gehört den Herren von Palézieux, das Land ringsum aber dem Bischof von Lausanne.',
      'Die Kirche ist Mutterpfarrei für die Weiler an den steilen Hängen, die Zisterzienser zu Rebterrassen gemacht haben. Der Bischof hätte die Burg gern für sich.',
      'Mache Saint-Saphorin zum Stolz des Lavaux.',
    ],
  },
  blonay: {
    title: 'Blonay, im Frühjahr 1300',
    text: [
      'Wo der Weg durchs Tal der Veveyse führt, steht das Stammschloss der Herren von Blonay. Ihre Herrschaft reicht bis nach Vevey, wo sie als Kastvögte der Savoyer Recht sprechen.',
      'Vor zwanzig Jahren haben sie bei Vevey einen eigenen Flecken angelegt. Die Kirche steht in La Chiésaz, und das Land steigt bis zu den Pléiades hinauf.',
      'Mache Blonay stark, bevor es andere tun.',
    ],
  },
  'la-tour-de-peilz': {
    title: 'La Tour-de-Peilz, im Frühjahr 1300',
    text: [
      'An der Strasse zum Grossen St. Bernhard, gleich neben Vevey, hat Graf Philipp von Savoyen vor achtzehn Jahren eine neue Stadt mit Freiheiten gegründet. Sie liegt an der Grenze zum Land des Bischofs von Lausanne.',
      'Ein Kastlan sitzt in der vergrösserten Burg, und seit 1288 ersetzt eine Steinmauer den Holzzaun. Wochenmarkt und zwei Jahrmärkte bringen Leben, doch eine eigene Kirche fehlt noch.',
      'Mache La Tour-de-Peilz grösser als die Nachbarn, bevor es andere tun.',
    ],
  },
  'st-prex': {
    title: 'Saint-Prex, im Frühjahr 1300',
    text: [
      'Am Seeufer liegt Saint-Prex, wohin das Domkapitel von Lausanne das alte Dorf vor zwei Menschenaltern verlegt und befestigt hat. Der heilige Bischof Prothasius soll hier begraben sein.',
      'Schloss und Hafen gehören dazu, und seit 1223 hat der Ort ein Marktrecht. Doch nebenan wächst die savoyische Stadt Morges.',
      'Mache Saint-Prex stark, bevor es Morges tut.',
    ],
  },
  aubonne: {
    title: 'Aubonne, im Frühjahr 1300',
    text: [
      'Über der Schlucht der Aubonne wacht die Burg über den Übergang der alten Strasse. Die Herrschaft teilen sich zwei Linien der Herren von Aubonne, und seit 1255 haben die Savoyer die Hand im Spiel.',
      'Das ummauerte Städtchen hat verbriefte Bürgerrechte und einen Wochenmarkt. Die Pfarrkirche steht draussen in Trévelin, eine Kapelle in der Stadt fehlt noch.',
      'Mache Aubonne stark, bevor es andere tun.',
    ],
  },
  bonmont: {
    title: 'Bonmont, im Frühjahr 1300',
    text: [
      'Am Südfuss des Juras liegt die Zisterzienserabtei Bonmont, eine Tochter von Clairvaux. Kurz nach einem Besuch Bernhards von Clairvaux traten die Mönche dem Orden der Zisterzienser bei.',
      'Ihre schlichte Kirche ist längst vollendet, und Schenkungen haben das Kloster unter savoyischem Schutz reich gemacht. Äcker und Reben besitzt es vom Jura bis zur Côte, von Nyon bis Aubonne.',
      'Mache aus Bonmont mehr als ein stilles Kloster – bis die ganze Côte auf dich hört.',
    ],
  },
  'l-abbaye': {
    title: 'L\'Abbaye, im Frühjahr 1300',
    text: [
      'Am Lac de Joux im Jura haben Prämonstratenser vor gut hundertsiebzig Jahren ihre Abtei gegründet, mit Hilfe der Herren von Grandson-La Sarraz. Diese sind bis heute ihre Schirmherren.',
      'Von hier aus wurden Bellelay, Humilimont und Fontaine-André besiedelt. Mit den Mönchen von Le Lieu hat man sich nach langem Streit geeinigt. Die Winter im Hochtal sind lang.',
      'Bring das Klosterdorf durch die langen Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  vallorbe: {
    title: 'Vallorbe, im Frühjahr 1300',
    text: [
      'Lange blieb das Tal an der jungen Orbe unbewohnt, abseits der Strasse über den Jougnepass. Erst Leute aus Romainmôtier haben es besiedelt; das Kloster ist Herr, ein Meier spricht Recht.',
      'Vor fünfzehn Jahren liess das Kloster nahe der Orbequelle eine Sägerei und die erste Eisenhütte bauen. Das kleine Priorat ist so arm, dass der Prior nicht hier wohnt.',
      'Bring das Juradorf voran und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  'sainte-croix': {
    title: 'Sainte-Croix, im Frühjahr 1300',
    text: [
      'Hoch im Jura, nahe der Schlucht der Covatanne, roden Siedler seit dem 12. Jahrhundert den Wald. Das Land gehört den Herren von Champvent, einem Zweig der Grandson.',
      'Zwei Mühlen klappern hier schon lange. Jenseits der Berge sitzen die Grafen von Chalon, und bald wird man eine Burg zum Schutz brauchen. Die Winter sind lang.',
      'Bring das Bergdorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  baulmes: {
    title: 'Baulmes, im Frühjahr 1300',
    text: [
      'Auf dem Schwemmkegel der Baumine am Fuss des Juras steht eines der ältesten Klöster des Landes, von Herzog Chramnelenus gestiftet. Heute ist es ein Priorat von Payerne, und Cluny hat eben die Vereinigung beschlossen.',
      'Die Leute am Klosterfuss sind meist frei oder freigelassen. Unter den Felsen nördlich des Dorfes haben schon vor Jahrtausenden Menschen gehaust.',
      'Bring das Dorf voran und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  champvent: {
    title: 'Champvent, im Frühjahr 1300',
    text: [
      'Südlich des Neuenburgersees steht die Burg der Herren von Champvent, eines Zweigs der Grandson. Pierre de Champvent hat sie ausgebaut; er diente lange dem König von England.',
      'Sein Bruder Wilhelm ist Bischof von Lausanne, und der Familie gehören auch Sainte-Croix und Bullet. Die alte Kirche Notre-Dame ist Mutterkirche für mehrere Dörfer.',
      'Mache Champvent stark, bevor es andere tun.',
    ],
  },
  rougemont: {
    title: 'Rougemont, im Frühjahr 1300',
    text: [
      'Im Tal der Saane, unter der Burg Vanel, ist das Dorf um ein Priorat gewachsen, das seit gut zweihundert Jahren besteht. Die Grafen von Greyerz und der Prior teilen sich die Herrschaft.',
      'Die Kirche Saint-Nicolas ist zugleich Pfarrkirche. An den Hängen und in den Seitentälern halten die Bauern Vieh und machen Käse, doch die Winter sind lang.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm die Grafen zutrauen.',
    ],
  },
  // --- Wallis ---
  sitten: {
    title: 'Sitten, im Frühjahr 1300',
    text: [
      'Am Fuss der Hügel Valeria und Tourbillon liegt Sitten an der Sionne. Seit 999 ist der Bischof Graf des Wallis; Bischof Boniface de Challant herrscht hier mit Meier, Viztum und Weibel.',
      'Auf der Strasse vom Simplon in die Champagne ziehen Händler durch die Stadt, Markt und Sust bringen Geld. Doch die Grafen von Savoyen drängen ins mittlere Wallis, und der Adel ist unruhig.',
      'Mache Sitten zum Herz des Landes – bis alle Orte vom Genfersee bis zur Furka auf die Stadt hören.',
    ],
  },
  'st-maurice': {
    title: 'Saint-Maurice, im Frühjahr 1300',
    text: [
      'Am Fuss eines Felsens, wo die Rhone durch eine enge Klus fliesst, liegt das alte Agaune. Das Städtchen gehört den Grafen von Savoyen, deren Kastlan eben hierher gezogen ist; über den Bezirk der Abtei gebietet der Abt.',
      'Seit Jahrhunderten verehren Pilger hier den heiligen Mauritius, und die Chorherren hüten kostbare Schreine. Über die Brücke, die erste oberhalb des Genfersees, führt der Weg zu den Pässen nach Italien.',
      'Mache Saint-Maurice stark, bevor es andere tun.',
    ],
  },
  zermatt: {
    title: 'Zermatt, im Frühjahr 1300',
    text: [
      'Zuhinterst im Mattertal liegen die Weiler von Pratobornum, wie die Schreiber den Ort nennen. Das Tal gehört zum Tafelgut des Bischofs von Sitten, doch adlige Lehensleute wie die Blandrate und die vom Turn halten hier die Rechte.',
      'Seit kurzem hat Zermatt einen eigenen Pfarrer. Über den Theodulpass treiben die Leute Vieh nach Italien, um Salz kaufen zu können; die Herren aber sind viele und weit weg.',
      'Bring das Dorf unter den hohen Bergen durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  brig: {
    title: 'Brig, im Frühjahr 1300',
    text: [
      'Zwischen den Brücken über Rhone und Saltina wächst Brig um einen alten Turm. Der Ort gehört dem Bischof von Sitten und zur grossen Pfarrei Naters; hier lebt das Geschlecht de Briga.',
      'Seit fünfzig Jahren steht eine Sust, in der die Säumer Waren vom Simplon lagern und verzollen; Sust und Zoll vergibt der Bischof als Lehen. Bald soll auch ein Spital entstehen.',
      'Mache Brig zum Tor am Simplon – bis alle Orte ringsum auf dich hören.',
    ],
  },
  naters: {
    title: 'Naters, im Frühjahr 1300',
    text: [
      'Am rechten Rhoneufer, auf dem Schwemmland des Kelchbachs, liegt Naters, der alte Hof des Bischofs von Sitten. Hier sitzen sein Meier aus der Familie Manegoldi und sein Viztum in einem festen Turm.',
      'Die Kirche St. Mauritius ist Mutter einer Pfarrei, die fast das ganze Land um Brig umfasst. Doch Meier und Viztum vererben ihre Ämter in den Familien weiter.',
      'Mache Naters zum Mittelpunkt des Landes um Brig.',
    ],
  },
  visp: {
    title: 'Visp, im Frühjahr 1300',
    text: [
      'Links der Rhone, am Eingang des Vispertals, liegt Visp. Das Meieramt halten seit 1248 die Grafen von Blandrate aus Oberitalien, als Lehensleute des Bischofs von Sitten.',
      'Vor vierzig Jahren hat Peter vom Turn Dorf, Kirche und Hübschburg verwüstet, doch die Kirche Unserer Lieben Frau steht wieder. Visp ist ein Marktort, und über den Monte Moro ziehen Säumer nach Italien.',
      'Mache Visp stark, bevor es andere tun.',
    ],
  },
  leuk: {
    title: 'Leuk, im Frühjahr 1300',
    text: [
      'Hoch über der Rhone, zwischen Dalaschlucht und Feschelbach, liegt Leuk in seinen Rebbergen. Der Ort gehört zum Tisch des Bischofs von Sitten; Meier und Viztum wohnen im Bischofsschloss und im Viztumsturm.',
      'Vor vier Jahren haben bischofstreue Landleute bei Leuk den aufständischen Adel geschlagen, der Hilfe aus dem Berner Oberland hatte. Bald soll hier eine Sust für die Händler zwischen Italien und der Champagne entstehen.',
      'Mache Leuk stark, bevor es andere tun.',
    ],
  },
  siders: {
    title: 'Siders, im Frühjahr 1300',
    text: [
      'Am rechten Ufer der Rhone erheben sich bei Siders mehrere Hügel; auf jedem steht eine Burg, in der Viztume und Meier wohnen und das Volk Zuflucht findet. Herr ist der Bischof von Sitten, der seit 1293 Kastlane einsetzt.',
      'Auf dem Hügel Gerunden steht die uralte Pfarrkirche Saint-Martin. Die Bauern nutzen Wald und Weiden als Genossen der Contrée, und noch stehen die Burgen auf ihren Hügeln.',
      'Mache Siders stark, bevor es andere tun.',
    ],
  },
  raron: {
    title: 'Raron, im Frühjahr 1300',
    text: [
      'Am Eingang des Bietschtals, westlich von Visp, wacht auf dem Burghügel der Wohnturm der Herren von Raron. Sie tragen das Vizedominat als Lehen des Bischofs von Sitten; daneben steht ein Meierturm.',
      'Das Geschlecht stammt aus dem Simmental und hat dem Land schon einen Bischof gegeben. Eben ist die Kirche von Raron wohl zur Pfarrkirche geworden, doch die Linie im Stammturm droht bald auszusterben.',
      'Mache Raron stark, bevor es andere tun.',
    ],
  },
  niedergesteln: {
    title: 'Niedergesteln, im Frühjahr 1300',
    text: [
      'Am Nordrand des Rhonetals lehnt sich das Dorf an einen Felsen, auf dem die Burg mit dem Rundturm steht. Hier herrschen die Freiherren vom Turn als Lehensleute des Bischofs; Peter vom Turn nennt sich Freiherr von Niedergesteln.',
      'Peter hat den Adel gegen Bischof Boniface aufgewiegelt, wurde 1296 bei Leuk geschlagen und hat sich eben versöhnt. Von hier aus gebietet er auch über das Lötschental.',
      'Mache Niedergesteln stark, bevor es andere tun.',
    ],
  },
  ernen: {
    title: 'Ernen, im Frühjahr 1300',
    text: [
      'Auf einer Moränenterrasse über der Rhone liegt Ernen, in alten Urkunden Aragnon. Hier sitzt der Meier, unter dem das Goms steht; Landesherr ist der Bischof von Sitten.',
      'Die Kirche steht an der Stelle einer alten dreischiffigen Basilika. Neben Münster ist sie die zweite grosse Pfarrei des Goms.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  'muenster-vs': {
    title: 'Münster, im Frühjahr 1300',
    text: [
      'Am Eingang des Minstigertals liegt Münster, das man auch Goms nennt. Die Bauern gehören zum Tafelgut des Bischofs von Sitten und zahlen auch fremden Adligen Abgaben.',
      'Unter einem alten Turm steht die Mutterkirche des oberen Goms; ihre Pfarrei reicht talab bis Selkingen. Weiter oben im Tal hat ein Bischof vor bald neunzig Jahren die Zähringer abgewehrt.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  moerel: {
    title: 'Mörel, im Frühjahr 1300',
    text: [
      'Am rechten Ufer der Rhone liegt Mörel auf dem Schuttkegel eines Wildbachs. Die alte Grafschaft hat der Bischof von Sitten den Herren von Mörel abgekauft, und eben setzt Bischof Boniface hier einen Meier ein.',
      'Vor vierzig Jahren liess Peter von Savoyen die Burgen der Herren von Mörel brechen. Für Mörel muss der Bischof noch immer dem Grafen von Savoyen huldigen.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  saas: {
    title: 'Saas, im Frühjahr 1300',
    text: [
      'Hinter Stalden öffnet sich das Saastal; vier Orte südlich des Martiswalds bilden die Grossgemeinde Saas. Sie gehört zum Meiertum Visp, das die Grafen von Blandrate halten.',
      'Vor neun Jahren haben die Saaser mit den Leuten jenseits der Berge den Frieden vom Monte Rosa geschlossen, damit der Handel sicher ist. Nun kaufen sie den Blandrate Alpen und Rechte ab.',
      'Bring das Tal durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  'st-niklaus': {
    title: 'St. Niklaus, im Frühjahr 1300',
    text: [
      'Im Mattertal, am Weg von Visp nach Zermatt, steht die Kirche des heiligen Nikolaus von Chouson. Das Vizedominat ist ein Lehen des Bischofs von Sitten; die Grafen von Blandrate und die Herren vom Turn halten hier Rechte.',
      'Die Leute leben von Vieh und Acker und versorgen sich selbst. Die Pfarrei reicht weit, doch Zermatt hat sich eben gelöst.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  kippel: {
    title: 'Kippel, im Frühjahr 1300',
    text: [
      'Im oberen Lötschental, dem grössten bewohnten Seitental nördlich der Rhone, steht Kippel um seine Talkirche. Das Tal gehört den Freiherren vom Turn, deren Burg in Niedergesteln am Talausgang liegt.',
      'Seit Gyrold vom Turn die Kirche der Abtei Abondance schenkte, heisst der Pfarrer hier Prior. Die vom Turn schicken Lötscher als Siedler auf ihre Güter im Berner Oberland.',
      'Mache aus dem Dorf im Lötschental mehr, als ihm irgendwer zutraut.',
    ],
  },
  leukerbad: {
    title: 'Leukerbad, im Frühjahr 1300',
    text: [
      'Hoch über Leuk, in einem Talkessel unter der Felswand der Gemmi, liegt Boez. Der Ort gehört wie Leuk dem Bischof von Sitten und hat noch nicht einmal eine eigene Kirche.',
      'Warme Quellen sprudeln hier aus dem Boden; die Thermen werden schon 1229 genannt. Am Fuss des Gemmipasses beginnt der Weg nach Norden.',
      'Mache die warmen Quellen bekannt – und das Dorf zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  anniviers: {
    title: 'Anniviers, im Frühjahr 1300',
    text: [
      'Bei Siders öffnet sich nach Süden das Eifischtal, das alte Annivesium. Seit 1278 halten die Herren von Anniviers hier das Meieramt, als Lehensleute des Bischofs von Sitten.',
      'Eben legen die Talleute einen Weg an, um das Vieh hinauf zu den Alpen zu treiben. Die Pfarrei ist alt, und seit 1258 gibt es eine Bruderschaft vom Heiligen Geist.',
      'Bring das Tal durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  evolene: {
    title: 'Evolène, im Frühjahr 1300',
    text: [
      'Zuoberst im Val d\'Hérens, an der Borgne, liegt Ewelina. Das Tal ist schon oft von Hand zu Hand gegangen: die Herren von Bex, das Domkapitel von Sitten und die Herren von Raron haben hier Rechte getauscht und verkauft.',
      'Über die Berge pflegen die Leute Beziehungen ins Aostatal, wo sie ihr Vieh weiden lassen dürfen. Eine eigene Kirche hat das Dorf noch nicht; zur Messe geht man talab nach Saint-Martin.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  saviese: {
    title: 'Savièse, im Frühjahr 1300',
    text: [
      'Auf der Sonnenseite über Sitten liegen die Dörfer von Savisia, bis hinauf an die Berner Alpen. Savièse ist eine Kastlanei des Bischofs von Sitten, der hier 1219 die Burg Seta bauen liess.',
      'Wasserleitungen tränken die Wiesen, und über den Sanetsch treiben die Leute ihr Vieh auf Weiden im Saanenland. Mit Conthey liegt man im Streit, und immer wieder fallen die Savoyer ein.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  conthey: {
    title: 'Conthey, im Frühjahr 1300',
    text: [
      'Am rechten Rhoneufer, gleich jenseits der Morge, liegt der befestigte Marktort Conthey. Seit 1254 ist er Hauptort einer Kastlanei und Mittelpunkt der Grafen von Savoyen im mittleren Wallis.',
      'Savoyen möchte Conthey zu einem Gegenstück zu Sitten machen; das Vizedominat halten die Herren vom Turn. Am Bergfuss wachsen Reben, in der Ebene Korn.',
      'Mache Conthey stark, bevor es andere tun.',
    ],
  },
  saillon: {
    title: 'Saillon, im Frühjahr 1300',
    text: [
      'Am rechten Rhoneufer liegt Saillon, das die Grafen von Savoyen zu einem festen Burgstädtchen ausgebaut haben. Seit 1271 hat der Flecken Freiheiten und darf Jahr- und Wochenmärkte halten.',
      'In der Ringmauer steht die Tour Bayart, und an den Hängen wachsen seit alters Reben. Mit den Nachbarn streitet man um Dämme, Brücke und Weiden an der Rhone.',
      'Mache Saillon stark, bevor es andere tun.',
    ],
  },
  martigny: {
    title: 'Martigny, im Frühjahr 1300',
    text: [
      'Am Rhoneknie, auf dem Schwemmland der Dranse, liegt Martigny, das alte Octodurus. Es gehört zur Kastlanei des Bischofs von Sitten, doch die Grafen von Savoyen haben die Burg schon einmal erobert.',
      'Hier beginnen die Wege über die Pässe nach Italien und Frankreich. Die Marienkirche betreuen die Chorherren vom Grossen St. Bernhard.',
      'Mache Martigny zum Tor der Pässe – bis alle Orte ringsum auf dich hören.',
    ],
  },
  orsieres: {
    title: 'Orsières, im Frühjahr 1300',
    text: [
      'Am Aufstieg zum Grossen St. Bernhard, am Fuss der Mont-Blanc-Berge, liegt Orsières bei seiner Brücke über die Dranse. Das Dorf gehört zur Kastlanei Sembrancher der Grafen von Savoyen.',
      'Die Kirche Saint-Nicolas betreuen die Chorherren vom Grossen St. Bernhard. Hier haben einst Sarazenen den Abt von Cluny gefangen genommen; heute halten die Dorfleute ihr eigenes Gericht über Gemeindesachen.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  'bourg-st-pierre': {
    title: 'Bourg-Saint-Pierre, im Frühjahr 1300',
    text: [
      'Hoch an der Strasse zum Grossen St. Bernhard liegt der Burgus Sancti Petri. Die Grafen von Savoyen haben den Leuten Freiheiten gegeben, dafür halten sie den Passweg offen.',
      'Oben auf der Passhöhe nimmt das Hospiz Reisende auf; das alte Kloster im Dorf hat an Bedeutung verloren. Mauern und die Burgen Quart und Allinges schützen den Ort.',
      'Halte den Pass offen und mache aus dem Dorf mehr, als ihm irgendwer zutraut.',
    ],
  },
  bagnes: {
    title: 'Bagnes, im Frühjahr 1300',
    text: [
      'Im langen Tal der Dranse, das ans Aostatal grenzt, liegt Bagnes um die Kirche Saint-Maurice in Le Châble. Das Tal gehört der Abtei Saint-Maurice; das Vizedominat hält ein Zweig der Herren vom Turn.',
      'Die Burg Verbier schützt das Tal. Noch ahnt niemand, wie viel Silber in den Bergen liegt.',
      'Bring das Tal durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  monthey: {
    title: 'Monthey, im Frühjahr 1300',
    text: [
      'Auf dem Schuttkegel der Vièze, am Eingang des Val d\'Illiez, liegt Monthey im Chablais. Burg und Marktflecken gehören den Grafen von Savoyen; ihr Kastlan ist eben nach Saint-Maurice gezogen.',
      'An der Vièze drehen sich Mühlen, und Gerber und Färber arbeiten am Wasser. Über den Pas de Morgins kommen Leute aus Abondance auf den Markt.',
      'Mache Monthey stark, bevor es andere tun.',
    ],
  },
  'st-gingolph': {
    title: 'Saint-Gingolph, im Frühjahr 1300',
    text: [
      'Am Ufer des Genfersees, auf dem Schwemmkegel der Morge, liegt Saint-Gingolph. Das Dorf gehört der savoyischen Abtei Abondance, die hier einen Mistral einsetzt.',
      'Die Kirche ist dem heiligen Gingolf geweiht; einst hat ein Bergsturz das Nachbardorf Bret verschüttet. Mit Novel streitet man um Alpweiden, mit Evian um den Wald.',
      'Mache aus dem Dorf am See mehr, als ihm irgendwer zutraut.',
    ],
  },
  simplon: {
    title: 'Simplon, im Frühjahr 1300',
    text: [
      'Auf der Südseite des Simplonpasses liegt das Dorf Simplon, von Oberwallisern gerodet und besiedelt. Es gehört zum Zenden Brig unter dem Bischof von Sitten und hat seit einigen Jahrzehnten eine eigene Kirche.',
      'Unterhalb der Passhöhe nehmen die Johanniter in ihrem Hospiz Händler und Pilger auf. Der Simplon ist der kürzeste Weg von den Messen der Champagne nach Italien, und die Dorfleute wollen ihren Teil am Warentransport.',
      'Halte den Weg über den Pass offen und mache Simplon gross.',
    ],
  },
  turtmann: {
    title: 'Turtmann, im Frühjahr 1300',
    text: [
      'Südlich der Rhone, in der Ebene am Ausgang des Turtmanntals, liegt Tortemagny. Ein Graf trägt den Namen des Ortes, und mehrere Herren, darunter der Meier von Leuk, besitzen hier Güter.',
      'Kirchlich gehört das Dorf zu Leuk. Die Händler auf der Landstrasse machen hier Halt, und bald regelt eine Ordnung ihren Verkehr.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  chamoson: {
    title: 'Chamoson, im Frühjahr 1300',
    text: [
      'Am rechten Rhoneufer, auf dem Schwemmkegel der Losentse, liegt Chamoson mit Saint-Pierre-de-Clages. Mit Ardon bildet es eine Herrschaft des Bischofs von Sitten, mitten im Land der Savoyer.',
      'Vor vierzig Jahren musste der Bischof Chamoson an Savoyen abtreten, doch der Vertrag wurde bald widerrufen. Die Losentse tritt oft über die Ufer.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  ardon: {
    title: 'Ardon, im Frühjahr 1300',
    text: [
      'Auf dem Schuttkegel der Lizerne, rechts der Rhone, liegt Ardon, das alte Ardunum. Mit Chamoson bildet es eine Herrschaft, die dem Bischof von Sitten gehört.',
      'Die Pfarrkirche Saint-Jean-Baptiste ist alt, und an den Hängen hat der Weinbau lange Tradition. Ringsum aber herrschen die Grafen von Savoyen.',
      'Pflege Reben und Felder und mache Ardon zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  vouvry: {
    title: 'Vouvry, im Frühjahr 1300',
    text: [
      'In der Rhoneebene, unter dem Grammont, liegt Vouvry, das 1018 an die Abtei Saint-Maurice kam. Seit einem Vertrag von 1272 teilen sich die Grafen von Savoyen und die Abtei die Rechte; Adlige tragen die Herrschaft als Lehen.',
      'Die Kirche gehört der Propstei vom Grossen St. Bernhard. Bald setzt hier eine Fähre über die Rhone.',
      'Bring das Dorf in der Ebene durch die Jahre und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  glis: {
    title: 'Glis, im Frühjahr 1300',
    text: [
      'Glis liegt neben Brig in der Ebene der Rhone und bildet mit Holz und Gamsen einen Drittel des Gumpers Brig. Herr ist der Bischof von Sitten.',
      'Die Kirche Unserer Lieben Frau auf dem Glisacker steht über sehr alten Mauern; noch gehört sie zur Pfarrei Naters. Bald kommen Pilger aus dem ganzen Oberwallis, und bei Gamsen wird man eine Landmauer gegen Savoyen quer durchs Tal ziehen.',
      'Mache Glis zu mehr als einem Nachbarn von Brig.',
    ],
  },
  // --- Neuenburg ---
  neuenburg: {
    title: 'Neuenburg, im Frühjahr 1300',
    text: [
      'Auf einem Felssporn am See, wo der Seyon aus seiner Schlucht tritt, steht die Burg der Grafen von Neuenburg. Graf Rudolf, den man Rollin nennt, hat sich gegen die Aarberger durchgesetzt und führt wieder den Grafentitel.',
      'Fischer, Winzer und Handwerker leben vom Wein- und Fischhandel, zweimal im Jahr ist Jahrmarkt, und die Stiftskirche ist seit 1276 geweiht. Doch seit 1288 ist der Graf Lehensmann der Herren von Chalon, und Burgrechte mit Freiburg und Biel sollen ihm Rückhalt geben.',
      'Mache Neuenburg zum Herz der Grafschaft – bis alle Orte zwischen See und Jura auf die Stadt hören.',
    ],
  },
  valangin: {
    title: 'Valangin, im Frühjahr 1300',
    text: [
      'Am Eingang der Seyonschlucht wacht ein Bergfried über den Weg ins Val-de-Ruz. Die Herrschaft gehört den Herren von Aarberg, einem Zweig des Hauses Neuenburg; Johann teilt sie mit seinen Brüdern Dietrich und Ulrich.',
      'Die Aarberger wollen dem Grafen von Neuenburg nicht als Lehensleute dienen und suchen Rückhalt beim Bischof von Basel. Doch bei Coffrane haben sie vor vier Jahren verloren, und ihr Städtchen La Bonneville ist in Gefahr.',
      'Halte Valangin frei – und mache es stärker als den Grafen am See.',
    ],
  },
  'le-locle': {
    title: 'Le Locle, im Frühjahr 1300',
    text: [
      'Hoch oben im Jura, in einem feuchten Tal am Bied, roden Siedler Wald und Weide. Das Land gehört zur Herrschaft Valangin der Herren von Aarberg, und mit La Sagne bildet der Ort eine gemeinsame Pfarrei.',
      'Sümpfe und steile Hänge lassen wenig Platz, und das Tal liegt fast tausend Meter hoch. Wer hier bleibt, macht das Land urbar und hofft, dass die Herren den Siedlern dafür einst Freiheiten geben.',
      'Bring das Dorf durch die Winter und mache aus der Rodung im Jura einen Ort, mit dem man rechnet.',
    ],
  },
  boudry: {
    title: 'Boudry, im Frühjahr 1300',
    text: [
      'Auf einer Anhöhe über der Areuse steht die Burg der Grafen von Neuenburg, vor gut zwanzig Jahren erstmals genannt. Sie wacht über die Strasse von Yverdon nach Neuenburg, die bei Pontareuse den Fluss quert.',
      'Die Pfarrkirche steht in Pontareuse, gleich nördlich des Ortes. Die Vogtei über Areuse und Pontareuse aber halten noch die Herren von Stäffis, und der Graf sieht das nicht gern.',
      'Mache Boudry stark, bevor es andere tun.',
    ],
  },
  'le-landeron': {
    title: 'Le Landeron, im Frühjahr 1300',
    text: [
      'Am Jurahang über der sumpfigen Zihlebene liegen verstreut die Häuser von Nugerol, dazu ein befestigter Platz bei La Tour. Die Kirche haben die Grafen von Neuenburg 1231 dem Kloster St. Johannsen überlassen.',
      'Unten in der Ebene, auf einer Moräneninsel nahe dem Bielersee, ist nur eine Wiese namens Landeron. An der Ostgrenze der Grafschaft drängt der Bischof von Basel, und eine feste Stadt fehlt noch.',
      'Sichere die Ostgrenze der Grafschaft – und baue in der Ebene, was dort noch fehlt.',
    ],
  },
  colombier: {
    title: 'Colombier, im Frühjahr 1300',
    text: [
      'Auf einem kleinen Hügel am Neuenburgersee, wo einst eine grosse römische Villa stand, erhebt sich ein Wehrturm. Hier sitzen die Herren von Colombier, Lehensleute der Grafen von Neuenburg, mit Areuse, einem Teil von Bôle und einem Drittel der Vogtei über Bevaix.',
      'Die Kirche des heiligen Stefan ist Pfarrkirche auch für Auvernier. Den Herren gehört eine Kelter, und durch Heiraten haben sie Lehen bis ins Val-de-Ruz gewonnen – doch neben dem Grafen bleibt ihre Herrschaft klein.',
      'Mache aus dem Turm am See eine Herrschaft, mit der der Graf rechnen muss.',
    ],
  },
  cortaillod: {
    title: 'Cortaillod, im Frühjahr 1300',
    text: [
      'Über einem Steilufer am Neuenburgersee liegt das Dorf, mit fruchtbaren Äckern im Norden und einem sonnigen Hang für die Reben. Ein Teil der Leute gehört dem Grafen von Neuenburg, andere sind Untertanen des Priorats Bevaix.',
      'Eine eigene Kirche fehlt: Zur Messe gehen die einen nach Pontareuse, die anderen nach Bevaix. Die grossen Wälder auf dem Hügel von Boudry teilt man mit den Nachbarn.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  bevaix: {
    title: 'Bevaix, im Frühjahr 1300',
    text: [
      'Vor dreihundert Jahren stiftete ein Edler namens Rudolf hier ein Kloster, das heute dem Priorat Romainmôtier untersteht. Ihm gehört das Land rings um das Dorf; die Vogtei teilen die Herren von Gorgier und Colombier mit dem Prior, Schirmherr ist der Graf.',
      'Die Mönche leben von ihren Gütern und Eigenleuten, die bis ins Val-de-Ruz reichen. Doch drei Vögte wollen mitreden, und jeder sucht seinen Anteil.',
      'Bring das Dorf durch die Winter und mache es zu mehr als einem Klostergut.',
    ],
  },
  'saint-aubin': {
    title: 'Saint-Aubin, im Frühjahr 1300',
    text: [
      'In der Béroche liegt Saint-Aubin um seine Kirche des heiligen Albin. Das Dorf gehört zur Herrschaft Gorgier, die im letzten Jahrhundert an die Herren von Stäffis gefallen ist.',
      'Die Kirche hat der Bischof von Lausanne einst der Abtei Saint-Maurice geschenkt. Die Leute leben von Acker und Reben, doch ihre Herren haben den Stammsitz in Stäffis am anderen Ufer des Sees.',
      'Mache Saint-Aubin zum Herz der Béroche.',
    ],
  },
  motiers: {
    title: 'Môtiers, im Frühjahr 1300',
    text: [
      'Mitten im Val-de-Travers, an Areuse und Bied, ist das Dorf um das alte Priorat Saint-Pierre gewachsen. Einst hatten die Mönche auch die weltliche Gewalt, doch sie ist an den Adel und an die Grafen von Neuenburg übergegangen.',
      'Neben dem Priorat steht die Marienkirche, Pfarrkirche für den ganzen unteren Talboden. Von hier führt ein Mönchsweg über die Höhen zum Kloster Montbenoît, und bald wollen die Grafen hier ein Schloss bauen.',
      'Mache Môtiers zum Herz des Val-de-Travers.',
    ],
  },
  travers: {
    title: 'Travers, im Frühjahr 1300',
    text: [
      'Beidseits der Areuse liegen die Weiler von Travers, wo man den Fluss überquert. Seit dem letzten Jahrhundert gehört der Ort den Grafen von Neuenburg, ein Meier verwaltet ihn für sie.',
      'Die Kirche des heiligen Kosmas ist seit über siebzig Jahren bezeugt. Das Tal heisst schon lange \'vallis transversa\', doch ob das Dorf ihm den Namen gab, weiss niemand.',
      'Mache Travers stark, bevor es andere tun.',
    ],
  },
  dombresson: {
    title: 'Dombresson, im Frühjahr 1300',
    text: [
      'Am oberen Seyon im Val-de-Ruz liegt Dombresson um seine Kirche des heiligen Brictius, die schon vor über hundert Jahren genannt wird. In weltlichen Dingen gehört das Dorf zur Herrschaft Valangin.',
      'Die Pfarrei reicht bis Savagnier, Villiers und Le Pâquier, die Kirche untersteht dem Chorherrenstift Saint-Imier. Bei Coffrane im selben Tal haben vor vier Jahren der Graf und die Aarberger gekämpft.',
      'Bring das Dorf durch die Winter und mache es zum ersten Ort im Val-de-Ruz.',
    ],
  },
  'saint-blaise': {
    title: 'Saint-Blaise, im Frühjahr 1300',
    text: [
      'Am Fuss des Chaumont und am Ufer des Neuenburgersees liegt Saint-Blaise um seine Kirche des heiligen Blasius. Das Dorf ist ein Meieramt der Kastlanei Thielle; den Zehnten teilen die Abtei Fontaine-André und das Stift von Neuenburg.',
      'Am Bach Ruau darf seit über hundert Jahren eine Mühle stehen, die Fontaine-André erlaubt hat. Einst schenkte ein König von Burgund das Gut Arins hier seiner Gemahlin.',
      'Bring das Dorf durch die Winter und mache aus ihm den ersten Ort am Ufer.',
    ],
  },
  cressier: {
    title: 'Cressier, im Frühjahr 1300',
    text: [
      'Am Jurafuss über der Zihlebene, die oft unter Wasser steht, liegt Cressier. Die Kirche des heiligen Martin oberhalb des Dorfes hat der Bischof von Lausanne der Abtei Fontaine-André geschenkt; mit Enges bildet sie eine Pfarrei.',
      'Schon vor fast hundert Jahren haben die Dorfleute ihre Allmend eingezäunt. Die Ebene unten ist nass, und die Grenze gegen das Land des Bischofs von Basel liegt nahe.',
      'Bring das Dorf durch die Winter und mache es zum ersten Ort am Jurafuss.',
    ],
  },
  // --- Genf ---
  genf: {
    title: 'Genf, im Frühjahr 1300',
    text: [
      'Wo die Rhone den Genfersee verlässt, herrscht der Bischof über die Stadt, ein Fürst des Reiches. Doch Graf Amadeus von Savoyen hat 1287 die Burg auf der Rhoneinsel genommen und hält seit 1290 das bischöfliche Gericht, das Vizedominat, als Lehen.',
      'Viermal im Jahr kommen zur Messe Händler, Bankiers und Fuhrleute aus ganz Europa. Die reichen Bürger wollen eigene Syndics wählen, und vor neun Jahren haben der Graf von Genf und der Dauphin sogar die Kathedrale beschossen.',
      'Mache Genf zum Herz des Landes am See – bis alle Orte ringsum auf die Stadt hören.',
    ],
  },
  hermance: {
    title: 'Hermance, im Frühjahr 1300',
    text: [
      'Am Südufer des Genfersees, wo ein Bach mündet, liess Aymon von Faucigny vor gut fünfzig Jahren eine Burg und einen befestigten Marktflecken bauen. Herrin des Faucigny ist heute Beatrix aus dem Hause Savoyen.',
      'Hinter den Mauern drängen sich die Häuser eng, und die Strasse nach Langin bringt Verkehr. Die neue Kirche hat Villars als Pfarrkirche abgelöst, doch zwischen Faucigny, Savoyen und Genf ist der Frieden zerbrechlich.',
      'Mache Hermance stark, bevor es Savoyen tut.',
    ],
  },
  jussy: {
    title: 'Jussy, im Frühjahr 1300',
    text: [
      'Im Hügelland links der Rhone, östlich von Genf, liegt Jussy, das man schon vor über hundert Jahren \'Jussy des Bischofs\' nannte. Es ist Hauptort eines bischöflichen Mandements; im befestigten Flecken steht ein Schloss, in dem der Bischof zuweilen wohnt.',
      'Die Kirche der heiligen Maria Magdalena ist alt, schon zur Zeit der Karolinger stand hier ein Gotteshaus. Seit 1261 ist der Wald der Dorfleute bezeugt, ein grosser Schatz an Holz.',
      'Bring Jussy durch die Winter und mache aus dem Dorf des Bischofs einen Ort, der selbst bestimmt.',
    ],
  },
  peney: {
    title: 'Peney, im Frühjahr 1300',
    text: [
      'Am rechten Ufer der Rhone liess Bischof Aymo von Grandson Burg und Ort befestigen. Peney ist Sitz eines bischöflichen Mandements, das Gericht und Verwaltung für die Dörfer ringsum trägt.',
      'Lange stritt der Bischof mit den Herren von Gex um dieses Land, bis 1261 ein Vergleich kam. An den Hängen wachsen seit Jahrhunderten Reben, und die Kirche ist Maria geweiht.',
      'Halte die Burg an der Rhone – und mache Peney stärker als seine Nachbarn.',
    ],
  },
  satigny: {
    title: 'Satigny, im Frühjahr 1300',
    text: [
      'Westlich von Genf liegt das Priorat Satigny, einst von der Abtei Ainay in Lyon gegründet und seit bald zweihundert Jahren ein Haus der Augustiner-Chorherren. Das Land ringsum ist von den Herren von Gex mehr und mehr an den Bischof gekommen.',
      'Die Chorherren haben Rechte in den umliegenden Dörfern, und ihre gotische Kirche Saint-Pierre-aux-Liens hat die alte ersetzt. Doch das Domkapitel von Genf greift immer stärker nach dem Haus.',
      'Bring das Dorf durch die Winter und mache es zu mehr als einem Klostergut.',
    ],
  },
  versoix: {
    title: 'Versoix, im Frühjahr 1300',
    text: [
      'Am Nordufer des Genfersees liess Peter von Savoyen eine neue Burg mit einem Städtchen bauen. Danach fiel der Ort an die Herren von Gex, doch vor wenigen Jahren hat ihn Savoyen wieder gekauft.',
      'Hier führt die alte Strasse von Genf nach Avenches am See entlang. Die Pfarrkirche Saint-Loup gehört dem Hospiz auf dem Grossen St. Bernhard, und im Ort steht die Kapelle Saint-Théodule.',
      'Mache die Burg am Nordufer zum Riegel vor Genf – und dann zu mehr.',
    ],
  },
  celigny: {
    title: 'Céligny, im Frühjahr 1300',
    text: [
      'Auf einem Hügelzug über dem Genfersee liegt Céligny inmitten von Reben. Adlige von Céligny haben hier Rechte, doch das Dorf gehört zum Mandement Peney, und der Bischof von Genf greift nach Gericht und Bann.',
      'Seit 1275 ist ein Pfarrer an der Kirche des heiligen Martin bezeugt. Wo sie steht, lag einst eine römische Villa, und die Winzer leben vom Hang.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  compesieres: {
    title: 'Compesières, im Frühjahr 1300',
    text: [
      'Südlich von Genf hat Bischof Aymon von Cruseilles den Johannitern die Kirche Saint-Sylvestre geschenkt. Die Ritter halten hier ihre Kommende und wohl seit dreissig Jahren ein Hospiz für Reisende.',
      'Noch ist das Haus bescheiden, die Kirche steht auf romanischem Grund. Bald sollen den Johannitern auch die Güter der Templer zufallen.',
      'Bring das Dorf durch die Winter und mache die Kommende zum Halt, den jeder Reisende kennt.',
    ],
  },
  carouge: {
    title: 'Carouge, im Frühjahr 1300',
    text: [
      'Südlich der Stadt treffen sich an der Arvebrücke die Strassen aus Seyssel und Annecy. Den Brückenzoll nimmt der Bischof von Genf, den Zoll auf den Wegen zur Brücke der Graf von Genf.',
      'Bei der Brücke steht ein Siechenhaus für die Aussätzigen, und zur Messe geht man nach Lancy. Wer hier wohnt, sieht alle Händler auf dem Weg nach Genf vorbeiziehen.',
      'Mache aus dem Halt an der Brücke einen Ort, an dem niemand vorbeikommt.',
    ],
  },
  cologny: {
    title: 'Cologny, im Frühjahr 1300',
    text: [
      'Am linken Ufer des Genfersees, nahe der Stadt, liegt Cologny um seine Kirche des heiligen Petrus. Seit bald hundert Jahren gehört der Ort dem Domkapitel von Saint-Pierre in Genf.',
      'Um das Gericht streiten die Domherren mit dem Grafen von Genf, und eine Einigung ist nicht in Sicht. Schon in ältester Zeit standen hier am Ufer Häuser.',
      'Bring das Dorf durch die Winter und mache es zu mehr als einem Gut der Domherren.',
    ],
  },
  // --- Aargau ---
  baden: {
    title: 'Baden, im Frühjahr 1300',
    text: [
      'Wo sich die Limmat durch die enge Klus zwängt, wacht die Burg Stein über die Stadt. Seit 1264 gehört sie den Habsburgern, die auf dem Stein ihren Landvogt halten. Vor wenigen Jahren hat Baden das Stadtrecht erhalten.',
      'Unten am Fluss sprudeln heisse Quellen, in denen schon die Römer badeten. Über die Brücke und am Zoll vorbei ziehen die Händler, und der Wochenmarkt lockt Leute von weit her.',
      'Mache Baden zum Herz des Aargaus – bis alle Orte ringsum auf die Stadt hören.',
    ],
  },
  lenzburg: {
    title: 'Lenzburg, im Frühjahr 1300',
    text: [
      'Hoch auf dem Schlosshügel thront die Lenzburg, einer der grossen Fürstensitze im Land. Seit 1273 gehört sie mit dem kyburgischen Erbe den Habsburgern, und König Rudolf war hier schon zu Gast.',
      'Am Fuss des Hügels haben die Kyburger einen offenen Marktflecken angelegt. Jede Woche kommt Getreide aus dem Seetal auf den Markt. Noch fehlen Stadtrecht und Mauern – doch die Herzöge haben mit dem Ort noch einiges vor.',
      'Mache aus dem Markt am Schlosshügel eine Stadt, auf die das ganze Land hört.',
    ],
  },
  habsburg: {
    title: 'Habsburg, im Frühjahr 1300',
    text: [
      'Hoch über dem Dorf steht die Doppelburg, nach der sich das mächtigste Haus im Land nennt. Die Grafen sind längst nach Brugg gezogen. In der vorderen Burg sitzen nun die Herren von Wohlen als habsburgische Lehensleute.',
      'Unter der Burg liegt ein kleines Rodungsdorf mit wenigen Höfen, zur Kirche geht man hinab nach Windisch. Der Name ist gross, das Dorf noch klein, und die Herren schauen längst in die Ferne.',
      'Bring das Dorf unter der Stammburg durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  brugg: {
    title: 'Brugg, im Frühjahr 1300',
    text: [
      'Am Brückenkopf, wo die Aare am engsten ist, liegt Brugg, das Städtchen der Habsburger. Der Schwarze Turm bewacht die Brücke, und im Österreicher Haus hatten die Grafen einst ihren Sitz. Seit 1284 hat die Stadt ihr Recht von König Rudolf.',
      'Seit bald hundert Jahren wird hier Markt gehalten, die Kirche St. Nikolaus ist noch jung. Vor bald sechzig Jahren wurde Brugg im Streit der Grafen geplündert – Frieden ist hier nicht selbstverständlich.',
      'Mache Brugg zur Stadt, an der niemand vorbeikommt.',
    ],
  },
  aarau: {
    title: 'Aarau, im Frühjahr 1300',
    text: [
      'Auf einem Felskopf am Südufer der Aare haben die Kyburger vor gut fünfzig Jahren die Stadt gegründet. Seit 1273 gehört sie den Habsburgern, und König Rudolf hat ihr 1283 Stadt- und Marktrecht gegeben. Über den Gassen wacht der Turm Rore.',
      'Schultheiss, Rat und Gemeinde führen die Geschäfte, es gibt eine Lateinschule und Schwestern in der Halde. Doch die Bürger sind Eigenleute der Herzöge, und auf dem Felsen wird der Platz bald knapp.',
      'Mache Aarau zum Herz des Landes an der Aare – bis alle Orte ringsum auf die Stadt hören.',
    ],
  },
  zofingen: {
    title: 'Zofingen, im Frühjahr 1300',
    text: [
      'Im unteren Wiggertal liegt Zofingen mit dem Chorherrenstift St. Mauritius, das die Grafen von Frohburg gestiftet haben. Von ihnen hat die Stadt ihr Recht – doch vor wenigen Jahren haben die Frohburger Zofingen an die Habsburger verkauft.',
      'Seit alters hat die Stadt ihr eigenes Kornmass, und Jahrmärkte locken das Umland. Grosse Wälder gehören den Bürgern. Für die neuen Herren ist Zofingen ein Stützpunkt am Weg zum Gotthard.',
      'Mache Zofingen zum Herz des Wiggertals – bis alle Orte ringsum auf die Stadt hören.',
    ],
  },
  aarburg: {
    title: 'Aarburg, im Frühjahr 1300',
    text: [
      'Auf einem Felssporn über der Aareklus steht die Burg Aarburg. Lange gehörte sie den Grafen von Frohburg, doch im letzten Jahr haben sie Burg und Herrschaft an die Herzöge von Österreich verkauft. Dienstleute halten die Burg für die neuen Herren.',
      'Hier lässt sich die Aare überqueren, und wer übersetzt, zahlt Zoll. Ein Städtchen gibt es noch nicht, nur die Burg und ihre Leute – und Zofingen und Olten liegen ganz nah.',
      'Mache Aarburg stark, bevor es andere tun.',
    ],
  },
  'bremgarten-ag': {
    title: 'Bremgarten, im Frühjahr 1300',
    text: [
      'In einer engen Schlinge der Reuss liegt Bremgarten, die Oberstadt auf dem Sporn, die Unterstadt unten in der Au. Die Stadt gehört den Habsburgern, die ihr ein Stadtrecht nach dem Vorbild Freiburgs gegeben haben.',
      'Seit 1287 gehört der Brückenzoll der Stadt selbst. Über die Brücke führt der Weg zum Mutschellen, auf der Reuss fahren Schiffe, und die Kirche ist eben vergrössert worden.',
      'Mache Bremgarten zum Herz des Reusstals – bis alle Orte ringsum auf die Stadt hören.',
    ],
  },
  mellingen: {
    title: 'Mellingen, im Frühjahr 1300',
    text: [
      'An der Reuss zwischen Baden und Lenzburg hat Graf Hartmann von Kyburg um 1230 eine Brückenstadt gegründet. 1273 kauften die Habsburger Mellingen, und vor vier Jahren gab Herzog Albrecht ihr das Stadtrecht.',
      'Die Brücke über die Reuss ist das Herz des Städtchens, drüben liegt ein altes Bauerndorf. Mellingen ist klein, und Baden und Bremgarten sind nicht weit.',
      'Mache Mellingen stark, bevor es andere tun.',
    ],
  },
  laufenburg: {
    title: 'Laufenburg, im Frühjahr 1300',
    text: [
      'Wo der Rhein über den Laufen schäumt, liegen Burgen auf beiden Ufern, verbunden durch eine hölzerne Brücke. Hier sitzen die Grafen von Habsburg-Laufenburg, die jüngere Linie des Hauses, die sich vor bald siebzig Jahren von ihren Vettern getrennt hat.',
      'Im Auslauf der Stromschnellen fängt man Lachse wie nirgends sonst am Rhein. Laufenknechte seilen die Schiffe durch den Laufen, und in den Hammerschmieden glüht Eisen aus dem Fricktal.',
      'Mache Laufenburg zum Herz des Landes am Hochrhein – bis alle Orte ringsum auf die Stadt hören.',
    ],
  },
  rheinfelden: {
    title: 'Rheinfelden, im Frühjahr 1300',
    text: [
      'Am Rhein, wo die Burg Stein auf einer Insel im Strom steht, liegt Rheinfelden. Nach dem Ende der Zähringer ist die Stadt seit 1218 reichsfrei und untersteht unmittelbar dem König. Vor zehn Jahren hat sie ihr Stadtrecht niedergeschrieben.',
      'Eine Brücke führt über den Rhein, die Johanniter haben eine Kommende, und im Martinsstift beten Chorherren. Doch der König ist ein Habsburger, und seine Familie blickt begehrlich auf die freie Stadt.',
      'Halte Rheinfelden frei und mache es zum Herz des Landes am Rhein.',
    ],
  },
  kaiserstuhl: {
    title: 'Kaiserstuhl, im Frühjahr 1300',
    text: [
      'Am linken Ufer des Rheins liegt das kleine Städtchen Kaiserstuhl mit Mauer und oberem Turm. Lange gehörte es den Regensbergern, doch vor sechs Jahren verkaufte Lütolds Sohn Stadt, Brücke und Burg an Bischof Heinrich von Konstanz.',
      'Ein Schultheiss steht den Bürgern vor, und über die Brücke geht es zu den bischöflichen Dörfern am anderen Ufer. Doch ohne Stapelrecht fahren die Schiffe am Städtchen vorbei.',
      'Mache Kaiserstuhl stark, bevor es andere tun.',
    ],
  },
  klingnau: {
    title: 'Klingnau, im Frühjahr 1300',
    text: [
      'Auf einem Felsrücken am rechten Ufer der Aare, einst eine Insel im Fluss, hat Ulrich von Klingen vor sechzig Jahren seine Stadt gegründet. 1269 verkaufte Walther von Klingen sie dem Bischof von Konstanz, der hier einen Vogt einsetzt.',
      'Die Johanniter haben ihren Komtur in die Stadt geholt und ein eigenes Tor erhalten, vor den Mauern leben die Wilhelmiten im Kloster Sion. An den Hängen wächst Wein, der weitherum verkauft wird.',
      'Mache Klingnau zum Herz des unteren Aaretals – bis alle Orte ringsum auf die Stadt hören.',
    ],
  },
  zurzach: {
    title: 'Zurzach, im Frühjahr 1300',
    text: [
      'Am Rhein, wo einst ein römisches Kastell die Brücke schützte, liegt das Grab der heiligen Verena. Aus dem alten Klösterlein ist ein Chorherrenstift geworden, und seit 1265 ist der Bischof von Konstanz hier Herr.',
      'Pilger kommen zum Grab, und an Pfingsten und am Verenatag ziehen Händler zu den Jahrmärkten. Der Bischof hat eine Holzbrücke über den Rhein schlagen lassen – doch der Strom ist wild.',
      'Mache Zurzach zum Herz des Landes am Rhein – bis alle Orte ringsum auf den Flecken hören.',
    ],
  },
  'muri-ag': {
    title: 'Muri, im Frühjahr 1300',
    text: [
      'Auf einer Terrasse über dem Bünztal liegt das Benediktinerkloster Muri, das Ita, die Gattin Graf Radbots von Habsburg, gestiftet hat. Der Abt ist Grund- und Gerichtsherr im Dorf, die Habsburger sind seine Kastvögte.',
      'Die Klosterkirche dient zugleich als Pfarrkirche des Dorfes. Doch Brände und Plünderungen haben dem Kloster eben schwer zugesetzt: Kirchenschätze, Bücher und Urkunden sind verloren.',
      'Bring das Klosterdorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  wettingen: {
    title: 'Wettingen, im Frühjahr 1300',
    text: [
      'In einer Schlaufe der Limmat steht das Zisterzienserkloster Maris Stella, das Heinrich von Rapperswil 1227 gestiftet hat. Mönche aus Salem haben es aufgebaut, die Habsburger sind seine Schirmherren.',
      'Oben am Fuss der Lägern liegt das Bauerndorf mit seiner alten Kirche. Der Abt hält Twing und Bann, Fischenzen und Zehnten, und Laienbrüder bestellen das Land.',
      'Bring das Klosterdorf an der Limmat durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  windisch: {
    title: 'Windisch, im Frühjahr 1300',
    text: [
      'Zwischen Aare und Reuss liegt Windisch, wo einst die Römer ihr Vindonissa bauten. Das Dorf gehört zum habsburgischen Eigen; die Herzöge haben hier einen Meierhof und halten hohes und niederes Gericht.',
      'Die Kirche ist uralt, schon im 6. Jahrhundert stand hier eine Bischofskirche, und die Habsburger besitzen sie als Eigenkirche. Noch ahnt niemand, welches Unglück den stillen Ort bald bekannt machen wird.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  'wohlen-ag': {
    title: 'Wohlen, im Frühjahr 1300',
    text: [
      'Im Bünztal liegt Wohlen, ein grosses Dorf mit über fünfzig Höfen zu beiden Seiten des Bachs. Die Herren von Wohlen dienen den Habsburgern, die als Vögte des Klosters Muri das hohe Gericht halten.',
      'Für ihre Leute haben die Herren die Kirche St. Stephan gestiftet. Das Kloster Muri ist der grösste Grundherr, und auf den Zelgen wächst viel Korn.',
      'Mache aus dem grossen Dorf im Bünztal einen Ort, auf den das ganze Land hört.',
    ],
  },
  villmergen: {
    title: 'Villmergen, im Frühjahr 1300',
    text: [
      'Wo sich die Strassen von Luzern nach Brugg und vom Bünztal ins Seetal kreuzen, liegt das Haufendorf Villmergen am Rietenberg. Es gehört zum habsburgischen Amt Lenzburg, und ein Geschlecht von Dienstleuten nennt sich nach dem Ort.',
      'In diesen Jahren gehen auch die Rechte an der Kirche St. Peter und Paul an die Habsburger. Ein Gasthaus nimmt Reisende auf, und drunten ist die Ebene der Bünz sumpfig.',
      'Mache Villmergen zum Ort, an dem niemand vorbeikommt.',
    ],
  },
  seengen: {
    title: 'Seengen, im Frühjahr 1300',
    text: [
      'Am Nordende des Hallwilersees liegt das Dorf Seengen, und am Aabach steht die Burg der Herren von Hallwyl. Sie halten das niedere Gericht, das hohe liegt bei den Habsburgern.',
      'Die Mauritiuskirche ist alt, ihr Sprengel reicht über mehrere Dörfer am See. Auf den Feldern wächst Getreide, und Fische fängt man im See nur wenige.',
      'Bring das Dorf am See durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  'reinach-ag': {
    title: 'Reinach, im Frühjahr 1300',
    text: [
      'Im oberen Wynental liegt Reinach, das mit Menziken und Burg ein eigenes Gericht bildet. Die Herren von Reinach, benannt nach ihrer Burg Rinach im Nachbardorf, halten hier die Herrschaft.',
      'Grossen Einfluss hat auch das Stift Beromünster, dem viele Höfe Zins und Zehnten geben. Zur Kirche gehen die Leute hinüber nach Pfeffikon.',
      'Bring das Dorf im Wynental durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  suhr: {
    title: 'Suhr, im Frühjahr 1300',
    text: [
      'Im unteren Suhrental liegt Suhr mit einer der ältesten Kirchen im Land. Ihr Sprengel reicht weit, und selbst die Stadt Aarau gehört kirchlich hierher. Seit 1273 halten die Habsburger hohes und niederes Gericht über das Dorf.',
      'Einst nannten sich kyburgische Dienstleute nach dem Ort. Vor gut fünfzig Jahren schnitten die Kyburger aus dem Dorfgericht die Stadt Aarau heraus, und nun löst sich auch Gränichen als eigene Pfarrei.',
      'Zeig der jungen Stadt nebenan, was ein altes Dorf vermag.',
    ],
  },
  unterkulm: {
    title: 'Kulm, im Frühjahr 1300',
    text: [
      'Im mittleren Wynental liegen die Höfe von Kulm weit verstreut. Nach Lenzburgern und Kyburgern sind nun die Habsburger Landesherren, und Klöster wie Schänis, Beromünster und Engelberg besitzen hier Land.',
      'Die alte Kirche St. Martin ist das Herz des Tals. Bald werden Maler ihre Wände mit Bildern füllen.',
      'Mache aus den verstreuten Höfen ein Dorf, auf das das ganze Wynental hört.',
    ],
  },
  schoeftland: {
    title: 'Schöftland, im Frühjahr 1300',
    text: [
      'Im mittleren Suhrental liegt Schöftland, Mittelpunkt einer kleinen Herrschaft mit Grund und Gericht über das Dorf. Ihr Herz ist der Burgturm beim Kirchhof, und das Sagen haben die Freien von Aarburg.',
      'Die Kirche ist uralt, Stifter aus fernen Zeiten liegen in ihr begraben, und einst war sie die Mitte einer grossen Pfarrei. Die Leute leben vom Acker, von Mühle und Schmiede.',
      'Mache Schöftland stark, bevor es andere tun.',
    ],
  },
  frick: {
    title: 'Frick, im Frühjahr 1300',
    text: [
      'Im Fricktal, wo die Wege von drei Pässen zusammenkommen, liegt Frick unter seinem Kirchhügel. Einst war es der Sitz der Grafen von Homberg-Thierstein, vor siebzig Jahren kam der Ort an die Habsburger.',
      'Auf dem Kirchhügel schützten schon die Römer die Heerstrasse mit einem Kastell. Heute leben die Leute von Korn und Reben.',
      'Mache Frick zum Ort, an dem im Fricktal niemand vorbeikommt.',
    ],
  },
  moehlin: {
    title: 'Möhlin, im Frühjahr 1300',
    text: [
      'Entlang des Möhlinbachs reihen sich die Höfe von Möhlin bis hinunter zum Rhein, wo einst die Römer Wachttürme bauten. Das Dorf gehört zur Herrschaft Rheinfelden, und Ritter von Meli nennen sich nach dem Ort.',
      'Die Kirche ist dem heiligen Leodegar geweiht. Die Leute leben von Korn und von Wiesen, die sie mit dem Wasser des Bachs tränken.',
      'Bring das Dorf am Rhein durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  leuggern: {
    title: 'Leuggern, im Frühjahr 1300',
    text: [
      'Westlich der unteren Aare liegt Leuggern mit seiner Kirche, die den Johannitern gehört. Freiherren schenkten dem Orden reiche Güter, und um 1250 entstand hier eine Kommende. Das Dorf selbst gehört zum habsburgischen Amt Waldshut.',
      'Seit der Komtur in Klingnau wohnt, ist es stiller geworden um das Ordenshaus. Doch die Brüder verwalten von dort aus weiter ihren Besitz im ganzen Kirchspiel.',
      'Bring das Kirchspiel durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  tegerfelden: {
    title: 'Tegerfelden, im Frühjahr 1300',
    text: [
      'Im unteren Surbtal liegt Tegerfelden. Die Freien, die hier auf ihrer Burg sassen, gibt es nicht mehr, ihr Burgstall steht leer. Vor dreissig Jahren verkaufte Walther von Klingen seine Rechte an das Kloster St. Blasien, das nun das Niedergericht hält.',
      'Die Kapelle gehört zur Pfarrei Zurzach. An den Hängen haben St. Blasien und die Johanniter grosse Weinberge.',
      'Bring das Weindorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  sins: {
    title: 'Sins, im Frühjahr 1300',
    text: [
      'Zwischen dem Ufer der Reuss und den Höhen des Lindenbergs liegt Sins im oberen Freiamt. Es gehört zum Amt Meienberg, dessen Städtchen mit Turm und Ringmauer die Habsburger gegründet haben. Das Burglehen halten Herren von Baldegg und Hünenberg.',
      'Über die Reuss setzt eine Fähre, und die Pfarrkirche hat schon lange ihren eigenen Pfarrer. Die Leute leben vom Acker, und drüben in Meienberg wird Markt gehalten.',
      'Bring das Dorf an der Reuss durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  merenschwand: {
    title: 'Merenschwand, im Frühjahr 1300',
    text: [
      'Am Rand der Reussebene liegt das Haufendorf Merenschwand. Bis vor sieben Jahren herrschten hier die Homberger, nun sind die Herren von Hünenberg die Herren des Dorfes.',
      'Ihnen gehört auch die Kirche St. Vitus, zu deren Pfarrei Benzenschwil zählt. Die Leute bestellen ihre Felder am Rand der Ebene, und die Reuss ist nie weit.',
      'Bring das Dorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  olsberg: {
    title: 'Olsberg, im Frühjahr 1300',
    text: [
      'Im unteren Fricktal liegt das Kloster Hortus Dei, eines der ältesten Häuser der Zisterzienserinnen im Land. Vor über sechzig Jahren kauften die Frauen das Dörfchen Olsberg und zogen hierher, und seither gehört ihnen Grund und Boden.',
      'Die Nonnen stammen meist aus dem Adel der Gegend. Rasch hat das Kloster Güter und die Rechte an den Kirchen von Magden und Diegten erworben.',
      'Bring das Klosterdorf durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  boswil: {
    title: 'Boswil, im Frühjahr 1300',
    text: [
      'Am Osthang des Lindenbergs über dem Bünztal liegt Boswil. Auf dem alten Kirchhügel, wo einst die Herren von Boswil sassen, ist die Kirche zu einer Kirchenburg ausgebaut worden.',
      'Das Fraumünster in Zürich hat hier seit alters einen Kelnhof, die Kapelle St. Martin gehört dem Kloster Muri. Über allem stehen die Habsburger, zu deren Amt Muri das Dorf zählt.',
      'Bring das Dorf am Lindenberg durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  biberstein: {
    title: 'Biberstein, im Frühjahr 1300',
    text: [
      'Zwischen Homberg und Aare steht die Burg Biberstein, um die ein kleiner Ort gewachsen ist. Die Habsburger halten hier hohes und niederes Gericht.',
      'Der Boden ist karg, doch der Fluss gibt Fische und trägt Schiffe. Zur Kirche gehen die Leute hinüber nach Kirchberg.',
      'Mache Biberstein stark, bevor es andere tun.',
    ],
  },
  wildegg: {
    title: 'Wildegg, im Frühjahr 1300',
    text: [
      'Auf einem Ausläufer des Kestenbergs, wo die Aare die erste Jurakette durchbricht, haben die Habsburger auf Klostergut von Murbach die Burg Wildegg gebaut. Sie ist Sitz einer kleinen Herrschaft mit eigenem Niedergericht.',
      'Als Lehen halten sie die Truchsessen von Habsburg und Wildegg, die auch die hintere Habsburg besitzen. Ein Dorf am Burgfuss gibt es noch nicht.',
      'Mache Wildegg stark, bevor es andere tun.',
    ],
  },
  // --- Tessin ---
  bellinzona: {
    title: 'Bellinzona, im Frühjahr 1300',
    text: [
      'Wo die Wege vom Gotthard, vom Lukmanier und vom San Bernardino zusammenlaufen, wacht das Castelgrande über den Flecken am Tessin. Bellinzona gehört zu Como, und die Rusca, treue Ghibellinen der Stadt, haben hier das Sagen.',
      'Eben entsteht ein Mauerring mit drei Toren, und auf dem Hügel nebenan bauen die Rusca eine zweite Burg. Como erhebt hier seinen Wegzoll – doch Mailand hat die Festung schon einmal genommen und vergisst sie nicht.',
      'Mache Bellinzona zum Schlüssel der Alpen – bis alle Täler ringsum auf seine Burgen hören.',
    ],
  },
  locarno: {
    title: 'Locarno, im Frühjahr 1300',
    text: [
      'Am Ufer des Langensees, links der Maggia, liegt der Flecken Locarno mit der Burg der Orelli. Seit fünfzig Jahren wechselt die Herrschaft zwischen der Kommune Como und dem Condottiere Simone Orelli, einem Freund der Visconti.',
      'Die Capitanei, der Adel des Ortes, ziehen Zölle, Zehnten und Marktgelder ein, die Bürger aber verwalten Markt, Mühlen und Weiden selbst. Am Hang wächst Wein, in der Ebene Korn.',
      'Mache Locarno zum Herz des Langensees – bis alle Täler ringsum auf den Flecken hören.',
    ],
  },
  airolo: {
    title: 'Airolo, im Frühjahr 1300',
    text: [
      'Am Südfuss des Gotthards liegt Airolo, das volkreichste Dorf der Leventina, mit der Kirche der Heiligen Nazarius und Celsus. Herren des Tals sind die Domherren von Mailand; vor zehn Jahren haben sich die Talleute gegen sie erhoben.',
      'Seit der Weg über den Pass offen ist, ziehen Säumer und Händler durchs Dorf und suchen Herberge und frische Tiere. Das Kornmass von Airolo gilt im ganzen Tal, doch die Winter hier oben sind lang.',
      'Bring das Dorf am Pass durch die Winter und mache es zum Tor des Südens.',
    ],
  },
  lugano: {
    title: 'Lugano, im Frühjahr 1300',
    text: [
      'Am grössten Arm des Luganersees liegt der alte Marktort Lugano, wo sich wichtige Handelswege kreuzen. Seit 1222 schickt Como den Podestà, und die Rusca, mächtige Herren aus Como, haben vor vierzehn Jahren hier ihre Burg vollendet.',
      'Bei San Lorenzo wohnen Chorherren, Franziskaner und Humiliaten haben ihre Häuser, und in den Werkstätten entsteht Tuch. Doch die Bürger, die einst eigene Konsuln hatten, möchten sich lieber selbst regieren.',
      'Mache Lugano zur ersten Stadt am See – bis alle Orte ringsum auf sie hören.',
    ],
  },
  mendrisio: {
    title: 'Mendrisio, im Frühjahr 1300',
    text: [
      'Am Hang des Monte Generoso liegt Mendrisio, seit 1140 eine eigene Gemeinde in der Grafschaft Seprio. Herr ist die Stadt Como, und jenseits der Morea steht auf dem Hügel die Burg der Torriani.',
      'Langobardische Geschlechter haben den Ort einst über das alte Balerna gehoben, doch seine Kirche gehört noch zur Mutterkirche dort. Die Humiliaten führen das Hospiz San Giovanni und seit gut dreissig Jahren ein Kloster.',
      'Mache Mendrisio stark, bevor es andere tun.',
    ],
  },
  biasca: {
    title: 'Biasca, im Frühjahr 1300',
    text: [
      'Wo Leventina, Bleniotal und Riviera zusammentreffen, liegt Biasca mit San Pietro, der ältesten Taufkirche der ambrosianischen Täler. Herr ist das Domkapitel von Mailand, doch dessen Hoheitsrechte üben die Orelli aus Locarno aus.',
      'Vor acht Jahren haben die Leute erreicht, dass ein Amt im Dorf durch Wahl besetzt wird. Seit der Gotthardweg offen ist, ziehen Händler durch; man lebt von Wald, Holzhandel, Vieh und den Äckern der Ebene.',
      'Bring Biasca durch die Winter und mache es zum Tor der drei Täler.',
    ],
  },
  faido: {
    title: 'Faido, im Frühjahr 1300',
    text: [
      'In der Mitte der Leventina, am Fuss der Piottino-Schlucht, liegt Faido. Herren des Tals sind die Domherren von Mailand, doch vor zehn Jahren haben sich die Talleute gegen sie erhoben.',
      'Wer mit Waren durchs Tal zieht, muss vor der engen Schlucht anhalten. Im Dorf steht die Kirche Sant’Andrea, getauft wird aber noch drüben in San Siro in Mairengo.',
      'Bring Faido durch die Winter und mache es zum Herz der Leventina.',
    ],
  },
  giornico: {
    title: 'Giornico, im Frühjahr 1300',
    text: [
      'Am Fuss der Biaschina-Schlucht, wo die Ebene des Tessins beginnt, liegt Giornico, Mittelpunkt einer grossen Nachbarschaft aus fünfzehn bis zwanzig Weilern. Herren sind die Domherren von Mailand, und hier wird Gericht für die Leventina gehalten.',
      'Die Kirche San Nicolao mit ihren gemeisselten Kapitellen gehört Benediktinern, darüber steht die Burg der Herren da Giornico. Der Gotthardweg bringt Verdienst, und im milden Klima gedeihen Reben und Kastanien.',
      'Mache Giornico zum Herz der unteren Leventina – bis das ganze Tal auf das Dorf hört.',
    ],
  },
  olivone: {
    title: 'Olivone, im Frühjahr 1300',
    text: [
      'Zuoberst im Bleniotal, in einer weiten Mulde am Monte Sosto, liegt Olivone mit seiner Pfarrkirche San Martino. Herren sind die Domherren von Mailand; gegen die Herren aus Locarno, denen sie das Tal anvertraut hatten, hat sich das Dorf schon einmal erhoben.',
      'Die Versammlung der Freien verwaltet Wälder, Alpen und Weiden bis hinauf zum Lukmanier, ihr Recht ist seit 1237 aufgeschrieben. Am Passweg nehmen die Hospize von Casaccia und Camperio Reisende auf, doch die Winter sind lang.',
      'Bring Olivone durch die Winter und mache es zum Tor des Lukmaniers.',
    ],
  },
  malvaglia: {
    title: 'Malvaglia, im Frühjahr 1300',
    text: [
      'Im unteren Bleniotal, am Weg zum Lukmanier, liegt Malvaglia vor dem Eingang seines wilden Seitentals. Das Tal gehört den Domherren von Mailand, die ihre Rechte durch die Orelli ausüben lassen.',
      'Hoch über dem Dorf klebt eine Burg in der Felswand, die Casa dei Pagani. Die Kirche des heiligen Benedikt trägt einen steinernen Glockenturm, und man lebt von Vieh, Äckern und Reben.',
      'Bring Malvaglia durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  claro: {
    title: 'Claro, im Frühjahr 1300',
    text: [
      'In der Riviera, nördlich von Bellinzona, liegt Claro am Fuss des Berges. Seine Güter gehören seit 1120 dem Domkapitel von Mailand, das im festen Haus Cortauro Zehnten und Abgaben einziehen lässt.',
      'Doch auch der Adel aus Locarno macht sich breit: Die Capitanei haben in Scubiago eine Burg errichtet. Man lebt von den Äckern der Talebene, und über dem Dorf steht eine Marienkirche.',
      'Mache Claro stark, ehe Mailand oder Locarno es tun.',
    ],
  },
  magadino: {
    title: 'Magadino, im Frühjahr 1300',
    text: [
      'Am oberen Ende des Langensees, nahe der Mündung des Tessins, liegt der Hafen Magadino am Rand der feuchten Ebene. Den Wegzoll auf die Waren aus der Lombardei ziehen die Capitanei von Locarno ein, die ihre Rechte vom Bischof von Como haben.',
      'Wer mit Gütern nach Norden will, legt hier an. Zur Kirche geht man hinüber nach San Pietro in Vira, und in Quartino halten Benediktiner ihr Priorat.',
      'Mache Magadino zum ersten Hafen am Langensee – bis alle Orte ringsum auf ihn hören.',
    ],
  },
  gordola: {
    title: 'Gordola, im Frühjahr 1300',
    text: [
      'Am Ausgang des Verzascatals wohnen die Leute von Gordola auf den Hügeln, denn unten ist Sumpf, und der Langensee reicht bis an die Mauern der Burg. Burg und Rechte haben die Capitanei von Locarno vom Bischof von Como zu Lehen.',
      'Als einziges Dorf der Landschaft Locarno wählt Gordola seinen Pfarrer selbst. Man lebt von Äckern und Vieh, und im Kloster der Humiliaten wohnen Brüder und Schwestern.',
      'Mache Gordola zum Tor der Verzasca – und zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  ascona: {
    title: 'Ascona, im Frühjahr 1300',
    text: [
      'Am rechten Ufer des Maggiadeltas, an einer Bucht des Langensees, liegt der Flecken Ascona. Hier wohnen Geschlechter der Capitanei von Locarno: Die Duni halten die Burg San Michele vom Bischof von Como, die Orelli die alte Feste San Materno.',
      'Kaum ein Ort am See hat so viele Burgen, und eine davon ist schon wieder geschleift. Die Leute leben von Äckern, Vieh und Fischfang und teilen Alpen und Wälder mit Locarno.',
      'Mache Ascona stark, bevor es andere tun.',
    ],
  },
  brissago: {
    title: 'Brissago, im Frühjahr 1300',
    text: [
      'An den steilen Ufern des Langensees, zwischen Valmara und Valle di Creda, liegt Brissago. Das Dorf untersteht unmittelbar dem Reich und regiert sich weitgehend selbst; seine drei Nachbarschaften wählen je einen Konsul, und seit elf Jahren ist ihr Dorfrecht aufgeschrieben.',
      'Man lebt von Äckern, Vieh und Fischfang, an den Bächen gehen Mühlen, Hammerschmieden und Sägen. Auf der grossen Insel vor dem Ufer haben Humiliaten ein Kloster gegründet.',
      'Halte Brissago frei und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  cevio: {
    title: 'Cevio, im Frühjahr 1300',
    text: [
      'Wo die Rovana in die Maggia mündet, liegt Cevio, der Hauptort des Maggiatals, wo sich die Talleute versammeln. Das Tal gehört zur Landschaft Locarno, über die bald die Kommune Como, bald der Condottiere Simone Orelli gebietet.',
      'Die Kirche San Giovanni Battista ist Mutterkirche für die Dörfer weiter oben im Tal. Man lebt von kleinen Äckern, Vieh und Wald und bricht harten Stein.',
      'Bring Cevio durch die Winter und mache es zum Herz des Maggiatals.',
    ],
  },
  maggia: {
    title: 'Maggia, im Frühjahr 1300',
    text: [
      'Im unteren Maggiatal liegt Maggia mit der ältesten Pfarrkirche des Tals; um das Jahr 1000 hat sie sich von San Vittore in Muralto gelöst und ist selbst Mutterkirche geworden. Das Dorf gehört zur Landschaft Locarno, über die bald Como, bald Simone Orelli gebietet.',
      'Schon zur Römerzeit wurden hier Tote bestattet. Wer im Tal etwas aufbauen will, findet Wald und Stein, aber wenig ebenes Land.',
      'Bring Maggia durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  intragna: {
    title: 'Intragna, im Frühjahr 1300',
    text: [
      'Auf einem Geländesporn, wo Isorno und Melezza zusammenfliessen, reihen sich die Häuser von Intragna an der Strasse entlang. Grundherren sind der Bischof von Como und die Capitanei von Locarno.',
      'Mit Golino und Verdasio bildet das Dorf eine Nachbarschaft, und zur Kirche geht man nach San Giorgio in Golino. Man lebt von kleinen Äckern und vom Vieh an den Hängen.',
      'Bring Intragna durch die Winter und mache es zum ersten Dorf der Täler.',
    ],
  },
  agno: {
    title: 'Agno, im Frühjahr 1300',
    text: [
      'Am Nordende eines Arms des Luganersees, an der Strasse von Varese zum Monte Ceneri, liegt Agno. Es ist der Hauptort einer grossen Pieve, die seit bald dreihundert Jahren dem Bischof von Como gehört.',
      'In der Kirche San Giovanni Battista singen Chorherren unter ihrem Propst. Agno ist ein alter Handelsort, und die Wege aus dem ganzen Tal führen hierher.',
      'Mache Agno zum Herz der Pieve – bis alle Dörfer ringsum auf es hören.',
    ],
  },
  morcote: {
    title: 'Morcote, im Frühjahr 1300',
    text: [
      'Zwischen dem Luganersee und dem Monte Arbostora drängt sich Morcote ans Ufer. Seit zweihundert Jahren wacht eine Burg über die Schiffe auf dem See, und das Dorf ist mit ihr aufgeblüht.',
      'Oben auf dem Fels ist die Kirche Santa Maria del Sasso entstanden. Como und Mailand haben schon oft um den Ort gekämpft, und die Leute wissen, wie schnell sich das Blatt wendet.',
      'Mache Morcote zur Perle am See – und zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  'riva-san-vitale': {
    title: 'Riva San Vitale, im Frühjahr 1300',
    text: [
      'Am Südende des Luganersees, am Fuss des Monte San Giorgio, liegt Riva San Vitale, einer der ältesten Kirchorte des Bistums Como. Die Pieve mit ihren Chorherren untersteht der Stadt Como.',
      'Neben der Pfarrkirche steht seit achthundert Jahren die Taufkirche San Giovanni. Im Krieg gegen Mailand war der Hafen ein Stützpunkt der Comasker Schiffe; man lebt von Feldern, Fischfang und Ziegeln.',
      'Mache Riva zum Herz des Südufers – bis alle Dörfer ringsum auf es hören.',
    ],
  },
  stabio: {
    title: 'Stabio, im Frühjahr 1300',
    text: [
      'Im südlichen Hügelland liegt Stabio, wo schon Römer und Langobarden ihre Toten bestattet haben. Güter und Rechte besitzen hier die Klöster Sant’Abbondio in Como und Sant’Ambrogio in Mailand.',
      'Die alte Kirche Santi Pietro e Lucia ist neu gebaut worden, und im Dorf steht eine zweite Kirche der Heiligen Jakob und Christoph. Man lebt von Äckern, Vieh und Reben.',
      'Mache aus Stabio mehr als ein Dorf zwischen Como und Mailand.',
    ],
  },
  balerna: {
    title: 'Balerna, im Frühjahr 1300',
    text: [
      'Balerna ist der alte Hauptort einer Pieve, die fast das ganze Land um Mendrisio umfasst. Lange gehörte es zum Comasker Stadtviertel Porta Sala, nun steht es unter dem Bischof von Como.',
      'In der Stiftskirche San Vittore leben Chorherren, die Zehnten einziehen und in der ganzen Pieve Gastung fordern dürfen. Doch das aufstrebende Mendrisio macht dem alten Kirchort längst den Rang streitig.',
      'Mache Balerna wieder zum ersten Ort der Pieve – bis alle Dörfer auf es hören.',
    ],
  },
  tesserete: {
    title: 'Tesserete, im Frühjahr 1300',
    text: [
      'In der Mitte der Capriasca, einem Tal nördlich von Lugano, liegt Tesserete mit der Mutterkirche Santo Stefano. Weltlich gebietet hier Como, doch kirchlich gehört das Tal zu Mailand und feiert nach ambrosianischem Brauch.',
      'Die Dörfer der Pieve besitzen Alpen, Weiden, Maiensässe und Wälder gemeinsam. Unten liegen Häuser und Felder, darüber die Maiensässe, die man im Sommer bezieht.',
      'Mache Tesserete zum Herz der Capriasca – bis alle Dörfer des Tals auf es hören.',
    ],
  },
  sonvico: {
    title: 'Sonvico, im Frühjahr 1300',
    text: [
      'Am Nordrand des Cassaratetals, vor den Felszähnen der Denti della Vecchia, liegt Sonvico an der Strasse von Como nach Bellinzona. Der alte Hof mit Dino und Villa gehört seit mehr als zweieinhalb Jahrhunderten dem Kloster San Carpoforo in Como.',
      'Die Kapelle San Martino ist uralt, Pfarrkirche aber ist noch die Mutterkirche in Lugano. Man lebt von Roggen, Reben und Vieh an den Hängen.',
      'Mache Sonvico stark, bevor es andere tun.',
    ],
  },
  carona: {
    title: 'Carona, im Frühjahr 1300',
    text: [
      'Hoch zwischen San Salvatore und Arbostora liegt Carona, mit weitem Blick auf den Luganersee. Mit dem alten Ort Ciona bildet es wohl eine Kastlanei der Bischöfe von Como.',
      'Nahebei hat Guglielmo della Torre vor über achtzig Jahren das Stift Santa Maria di Torello gegründet. Das Dorf selbst ist klein und hat noch keine eigene Pfarrei.',
      'Bring Carona durch die Winter und mache es zu mehr, als ihm irgendwer zutraut.',
    ],
  },
  bironico: {
    title: 'Bironico, im Frühjahr 1300',
    text: [
      'Am Fuss des Monte Ceneri, an der Strasse über den Pass, liegt Bironico, einst Mittelpunkt der Carvina im Vedeggiotal. Das Dorf untersteht der Stadt Como, und eben haben sich die Rusca, ein mächtiges Geschlecht aus Como, hier niedergelassen.',
      'Die Pfarrkirche San Martino ist Mutterkirche für Camignolo, Medeglia, Rivera und weitere Dörfer. Man lebt vom Vieh, von Maiensässen und Alpweiden.',
      'Mache Bironico zum Wächter am Ceneri – bis alle Dörfer im Tal auf es hören.',
    ],
  },
  giubiasco: {
    title: 'Giubiasco, im Frühjahr 1300',
    text: [
      'Südlich von Bellinzona, wo die Wege vom Monte Ceneri, vom San Jorio und von den Alpenpässen zusammenkommen, liegt Giubiasco. Es teilt das Geschick von Bellinzona und gehört zum Herrschaftsbereich von Como.',
      'Die Rechte des fernen Klosters San Pietro in Ciel d’Oro in Pavia hat der Comasker Adam von Contone übernommen, und die Nachbarschaften lösen sie mit Geld ab. Vor über hundert Jahren hat Kaiser Barbarossa hier den Locarnesern ihre Freiheit verbrieft.',
      'Mache Giubiasco zur Kreuzung, an der niemand vorbeikommt.',
    ],
  },
  arbedo: {
    title: 'Arbedo, im Frühjahr 1300',
    text: [
      'Nördlich von Bellinzona, wo die Moesa in den Tessin fliesst, liegt Arbedo an der alten Strasse vom Monte Ceneri zum Lukmanier. Es gehört zur Grafschaft Bellinzona und damit zum Machtbereich von Como.',
      'An der Brücke über die Moesa steht die Kirche San Cristoforo, und beim alten Kirchlein San Paolo haben schon die Langobarden ihre Toten bestattet. Als Tor zu Bellinzona hat Arbedo oft Krieger durchziehen sehen.',
      'Mache Arbedo zum Tor des Nordens – bis alle Wege durch dein Dorf führen.',
    ],
  },
};

// Kurzbeschreibung der Startorte auf dem Startbildschirm
export const START_INFO = {
  bern: 'Viel Ackerland und Handel, grosser Anfangsbestand. Die Bürger sind anspruchsvoll.',
  thun: 'Fischerei und Handel am See, die Burg schützt. Weniger Ackerland.',
  reutigen: 'Holz und Stein im Überfluss, aber wenig Ackerland und harte Winter.',
  frauenfeld: 'Habsburgische Stadt mit viel Ackerland an Thur und Murg, grosser Anfangsbestand.',
  arbon: 'Fischerei und Handel am Bodensee, die Burg schützt. Kaum Wald.',
  tobel: 'Kleines Dorf der Johanniter im Hügelland: karge Böden, kalte Winter, wenig Stein.',
  // --- recherchierte Kurzbeschreibungen ---
  koeniz: 'Ackerland im Hügelland, nah an Bern und seinem Markt. Wenig Fischerei.',
  muri: 'Fruchtbare Terrassen und der Berner Markt vor der Tür. Wenig Wald.',
  bolligen: 'Wald im Grauholz und am Bantiger, Ackerland an der Worble, Bern ist nah.',
  bremgarten: 'Fischerei und Fähre an der Aare, wenig Platz auf der Halbinsel. Die Burg liegt in Trümmern.',
  worb: 'Ackerland im Worblental, Wald ringsum, die Burg schützt.',
  belp: 'Ackerland am Ausgang des Gürbetals, aber Hochwasser im Moos. Die Burg ist zerstört.',
  muensingen: 'Gutes Ackerland im Aaretal und Handel auf dem Weg ins Oberland.',
  konolfingen: 'Ackerland an der Hohsträss, nasse Weiden im Moos. Gerichtsort, aber kein Markt.',
  wichtrach: 'Fruchtbarer Talboden an der Aare und Handel an der Landstrasse Bern–Thun.',
  gerzensee: 'Fischerei im kleinen See, Wald am Belpberg, aber wenig Ackerland.',
  oberdiessbach: 'Wald und Hügel, die Burg Diessenberg schützt. Ackerland nur in kleinen Stücken.',
  kiesen: 'Klein und ruhig an der Aare: Fischerei und Weide, wenig Ackerland.',
  riggisberg: 'Hügelland zwischen Längenberg und Gurnigel: Wald und Weide, mässig Ackerland.',
  schwarzenburg: 'Hügel, Wald und tiefe Flussgräben, die Grasburg schützt. Wenig Ackerland.',
  wattenwil: 'Wald und Weide am Gurnigel, aber die Gürbe überschwemmt den Talboden.',
  blumenstein: 'Wald und Weide am Fuss der Berge, wenig Ackerland und harte Winter.',
  uetendorf: 'Ackerland auf den Moränen, Weiden an der Kander, aber Hochwasser droht.',
  thierachern: 'Ackerland und Allmend an der Aare, doch die Kander bringt Hochwasser.',
  amsoldingen: 'Fischerei im See, Ackerland und Zehnten des Stifts. Wenig Handel.',
  steffisburg: 'Wasserkraft an der Zulg, Reben und Ackerland, nah an Thun und seinem Markt.',
  hilterfingen: 'Fischerei und Reben am See, aber wenig Ackerland am steilen Ufer.',
  sigriswil: 'Holz und Alpweiden am Berg, Fischerei am See, aber wenig Ackerland.',
  spiez: 'Markt und Fischerei am See, die Burg schützt. Wenig Ackerland.',
  wimmis: 'Handel am Eingang zum Simmental, die Burg schützt. Wenig Ackerland, viel Stein.',
  laupen: 'Handel an der Strasse Bern–Freiburg, Fischerei an Sense und Saane, die Burg schützt.',
  biel: 'Reben, Fischerei und Handel am See, die Burg schützt. Wenig Ackerland am steilen Jurahang.',
  nidau: 'Fluss und See schützen die Wasserburg, Fischerei. Aber nasser Boden und wenig Ackerland.',
  bueren: 'Handel und Zoll an der Aare, die Burg schützt. Wenig Platz für Ackerland.',
  aarberg: 'Handel an der einzigen Aarebrücke, Mauern und Wasser schützen. Wenig Platz für Ackerland.',
  erlach: 'Wein, Fischerei und Schifffahrt am See, die Burg schützt. Wenig Ackerland am Hang.',
  ins: 'Ackerland am Hang, unten das sumpfige Grosse Moos. Wenig Handel, keine Burg.',
  lyss: 'Viel Ackerland in der Ebene, aber Hochwasser droht. Keine Burg, wenig Handel.',
  twann: 'Wein und Fischerei am See, aber kaum Ackerland zwischen Fels und Wasser.',
  muenchenbuchsee: 'Gutes Ackerland am Moosseetal, die Komturei bringt Pilger. Kein Markt, keine Burg.',
  jegenstorf: 'Viel Ackerland nahe Bern, die Wasserburg schützt. Kaum Handel.',
  fraubrunnen: 'Reiches Ackerland und Klosterhöfe, Gaben aus den Städten. Keine Burg schützt.',
  frienisberg: 'Viel Ackerland und Zehnten aus 45 Dörfern, Reben am See. Keine Burg, kein Markt.',
  utzenstorf: 'Ackerland in der Emmeebene, die Burg Landshut schützt. Hochwasser der Emme.',
  burgdorf: 'Handel, Markt und Brückenzoll an der Emme, die Burg schützt. Etwas Ackerland.',
  kirchberg: 'Wochenmarkt und Ackerland an der Emme. Nur einfache Befestigung.',
  sumiswald: 'Viel Wald und Weide bis an den Napf, aber wenig Ackerland. Das Spital bringt Ansehen.',
  langnau: 'Wald und Weide im Hügelland, aber wenig Ackerland. Viele Herren, kaum Handel.',
  signau: 'Wald und Weide im hohen Hügelland, wenig Ackerland und lange Winter.',
  trub: 'Viel Wald und Weide im engen Tal, aber wenig Ackerland und harte Winter.',
  langenthal: 'Wässermatten und Ackerland an der Langete. Keine Burg, kaum Handel.',
  herzogenbuchsee: 'Gutes Ackerland im Oberaargau, Zinsen an den Propst. Keine Burg schützt.',
  wangen: 'Handel am Aareübergang, Burg und Mauern schützen. Mässig Ackerland.',
  aarwangen: 'Ackerland im Langetal und Handel an der Aarebrücke. Die Wasserburg schützt nur wenig.',
  huttwil: 'Kleines Mauerstädtchen im Hügelland, die Mauer schützt. Wenig Ackerland und Handel.',
  wiedlisbach: 'Ackerland zwischen Aare und Jurafuss, Wald am Jurahang, Mauern schützen. Noch kein Wochenmarkt.',
  aarmuehle: 'Fruchtbares Bödeli zwischen zwei Seen, Fischerei, das Kloster bringt Ansehen. Wenig Stein.',
  unterseen: 'Handel und Schifffahrt zwischen zwei Seen, Mauern schützen. Wenig Ackerland.',
  brienz: 'Fischerei, Schifffahrt und gute Alpen, aber wenig Ackerland zwischen Fels und See.',
  meiringen: 'Säumerverkehr über vier Pässe und gute Alpen, aber wenig Ackerland und lange Winter.',
  grindelwald: 'Weite Alpen und viel Holz am Fuss der Gletscher, aber kurze Sommer und wenig Ackerland.',
  lauterbrunnen: 'Viel Holz und Stein, Alpen für das Vieh, aber kaum Ackerland und harte Winter.',
  frutigen: 'Wege über die Walliser Pässe, viel Holz und Weide, Burgen schützen. Wenig Ackerland.',
  adelboden: 'Viel Wald und weite Alpen, aber kaum Ackerland und sehr lange Winter.',
  erlenbach: 'Holz und Weide im Simmental, alte Wehrbauten schützen das Dorf. Wenig Ackerland.',
  zweisimmen: 'Saumverkehr und Weiden im oberen Simmental, die Burg schützt. Wenig Ackerland, lange Winter.',
  saanen: 'Vieh, Alpen und Wald im Überfluss, Säumerei ins Wallis. Wenig Ackerland, lange Winter.',
  lenk: 'Weite Alpen und viel Holz, aber kaum Ackerland und sehr lange Winter.',
  laneuveville: 'Weinbau und Fischerei am See, die Burg schützt die Grenze. Wenig Ackerland.',
  moutier: 'Wald und Weiden im Jura, das Stift bringt Ansehen. Wenig Ackerland in den Klusen.',
  saintimier: 'Viel Wald und Weide im Juratal, das Stift bringt Ansehen. Wenig Ackerland, harte Winter.',
  tavannes: 'Verkehr über Pierre Pertuis, viel Wald und Weide im Jura. Wenig Ackerland, lange Winter.',
  courtelary: 'Wald und Juraweiden, ruhiges Bauerndorf im Erguel. Wenig Ackerland, lange Winter.',
  bellelay: 'Wald und Weiden auf der rauen Jurahöhe, die Abtei bringt Ansehen. Wenig Ackerland.',
  porrentruy: 'Gutes Ackerland und Markt in der Ajoie, Mauern und Schloss schützen. Die Grenze ist nah.',
  delemont: 'Ackerland im weiten Becken, Wald im Jura, die Mauern schützen. Kaum Fischerei.',
  saintursanne: 'Wald und Fischerei am Doubs, das Stift bringt Ansehen. Wenig Ackerland im engen Tal.',
  saignelegier: 'Viel Wald und weite Weiden auf der Jurahöhe, aber kaum Ackerland und harte Winter.',
  weinfelden: 'Fruchtbares Thurtal mit viel Ackerland, die Burg schützt. Wald am Ottenberg.',
  bischofszell: 'Markt und Handel an der Thurbrücke, Mauer und Burg schützen.',
  diessenhofen: 'Rheinbrücke, Markt und Fischerei, Burg und Mauern schützen. Gutes Ackerland.',
  steckborn: 'Markt am Untersee, ein Turm schützt. Ackerland zwischen See und Hang knapp.',
  kreuzlingen: 'Handel mit der nahen Stadt Konstanz, gutes Ackerland am See.',
  romanshorn: 'Ackerland und Fischerei am Bodensee, aber keine Burg schützt.',
  amriswil: 'Viel Ackerland im Aachtal, aber kaum Handel und kein Schutz.',
  sulgen: 'Ackerland zwischen Thur und Aach, grosse Pfarrei, aber kein Schutz.',
  buerglen: 'Fruchtbares Thurtal, die Burg schützt. Noch kein Markt und wenig Handel.',
  pfyn: 'Ackerland an der Thur, Reste des Römerkastells bieten etwas Schutz.',
  ittingen: 'Stilles Stift über der Thur mit etwas Ackerland, aber arm und ohne Schutz.',
  matzingen: 'Viel Wasser und Ackerland im Murgtal, Reben am Hang. Kein Schutz.',
  stettfurt: 'Ackerland und Reben am Immenberg, die Burg Sonnenberg schützt.',
  thundorf: 'Hügelland mit Wald am Wellenberg, mässig Ackerland. Kein Schutz.',
  aadorf: 'Ackerland im Tal der Lützelmurg, aber keine Burg schützt.',
  waengi: 'Ackerland und Wasser im Murgtal, alter Gerichtsort. Wenig Schutz.',
  sirnach: 'Ackerland im Murgtal und Wald an den Hängen, aber kein eigener Schutz.',
  fischingen: 'Viel Wald und Holz im Hörnligebiet, wenig Ackerland und harte Winter.',
  lommis: 'Hügeliges Ackerland, Wald in der Nähe. Mächtige Nachbarn ringsum.',
  bettwiesen: 'Kleines Dorf mit Äckern und Reben, die nahe Stadt Wil bringt Handel.',
  affeltrangen: 'Ackerland im Hügelland, die Johanniter von Tobel sind nah. Wenig Handel.',
  wigoltingen: 'Äcker und Reben am Seerücken, die Burg Altenklingen ist nah.',
  muellheim: 'Ackerland in der Thurebene, Wald am Seerücken. Der Schutzherr ist fern.',
  herdern: 'Sonnenhang am Seerücken mit Äckern und Wald, eine kleine Burg schützt.',
  uesslingen: 'Ackerland an der Thur, an der Strasse nach Schaffhausen. Wenig Schutz.',
  basadingen: 'Weites Ackerland nahe dem Rhein, die Stadt Diessenhofen ist nah.',
  eschenz: 'Fischerei und Ackerland am Ausfluss des Rheins. Kein Schutz.',
  mammern: 'Fischerei am Untersee, Reben am Hang. Die Neuburg schützt.',
  ermatingen: 'Fischerei und Reben am Untersee, nah beim Kloster. Kein Schutz.',
  taegerwilen: 'Nahe der Stadt Konstanz: Handel und Ackerland, die Burg Kastell schützt.',
  berg: 'Ackerland auf der Anhöhe, aber kaum Schutz und wenig Handel.',
  altnau: 'Ackerland und Reben am Bodensee, Fischerei möglich. Kein Schutz.',
  guettingen: 'Ackerland und Fischerei am Bodensee, die Freiherren schützen das Dorf.',
  uttwil: 'Kleines Seedorf mit Ackerland und Fischerei, viele Herren, kein Schutz.',
  erlen: 'Ackerland zwischen Thur und Aach, aber kein Schutz und wenig Handel.',
  egnach: 'Weites Ackerland am Bodensee, verstreute Höfe, kein Schutz.',
  // --- Uri ---
  altdorf: 'Kirchort im Reusstal am Weg zum Gotthard: Wiesen und Vieh. Die Fraumünsterabtei ist hier Grundherr.',
  silenen: 'Rastort der Säumer am Gotthardweg, viel Holz und Stein. Kaum Ackerland, der Meierturm schützt.',
  andermatt: 'Säumerei am Gotthard bringt Zoll, Sennhütten Käse. Kaum Wald, sehr lange Winter, Habsburg ist Vogt.',
  fluelen: 'Hafen am Urnersee: Fischerei und Umschlag der Gotthardwaren. Wenig Ackerland zwischen Fels und See.',
  'buerglen-ur': 'Meierhof der Fraumünsterabtei am Schächental: Vieh, Alpen und Käse. Wenig Ackerland.',
  schattdorf: 'Wiesen am Talboden und Alpen am Hang, Altdorf ist nah. Wildbäche bringen Geröll.',
  attinghausen: 'Burg der Freiherren am Weg zur Surenen, Wald und Weide. Wenig Ackerland, kein Markt.',
  seedorf: 'Fischerei am See, das Lazariterhaus bringt Ansehen. Wenig Ackerland im Ried.',
  erstfeld: 'Vieh und Alpen am Weg zum Gotthard, viel Holz. Wenig Ackerland, Lawinen im Winter.',
  unterschaechen: 'Hoch im Schächental: Alpen und Käse, Weg zum Klausen. Kaum Ackerland, harte Winter.',
  wassen: 'Säumerei am Weg zum Gotthard, viel Holz und Stein. Kaum Ackerland, lange Winter.',
  hospental: 'Wo Gotthard und Furka sich treffen: Säumerei, der Turm schützt. Kaum Wald, harte Winter.',
  // --- Schwyz ---
  schwyz: 'Kirchdorf der freien Landleute unter den Mythen: Weiden und Vieh. Einsiedeln und Habsburg sind nah.',
  arth: 'Fischerei am Zugersee und Handel am Weg nach Schwyz. Habsburg und Hünenberg erheben Ansprüche.',
  muotathal: 'Enges Tal: viel Holz, Alpen und Käse aus der Sennhütte. Wenig Ackerland, harte Winter.',
  brunnen: 'Hafen von Schwyz: Fischerei und Schiffe auf dem See. Wenig Ackerland, die Muota tritt oft über.',
  steinen: 'Freie Bauern am Weg über den Sattel, Weiden und etwas Ackerland. Kein Schutz.',
  kuessnacht: 'Vogtei am See: Fischerei und Handel zwischen Luzern und Zug, die Burg schützt.',
  gersau: 'Fischerei am Fuss der Rigi, kaum Ackerland am steilen Ufer. Habsburg ist Herr.',
  sattel: 'Wegscheide von Schwyz nach Ägeri und an den Zürichsee: Wald und Weide, wenig Acker, lange Winter.',
  einsiedeln: 'Kloster mit Pilgern und Ansehen, viel Wald und Weide. Raues Hochland, Streit mit Schwyz.',
  pfaeffikon: 'Klosterhof am Zürichsee: Fischerei, Weiden und Reben. Über den See ist Zürich nah.',
  lachen: 'Fischerei am Zürichsee und Weiden in der March. Einsiedeln und Schwyz sind nah.',
  altendorf: 'Die Burg Alt-Rapperswil schützt, Äcker und Fischerei am See. Einsiedeln ist nah.',
  // --- Unterwalden ---
  sarnen: 'Mutterkirche Obwaldens am Sarnersee: Mühle an der Aa, Weiden und Alpen. Habsburg ist fern.',
  stans: 'Älteste Pfarrei Nidwaldens: Viehwirtschaft und Jahrmarkt. Engelberg ist ein mächtiger Nachbar.',
  engelberg: 'Klostertal unter dem Titlis: Vieh, Milch und Holz. Kaum Ackerland, sehr lange Winter.',
  kerns: 'Terrasse am Eingang des Melchtals: Äcker, Weiden und viel Wald. Kein Schutz.',
  sachseln: 'Am Sarnersee: Fischerei, Äcker und Vieh am Hang. Kein Schutz.',
  alpnach: 'Viel Holz am Pilatus, Fischerei am See. Habsburg ist neuer Herr, daneben freie Bauern.',
  giswil: 'Die Burg der Herren von Rudenz schützt, Fischerei am See, Weg zum Brünig. Wenig Ackerland.',
  lungern: 'Weg über den Brünig, Fischerei im See. Wenig Ackerland, lange Winter.',
  buochs: 'Fischerei am See, Wiesen auf dem Schwemmland der Aa. Das Kloster Engelberg hält hier einen Hof.',
  beckenried: 'Verstreute Höfe am See: Fischerei, Wald und Alpen am Hang. Kaum Ackerland.',
  stansstad: 'Landeplatz an der Seeenge: Fischerei und Weg zum Brünig. Kaum Ackerland zwischen Fels und Wasser.',
  wolfenschiessen: 'Wald und Alpen im engen Engelbergertal, Käse aus der Sennhütte. Wenig Ackerland.',
  // --- Zug ---
  zug: 'Habsburgische Stadt am See: Markt, Schiffe und Fischerei. Mauer und Burg schützen.',
  huenenberg: 'Burg der Herren von Hünenberg, Ackerland zwischen Reuss und See. Habsburg ist nah.',
  aegeri: 'Hochtal am See: Fischerei, Holz und Alpen. Wenig Ackerland, harte Winter, Einsiedeln ist Herr.',
  baar: 'Weite Ebene mit gutem Ackerland an der Lorze, Zug ist nah. Kein Schutz.',
  cham: 'Fischerei, Mühlen und Äcker am Nordufer des Zugersees. Die Hünenberger sind hier Herren.',
  steinhausen: 'Ackerland und Riedwiesen zwischen Zug und Cham. Die Hünenberger sind Herren, kein Schutz.',
  risch: 'Fischerei und Äcker am Westufer des Zugersees. Die Herren von Hünenberg sind nah.',
  menzingen: 'Hügelland mit Wald und Weide, wenig Ackerland und raue Winter.',
  walchwil: 'Fischerei am Zugersee, Holz am Zugerberg. Kaum Ackerland am steilen Hang.',
  // --- Glarus ---
  glarus: 'Altes Dorf mit Markt und Mutterkirche: Schafe, Weiden und Alpen. Habsburg ist Vogt und Meier.',
  naefels: 'Eingang ins Glarnerland, die Burg schützt. Nasse Linthebene, Wald am Hang.',
  elm: 'Zuhinterst im Sernftal: Schafe, Alpen und viel Holz. Kaum Ackerland, sehr lange Winter.',
  netstal: 'Wald und Alpen am Eingang ins Klöntal, Glarus ist nah. Wenig Ackerland.',
  niederurnen: 'Die Burg Oberwindegg schützt, Weiden im Linthried. Hochwasser droht.',
  bilten: 'Weiden im nassen Linthried, Wald am Hang. Wenig Ackerland, Hochwasser.',
  schwanden: 'Mitten im Tal an Sernf und Linth: Wald und Alpen. Wenig Ackerland.',
  matt: 'Enges Sernftal: Holz, Alpen und Käse, kaum Ackerland, Lawinen im Winter.',
  linthal: 'Weg über den Klausen, Schafe, Alpen und Wald. Kaum Ackerland, sehr lange Winter.',
  // Luzern
  luzern: 'Handel über den Gotthard, Fischerei und Markt am See. Wenig eigenes Ackerland.',
  sempach: 'Fischerei und Ackerland am See, Handel an der Gotthardstrasse.',
  entlebuch: 'Wald und Weiden im Bergtal, aber raue Winter und kaum Ackerland.',
  kriens: 'Weiden und Vieh am Pilatus, Holz am Berg. Wildbäche bedrohen die Felder.',
  horw: 'Fischerei am See und etwas Ackerland. Sumpfiger Talboden, wenig Platz.',
  malters: 'Gutes Ackerland und Mühlen an der Emme, aber oft Hochwasser.',
  emmen: 'Ackerland und Vieh am Zusammenfluss von Emme und Reuss, nahe der Stadt.',
  ebikon: 'Ackerland am Rotsee und Verkehr auf der Strasse nach Zürich.',
  root: 'Gutes Ackerland im Rontal an der Reuss, aber viele Herren mischen mit.',
  meggen: 'Fischerei am See und mildes Klima, die Burg Neu-Habsburg schützt.',
  weggis: 'Fischerei, Reben und Alpweiden am See, aber kaum ebenes Ackerland.',
  vitznau: 'Fischerei und Holz an der Rigi, aber kaum Ackerland und steile Hänge.',
  rothenburg: 'Die Burg schützt, Ackerland ringsum. Sitz eines grossen Amtes.',
  sursee: 'Handel an der Gotthardstrasse, Markt und Fischerei am See. Holzhäuser brennen leicht.',
  beromuenster: 'Ackerland und Abgaben des reichen Stifts, aber wenig Handel und kein See.',
  hochdorf: 'Viel Ackerland im Seetal und Fischerei am Baldeggersee.',
  hitzkirch: 'Ackerland und Fischerei am Baldeggersee, der Orden bringt Ansehen.',
  'eschenbach-lu': 'Zoll am Reussübergang und Ackerland zwischen Reuss und Seetal.',
  willisau: 'Viel Ackerland und Holz am Napf, an der Strasse nach Bern. Noch keine Mauern.',
  wolhusen: 'Burgen an der Emme und der Weg ins Entlebuch, Holz und Weiden. Wenig Ackerland.',
  ruswil: 'Viel Ackerland und eine reiche Pfarrei im Hügelland, kein See.',
  schuepfheim: 'Weiden und Holz im Bergtal, aber harte Winter und kaum Ackerland.',
  escholzmatt: 'Hochtal mit Weiden und Wald, aber lange, schneereiche Winter und wenig Korn.',
  'st-urban': 'Fruchtbare Wässermatten, Ackerland und Ziegel aus der Klosterziegelei.',
  reiden: 'Ackerland im Wiggertal, der Orden bringt Ansehen. Wenig Handel.',
  ettiswil: 'Ackerland am Moos, Mühle und Herberge an der Strasse. Kaum Stein.',
  triengen: 'Ackerland im Suhrental, eigenständige Herren. Weder See noch Berg.',
  buttisholz: 'Ackerland am Rottal, feuchter Talboden. Wenig Handel, kein Stein.',
  neuenkirch: 'Ackerland und Fischerei am Sempachersee, das Kloster bringt Ansehen.',
  // Zürich
  zuerich: 'Handel und Markt am See, Fischerei und Ackerland. Die Bürger haben hohe Ansprüche.',
  kyburg: 'Die Burg schützt, Wald und Ackerland auf der Höhe. Wenig Handel, kein See.',
  fischenthal: 'Viel Wald und Weide, wenig Ackerland, lange harte Winter.',
  winterthur: 'Handel und Markt, Holz aus dem Eschenberg, gutes Ackerland. Kein See.',
  toess: 'Wasserkraft und Ackerland an der Töss, das Kloster bringt Ansehen. Nahe Winterthur.',
  grueningen: 'Die Burg schützt, gutes Ackerland im Hügelland. Wenig Handel.',
  regensberg: 'Burg und Grat schützen, Wald an der Lägern. Wenig Ackerland und wenig Wasser.',
  eglisau: 'Fischerei und Handel an der Rheinbrücke. Wenig Ackerland am steilen Hang.',
  buelach: 'Viel Ackerland und Wald, an der Strasse von Zürich an den Rhein. Kein See, wenig Fisch.',
  kloten: 'Gutes Ackerland in der Glattebene, ein Kreuzweg für den Handel. Viel Ried.',
  embrach: 'Ackerland und Wald im stillen Tal, das Stift bringt Ansehen. Wenig Handel.',
  greifensee: 'Fischerei am See, die Burg schützt. Das Städtchen ist klein, das Ufer nass.',
  uster: 'Ackerland und Wasserkraft am Aabach, die Burg schützt. Viele fremde Herren.',
  waedenswil: 'Ackerland und Wald zwischen See und Höhen, die Burg schützt. Etwas Fischerei.',
  richterswil: 'Handel mit Pilgern am See, Fischerei. Wenig Ackerland am Hang.',
  horgen: 'Umschlag am Weg über den Hirzel nach Zug, Fischerei am See, Ackerland am Hang.',
  thalwil: 'Reben und Ackerland am Seehang, Wald an der Bannegg. Viele Herren im Dorf.',
  'kuesnacht-zh': 'Reben und Ackerland am Seehang, Fischerei, nahe bei Zürich.',
  meilen: 'Weinbau und Fischerei am See, Ackerland am Hang des Pfannenstiels.',
  maennedorf: 'Fischerei und Reben am See, etwas Ackerland am Hang.',
  staefa: 'Ackerland am Seehang, Fischerei am Ufer. Wenig Handel.',
  'rueti-zh': 'Ackerland und Wasserkraft an der Jona, das Kloster bringt Ansehen. Wenig Handel.',
  bubikon: 'Ackerland im Hügelland, der Orden bringt Ansehen. Wenig Handel.',
  'wald-zh': 'Viel Wald und Weide, wenig Ackerland, raue Winter am Bachtel.',
  hinwil: 'Wald und Weide am Bachtel, etwas Ackerland. Raue Winter.',
  wetzikon: 'Ackerland und viel Ried am Pfäffikersee, etwas Fischerei. Wenig Handel.',
  'pfaeffikon-zh': 'Fischerei am See, Ackerland ringsum. Gute Lage für den Handel.',
  kappel: 'Ackerland und Wald am Albis, das Kloster bringt Ansehen. Wenig Handel.',
  'affoltern-zh': 'Ackerland im Tal der Jonen, Wald am Albis. Wenig Handel.',
  knonau: 'Ackerland im flachen Land, wenig Wald. Kein See, wenig Handel.',
  birmensdorf: 'Ackerland im Reppischtal, ein Weg für den Handel. Kein See.',
  dietikon: 'Ackerland und Fischerei an der Limmat, nahe bei Zürich.',
  regensdorf: 'Ackerland im Furttal, aber viel Sumpf am Bach. Wenig Handel.',
  andelfingen: 'Ackerland und Fischerei an der Thur, ein Übergang für den Handel.',
  stammheim: 'Reben und Ackerland im Stammertal. Kein grosser Fluss, wenig Handel.',
  rheinau: 'Fischerei am Rhein, das Kloster bringt Ansehen. Wenig Platz für Äcker.',
  elgg: 'Ackerland an der Eulach, die Burg schützt. Wenig Handel, kein See.',
  turbenthal: 'Viel Wald im Tössbergland, wenig Ackerland. Raue Winter.',
  // Freiburg
  freiburg: 'Handel und Handwerk an der Saane, viel Ackerland. Die Bürger sind anspruchsvoll.',
  murten: 'Fischerei am See und gutes Ackerland, die Burg schützt. Mächtige Nachbarn.',
  jaun: 'Wald und Stein am Pass, aber wenig Ackerland und lange, harte Winter.',
  greyerz: 'Die Burg schützt, Wald und Weiden im Bergtal. Wenig Ackerland, kalte Winter.',
  bulle: 'Markt und Handel an der Wegkreuzung, Ackerland am Fuss der Berge.',
  romont: 'Handel an der Strasse zum Genfersee, die Burg schützt, gutes Ackerland.',
  estavayer: 'Fischerei am See und gutes Ackerland, mehrere Burgen schützen.',
  rue: 'Handel an mehreren Strassen, die Burg schützt. Kleiner Ort mit Ackerland.',
  'chatel-st-denis': 'Junge Stadt am Weg zum Genfersee: viel Holz, wenig Ackerland.',
  hauterive: 'Mühlen und Ackerland am Fluss, Wolle und Wald. Eine reiche Abtei.',
  kerzers: 'Ackerland über dem Moos, Handel an der Landstrasse. Der Sumpf begrenzt den Platz.',
  duedingen: 'Gutes Ackerland zwischen Saane und Sense, nahe der Stadt. Wenig Stein.',
  tafers: 'Ackerland und Wald im Hügelland, die alte Kirche bringt Ansehen.',
  plaffeien: 'Wald und Weiden im Voralpental, wenig Ackerland und harte Winter.',
  giffers: 'Wald und Wasser an der Ärgera, etwas Ackerland. Ein kleines Dorf.',
  ueberstorf: 'Ackerland und Wald im Senseland, nahe der Grenze. Ein kleines Dorf.',
  boesingen: 'Ackerland zwischen Saane und Sense, Wald am Fluss. Ein kleines Dorf.',
  gurmels: 'Gutes Ackerland an der Sprachgrenze. Wenig Stein.',
  belfaux: 'Gutes Ackerland nahe Freiburg, an der Strasse nach Avenches.',
  marly: 'Mühlen und Gewerbe an der Ärgera, Ackerland nahe der Stadt.',
  montagny: 'Die Burg schützt, viel Ackerland und Dörfer ringsum. Handel an der Strasse.',
  corbieres: 'Burg über der Saane, Wald und Weiden. Wenig Ackerland im Voralpenland.',
  charmey: 'Wald und Weiden im Bergtal, wenig Ackerland und harte Winter.',
  broc: 'Wald und Weiden am Eingang des Jauntals, die Burg schützt. Wenig Ackerland.',
  grandvillard: 'Weiden und Wald im oberen Saanetal, wenig Ackerland, lange Winter.',
  surpierre: 'Die Burg schützt, Ackerland im Broyetal. Wenig Handel.',
  cheyres: 'Fischerei am See und etwas Ackerland. Ein kleines, stilles Dorf.',
  'pont-en-ogoz': 'Burg in der Saaneschlaufe, Wald und Wasser, wenig Ackerland.',
  attalens: 'Ackerland und Wald über dem Genfersee, die Burg schützt.',
  treyvaux: 'Ackerland und Wald an der Saane, ein stilles Bauerndorf.',
  marsens: 'Ackerland bei der Abtei, Wald am Hang. Das Kloster bringt Ansehen.',
  wuennewil: 'Ackerland an Taferna und Sense, ein bäuerliches Pfarrdorf.',
  rechthalten: 'Weiden und Wald am Hang, etwas Ackerland. Raue Winter.',
  vully: 'Reben und Fischerei zwischen zwei Seen, etwas Ackerland.',
  // Solothurn
  solothurn: 'Handel und Markt an der Aare, gutes Ackerland. Die Bürger haben hohe Ansprüche.',
  olten: 'Handel am Aareübergang und am Hauensteinweg, wenig Platz. Die Mauern schützen.',
  beinwil: 'Viel Wald und Holz, Stein im Jura, wenig Ackerland und lange Winter.',
  grenchen: 'Ackerland in der Ebene, Wald am Jurahang. Ein offenes Dorf ohne Schutz.',
  selzach: 'Äcker in der Aareebene, Wald und Weiden am Jurahang. Kein Schutz.',
  bettlach: 'Äcker und Bergweiden, Wald am Jurahang. Keine eigene Kirche, kein Schutz.',
  biberist: 'Gutes Ackerland zwischen Emme und Aare, nahe der Stadt. Kein Schutz.',
  kriegstetten: 'Ackerland in der Ebene, wenig Wald. Ein kleiner Herr, kaum Schutz.',
  messen: 'Mittelpunkt des oberen Limpachtals, gutes Ackerland. Kein Schutz.',
  buchegg: 'Die Burg schützt. Ackerland im Limpachtal und Wald am Hang.',
  balsthal: 'Handel am Hauensteinweg, die Burgen schützen. Wenig Ackerland, viel Wald.',
  oensingen: 'Die Burg schützt. Ackerland im Gäu, Wald am Jurahang.',
  egerkingen: 'Markt im Gäu und Ackerland, Wald am Jurahang. Kein Schutz.',
  haegendorf: 'Äcker am Jurafuss und viel Wald. Wenig Schutz.',
  trimbach: 'Wald und Stein am Hauenstein, Weg nach Basel. Die Frohburg schützt.',
  schoenenwerd: 'Ackerland an der Aare, das Stift bringt Ansehen. Kaum Schutz.',
  lostorf: 'Wald und Stein am Jurahang, wenig Ackerland. Die Burg schützt.',
  kienberg: 'Wald und Weiden im Tafeljura, Weg ins Fricktal. Abgelegen.',
  wolfwil: 'Fähre über die Aare und Ackerland, etwas Fischerei. Kein Schutz.',
  kestenholz: 'Viel Ackerland in der Dünnernebene, wenig Wald und kein Schutz.',
  fulenbach: 'Ackerland und Fischerei an der Aare, Fridau gibt etwas Schutz.',
  laupersdorf: 'Ackerland im Tal, viel Wald an den Juraketten. Kein Schutz.',
  matzendorf: 'Ackerland im Tal und viel Wald, lange Winter. Kein Schutz.',
  muemliswil: 'Viel Wald und Weide, Weg über den Passwang. Wenig Ackerland, lange Winter.',
  welschenrohr: 'Viel Wald, wenig Ackerland und harte Winter am Weissenstein.',
  dornach: 'Reben und Ackerland an der Birs, die Burg schützt. Basel ist nah.',
  buesserach: 'Die Burg schützt. Wald und Weiden im Jura, Ackerland am Hang.',
  seewen: 'Fischerei am See, Wald im Jura, wenig Ackerland.',
  rodersdorf: 'Ackerland im Leimental, offen und schutzlos an der Grenze.',
  kleinluetzel: 'Viel Wald und Stein im engen Tal, wenig Ackerland.',
  // Basel
  basel: 'Handel über Rhein und Brücke, viele Handwerker. Wenig Ackerland, die Bürger sind anspruchsvoll.',
  liestal: 'Markt an den Wegen zu den Hauensteinpässen, Mauern schützen. Etwas Ackerland im Ergolztal.',
  langenbruck: 'Verkehr am Hauenstein bringt Handel, das Kloster Ansehen. Wenig Ackerland, harte Winter.',
  waldenburg: 'Zoll und Handel am Pass, die Burg schützt. Kaum Ackerland im engen Tal.',
  sissach: 'Ackerland im Ergolztal und Verkehr zu zwei Pässen. Viele Herren, keine eigene Burg.',
  gelterkinden: 'Gutes Ackerland für Getreide im oberen Ergolztal, aber keine Burg zum Schutz.',
  rothenfluh: 'Ackerland an Ergolz und Dübach, aber zwei Herren und eine Gaugrenze.',
  oltingen: 'Handel über die Schafmatt, aber wenig Ackerland und lange Winter am Jurahang.',
  buus: 'Weinbau und Ackerland am Farnsberg. Keine Burg, die schützt.',
  maisprach: 'Sonniger Hang mit etwas Ackerland. Keine Burg, die schützt.',
  wintersingen: 'Ackerland in einer stillen Talmulde. Keine Burg, die schützt.',
  ormalingen: 'Verkehr zur Schafmatt und Ackerland im Ergolztal. Keine Burg zum Schutz.',
  laeufelfingen: 'Fuhrleute am Unteren Hauenstein, die Burg schützt. Wenig Ackerland im engen Tal.',
  diegten: 'Ackerland in drei Zelgen im Diegtertal, aber zwei Herren teilen das Dorf.',
  eptingen: 'Holz und Stein im Kettenjura, die Burgen schützen. Wenig Ackerland, harte Winter.',
  hoelstein: 'Rast für Reisende am Klosterhof, etwas Ackerland. Keine Burg, die schützt.',
  bubendorf: 'Gutes Ackerland am Taleingang und ein grosser Dinghof. Keine Burg, die schützt.',
  ziefen: 'Ackerland im Tal der Hinteren Frenke. Keine Burg, die schützt.',
  reigoldswil: 'Weg über die Wasserfalle, die Burg Reifenstein schützt. Wenig Ackerland.',
  frenkendorf: 'Ackerland und Reben am Hang des Ergolztals, die Burg schützt.',
  pratteln: 'Reben und Ackerland am Rand der Rheinebene, die Burg schützt. Nahe beim Markt in Basel.',
  muttenz: 'Acker und Reben vor Basel, die Burgen auf dem Wartenberg schützen.',
  augst: 'Zoll an der Ergolzbrücke und Fischerei am Rhein. Wenig Ackerland.',
  muenchenstein: 'Fischerei an der Birs und nahe Basel, die Burg schützt. Wenig Ackerland.',
  arlesheim: 'Ackerland im unteren Birstal, nahe beim Bischof. Keine Burg im Dorf.',
  'reinach-bl': 'Gutes Ackerland an der Wegkreuzung im Birseck. Keine Burg, die schützt.',
  'aesch-bl': 'Reben an sonnigen Hängen und gutes Ackerland an der Birs.',
  pfeffingen: 'Weinbau und Ackerland am Blauen, die Burg schützt.',
  therwil: 'Ackerland und Reben im Leimental, eine kleine Wasserburg.',
  allschwil: 'Zoll und Umschlag an der Grenze zum Elsass, Ackerland. Keine Burg, die schützt.',
  binningen: 'Acker und Reben am Birsig, nahe beim Markt in Basel.',
  riehen: 'Ackerland an der Wiese, nahe bei Basel. Die Kirchenburg bietet etwas Schutz.',
  laufen: 'Junge Stadt an der Birs, die Wasserburg schützt. Wenig Ackerland im Jura.',
  zwingen: 'Wasser und Holz an der Birs, die Wasserburg schützt. Wenig Ackerland.',
  liesberg: 'Holz und Stein am Jurahang, wenig Ackerland und harte Winter.',
  // Schaffhausen
  schaffhausen: 'Handel und Zoll am Rheinfall, Fischerei und Wein. Die Bürger sind anspruchsvoll.',
  'stein-am-rhein': 'Handel über die Rheinbrücke, die Burg schützt. Wenig Ackerland.',
  merishausen: 'Holz und Eisen am Randen, aber wenig Ackerland und lange Winter.',
  neunkirch: 'Gutes Ackerland im Klettgau, die Mauern schützen. Noch ein kleiner Ort.',
  hallau: 'Reben und Ackerland am Hallauerberg, aber kein Markt und kein Schutz.',
  oberhallau: 'Ackerland und Reben am Hang, aber klein und ohne Schutz.',
  wilchingen: 'Ackerland und Reben im Klettgau, aber kein Markt und kein Schutz.',
  trasadingen: 'Ackerland und Reben, aber abgelegen und ohne Schutz.',
  schleitheim: 'Ackerland im Wutachtal, Holz am Randen. Abgelegen und ohne Schutz.',
  beggingen: 'Holz und Weide am Randen, wenig Ackerland und lange Winter.',
  siblingen: 'Ackerland am Rand der Ebene, Holz am Randen. Ohne Schutz.',
  gaechlingen: 'Ackerland und Reben am Randen, aber klein und ohne Schutz.',
  loehningen: 'Ackerland an der Landstrasse, Holz am Randen. Ohne Schutz.',
  beringen: 'Ackerland im Klettgau, Holz am Randen. Die kleine Burg schützt.',
  neuhausen: 'Mühlen am Rheinfall und Handel nahe der Stadt. Kein eigener Schutz.',
  thayngen: 'Ackerland im Bibertal, Holz am Reiat. Ohne Schutz.',
  ramsen: 'Ackerland im Bibertal, aber abgelegen und ohne Schutz.',
  ruedlingen: 'Ackerland am Rheinknie, aber abgelegen und ohne Schutz.',
  doerflingen: 'Ackerland und Reben, aber klein und ohne Schutz.',
  'bargen-sh': 'Holz und Eisen am Randen, aber wenig Ackerland und lange Winter.',
  'lohn-sh': 'Ackerland auf der Hochfläche, aber klein und ohne Schutz.',
  hemishofen: 'Ackerland und Holz am Rhein, die Burg von Stein ist nah.',
  // Appenzell
  appenzell: 'Vieh und Alpen, aber wenig Ackerland und lange Winter. Die Kirche bringt Ansehen.',
  herisau: 'Korn in den Tälern, Vieh auf den Höhen, die Burg schützt. Der Meier redet mit.',
  urnaesch: 'Holz und Alpen im Überfluss, kaum Ackerland, lange Winter. Noch keine Kirche.',
  hundwil: 'Vieh und Alpen, wenig Ackerland. Ein Turm der Dienstleute bietet etwas Schutz.',
  'teufen-ar': 'Weideland und Vieh, wenig Ackerland. Die Stadt St. Gallen ist nah.',
  trogen: 'Weideland und Wald zum Roden, wenig Ackerland. Mittelpunkt eines Amtes.',
  gais: 'Milch und Vieh, wenig Ackerland, harte Winter auf der Höhe.',
  speicher: 'Weideland und Vieh, etwas Hafer und Dinkel. Ein kleiner, junger Ort.',
  schwellbrunn: 'Holz und Weide auf der Höhe, kaum Ackerland, harte Winter.',
  gonten: 'Weide und Moor, kaum Ackerland, lange Winter. Appenzell ist nah.',
  schwende: 'Alpen und Vieh unter dem Säntis, Holz und Stein, kaum Ackerland, harte Winter.',
  // St. Gallen
  'st-gallen': 'Handel und Markt blühen, das Kloster bringt Ansehen. Ackerland ist knapp.',
  rapperswil: 'Handel am Weg zum Gotthard, die Burg schützt. Wenig Ackerland auf der Landzunge.',
  grabs: 'Vieh und Acker, Holz am Berg. Der Rhein bedroht die Ebene, die Grafenburg ist nah.',
  'wil-sg': 'Ein zerstörtes Städtchen: viel aufzubauen, gutes Land an der Thur, aber unsichere Herren.',
  rorschach: 'Fischerei und Markt am Bodensee bringen Handel. Weniger Ackerland.',
  altstaetten: 'Ackerland in der Rheinebene, Handel über den Stoss, die Mauer schützt.',
  rheineck: 'Zoll und Handel am Rhein, die Burg schützt. Wenig Ackerland im Engpass.',
  berneck: 'Gutes Land in geschützter Lage, die Burg über dem Ort schützt. Ein kleines Dorf.',
  thal: 'Reben am Buchberg und Land am See. Keine Burg schützt den Ort.',
  'marbach-sg': 'Ackerland am Rand der Rheinebene, die alte Kirche bringt Ansehen. Keine Burg.',
  oberriet: 'Burgen am Fels schützen, Land am Rand der Ebene. Der Rhein ist nah.',
  sax: 'Burgen schützen, Wald und Stein am Berg. Wenig Ackerland unter den Kreuzbergen.',
  gams: 'Vieh und Wald am Berg, ein Saumweg bringt Handel. Wenig Ackerland.',
  'buchs-sg': 'Ackerland in der Ebene und eine Fähre über den Rhein, doch oft Hochwasser.',
  sevelen: 'Land am Hang und in der Ebene, die Burg schützt. Die Grafen sind nah.',
  wartau: 'Die Burg schützt, eine Fähre bringt Handel. Wenig Ackerland zwischen Fels und Rhein.',
  sargans: 'Die Burg schützt, der Weg nach Chur bringt Handel. Stein und Wald am Gonzen.',
  mels: 'Viel Land und Wald im Tal, die Burg schützt. Viele Herren reden mit.',
  flums: 'Wald und Alpen am Berg, die Burg schützt. Die Ebene der Seez ist schmal.',
  walenstadt: 'Handel und Fischfang am See. Wenig Ackerland zwischen See und Fels.',
  ragaz: 'Handel am Weg zu den Pässen, die Burg schützt. Ackerland in der Ebene.',
  pfaefers: 'Das Kloster bringt Ansehen, Wald und Alpen ringsum. Wenig Ackerland, harte Winter.',
  lichtensteig: 'Ein festes Städtchen über der Thur, Wald ringsum. Wenig Ackerland.',
  wattwil: 'Ackerland an der Thur und Wald an den Hängen. Wege kreuzen sich hier.',
  'kirchberg-sg': 'Ackerland auf dem Hochplateau, Wald ringsum. Zwei Herren streiten um das Land.',
  buetschwil: 'Ackerland an der Thur und Wald an den Hängen. Die Herren sind fern.',
  mosnang: 'Ein Bauerndorf im Hügelland: Wald und Weiden, wenig Handel.',
  nesslau: 'Wald und Weiden im engen Tal, wenig Ackerland und lange Winter.',
  'alt-st-johann': 'Alpen und Wald im hohen Tal, das Kloster bringt Ansehen. Kaum Ackerland.',
  'gossau-sg': 'Gutes Ackerland in der Ebene, Wege kreuzen sich. Die Burg an der Glatt schützt.',
  flawil: 'Ackerland an der Glatt, wenig Handel. Ein kleines Dorf zwischen zwei Herren.',
  oberbueren: 'Ackerland an Thur und Glatt, die Burgen schützen. Wenig Handel.',
  niederbueren: 'Ackerland an der Thur, Wald in den Hügeln. Keine Burg schützt.',
  waldkirch: 'Ackerland und Wald im Hügelland. Zwischen Abt und Rittern.',
  wittenbach: 'Verstreute Höfe mit Ackerland und Wald, die Stadt ist nah.',
  goldach: 'Land vom See bis zum Berg, die Burg schützt. Zwei Herren teilen das Dorf.',
  steinach: 'Ein Hafen am See bringt Handel, die Burg schützt. Wenig Ackerland.',
  uznach: 'Handel an der Weggabelung, Ackerland am Rand der Linthebene.',
  schaenis: 'Das Stift bringt Ansehen, dazu Alpen und Ackerland am Rand der Linthebene.',
  weesen: 'Fischerei und Schiffe am See, die Mauer schützt. Wenig Ackerland.',
  kaltbrunn: 'Ackerland am Rand der Ebene, Wald am Hang. Ein fernes Kloster ist Herr.',
  'benken-sg': 'Ackerland und nasse Wiesen in der Linthebene. Die Burg der Habsburger schützt.',
  schmerikon: 'Fischerei und Schiffe am See, Ackerland am Ufer. Keine Burg schützt.',
  amden: 'Alpen und Vieh auf der Sonnenterrasse, kaum Ackerland. Steile Wege zum See.',
  // Graubünden
  chur: 'Handel und Markt am Weg zu den Pässen, der Bischofshof schützt. Ackerland in der Rheinebene.',
  disentis: 'Holz und Weide im Bergtal, der Pass bringt Säumer. Wenig Ackerland, harte Winter.',
  davos: 'Weide, Vieh und Käse, viel Holz. Kaum Ackerland, sehr lange Winter.',
  maienfeld: 'Handel an der Reichsstrasse und Ackerland am Rhein, die Burg schützt.',
  malans: 'Weinbau und Ackerland am Hang, Handel am Weg ins Prättigau.',
  zizers: 'Viel Ackerland in der Rheinebene, Handel an der Strasse. Der Bischof ist nah.',
  schiers: 'Holz und Weide im Tal, etwas Ackerland. Die alte Kirche bringt Ansehen.',
  klosters: 'Viel Wald und Weide, die Propstei bringt Ansehen. Kaum Ackerland, lange Winter.',
  thusis: 'Handel am Weg zum Splügen, Ackerland im Tal, Holz an den Hängen.',
  fuerstenau: 'Ackerland im Domleschg, die Burg schützt. Handel braucht noch Zeit.',
  rhaezuens: 'Ackerland in der Ebene, Handel an der Wegscheide nach Süden, die Burg schützt.',
  ems: 'Ackerland am Rhein, etwas Wald auf den Hügeln. Viele Herren wollen Zins.',
  flims: 'Viel Wald auf der Terrasse, Weide und etwas Ackerland. Der Weg ins Oberland ist weit.',
  ilanz: 'Markt und Handel am Ausgang des Lugnez, die Mauer schützt. Wenig Ackerland.',
  trun: 'Ackerland im Talbecken, Holz und Weide. Lawinen und Hochwasser drohen.',
  vella: 'Weide und etwas Ackerland auf der Terrasse, die Talkirche bringt Ansehen. Lange Winter.',
  splugen: 'Säumerweg zu zwei Pässen, Weide und Holz. Kaum Ackerland, sehr lange Winter.',
  andeer: 'Weide und etwas Ackerland im Schams, Handel am Weg zum Splügen.',
  zillis: 'Ackerland und Vieh im Schams, die alte Kirche bringt Ansehen.',
  tiefencastel: 'Handel und Zoll an der Wegscheide zu zwei Pässen. Wenig Ackerland.',
  lantsch: 'Handel und Herbergen an der Passstrasse, Weide und Holz. Lange Winter.',
  churwalden: 'Viel Wald und Weide, das Stift bringt Ansehen. Wenig Ackerland, lange Winter.',
  savognin: 'Weide und Ackerland im Tal, Holz an den Hängen. Lange Winter.',
  bivio: 'Säumer und Handel an zwei Pässen, viel Wald. Kein Ackerland, sehr harte Winter.',
  berguen: 'Holz und Weide im Hochtal, wenig Ackerland. Lange Winter.',
  sils: 'Fischerei am See, Rast für Säumer. Kein Ackerland, sehr harte Winter.',
  samedan: 'Weide und etwas Ackerland im breiten Tal. Lange, harte Winter.',
  pontresina: 'Erz im Berg, Weide im Tal. Kein Ackerland, sehr harte Winter.',
  zuoz: 'Weide und etwas Ackerland, Bischof und Planta schützen. Harte Winter.',
  zernez: 'Viel Wald und Weide, Wege zu Ofenpass und Engadin. Wenig Ackerland, harte Winter.',
  ardez: 'Weide und Ackerland am Hang, die Burg schützt. Viele Herren wollen Zins.',
  scuol: 'Ackerland und Weide im breiten Tal. Viele Herren teilen sich das Dorf.',
  tarasp: 'Die Burg schützt, Wald und Weide ringsum. Wenig Ackerland, harte Winter.',
  ramosch: 'Ackerland und Weide am Inn, die Burg schützt. Pilger bringen Ansehen.',
  muestair: 'Markt und Tuch, das Kloster bringt Ansehen. Wenig Ackerland, lange Winter.',
  poschiavo: 'Ackerland und Vieh im weiten Talbecken. Zwei Herren reden mit.',
  vicosoprano: 'Handel und Säumer an der Passstrasse, Zoll für den Bischof. Wenig Ackerland.',
  soglio: 'Weide und Holz am Hang, wenig Ackerland. Saumpfade über die Berge.',
  mesocco: 'Die grosse Burg schützt, Weg zum Pass. Wenig Ackerland, lange Winter.',
  'roveredo-gr': 'Mildes Klima und Ackerland im unteren Tal, Handel nach Süden.',
  cazis: 'Ackerland im Tal, das Stift bringt Ansehen. Viele Herren reden mit.',
  haldenstein: 'Ackerland am Rhein, Holz am Calanda, die Burg schützt.',
  // Waadt
  lausanne: 'Handel und Märkte, die Kathedrale bringt Ansehen. Die Bürger wollen mitreden.',
  moudon: 'Ackerland im Broyetal, Handel an zwei Wegen, die Burg schützt.',
  'chateau-doex': 'Weiden und Käse, viel Holz, aber wenig Ackerland und harte Winter.',
  yverdon: 'Fischerei und Handel am See, Markt und Mühlen, die Burg schützt. Sumpfige Ebene.',
  payerne: 'Ackerland an der Broye, das Kloster bringt Ansehen und Einnahmen.',
  avenches: 'Ackerland ringsum, Mauern und Burg schützen. Wenig Handel.',
  morges: 'Handel zu Wasser und zu Land, grosse Märkte, die Burg schützt. Junge Stadt.',
  nyon: 'Handel und Markt am See, die Burg schützt. Hier sitzt der Herr der Waadt.',
  coppet: 'Handel an der Strasse nach Genf, Markt am See, die Burg schützt. Kleiner Ort.',
  vevey: 'Handel an der Strasse zum Grossen St. Bernhard, Fischerei am See. Viele Herren reden mit.',
  chillon: 'Die Burg schützt, Fischerei am See. Kaum Platz und wenig Ackerland.',
  'villeneuve-vd': 'Handel an der Strasse nach Italien, Hafen und Markt. Wenig Ackerland.',
  aigle: 'Markt im Chablais, zwei Burgen schützen. Wald und Stein in den Bergen.',
  bex: 'Wald und Alpweiden im Gebirge, Ackerland an der Rhone. Viele Herren reden mit.',
  ollon: 'Ackerland und Weiden am Berg, viele Leute. Viele Herren reden mit.',
  grandson: 'Fischerei und Hafen am See, die Burg schützt. Der Herr weilt in England.',
  orbe: 'Handel an der Jurastrasse, die Burg schützt. Ackerland in der Ebene.',
  romainmotier: 'Wald und Ackerland im Juratal, das Kloster bringt Ansehen. Lange Winter.',
  'la-sarraz': 'Mühlen und Schmieden am Fluss, die Burg schützt. Etwas Ackerland.',
  cossonay: 'Mühlen an der Venoge, Ackerland ringsum, Mauern schützen.',
  echallens: 'Viel Ackerland, die Burg schützt. Kleiner Ort an der Strasse.',
  lucens: 'Ackerland im Broyetal, die Bischofsburg schützt. Wenig Handel.',
  oron: 'Ackerland und Wald, die Burg schützt. Wenig Handel.',
  cudrefin: 'Fischerei am See, Graben und Türme schützen. Klein und jung.',
  lutry: 'Wein an den Hängen, Fischerei am See, Mauern schützen. Wenig Ackerland.',
  cully: 'Wein an steilen Hängen, Fischerei am See. Wenig Ackerland.',
  'st-saphorin': 'Wein an steilen Hängen, Fischerei am See. Kaum Ackerland.',
  blonay: 'Wald und Weiden am Berg, die Burg schützt. Wenig Ackerland.',
  'la-tour-de-peilz': 'Markt und Handel an der Passstrasse, Mauern und Burg schützen. Wenig Land.',
  'st-prex': 'Fischerei und Markt am See, Mauern schützen. Etwas Ackerland.',
  aubonne: 'Markt an der Strasse, Mauern und Burg schützen. Ackerland ringsum.',
  bonmont: 'Ackerland und Reben, Wald am Jura, das Kloster bringt Ansehen.',
  'l-abbaye': 'Viel Wald, Fischerei im See, aber wenig Ackerland und harte Winter.',
  vallorbe: 'Viel Wald, eine Eisenhütte, aber wenig Ackerland und harte Winter.',
  'sainte-croix': 'Viel Wald, aber wenig Ackerland und lange, harte Winter.',
  baulmes: 'Ackerland am Jurafuss, Wald und Stein am Berg. Das Kloster bringt Ansehen.',
  champvent: 'Ackerland ringsum, die Burg schützt. Mächtige Verwandte.',
  rougemont: 'Vieh und Käse, viel Wald, aber wenig Ackerland und harte Winter.',
  // Wallis
  sitten: 'Markt und Handel an der Simplonstrasse, Ackerland im Tal. Savoyen bedrängt die Stadt.',
  'st-maurice': 'Pilger und Verkehr an der Rhonebrücke bringen Handel. Wenig Ackerland in der engen Klus.',
  zermatt: 'Vieh, Alpen und Handel über den Pass. Kaum Ackerland, lange und harte Winter.',
  brig: 'Handel und Zoll am Simplon, Säumer bringen Geld. Wenig Ackerland.',
  naters: 'Ackerland und Wiesen am Schwemmkegel, die Mutterkirche bringt Ansehen.',
  visp: 'Markt und Saumweg über den Monte Moro, Reben am Hang. Hochwasser drohen.',
  leuk: 'Reben, Markt und Handel an der Landstrasse. Die Dalaschlucht schützt.',
  siders: 'Ackerland und Weiden im breiten Tal, die Burgen auf den Hügeln schützen.',
  raron: 'Die Burg schützt, Wiesen und Wald am Hang. Wenig Ackerland.',
  niedergesteln: 'Die Burg schützt, Zugang zum Lötschental. Wenig Ackerland am Felsen.',
  ernen: 'Wiesen und Vieh im Hochtal, der Meier richtet hier. Lange Winter, wenig Handel.',
  'muenster-vs': 'Wiesen, Vieh und Alpen im Hochtal. Wenig Ackerland, sehr lange Winter.',
  moerel: 'Ackerland am Schuttkegel, Wald am Hang. Der Wildbach bedroht Felder und Häuser.',
  saas: 'Alpen und Vieh, Handel über den Monte Moro. Kaum Ackerland, sehr lange Winter.',
  'st-niklaus': 'Vieh und etwas Ackerland im engen Tal, am Weg nach Zermatt. Lange Winter.',
  kippel: 'Wiesen, Vieh und Wald im engen Bergtal. Kaum Ackerland, harte Winter.',
  leukerbad: 'Warme Quellen bringen Besucher. Wiesen und Vieh, kaum Ackerland, sehr lange Winter.',
  anniviers: 'Vieh und Alpen im langen Seitental. Wenig Ackerland, harte Winter, weit zum Markt.',
  evolene: 'Vieh und Alpen hoch im Tal, Weiden bis ins Aostatal. Kaum Ackerland, lange Winter.',
  saviese: 'Wiesen und Vieh, Weiden jenseits des Sanetsch. Grenzland: Savoyen fällt oft ein.',
  conthey: 'Ackerland in der Ebene, Reben am Hang, Markt. Grenzort zum Bischof von Sitten.',
  saillon: 'Reben und Markt, Burg und Mauer schützen. Die Rhone bedroht die Felder.',
  martigny: 'Kreuzung der Passwege, Handel und Ackerland. Savoyen lauert gleich nebenan.',
  orsieres: 'Verkehr zum Grossen St. Bernhard, Vieh und Alpen. Wenig Ackerland.',
  'bourg-st-pierre': 'Lebt vom Passverkehr. Kaum Ackerland, raues Klima und sehr lange Winter.',
  bagnes: 'Vieh und Alpen im weiten Tal, die Burg schützt. Wenig Handel, lange Winter.',
  monthey: 'Markt und Handwerk an der Vièze, Ackerland in der Ebene. Hochwasser drohen.',
  'st-gingolph': 'Fischerei am See, Wald und Weiden am Berg. Wenig Ackerland.',
  simplon: 'Handel und Saumverkehr am Pass. Kaum Ackerland, sehr lange und harte Winter.',
  turtmann: 'Ackerland in der Ebene, Händler an der Landstrasse. Wiesen und Alpen im Tal.',
  chamoson: 'Ackerland und Reben am Schwemmkegel. Die Losentse bringt Hochwasser.',
  ardon: 'Reben und Ackerland am Schuttkegel. Ringsum savoyisches Land.',
  vouvry: 'Ackerland in der Rhoneebene, Wald und Weiden am Grammont. Wenig Handel.',
  glis: 'Ackerland in der Rhoneebene, die Marienkirche bringt Ansehen. Wenig Handel.',
  // Neuenburg
  neuenburg: 'Fischerei, Weinhandel und Märkte am See, die Burg schützt. Wenig Ackerland.',
  valangin: 'Wald und Wiesen, Wege ins Bergland, die Burg schützt. Wenig Handel und Ackerland.',
  'le-locle': 'Viel Wald und Weide, aber wenig Ackerland, Sumpf und sehr harte Winter.',
  boudry: 'Die Burg schützt die Strasse an der Areuse. Ackerland und etwas Handel.',
  'le-landeron': 'Acker am Jurahang und Wasser am Bielersee, aber Sumpf in der Ebene und eine offene Grenze.',
  colombier: 'Ackerland und Reben am See, der Turm schützt. Wenig Wald und Stein.',
  cortaillod: 'Gutes Ackerland und Reben über dem See, Holz am Hügel. Keine Burg, kein Markt.',
  bevaix: 'Ackerland am See unter dem Schutz des Klosters. Kein Markt, wenig Wald.',
  'saint-aubin': 'Reben, Acker und Holz in der Béroche. Kein Markt, und die Herren sind fern.',
  motiers: 'Weiden und Wald im Jura-Tal, das Priorat bringt Ansehen. Wenig Handel.',
  travers: 'Wald und Weiden im Jura-Tal, ein Übergang über die Areuse. Wenig Ackerland.',
  dombresson: 'Ackerland im Val-de-Ruz und Wald an den Hängen. Kein Markt, keine Burg.',
  'saint-blaise': 'Mühle, Acker und Seeufer, Wald am Chaumont. Kein Markt, keine Burg.',
  cressier: 'Acker und Weide am Jurafuss, aber Hochwasser in der Ebene. Kein Markt.',
  // Genf
  genf: 'Reiche Messen und Handel an Rhone und See. Doch Bischof, Savoyen und Bürger streiten.',
  hermance: 'Fischerei und Markt am See, die Burg schützt. Wenig Ackerland.',
  jussy: 'Viel Wald und Ackerland, das Bischofsschloss schützt. Wenig Handel.',
  peney: 'Reben an den Hängen und die Rhone, die Burg schützt. Wenig Ackerland.',
  satigny: 'Ackerland um das Priorat, das Ansehen bringt. Kein Markt, keine Burg.',
  versoix: 'Handel an der Strasse am See, die Burg schützt. Wenig Ackerland.',
  celigny: 'Reben am Hang über dem See. Wenig Ackerland, kein Markt und keine Burg.',
  compesieres: 'Acker und Weiden, das Hospiz bringt Ansehen. Kein Markt, keine Burg.',
  carouge: 'Handel an der Arvebrücke, aber wenig Ackerland. Keine Burg, keine Kirche.',
  cologny: 'Ackerland am Ufer, die Stadt ist nah. Keine Burg, kein Markt.',
  // Aargau
  baden: 'Handel, Markt und Bäder bringen Geld, die Burg schützt. Wenig Ackerland in der Klus.',
  lenzburg: 'Getreidemarkt und gutes Ackerland, die Burg schützt. Noch keine Stadt, wenig Handel.',
  habsburg: 'Kleines Rodungsdorf unter der Burg: Holz ja, aber wenig Ackerland und kaum Handel.',
  brugg: 'Brücke und Markt bringen Handel, der Schwarze Turm schützt. Wenig Ackerland.',
  aarau: 'Markt und Handwerk an der Aare, die Mauern schützen. Ackerland ist eher knapp.',
  zofingen: 'Markt und Handel am Gotthardweg, viel Wald und Holz. Das Stift bringt Ansehen.',
  aarburg: 'Zoll und Übersetzstelle an der Aare, die Burg schützt. Wenig Platz, starke Nachbarn.',
  'bremgarten-ag': 'Brückenzoll und Markt an der Reuss bringen Handel, Wald gibt Holz. Wenig Ackerland.',
  mellingen: 'Brückenstädtchen mit Markt an der Reuss. Wenig Platz, starke Nachbarn.',
  laufenburg: 'Fischerei, Eisen und Handel am Rhein, die Burg schützt. Wenig Ackerland.',
  rheinfelden: 'Handel über die Rheinbrücke, die Inselburg schützt. Wenig Ackerland.',
  kaiserstuhl: 'Brücke über den Rhein, Mauern schützen. Klein, wenig Ackerland und wenig Handel.',
  klingnau: 'Weinbau und Handel an der Aare, das Schloss schützt. Wenig Ackerland.',
  zurzach: 'Wallfahrt und Jahrmärkte bringen Handel und Ansehen. Wenig Ackerland.',
  'muri-ag': 'Gutes Ackerland, das Kloster bringt Ansehen. Wenig Handel, keine Burg.',
  wettingen: 'Gutes Ackerland und Fischerei an der Limmat, das Kloster bringt Ansehen. Wenig Handel.',
  windisch: 'Gutes Ackerland zwischen Aare und Reuss. Wenig Handel, keine Burg schützt.',
  'wohlen-ag': 'Viel Ackerland und Korn im Bünztal, gute Wege. Keine Burg schützt.',
  villmergen: 'Kreuzung zweier Landstrassen bringt Handel. Ackerland am Hang, sumpfige Ebene.',
  seengen: 'Getreide und Ackerland am See, die Burg schützt. Wenig Handel, kaum Fischerei.',
  'reinach-ag': 'Ackerland im Wynental, Holz an den Hängen. Wenig Handel, keine Mauern.',
  suhr: 'Gutes Ackerland im Suhrental. Keine Mauern, und die Stadt Aarau ist sehr nah.',
  unterkulm: 'Ackerland und Wald im Wynental. Verstreute Höfe, wenig Handel, keine Burg.',
  schoeftland: 'Ackerland im Suhrental, der Turm schützt. Wenig Handel.',
  frick: 'Korn und Reben, Wege über drei Pässe bringen Handel. Keine Burg, keine Mauern.',
  moehlin: 'Viel Ackerland und Wiesen am Rhein. Wenig Handel, keine Burg schützt.',
  leuggern: 'Ackerland an der Aare, der Orden bringt Ansehen. Wenig Handel, keine Burg.',
  tegerfelden: 'Weinbau und Ackerland im Surbtal. Wenig Handel, die Burg ist verlassen.',
  sins: 'Ackerland im Freiamt, Fähre über die Reuss. Wenig Handel, Meienberg schützt.',
  merenschwand: 'Ackerland in der Reussebene. Wenig Handel, keine Burg schützt.',
  olsberg: 'Ackerland im Fricktal, das Kloster bringt Ansehen. Klein, wenig Handel.',
  boswil: 'Ackerland im Bünztal, die Kirchenburg schützt. Wenig Handel.',
  biberstein: 'Fischerei und Schifffahrt an der Aare, die Burg schützt. Karger Boden.',
  wildegg: 'Burg über der Aare schützt, Holz und Stein am Jura. Kaum Ackerland, kein Markt.',
  // Tessin
  bellinzona: 'Zoll und Handel am Weg zu den Pässen, starke Burgen schützen.',
  locarno: 'Wein, Korn und Markt am Langensee, die Burg schützt. Adel und Bürger im Streit.',
  airolo: 'Säumer und Gäste vom Gotthard bringen Handel, aber wenig Ackerland und harte Winter.',
  lugano: 'Markt, Handel und Tuch am Luganersee, die Burg der Rusca schützt.',
  mendrisio: 'Hügelland am Monte Generoso mit Ackerland, die Burg der Torriani schützt.',
  biasca: 'Holz, Vieh und Ackerland in der Ebene, Handel am Gotthardweg.',
  faido: 'Rast für Händler vor der Schlucht, Vieh und Wald; wenig Ackerland, lange Winter.',
  giornico: 'Reben, Kastanien und Verdienst am Gotthardweg, mildes Klima.',
  olivone: 'Vieh, Alpen und Wald, Reisende am Lukmanier; wenig Ackerland und harte Winter.',
  malvaglia: 'Vieh, Reben und Wald im unteren Bleniotal, am Weg zum Lukmanier.',
  claro: 'Ackerland in der Talebene, Wald am Hang; der Adel aus Locarno baut eine Burg.',
  magadino: 'Hafen, Zoll und Handel am See, Fischerei; die Ebene ist feucht und karg.',
  gordola: 'Vieh und Äcker auf den Hügeln, Wald im Verzascatal; unten Sumpf und See.',
  ascona: 'Fischerei und Äcker am See, viele Burgen schützen. Alpen und Wald teilt man mit Locarno.',
  brissago: 'Fischerei, Mühlen und Sägen am steilen Seeufer, wenig ebenes Land.',
  cevio: 'Holz, Stein und Vieh im Bergtal; wenig Ackerland und lange Winter.',
  maggia: 'Holz und Stein im Bergtal, Vieh auf den Weiden; wenig Ackerland.',
  intragna: 'Vieh und Wald an steilen Hängen, wenig Ackerland; der Weg in die Täler.',
  agno: 'Handel an der Strasse zum Ceneri, Fischerei am See, Ackerland im Tal.',
  morcote: 'Fischerei und Seehandel, die Burg schützt; zwischen See und Berg wenig Ackerland.',
  'riva-san-vitale': 'Fischerei und Ackerland am Südende des Sees, ein alter Hafen für den Handel.',
  stabio: 'Ackerland, Vieh und Reben im milden Hügelland.',
  balerna: 'Ackerland im Hügelland und Kalk aus den Öfen; die Chorherren wollen ihren Zehnten.',
  tesserete: 'Äcker, Weiden und Wald im Hügeltal, Alpen gemeinsam mit den Nachbarn.',
  sonvico: 'Äcker, Reben und Vieh am Hang, Wald an den Bergen; an der Strasse nach Como.',
  carona: 'Stein und Wald am Berg über dem See, wenig Ackerland; das Stift Torello nahebei.',
  bironico: 'Vieh, Alpen und Wald am Berg; Handel an der Strasse über den Monte Ceneri.',
  giubiasco: 'Ackerland und Vieh an der grossen Wegkreuzung, Mühlen und Schmieden.',
  arbedo: 'Durchgangsverkehr an der Moesa-Brücke, Ackerland im Talboden, Mühlen und Sägen.',
};

// Meldung beim Erreichen einer Siedlungsstufe (STAGES in balance.js)
export const STAGE_TEXTS = {
  marktflecken: {
    title: '{ort} wird zum Marktflecken',
    text: 'Jede Woche kommen Bauern und Händler aus der Umgebung auf den Markt. Der Ort wächst schneller, und man spricht von ihm bis weit ins Land.',
  },
  stadt: {
    title: '{ort} ist eine Stadt',
    text: 'Mauern, Kirche, Markt und Lagerhäuser: {ort} ist zur Stadt geworden. Die Nachbarorte suchen ihre Nähe – bald lassen sich Bündnisse schliessen.',
  },
  region: {
    title: '{ort} führt eine Region',
    text: 'Die umliegenden Orte hören auf {ort}. Aus dem Dorf von einst ist das Haupt einer ganzen Region geworden.',
  },
};

// Herrschaft (src/core/realm.js): {ort} = eigener Ort, {platz} = der andere Ort, {herr}, {recht}
export const REALM_TEXTS = {
  burgrecht: {
    title: 'Burgrecht mit {platz}',
    text: 'Unter der Linde wird der Brief gesiegelt: {platz} und {ort} stehen einander bei, und die Leute von {platz} kommen auf deinen Markt. Auch der Herr ({herr}) lässt nun mit sich über seine Rechte reden.',
  },
  pledgeFallen: {
    title: 'Ein Pfand verfällt',
    text: 'Der Herr ({herr}) kann das Pfand nicht auslösen. {recht} in {platz} gehört nun für immer dir.',
  },
  takeover: {
    title: '{platz} gehört dir',
    text: 'Mit dem letzten Recht ist {platz} an {ort} übergegangen. Die Leute schwören dir Treue, und das Land färbt sich in deinen Farben.',
  },
  takeoverMap: 'Die Ortskarte von {platz} ist jetzt bebaubar – ihre Einwohner zählen zu deinen.',
  // Rivalen ({rivale}/{Rivale}: Name mit Artikel, z. B. „die Grafen von Kyburg")
  rivalBurgrecht: {
    title: 'Burgrecht mit {platz} – nicht mit dir',
    text: 'Boten berichten: {Rivale} haben mit {platz} ein Burgrecht besiegelt. Nun kaufen sie dem Herrn ({herr}) ein Recht nach dem anderen ab.',
  },
  rivalTakeover: {
    title: '{platz} ist verloren',
    text: 'Mit dem letzten Recht ist {platz} an {rivale} gefallen. Ihre Vögte ziehen ein, und auf der Karte trägt der Ort nun fremde Farben.',
  },
  rivalDefeated: {
    title: '{Rivale} sind besiegt',
    text: '{Rivale} haben im ganzen Land keinen Ort und kein Burgrecht mehr. Ihre Vögte packen ihre Truhen, die Banner werden eingeholt, und ihre Boten reiten zum letzten Mal aus dem Land. In {ort} läuten die Glocken.',
  },
  // Siegtext je Kanton (ohne Eintrag: victory)
  victoryByCanton: {
    thurgau: {
      title: 'Der ganze Thurgau',
      text: [
        'Von Diessenhofen am Rhein bis Fischingen im Murgtal, vom Untersee bis Arbon hören alle Orte auf {ort}. Was einst ein Ort unter vielen war, führt nun das Land zwischen Thur und Bodensee.',
        'Das Spiel geht weiter – baue dein Land aus, so lange du willst.',
      ],
    },
    uri: {
      title: 'Das ganze Land Uri',
      text: [
        'Von Flüelen am See bis Hospental unter dem Gotthard, vom Schächental bis Attinghausen hören alle Orte auf {ort}. Wer über den Pass will, zahlt nun dir den Zoll, und das Tal der Reuss ist eins.',
        'Das Spiel geht weiter – baue dein Land aus, so lange du willst.',
      ],
    },
    schwyz: {
      title: 'Das ganze Land Schwyz',
      text: [
        'Von Küssnacht bis an den Zürichsee, vom Muotathal bis Einsiedeln hören alle Orte auf {ort}. Der alte Streit um die Alpen an der Grenze ist beigelegt – beide Seiten gehören nun dir.',
        'Das Spiel geht weiter – baue dein Land aus, so lange du willst.',
      ],
    },
    unterwalden: {
      title: 'Ganz Unterwalden',
      text: [
        'Ob und nid dem Kernwald, von Lungern unter dem Brünig bis Stansstad am See und hinauf nach Engelberg, hören alle Orte auf {ort}. Was einst ein Ort unter vielen war, führt nun das Land zwischen Pilatus und Titlis.',
        'Das Spiel geht weiter – baue dein Land aus, so lange du willst.',
      ],
    },
    zug: {
      title: 'Das ganze Zuger Land',
      text: [
        'Von Cham bis Ägeri, von Hünenberg an der Reuss bis Walchwil am Rossberg hören alle Orte auf {ort}. Rund um den Zugersee weht nun ein einziges Banner.',
        'Das Spiel geht weiter – baue dein Land aus, so lange du willst.',
      ],
    },
    glarus: {
      title: 'Das ganze Glarnerland',
      text: [
        'Von Bilten an der Linthebene bis Linthal unter dem Klausen, hinauf bis Elm im Sernftal hören alle Orte auf {ort}. Was einst ein Ort unter vielen war, führt nun das ganze Tal der Linth.',
        'Das Spiel geht weiter – baue dein Land aus, so lange du willst.',
      ],
    },
    luzern: {
      title: 'Der ganze Kanton Luzern',
      text: [
        'Von St. Urban an der Rot bis Escholzmatt im Entlebuch, von Hitzkirch am Baldeggersee bis Vitznau am Fuss der Rigi hören alle Orte auf {ort}. Zwischen Napf, Pilatus und Seetal weht nun ein einziges Banner.',
        'Das Spiel geht weiter – baue dein Land aus, so lange du willst.',
      ],
    },
    zuerich: {
      title: 'Der ganze Kanton Zürich',
      text: [
        'Von Eglisau am Rhein bis Wädenswil am See, von Stammheim im Weinland bis Fischenthal im Tösstal hören alle Orte auf {ort}. Rund um den Zürichsee weht nun ein einziges Banner.',
        'Das Spiel geht weiter – baue dein Land aus, so lange du willst.',
      ],
    },
    freiburg: {
      title: 'Der ganze Kanton Freiburg',
      text: [
        'Von Kerzers am Grossen Moos bis Attalens über dem Genfersee, von Estavayer am Neuenburgersee bis Jaun am Pass hören alle Orte auf {ort}. Zwischen Broye, Saane und Sense weht nun ein einziges Banner.',
        'Das Spiel geht weiter – baue dein Land aus, so lange du willst.',
      ],
    },
    solothurn: {
      title: 'Der ganze Kanton Solothurn',
      text: [
        'Von Grenchen am Jurafuss bis Kienberg an der Salhöhe, von Rodersdorf im Leimental bis Fulenbach an der Aare hören alle Orte auf {ort}. Zwischen Aare und Jura weht nun ein einziges Banner.',
        'Das Spiel geht weiter – baue dein Land aus, so lange du willst.',
      ],
    },
    basel: {
      title: 'Der ganze Kanton Basel',
      text: [
        'Von Riehen an der Wiese bis Liesberg im Laufental, von Oltingen unter der Schafmatt bis Langenbruck am Hauenstein hören alle Orte auf {ort}. Vom Rheinknie bis zu den Jurapässen weht nun ein einziges Banner.',
        'Das Spiel geht weiter – baue dein Land aus, so lange du willst.',
      ],
    },
    schaffhausen: {
      title: 'Der ganze Kanton Schaffhausen',
      text: [
        'Von Beggingen am Randen bis Ramsen im Bibertal, von Trasadingen im Klettgau bis Rüdlingen am Rheinknie hören alle Orte auf {ort}. Zwischen Randen und Rhein weht nun ein einziges Banner.',
        'Das Spiel geht weiter – baue dein Land aus, so lange du willst.',
      ],
    },
    appenzell: {
      title: 'Das ganze Appenzellerland',
      text: [
        'Von Herisau und Schwellbrunn im Hinterland bis Trogen am Gäbris, von Teufen bis Schwende unter dem Säntis hören alle Orte auf {ort}. Über den Hügeln vor dem Alpstein weht nun ein einziges Banner.',
        'Das Spiel geht weiter – baue dein Land aus, so lange du willst.',
      ],
    },
    stgallen: {
      title: 'Das ganze St. Galler Land',
      text: [
        'Von Rorschach am Bodensee bis Pfäfers über der Tamina, von Rapperswil am Zürichsee bis St. Johann im Thurtal hören alle Orte auf {ort}. Vom Säntis bis zum Walensee weht nun ein einziges Banner.',
        'Das Spiel geht weiter – baue dein Land aus, so lange du willst.',
      ],
    },
    graubuenden: {
      title: 'Das ganze rätische Land',
      text: [
        'Von Maienfeld an der Luziensteig bis Müstair im Münstertal, von Disentis am Lukmanier bis Roveredo im Misox hören alle Orte auf {ort}. Über allen Tälern und Pässen weht nun ein einziges Banner.',
        'Das Spiel geht weiter – baue dein Land aus, so lange du willst.',
      ],
    },
    waadt: {
      title: 'Die ganze Waadt',
      text: [
        'Von Coppet und Nyon am Genfersee bis Sainte-Croix im Jura, von Avenches an der Broye bis Bex an der Rhone hören alle Orte auf {ort}. Zwischen Jura und Alpen weht nun ein einziges Banner.',
        'Das Spiel geht weiter – baue dein Land aus, so lange du willst.',
      ],
    },
    wallis: {
      title: 'Das ganze Wallis',
      text: [
        'Von Saint-Gingolph am Genfersee bis Münster im Goms, vom Grossen St. Bernhard bis Zermatt unter dem Theodulpass hören alle Orte auf {ort}. Über dem Tal der Rhone weht nun ein einziges Banner.',
        'Das Spiel geht weiter – baue dein Land aus, so lange du willst.',
      ],
    },
    neuenburg: {
      title: 'Die ganze Grafschaft Neuenburg',
      text: [
        'Von Saint-Aubin in der Béroche bis Le Landeron an der Zihl, von Travers im Val-de-Travers bis Le Locle hoch im Jura hören alle Orte auf {ort}. Zwischen See und Jurahöhen weht nun ein einziges Banner.',
        'Das Spiel geht weiter – baue dein Land aus, so lange du willst.',
      ],
    },
    genf: {
      title: 'Das ganze Genfer Land',
      text: [
        'Von Versoix und Céligny am Nordufer bis Hermance am Südufer, von Peney an der Rhone bis Jussy im Hügelland hören alle Orte auf {ort}. Rund um die Stadt am Ende des Sees weht nun ein einziges Banner.',
        'Das Spiel geht weiter – baue dein Land aus, so lange du willst.',
      ],
    },
    aargau: {
      title: 'Der ganze Aargau',
      text: [
        'Von Zofingen im Wiggertal bis Kaiserstuhl am Rhein, von Rheinfelden bis Sins an der Reuss hören alle Orte auf {ort}. Zwischen Jura und Freiamt weht nun ein einziges Banner.',
        'Das Spiel geht weiter – baue dein Land aus, so lange du willst.',
      ],
    },
    tessin: {
      title: 'Das ganze Land südlich des Gotthards',
      text: [
        'Von Airolo am Gotthard bis Stabio im Süden, von Brissago am Langensee bis Olivone am Lukmanier hören alle Orte auf {ort}. Über den Tälern und Seen jenseits der Alpen weht nun ein einziges Banner.',
        'Das Spiel geht weiter – baue dein Land aus, so lange du willst.',
      ],
    },
  },
  // Sieg durch Vorherrschaft (Anteil gehalten) bzw. besiegte Rivalen
  victoryDominance: {
    title: 'Vorherrschaft im Land',
    text: [
      'Zwei Jahre lang hat {ort} den grössten Teil des Landes gehalten. Die übrigen Herren schicken Boten mit Geschenken, die Bauern zahlen ihre Abgaben an deine Vögte, und auf jedem Markttag spricht man vom neuen Herrn im Land.',
      'Das Spiel geht weiter – erwirb die übrigen Orte oder baue dein Land aus, so lange du willst.',
    ],
  },
  victoryRivals: {
    title: 'Keine Rivalen mehr',
    text: [
      'Kein grosser Herr streitet {ort} das Land mehr ab, und die Hauptorte hören auf dich. Die übrigen Dörfer werden früher oder später von selbst kommen.',
      'Das Spiel geht weiter – baue dein Land aus, so lange du willst.',
    ],
  },
  victory: {
    title: 'Der ganze Kanton',
    text: [
      'Von Bremgarten bis an den Fuss der Stockhornkette hören alle Orte auf {ort}. Was einst ein Ort unter vielen war, führt nun das Land an Aare und Thunersee.',
      'Das Spiel geht weiter – baue dein Land aus, so lange du willst.',
    ],
  },
};

const SPRING_SUMMER = [3, 4, 5, 6, 7, 8];
const WINTER = [0, 1, 11];

export const EVENTS = [
  // --- überall ---
  {
    id: 'haendler',
    title: 'Ein Säumerzug',
    text: 'Ein Säumerzug mit Salz, Tuch und Korn rastet vor {ort}. Die Händler würden gerne Bauholz für ihre Karren eintauschen.',
    when: { months: SPRING_SUMMER, minPopulation: 15 },
    cooldownYears: 1,
    choices: [
      { label: 'Bauholz gegen Korn tauschen', cost: { holz: 20 }, effects: { resources: { nahrung: 30 } } },
      { label: 'Stein gegen Salz und Korn tauschen', cost: { stein: 15 }, effects: { resources: { nahrung: 20 } } },
      { label: 'Korn gegen Münzen verkaufen', cost: { nahrung: 20 }, effects: { money: 120 } },
      { label: 'Weiterziehen lassen' },
    ],
  },
  {
    id: 'woelfe',
    title: 'Wölfe im Schnee',
    text: 'In kalten Nächten schleichen Wölfe um die Ställe von {ort}. Schon fehlt das erste Schaf.',
    when: { months: WINTER },
    bad: true,
    cooldownYears: 2,
    choices: [
      { label: 'Zäune verstärken', cost: { holz: 15 } },
      { label: 'Eine Treibjagd veranstalten', cost: { nahrung: 6 }, effects: { influence: 5 } },
      { label: 'Nichts tun', effects: { share: { nahrung: -0.08 } } },
    ],
  },
  {
    id: 'hagel',
    title: 'Hagelschlag',
    text: 'Ein schweres Gewitter mit Hagel zieht über {ort}. Auf manchem Acker liegt das Korn zerschlagen am Boden.',
    when: { months: [5, 6], buildings: [['hof']] },
    bad: true,
    cooldownYears: 2,
    effects: { share: { nahrung: -0.12 } },
  },
  {
    id: 'ernte',
    title: 'Ein gesegnetes Jahr',
    text: 'Das Wetter war gnädig: Die Ähren hängen schwer, und die Scheunen von {ort} füllen sich wie lange nicht mehr.',
    when: { months: [7], buildings: [['hof']] },
    cooldownYears: 2,
    effects: { perBuilding: { hof: { nahrung: 10 } } },
  },
  {
    id: 'spielleute',
    title: 'Fahrende Spielleute',
    text: 'Gaukler und Spielleute ziehen mit Fiedel und Sackpfeife durchs Land. Sie würden in {ort} aufspielen – für Speis und Trank.',
    when: { months: SPRING_SUMMER, minPopulation: 40 },
    cooldownYears: 2,
    choices: [
      { label: 'Ein Fest geben', cost: { nahrung: 15 }, effects: { influence: 10 } },
      { label: 'Weiterziehen lassen' },
    ],
  },
  {
    id: 'pilger',
    title: 'Pilger auf dem Weg',
    text: 'Eine Schar Pilger bittet in {ort} um Brot und ein Dach für die Nacht.',
    when: { months: [3, 4, 5, 6, 7, 8, 9], buildings: [['kapelle', 'kirche']] },
    cooldownYears: 1,
    choices: [
      { label: 'Aufnehmen und bewirten', cost: { nahrung: 10 }, effects: { influence: 12 } },
      { label: 'Abweisen', effects: { influence: -4 } },
    ],
  },
  {
    id: 'siedler',
    title: 'Neue Nachbarn',
    text: 'Eine Familie, deren Hof im letzten Winter abgebrannt ist, fragt, ob sie in {ort} bleiben darf.',
    when: { months: [2, 3, 4, 5], freeHousing: 4 },
    cooldownYears: 1,
    choices: [
      { label: 'Willkommen heissen', cost: { nahrung: 8 }, effects: { population: 4 } },
      { label: 'Abweisen' },
    ],
  },
  {
    id: 'fieber',
    title: 'Ein Fieber geht um',
    text: 'In {ort} liegen viele mit Fieber darnieder. Eine Kräuterfrau aus dem Nachbardorf könnte helfen, will aber gut bezahlt werden.',
    when: { minPopulation: 60 },
    bad: true,
    cooldownYears: 3,
    weight: 0.6,
    choices: [
      { label: 'Die Kräuterfrau rufen', cost: { nahrung: 12 }, effects: { populationShare: -0.01 } },
      { label: 'Abwarten und beten', effects: { populationShare: -0.04 } },
    ],
  },
  {
    id: 'zehnt',
    title: 'Der Zehnt',
    text: 'Der Bote des Grundherrn ist in {ort} eingetroffen und fordert den Zehnt der Ernte.',
    when: { months: [9], minPopulation: 30 },
    cooldownYears: 2,
    choices: [
      { label: 'Den Zehnt abliefern', effects: { share: { nahrung: -0.1 }, influence: 8 } },
      { label: 'Die Abgabe verweigern', effects: { influence: -15 } },
    ],
  },
  {
    id: 'sturm',
    title: 'Sturm in der Nacht',
    text: 'Ein Herbststurm hat in {ort} Schindeln von den Dächern gerissen und Bäume entwurzelt.',
    when: { months: [9, 10] },
    bad: true,
    cooldownYears: 2,
    choices: [
      { label: 'Die Dächer flicken', cost: { holz: 12 }, effects: { resources: { brennholz: 15 } } },
      { label: 'Nur das Sturmholz aufsammeln', effects: { resources: { brennholz: 15 }, populationShare: -0.01 } },
    ],
  },

  // --- Landschaften (tags, siehe LANDSCAPES in places.js) ---
  {
    id: 'moosfieber',
    title: 'Fieber aus dem Moos',
    tags: ['seeland'],
    text: 'Aus dem Sumpf steigen Mücken und Nebel. In {ort} liegen Leute mit kaltem Fieber; manche Familie denkt ans Wegziehen.',
    when: { months: [6, 7], minPopulation: 20 },
    bad: true,
    cooldownYears: 2,
    choices: [
      { label: 'Gräben ziehen, damit das Wasser abläuft', cost: { holz: 12, nahrung: 8 }, effects: { influence: 5 } },
      { label: 'Kräuter und Brennholz für die Kranken', cost: { brennholz: 10 } },
      { label: 'Abwarten', effects: { populationShare: -0.04 } },
    ],
  },
  {
    id: 'seeland-flut',
    title: 'Das Moos steht unter Wasser',
    tags: ['seeland', 'bielersee'],
    text: 'Aare und Zihl stauen sich, die Seen treten über die Ufer. Bei {ort} stehen Äcker und Wiesen wochenlang unter Wasser.',
    when: { months: [5, 6], buildings: [['hof']] },
    bad: true,
    cooldownYears: 3,
    effects: { share: { nahrung: -0.1 } },
  },
  {
    id: 'hechte',
    title: 'Hechte und Aale',
    tags: ['seeland'],
    text: 'In den Altwassern und Gräben rund um {ort} wimmelt es von Hechten und Aalen. Die Fischer kommen kaum nach.',
    when: { months: [4, 5, 8, 9], buildings: [['fischer']] },
    cooldownYears: 2,
    effects: { perBuilding: { fischer: { nahrung: 12 } } },
  },
  {
    id: 'lawine',
    title: 'Eine Lawine',
    tags: ['berg'],
    text: 'Nach tagelangem Schneefall ist über {ort} eine Lawine niedergegangen. Sie hat Wald mitgerissen und einen Stall begraben.',
    when: { months: [0, 1, 2] },
    bad: true,
    cooldownYears: 2,
    choices: [
      { label: 'Das Holz aus dem Schnee bergen', cost: { nahrung: 6 }, effects: { resources: { holz: 15 } } },
      { label: 'Den Stall wieder aufbauen', cost: { holz: 15 }, effects: { influence: 5 } },
      { label: 'Bis zum Frühling warten', effects: { share: { nahrung: -0.06 } } },
    ],
  },
  {
    id: 'alpaufzug',
    title: 'Alpaufzug',
    tags: ['berg', 'emmental'],
    text: 'Die Sennen treiben das Vieh auf die Alp. Im Herbst kommen sie mit Käse und Butter zurück – wenn man ihnen jetzt Brot und Salz mitgibt.',
    when: { months: [5] },
    cooldownYears: 1,
    weight: 2,
    choices: [
      { label: 'Brot und Salz mitgeben', cost: { nahrung: 12 }, effects: { resources: { nahrung: 30 }, influence: 3 } },
      { label: 'Ziehen lassen' },
    ],
  },
  {
    id: 'saeumer-pass',
    title: 'Säumer vom Pass',
    tags: ['pass'],
    text: 'Ein Saumzug kommt über den Pass nach {ort}: Wein und Reis aus dem Süden, Salz aus dem Wallis. Die Säumer suchen Futter, Quartier und neue Hufeisen.',
    when: { months: [5, 6, 7, 8] },
    cooldownYears: 1,
    choices: [
      { label: 'Quartier geben und Zoll nehmen', cost: { nahrung: 8, brennholz: 5 }, effects: { money: 160, influence: 3 } },
      { label: 'Brennholz gegen Korn tauschen', cost: { brennholz: 12 }, effects: { resources: { nahrung: 20 } } },
      { label: 'Weiterziehen lassen' },
    ],
  },
  {
    id: 'fuerstbischof',
    title: 'Der Vogt des Bischofs',
    tags: ['jura'],
    text: 'Der Vogt des Fürstbischofs von Basel reitet in {ort} ein. Der Bischof braucht Geld für seine Fehden und verlangt eine Steuer.',
    when: { minPopulation: 20 },
    cooldownYears: 3,
    choices: [
      { label: 'Die Steuer bezahlen', cost: { money: 120 }, effects: { influence: 8 } },
      { label: 'In Korn bezahlen', cost: { nahrung: 20 } },
      { label: 'Um Aufschub bitten', effects: { influence: -6 } },
    ],
  },
  {
    id: 'bohnerz',
    title: 'Erz im Boden',
    tags: ['jura'],
    text: 'Beim Pflügen stossen die Bauern von {ort} auf rote Erzkügelchen. Köhler und Schmiede würden daraus Eisen machen – wenn man ihnen Holz gibt.',
    when: { months: [3, 4, 8, 9] },
    once: true,
    choices: [
      { label: 'Holz für Meiler und Rennofen geben', cost: { brennholz: 20 }, effects: { money: 240, resources: { stein: 10 } } },
      { label: 'Die Äcker bleiben Äcker' },
    ],
  },
  {
    id: 'emme',
    title: 'Die Emme kommt',
    tags: ['emmental'],
    text: 'Nach einem Gewitter im Napfgebiet wälzt sich die Emme braun und reissend durchs Tal. Bei {ort} nimmt sie Holz, Zäune und einen Steg mit.',
    when: { months: [5, 6, 7] },
    bad: true,
    cooldownYears: 2,
    effects: { share: { holz: -0.12, brennholz: -0.06 } },
  },
  {
    id: 'weinlese',
    title: 'Weinlese',
    tags: ['wein'],
    text: 'An den Rebhängen von {ort} hängen die Trauben schwer. Händler fragen schon nach dem neuen Wein.',
    when: { months: [8, 9] },
    cooldownYears: 1,
    choices: [
      { label: 'Den Wein verkaufen', effects: { money: 180 } },
      { label: 'Ein Winzerfest geben', cost: { nahrung: 10 }, effects: { influence: 10 } },
    ],
  },
  {
    id: 'klosterpilger',
    title: 'Pilger am Kloster',
    tags: ['kloster'],
    text: 'Zum Fest des Klosterheiligen kommen Pilger nach {ort}. Sie bitten um Brot und lassen Opfergaben da.',
    when: { months: SPRING_SUMMER },
    cooldownYears: 1,
    choices: [
      { label: 'Die Pilger bewirten', cost: { nahrung: 10 }, effects: { influence: 10, money: 60 } },
      { label: 'Nur den Segen erbitten', effects: { influence: 2 } },
    ],
  },
  {
    id: 'seegfroerni',
    title: 'Der See friert zu',
    tags: ['see'],
    text: 'Nach einem bitterkalten Januar trägt das Eis. Die Fischer von {ort} kommen nicht mehr hinaus – dafür bringen Schlitten Holz übers Eis.',
    when: { months: [0, 1] },
    cooldownYears: 4,
    weight: 0.5,
    effects: { resources: { brennholz: 15 }, share: { nahrung: -0.04 } },
  },

  // --- Bern ---
  {
    id: 'baer',
    title: 'Ein Bär im Bremgartenwald',
    places: ['bern'],
    text: 'Jäger berichten von einem Bären im Bremgartenwald – dem Wappentier der Stadt.',
    when: { months: SPRING_SUMMER },
    cooldownYears: 3,
    choices: [
      { label: 'Den Bären in Ruhe lassen', effects: { influence: 6 } },
      { label: 'Zur Jagd blasen', effects: { resources: { nahrung: 15 } } },
    ],
  },
  {
    id: 'aareschiffe',
    title: 'Schiffleute an der Matte',
    places: ['bern'],
    text: 'Weidlinge aus Thun legen an der Matte an. Die Schiffleute bringen Holz und Stein aus dem Oberland und suchen Korn.',
    when: { months: SPRING_SUMMER },
    cooldownYears: 1,
    choices: [
      { label: 'Korn gegen Bauholz', cost: { nahrung: 20 }, effects: { resources: { holz: 25 } } },
      { label: 'Korn gegen Stein', cost: { nahrung: 20 }, effects: { resources: { stein: 20 } } },
      { label: 'Nichts tauschen' },
    ],
  },
  {
    id: 'stadtmauer',
    title: 'Die Stadt wird zu eng',
    places: ['bern'],
    text: 'Vor dem Käfigturm wachsen Häuser ausserhalb der Mauer. Der Rat will den Mauerring weiter nach Westen schieben.',
    when: { minPopulation: 220, notFlag: 'mauer' },
    cooldownYears: 2,
    choices: [
      { label: 'Die neue Mauer bauen', cost: { stein: 60, holz: 40 }, effects: { influence: 40, flag: 'mauer' } },
      { label: 'Später' },
    ],
  },
  {
    id: 'hochwasser-aare',
    title: 'Die Aare steigt',
    tags: ['aare'],
    text: 'Die Schneeschmelze lässt die Aare über die Ufer treten. Am Ufer gelagertes Holz treibt davon.',
    when: { months: [4, 5] },
    bad: true,
    cooldownYears: 2,
    effects: { share: { holz: -0.12 } },
  },

  // --- Thun ---
  {
    id: 'albeli',
    title: 'Ein Schwarm Albeli',
    tags: ['thunersee', 'brienzersee'],
    text: 'Die Fischer kehren mit vollen Netzen heim: Ein grosser Schwarm Albeli ist im See.',
    when: { months: [8, 9, 10], buildings: [['fischer']] },
    cooldownYears: 2,
    effects: { perBuilding: { fischer: { nahrung: 14 } } },
  },
  {
    id: 'oberlaender',
    title: 'Händler aus dem Oberland',
    places: ['thun', 'spiez', 'wimmis', 'steffisburg'],
    text: 'Säumer aus dem Simmental bringen Käse und Felle. Für die Rückreise brauchen sie Brennholz und Korn.',
    when: { months: SPRING_SUMMER },
    cooldownYears: 1,
    choices: [
      { label: 'Brennholz gegen Käse', cost: { brennholz: 15 }, effects: { resources: { nahrung: 25 } } },
      { label: 'Wegzoll verlangen', effects: { resources: { stein: 8 }, influence: -3 } },
      { label: 'Durchziehen lassen', effects: { influence: 3 } },
    ],
  },
  {
    id: 'brudermord',
    title: 'Blut im Schloss',
    places: ['thun'],
    text: 'Im Schloss Thun ist Graf Hartmann von seinem Bruder Eberhard erschlagen worden. Man flüstert von Erbstreit und Schulden – und dass Bern seine Hand nach Thun ausstreckt.',
    when: { minYear: 1322 },
    once: true,
    weight: 50,
    choices: [
      { label: 'Wachen an die Tore stellen', cost: { nahrung: 10 }, effects: { influence: 10 } },
      { label: 'Abwarten' },
    ],
  },

  // --- Reutigen ---
  {
    id: 'wallfahrt',
    title: 'Wallfahrt zur Marienkapelle',
    places: ['reutigen'],
    text: 'Zu Mariä Himmelfahrt ziehen Pilger zur Kapelle von {ort}. Sie bitten um Brot – und bieten an, beim Holzschlagen zu helfen.',
    when: { months: [7] },
    cooldownYears: 1,
    weight: 3,
    choices: [
      { label: 'Die Pilger bewirten', cost: { nahrung: 10 }, effects: { influence: 15, resources: { holz: 12 }, money: 48 } },
      { label: 'Nur einen Segen erbitten', effects: { influence: 3 } },
    ],
  },
  {
    id: 'steinschlag',
    title: 'Steinschlag am Stockhorn',
    places: ['reutigen'],
    text: 'Nach der Schneeschmelze ist am Stockhorn ein Hang abgegangen. Die Brocken liegen bis an die Äcker.',
    when: { months: [3, 4] },
    cooldownYears: 2,
    choices: [
      { label: 'Die Steine als Baustein aufsammeln', cost: { nahrung: 5 }, effects: { resources: { stein: 25 } } },
      { label: 'Liegen lassen' },
    ],
  },
  {
    id: 'kander',
    title: 'Die Kander tritt über die Ufer',
    places: ['reutigen', 'frutigen', 'wimmis', 'thierachern', 'amsoldingen'],
    text: 'Nach tagelangem Regen reisst die Kander Holz und Zäune mit sich.',
    when: { months: [4, 5, 6] },
    bad: true,
    cooldownYears: 2,
    effects: { share: { holz: -0.12, brennholz: -0.08 } },
  },
  {
    id: 'burgistein',
    title: 'Neue Herren',
    places: ['reutigen'],
    text: 'Die Herrschaft über {ort} ist an die Herren von Burgistein übergegangen. Der neue Vogt reitet ins Dorf und will sehen, was die Leute leisten.',
    when: { minYear: 1308 },
    once: true,
    weight: 50,
    choices: [
      { label: 'Mit Brot und Holz empfangen', cost: { nahrung: 10, brennholz: 10 }, effects: { influence: 15 } },
      { label: 'Kühl empfangen', effects: { influence: -5 } },
    ],
  },

  // --- Frauenfeld ---
  {
    id: 'landgericht',
    title: 'Landgericht der Habsburger',
    places: ['frauenfeld'],
    text: 'Der habsburgische Landrichter hält Gericht vor den Toren von {ort}. Viel Volk strömt herbei – und alle wollen essen.',
    when: { months: [4, 5, 9] },
    cooldownYears: 2,
    choices: [
      { label: 'Markt halten und bewirten', cost: { nahrung: 15 }, effects: { influence: 10, money: 60 } },
      { label: 'Nur zuschauen', effects: { influence: 2 } },
    ],
  },
  {
    id: 'murg',
    title: 'Die Murg tritt über die Ufer',
    places: ['frauenfeld', 'tobel'],
    text: 'Nach tagelangem Regen reisst die Murg Holz und Zäune mit sich.',
    when: { months: [4, 5, 6] },
    bad: true,
    cooldownYears: 2,
    effects: { share: { holz: -0.1, brennholz: -0.08 } },
  },
  // --- Arbon ---
  {
    id: 'felchen',
    title: 'Felchen im Netz',
    tags: ['bodensee'],
    text: 'Die Fischer kehren mit vollen Netzen heim: Die Felchen ziehen in grossen Schwärmen vor {ort}.',
    when: { months: [5, 6, 7], buildings: [['fischer']] },
    cooldownYears: 2,
    effects: { perBuilding: { fischer: { nahrung: 14 } } },
  },
  {
    id: 'seesturm',
    title: 'Sturm auf dem Bodensee',
    tags: ['bodensee'],
    text: 'Ein Föhnsturm peitscht den See auf. Am Ufer gelagertes Holz treibt davon, ein Boot ist verloren.',
    when: { months: [2, 3, 9, 10] },
    bad: true,
    cooldownYears: 2,
    effects: { share: { holz: -0.1 } },
  },
  {
    id: 'leinwand',
    title: 'Waren aus St. Gallen',
    places: ['arbon'],
    text: 'Säumer aus St. Gallen bringen Ballen und Fässer an den See und suchen ein Schiff nach Konstanz.',
    when: { months: SPRING_SUMMER },
    cooldownYears: 1,
    choices: [
      { label: 'Schiffe stellen', cost: { holz: 8 }, effects: { money: 120, influence: 4 } },
      { label: 'Zoll verlangen', effects: { money: 50, influence: -3 } },
    ],
  },
  // --- Tobel ---
  {
    id: 'jakobspilger',
    title: 'Pilger nach Santiago',
    places: ['tobel', 'fischingen', 'sirnach', 'waengi', 'muenchenbuchsee', 'fraubrunnen', 'bern', 'thun', 'spiez', 'amsoldingen'],
    text: 'Eine Gruppe Pilger mit Muschel und Stab ist auf dem Jakobsweg unterwegs und bittet in {ort} um Herberge. Sie bieten an, beim Holzschlagen zu helfen.',
    when: { months: [4, 5, 6, 7, 8] },
    cooldownYears: 1,
    weight: 3,
    choices: [
      { label: 'Die Pilger bewirten', cost: { nahrung: 8 }, effects: { influence: 12, resources: { holz: 10 }, money: 36 } },
      { label: 'Nur einen Segen erbitten', effects: { influence: 3 } },
    ],
  },
  {
    id: 'komtur',
    title: 'Der Komtur kommt',
    places: ['tobel'],
    text: 'Der Komtur der Johanniter reitet ins Dorf und will den Zehnten sehen. Die Ritter brauchen Vorräte für ihr Spital.',
    when: { months: [9, 10] },
    cooldownYears: 2,
    choices: [
      { label: 'Reichlich geben', cost: { nahrung: 15 }, effects: { influence: 12 } },
      { label: 'Nur das Nötigste', effects: { influence: -4 } },
    ],
  },

  // --- Urschweiz (Uri, Schwyz, Unterwalden, Zug, Glarus) ---
  {
    id: 'us-foehn',
    title: 'Föhnsturm über dem See',
    tags: ['vierwaldstaettersee'],
    text: 'Der Föhn fällt warm und heulend von den Bergen und peitscht den See auf. In {ort} reisst er an den Dächern, und jeder Funke aus einem Herd könnte das Dorf in Brand setzen.',
    when: { months: [2, 3, 9, 10] },
    bad: true,
    cooldownYears: 2,
    choices: [
      { label: 'Föhnwache halten, alle Herdfeuer löschen', effects: { share: { nahrung: -0.03 }, influence: 4 } },
      { label: 'Nur die Boote an Land ziehen', effects: { share: { holz: -0.1 } } },
    ],
  },
  {
    id: 'us-ruefe',
    title: 'Die Rüfe kommt',
    places: ['silenen', 'erstfeld', 'wassen', 'unterschaechen', 'buerglen-ur', 'schattdorf', 'muotathal', 'engelberg', 'wolfenschiessen', 'giswil', 'sachseln', 'linthal', 'schwanden', 'matt', 'elm'],
    text: 'Nach einem Gewitter wälzt sich ein Strom aus Schlamm und Steinen aus dem Wildbach über {ort}. Er verschüttet Wiesen und reisst einen Steg mit.',
    when: { months: [5, 6, 7] },
    bad: true,
    cooldownYears: 2,
    choices: [
      { label: 'Die Wiesen räumen und die Steine verbauen', cost: { nahrung: 8 }, effects: { resources: { stein: 20 }, influence: 4 } },
      { label: 'Einen neuen Steg bauen', cost: { holz: 12 } },
      { label: 'Liegen lassen', effects: { share: { nahrung: -0.06 } } },
    ],
  },
  {
    id: 'ur-teilfuhr',
    title: 'Säumer am Gotthard',
    places: ['fluelen', 'altdorf', 'silenen', 'erstfeld', 'wassen', 'andermatt', 'hospental'],
    text: 'Die Säumer des Tals teilen die Lasten unter sich auf und tragen sie von Rast zu Rast über den Berg. Ein grosser Zug mit Tuch aus dem Norden wartet in {ort} auf Saumtiere, Futter und Quartier.',
    when: { months: [5, 6, 7, 8] },
    cooldownYears: 1,
    weight: 2,
    choices: [
      { label: 'Saumtiere und Futter stellen', cost: { nahrung: 10, brennholz: 5 }, effects: { money: 180, influence: 4 } },
      { label: 'Nur den Wegzoll nehmen', effects: { money: 60, influence: -2 } },
      { label: 'Weiterziehen lassen' },
    ],
  },
  {
    id: 'sz-marchenstreit',
    title: 'Streit um die Alpen',
    places: ['schwyz', 'steinen', 'sattel', 'muotathal', 'arth', 'brunnen'],
    text: 'Wieder treiben Schwyzer Hirten ihr Vieh auf Weiden, die das Kloster Einsiedeln für sich beansprucht. Klosterleute haben Kühe gepfändet, und in {ort} wird laut nach Vergeltung gerufen.',
    when: { months: [5, 6, 7], minPopulation: 20 },
    cooldownYears: 3,
    choices: [
      { label: 'Schiedsleute anrufen und bezahlen', cost: { money: 120 }, effects: { influence: 10 } },
      { label: 'Das Vieh mit Gewalt zurückholen', effects: { resources: { nahrung: 15 }, influence: -8 } },
      { label: 'Nachgeben', effects: { share: { nahrung: -0.05 } } },
    ],
  },
  {
    id: 'us-landsgemeinde',
    title: 'Die Landsgemeinde',
    places: ['altdorf', 'schwyz', 'sarnen', 'stans'],
    text: 'Im Frühling versammeln sich die freien Landleute unter freiem Himmel. Sie wählen den Landammann und beraten, was das Land braucht – und schauen genau, was {ort} beiträgt.',
    when: { months: [3, 4], minPopulation: 25 },
    cooldownYears: 1,
    choices: [
      { label: 'Die Landleute bewirten', cost: { nahrung: 12 }, effects: { influence: 12 } },
      { label: 'Eine Steuer für Wege und Brücken vorschlagen', effects: { money: 100, influence: -4 } },
      { label: 'Nur zuhören', effects: { influence: 2 } },
    ],
  },
  {
    id: 'sz-engelweihe',
    title: 'Pilger zur Engelweihe',
    places: ['einsiedeln', 'pfaeffikon', 'altendorf', 'lachen', 'sattel', 'schwyz', 'steinen', 'brunnen'],
    text: 'Zur Engelweihe im September ziehen Pilger nach Einsiedeln, manche barfuss. Auf dem Weg bitten sie in {ort} um Brot und ein Lager im Heu.',
    when: { months: [8] },
    cooldownYears: 1,
    weight: 2,
    choices: [
      { label: 'Die Pilger bewirten', cost: { nahrung: 10 }, effects: { influence: 10, money: 48 } },
      { label: 'Nur einen Segen erbitten', effects: { influence: 2 } },
    ],
  },
  {
    id: 'zg-roetel',
    title: 'Rötel im Netz',
    tags: ['zugersee'],
    text: 'Im späten Herbst steigen die Rötel aus der Tiefe des Zugersees ans Ufer. Die Fischer von {ort} ziehen volle Netze ein.',
    when: { months: [10, 11], buildings: [['fischer']] },
    cooldownYears: 2,
    effects: { perBuilding: { fischer: { nahrung: 12 } } },
  },
  {
    id: 'gl-fridolin',
    title: 'Fest des heiligen Fridolin',
    canton: 'glarus',
    text: 'Anfang März feiert das Glarnerland seinen Heiligen Fridolin. Aus allen Dörfern kommen die Leute, und der Bote der Äbtissin von Säckingen schaut, wer was gibt.',
    when: { months: [2] },
    cooldownYears: 1,
    choices: [
      { label: 'Eine Kerze und Gaben stiften', cost: { nahrung: 8, brennholz: 4 }, effects: { influence: 10 } },
      { label: 'Ein Fest für alle geben', cost: { nahrung: 15 }, effects: { influence: 14 } },
      { label: 'Still feiern', effects: { influence: 2 } },
    ],
  },
  {
    id: 'lu-gotthard-kaufleute',
    title: 'Kaufleute auf dem Weg zum Gotthard',
    places: ['luzern', 'sursee', 'sempach', 'rothenburg', 'emmen'],
    text: 'Ein Zug von Kaufleuten aus Basel rastet in {ort}. Sie wollen über den See und den Gotthard nach Mailand und brauchen Futter für die Saumtiere, Brot und ein Dach für die Nacht.',
    when: { months: [4, 5, 6, 7, 8] },
    bad: false,
    cooldownYears: 2,
    choices: [
      { label: 'Herberge und Futter bieten', cost: { nahrung: 10 }, effects: { influence: 2, money: 160 } },
      { label: 'Einen Wegzoll verlangen', effects: { influence: -1, money: 100 } },
      { label: 'Sie weiterziehen lassen' },
    ],
  },
  {
    id: 'lu-hochwasser-emme',
    title: 'Die Emme tritt über die Ufer',
    places: ['malters', 'emmen', 'kriens', 'wolhusen', 'entlebuch', 'schuepfheim'],
    text: 'Nach tagelangem Regen schwellen die Emme und die Wildbäche vom Berg an. Geröll und Schlamm wälzen sich auf Äcker und Matten von {ort}, und die Leute fürchten um ihre Vorräte.',
    when: { months: [4, 5, 6, 7] },
    bad: true,
    cooldownYears: 2,
    choices: [
      { label: 'Mit Holz die Wuhre verstärken', cost: { holz: 15 }, effects: { influence: 2 } },
      { label: 'Steine in den Damm setzen', cost: { stein: 12 }, effects: { influence: 1 } },
      { label: 'Warten, bis das Wasser fällt', effects: { share: { nahrung: -0.06 } } },
    ],
  },
  {
    id: 'lu-ziegel-st-urban',
    title: 'Ziegel aus St. Urban',
    places: ['st-urban', 'reiden', 'willisau', 'ettiswil', 'triengen', 'sursee'],
    text: 'Laienbrüder aus dem Kloster St. Urban fahren mit einem Wagen voll Backsteinen und Ziegeln vor, die mit Mustern verziert sind. Sie bieten die Ladung {ort} an – gegen Münzen oder gegen Korn.',
    when: { months: [3, 4, 5, 6, 7, 8, 9] },
    bad: false,
    cooldownYears: 2,
    choices: [
      {
        label: 'Die Fuhre kaufen',
        cost: { money: 360 },
        effects: { resources: { stein: 25 }, influence: 1 },
      },
      { label: 'Gegen Korn tauschen', cost: { nahrung: 15 }, effects: { resources: { stein: 18 } } },
      { label: 'Dankend ablehnen' },
    ],
  },
  {
    id: 'zh-pilger-einsiedeln',
    title: 'Pilger nach Einsiedeln',
    places: ['zuerich', 'richterswil', 'waedenswil', 'horgen', 'thalwil', 'kuesnacht-zh', 'meilen', 'staefa', 'maennedorf', 'fischenthal'],
    text: 'Eine Schar Pilger zieht durch {ort}, unterwegs zur Gnadenstätte in Einsiedeln. Sie bitten um Brot und ein Dach für die Nacht – und sie haben Pfennige im Beutel.',
    when: { months: [4, 5, 6, 7, 8] },
    bad: false,
    cooldownYears: 2,
    choices: [
      { label: 'Herberge und Brot geben', cost: { nahrung: 10 }, effects: { influence: 3, money: 160 } },
      { label: 'Fuhren und Geleit anbieten', cost: { holz: 6 }, effects: { money: 200 } },
      { label: 'Weiterziehen lassen' },
    ],
  },
  {
    id: 'zh-hagel-reben',
    title: 'Hagel über den Reben',
    places: ['kuesnacht-zh', 'meilen', 'staefa', 'maennedorf', 'thalwil', 'stammheim'],
    text: 'Ein Sommergewitter zieht über das Land, und Hagel schlägt in die Reben und Äcker von {ort}. Die Weinbauern stehen ratlos vor den zerfetzten Stöcken.',
    when: { months: [5, 6, 7] },
    bad: true,
    cooldownYears: 2,
    choices: [
      {
        label: 'Den Weinbauern mit Korn aushelfen',
        cost: { nahrung: 12 },
        effects: { share: { nahrung: -0.03 }, influence: 4 },
      },
      {
        label: 'Neue Rebstecken aus dem Wald schlagen',
        cost: { holz: 10 },
        effects: { share: { nahrung: -0.03 } },
      },
      { label: 'Jeder trägt seinen Schaden selbst', effects: { share: { nahrung: -0.06 }, influence: -2 } },
    ],
  },
  {
    id: 'zh-lachszug-rhein',
    title: 'Lachse im Rhein',
    places: ['eglisau', 'rheinau'],
    text: 'Im Herbst steigen die Lachse den Strom hinauf, und die Fischer von {ort} ziehen volle Netze an Land. Ein solcher Fang war seit Jahren nicht mehr.',
    when: { months: [9, 10] },
    bad: false,
    cooldownYears: 2,
    choices: [
      { label: 'Auf den Markt nach Zürich und Schaffhausen', effects: { money: 240 } },
      { label: 'Räuchern für den Winter', cost: { brennholz: 6 }, effects: { resources: { nahrung: 30 } } },
      { label: 'Dem Kloster den Zehnten reichen', effects: { resources: { nahrung: 15 }, influence: 3 } },
    ],
  },
  {
    id: 'fr-saane-hochwasser',
    title: 'Hochwasser an der Saane',
    places: ['freiburg', 'pont-en-ogoz', 'corbieres'],
    text: 'Nach der Schneeschmelze wälzt sich die Saane braun und reissend durch ihre Schlaufen. Am Übergang bei {ort} droht die Flut Balken und Pfeiler mitzureissen.',
    when: { months: [3, 4, 5] },
    bad: true,
    cooldownYears: 2,
    choices: [
      { label: 'Die Brücke mit Holz verstärken', cost: { holz: 15 }, effects: { influence: 2 } },
      { label: 'Steine an die Pfeiler schütten', cost: { stein: 12 }, effects: { influence: 1 } },
      { label: 'Warten, bis das Wasser fällt', effects: { share: { nahrung: -0.05 }, influence: -1 } },
    ],
  },
  {
    id: 'fr-wolle-fuer-freiburg',
    title: 'Wollhändler aus Freiburg',
    places: ['greyerz', 'broc', 'grandvillard', 'charmey', 'jaun', 'corbieres', 'bulle', 'plaffeien', 'rechthalten', 'chatel-st-denis'],
    text: 'Händler aus Freiburg kommen nach {ort}. Die Tuchmacher und Gerber der Stadt brauchen Wolle und Häute, und auf den Alpen ringsum weiden im Sommer die Schafe.',
    when: { months: [6, 7, 8] },
    bad: false,
    cooldownYears: 2,
    choices: [
      {
        label: 'Schafe scheren und Häute verkaufen',
        cost: { nahrung: 10 },
        effects: { influence: 1, money: 220 },
      },
      { label: 'Nur die Wolle verkaufen', effects: { money: 90 } },
      { label: 'Die Händler weiterziehen lassen' },
    ],
  },
  {
    id: 'fr-pilger-herberge',
    title: 'Pilger und Kaufleute auf der Landstrasse',
    places: ['romont', 'rue', 'chatel-st-denis', 'freiburg', 'kerzers', 'montagny'],
    text: 'Ein Zug von Pilgern und Kaufleuten zieht auf der Landstrasse durch {ort}. Sie suchen ein Dach für die Nacht, Brot und Futter für ihre Tiere.',
    when: { months: [4, 5, 6, 7, 8] },
    bad: false,
    cooldownYears: 2,
    choices: [
      { label: 'Herberge und Brot geben', cost: { nahrung: 10 }, effects: { influence: 2, money: 150 } },
      { label: 'Einen Wegzoll verlangen', effects: { influence: -1, money: 90 } },
      { label: 'Sie weiterziehen lassen' },
    ],
  },
  {
    id: 'so-aare-faehre',
    title: 'Hochwasser am Aareübergang',
    places: ['solothurn', 'olten', 'wolfwil', 'fulenbach', 'biberist'],
    text: 'Die Aare führt Hochwasser. Am Übergang bei {ort} stauen sich Händler und Fuhren, der Fährmann verlangt mehr, und das Ufer bröckelt.',
    when: { months: [4, 5, 6] },
    bad: true,
    cooldownYears: 2,
    choices: [
      {
        label: 'Das Ufer mit Holz und Stein befestigen',
        cost: { holz: 15, stein: 10 },
        effects: { influence: 3, money: 120 },
      },
      { label: 'Den Händlern Unterkunft geben', cost: { nahrung: 8 }, effects: { money: 160 } },
      { label: 'Warten, bis das Wasser sinkt', effects: { share: { nahrung: -0.04 } } },
    ],
  },
  {
    id: 'so-hauenstein',
    title: 'Händler am Hauenstein',
    places: ['olten', 'trimbach', 'haegendorf', 'egerkingen', 'oensingen', 'balsthal'],
    text: 'Seit der Weg durch die Schöllenen offen ist, ziehen mehr Händler über den Hauenstein nach Basel. Eine Schar rastet in {ort} und braucht Brot, Futter und Geleit.',
    when: { months: [4, 5, 6, 7, 8] },
    bad: false,
    cooldownYears: 2,
    choices: [
      { label: 'Herberge und Brot geben', cost: { nahrung: 10 }, effects: { influence: 2, money: 200 } },
      {
        label: 'Geleit bis zur Passhöhe stellen',
        cost: { nahrung: 4, brennholz: 4 },
        effects: { money: 240 },
      },
      { label: 'Weiterziehen lassen' },
    ],
  },
  {
    id: 'so-beinwil-fehde',
    title: 'Streit um die Klostergüter',
    places: ['beinwil', 'buesserach', 'seewen', 'muemliswil'],
    text: 'Das Kloster Beinwil und sein Vogt liegen im Streit. Knechte treiben in {ort} Vieh von den Klosterhöfen, und die Mönche rufen nach Hilfe.',
    when: { months: [3, 4, 5, 6, 7, 8, 9] },
    bad: true,
    cooldownYears: 3,
    choices: [
      { label: 'Den Mönchen beistehen', cost: { nahrung: 6 }, effects: { influence: 4, money: -120 } },
      { label: 'Zwischen Kloster und Vogt vermitteln', effects: { influence: 2, money: -240 } },
      { label: 'Sich heraushalten', effects: { share: { nahrung: -0.05 } } },
    ],
  },
  {
    id: 'bs-rheinschiffe',
    title: 'Basler Schiffe auf dem Rhein',
    places: ['basel', 'augst', 'riehen', 'pratteln', 'muttenz'],
    text: 'Schiffleute aus Basel laden Waren für die Fahrt rheinabwärts. In {ort} suchen sie Bauholz, Korn und Hände, die beim Laden helfen.',
    when: { months: [3, 4, 5, 6, 7, 8, 9] },
    bad: false,
    cooldownYears: 2,
    choices: [
      {
        label: 'Bauholz für die Schiffe verkaufen',
        cost: { holz: 15 },
        effects: { influence: 1, money: 200 },
      },
      { label: 'Korn mitgeben', cost: { nahrung: 12 }, effects: { money: 150 } },
      { label: 'Die Schiffleute weiterziehen lassen' },
    ],
  },
  {
    id: 'bs-hauenstein-fuhrleute',
    title: 'Fuhrleute am Hauenstein',
    places: ['langenbruck', 'waldenburg', 'laeufelfingen', 'liestal', 'sissach', 'oltingen', 'ormalingen'],
    text: 'Ein Zug von Fuhrleuten kommt über den Pass nach {ort}. Ein Rad ist gebrochen, die Pferde brauchen Futter, und der Weg ist vom Regen ausgewaschen.',
    when: { months: [4, 5, 6, 7, 8, 9] },
    bad: false,
    cooldownYears: 2,
    choices: [
      {
        label: 'Schmied, Futter und Herberge stellen',
        cost: { nahrung: 8, holz: 5 },
        effects: { influence: 1, money: 180 },
      },
      { label: 'Den Weg mit Steinen ausbessern', cost: { stein: 12 }, effects: { influence: 3 } },
      { label: 'Einen Wegzoll verlangen', effects: { influence: -1, money: 80 } },
    ],
  },
  {
    id: 'bs-hagel-reben',
    title: 'Hagel über den Reben',
    places: ['buus', 'pratteln', 'muttenz', 'aesch-bl', 'pfeffingen', 'therwil', 'binningen', 'frenkendorf'],
    text: 'Ein schweres Gewitter zieht über {ort}. Hagel schlägt in die Reben und ins reifende Korn, und die Bauern fürchten um die Ernte.',
    when: { months: [5, 6, 7] },
    bad: true,
    cooldownYears: 2,
    choices: [
      {
        label: 'Alle Hände auf die Felder, retten, was zu retten ist',
        cost: { nahrung: 6 },
        effects: { share: { nahrung: -0.03 }, influence: 1 },
      },
      {
        label: 'Korn auf dem Markt in Basel kaufen',
        cost: { money: 240 },
        effects: { resources: { nahrung: 20 } },
      },
      { label: 'Den Schaden hinnehmen', effects: { share: { nahrung: -0.08 } } },
    ],
  },
  {
    id: 'sh-rheinfall-umladen',
    title: 'Schiffe am Rheinfall',
    places: ['schaffhausen', 'neuhausen'],
    text: 'Schwer beladene Schiffe legen bei {ort} an. Unterhalb ist der Rhein nicht schiffbar, und die Ware muss auf Wagen um den Fall geführt werden.',
    when: { months: [3, 4, 5, 6, 7, 8, 9] },
    bad: false,
    cooldownYears: 2,
    choices: [
      { label: 'Fuhrleute und Wagen stellen', cost: { nahrung: 8 }, effects: { influence: 1, money: 200 } },
      { label: 'Nur den Zoll einziehen', effects: { influence: -1, money: 100 } },
      { label: 'Die Schiffer selbst sorgen lassen' },
    ],
  },
  {
    id: 'sh-weinlese-klettgau',
    title: 'Weinlese im Klettgau',
    places: ['hallau', 'oberhallau', 'wilchingen', 'trasadingen', 'gaechlingen'],
    text: 'Im Herbst hängen die Trauben schwer an den Hängen über {ort}. Die Lese braucht alle Hände, und Händler aus Schaffhausen fragen schon nach dem neuen Wein.',
    when: { months: [8, 9] },
    bad: false,
    cooldownYears: 2,
    choices: [
      { label: 'Alle in die Reben schicken', cost: { nahrung: 6 }, effects: { influence: 1, money: 180 } },
      { label: 'Nur so viel lesen, wie die Leute schaffen', effects: { money: 80 } },
      { label: 'Die Äcker gehen vor', effects: { resources: { nahrung: 6 } } },
    ],
  },
  {
    id: 'sh-randen-eisen',
    title: 'Eisenerz am Randen',
    places: ['merishausen', 'bargen-sh'],
    text: 'In den Wäldern am Randen über {ort} graben die Leute Eisenerz. Wer es schmelzen will, braucht viel Holz für die Öfen.',
    when: { months: [4, 5, 6, 7, 8] },
    bad: false,
    cooldownYears: 2,
    choices: [
      {
        label: 'Erz schmelzen und verkaufen',
        cost: { brennholz: 20 },
        effects: { influence: 1, money: 220 },
      },
      { label: 'Nur wenig schmelzen', cost: { brennholz: 8 }, effects: { money: 80 } },
      { label: 'Den Wald schonen', effects: { resources: { holz: 6 } } },
    ],
  },
  {
    id: 'ap-dienst',
    title: 'Der Dienst ans Kloster',
    places: ['appenzell', 'herisau', 'urnaesch', 'hundwil', 'teufen-ar', 'trogen', 'gais', 'speicher', 'schwellbrunn', 'gonten', 'schwende'],
    text: 'Der Ammann des Abts kommt nach {ort} und fordert den Dienst: Käse und Vieh für das Kloster St. Gallen. Auf den Höfen murrt man, der Winter war lang.',
    when: { months: [9, 10] },
    bad: true,
    cooldownYears: 2,
    choices: [
      { label: 'Käse und Vieh abliefern', cost: { nahrung: 12 }, effects: { influence: 2 } },
      { label: 'Den Dienst in Geld ablösen', cost: { money: 360 }, effects: { influence: 1 } },
      { label: 'Um Aufschub bitten', effects: { share: { nahrung: -0.04 }, influence: -2 } },
    ],
  },
  {
    id: 'ap-alpauffahrt',
    title: 'Auffahrt zur Alp',
    places: ['appenzell', 'urnaesch', 'hundwil', 'schwende', 'gonten', 'gais'],
    text: 'Das Gras ist gewachsen: Die Hirten von {ort} treiben das Vieh hinauf auf die Alpen. Den Sommer über soll es dort weiden und Milch für den Käse geben.',
    when: { months: [4, 5] },
    bad: false,
    cooldownYears: 2,
    choices: [
      {
        label: 'Die Alphütten ausbessern',
        cost: { holz: 8 },
        effects: { resources: { nahrung: 20 }, influence: 1 },
      },
      { label: 'Nur das Nötigste mitgeben', effects: { resources: { nahrung: 10 } } },
    ],
  },
  {
    id: 'ap-wettersturz',
    title: 'Wettersturz am Säntis',
    places: ['schwende', 'appenzell', 'urnaesch', 'hundwil', 'gonten'],
    text: 'Mitten im Sommer fällt am Säntis Schnee bis hinunter auf die Alpen. Die Hirten von {ort} fürchten um ihr Vieh.',
    when: { months: [6, 7, 8] },
    bad: true,
    cooldownYears: 2,
    choices: [
      { label: 'Das Vieh ins Tal holen', effects: { share: { nahrung: -0.02 } } },
      { label: 'Heu und Brennholz hinauftragen', cost: { brennholz: 10 }, effects: { influence: 1 } },
      { label: 'Abwarten und hoffen', effects: { share: { nahrung: -0.06 }, influence: -1 } },
    ],
  },
  {
    id: 'sg-leinwand',
    title: 'Leinwand für die Fremde',
    places: ['st-gallen', 'rorschach', 'goldach', 'steinach', 'wittenbach', 'gossau-sg', 'waldkirch'],
    text: 'Kaufleute aus St. Gallen ziehen mit Ballen von Bodenseeleinwand in ferne Städte. In {ort} suchen sie Proviant und Fuhrleute für den langen Weg.',
    when: { months: [3, 4, 5, 6, 7, 8] },
    bad: false,
    cooldownYears: 2,
    choices: [
      { label: 'Proviant verkaufen', cost: { nahrung: 10 }, effects: { money: 360 } },
      { label: 'Fuhrleute stellen', cost: { nahrung: 4 }, effects: { influence: 2, money: 180 } },
      { label: 'Die Händler ziehen lassen', effects: { influence: 0 } },
    ],
  },
  {
    id: 'sg-rhein',
    title: 'Der Rhein steigt',
    places: ['buchs-sg', 'grabs', 'sevelen'],
    text: 'Nach Schnee und Regen tritt der Rhein über die Ufer. Das Wasser steht in den Äckern der Ebene unter {ort}, und das Korn droht zu faulen.',
    when: { months: [5, 6, 7] },
    bad: true,
    cooldownYears: 2,
    choices: [
      { label: 'Alle Hände an die Ufer', cost: { holz: 15, nahrung: 5 }, effects: { influence: 2 } },
      { label: 'Vieh und Vorräte auf den Berg retten', effects: { share: { nahrung: -0.05 } } },
      { label: 'Warten, bis das Wasser sinkt', effects: { share: { nahrung: -0.1 }, influence: -1 } },
    ],
  },
  {
    id: 'sg-walensee',
    title: 'Schiffe am Walensee',
    places: ['weesen', 'walenstadt', 'amden'],
    text: 'Schiffer bringen Waren über den Walensee nach {ort}. Sie suchen Lagerplatz und Leute, die die Ballen auf den Weg weitertragen.',
    when: { months: [3, 4, 5, 6, 7, 8, 9] },
    bad: false,
    cooldownYears: 2,
    choices: [
      { label: 'Waren umladen gegen Lohn', cost: { nahrung: 4 }, effects: { influence: 1, money: 240 } },
      { label: 'Zoll verlangen', effects: { influence: -2, money: 360 } },
      { label: 'Fisch gegen Salz tauschen', cost: { nahrung: 6 }, effects: { influence: 1, money: 120 } },
    ],
  },
  {
    id: 'gr-saeumer',
    title: 'Säumer am Pass',
    places: ['bivio', 'lantsch', 'tiefencastel', 'savognin', 'sils', 'vicosoprano', 'thusis', 'splugen', 'andeer', 'zillis', 'mesocco'],
    text: 'Ein Zug Säumer mit schwer beladenen Saumpferden kommt über die Pässe. In {ort} suchen die Männer Herberge, Futter und frische Tiere für den Weiterweg.',
    when: { months: [4, 5, 6, 7, 8, 9] },
    bad: false,
    cooldownYears: 2,
    choices: [
      { label: 'Herberge und Futter verkaufen', cost: { nahrung: 10 }, effects: { money: 360 } },
      { label: 'Den Saumweg mit ihnen ausbessern', cost: { holz: 8 }, effects: { influence: 3, money: 120 } },
      { label: 'Sie weiterziehen lassen', effects: { influence: 0 } },
    ],
  },
  {
    id: 'gr-lawine',
    title: 'Lawinenwinter',
    places: ['davos', 'klosters', 'disentis', 'trun', 'splugen', 'berguen', 'pontresina', 'zernez', 'sils', 'bivio', 'samedan', 'zuoz', 'vella', 'mesocco', 'churwalden'],
    text: 'Nach tagelangem Schneefall donnern Lawinen ins Tal. Bei {ort} hat eine Lawine einen Stall verschüttet und den Weg versperrt.',
    when: { months: [0, 1, 2] },
    bad: true,
    cooldownYears: 2,
    choices: [
      { label: 'Alle graben gemeinsam', cost: { nahrung: 8 }, effects: { influence: 2 } },
      { label: 'Stall und Weg neu bauen', cost: { holz: 15, stein: 5 }, effects: { influence: 1 } },
      { label: 'Bis zum Frühling warten', effects: { share: { nahrung: -0.05 } } },
    ],
  },
  {
    id: 'gr-walser',
    title: 'Walser suchen Land',
    places: ['davos', 'splugen', 'klosters', 'flims', 'vella', 'disentis', 'schiers', 'churwalden', 'berguen'],
    text: 'Eine Gruppe Walser ist über die Berge gekommen. In {ort} bitten sie um Land in den hohen Lagen; sie wollen roden und als freie Leute einen festen Zins zahlen.',
    when: { months: [4, 5, 6] },
    bad: false,
    cooldownYears: 3,
    choices: [
      {
        label: 'Land zu Erblehen geben',
        cost: { nahrung: 8 },
        effects: { resources: { holz: 12 }, influence: 4 },
      },
      { label: 'Nur eine Alp verpachten', effects: { money: 120 } },
      { label: 'Sie abweisen', effects: { influence: -1 } },
    ],
  },
  {
    id: 'vd-weinlese',
    title: 'Weinlese im Lavaux',
    places: ['lutry', 'cully', 'st-saphorin'],
    text: 'In den Rebterrassen über dem See sind die Trauben reif. Die Winzer von {ort} brauchen viele Hände, bevor der Herbstregen kommt.',
    when: { months: [8, 9] },
    bad: false,
    cooldownYears: 2,
    choices: [
      {
        label: 'Helfer anwerben und verköstigen',
        cost: { nahrung: 10 },
        effects: { influence: 1, money: 360 },
      },
      { label: 'Mit den eigenen Leuten lesen', effects: { money: 120 } },
      { label: 'Dem Bischof den besten Wein schicken', effects: { influence: 3 } },
    ],
  },
  {
    id: 'vd-fehde',
    title: 'Fehde zwischen Bischof und Savoyen',
    places: ['lausanne', 'lutry', 'cully', 'st-saphorin', 'lucens', 'avenches', 'moudon', 'morges', 'nyon', 'yverdon', 'st-prex', 'cossonay', 'echallens'],
    text: 'Der Bischof von Lausanne und Ludwig von Savoyen liegen wieder im Streit. Bewaffnete ziehen durchs Land, und beide Herren verlangen Hilfe von {ort}.',
    when: { months: [3, 4, 5, 6] },
    bad: true,
    cooldownYears: 3,
    choices: [
      { label: 'Dem Bischof Leute und Korn schicken', cost: { nahrung: 10 }, effects: { influence: 2 } },
      { label: 'Dem Savoyer Geld leihen', cost: { money: 480 }, effects: { influence: 2 } },
      { label: 'Die Tore schliessen und abwarten', effects: { share: { nahrung: -0.05 }, influence: -1 } },
    ],
  },
  {
    id: 'vd-bernhard',
    title: 'Kaufleute vom Grossen St. Bernhard',
    places: ['villeneuve-vd', 'chillon', 'vevey', 'la-tour-de-peilz', 'aigle'],
    text: 'Ein Zug von Kaufleuten mit Saumtieren kommt vom Grossen St. Bernhard herab und will in {ort} rasten, bevor er weiter nach Frankreich zieht.',
    when: { months: [5, 6, 7, 8] },
    bad: false,
    cooldownYears: 2,
    choices: [
      { label: 'Herberge und Futter anbieten', cost: { nahrung: 8 }, effects: { influence: 1, money: 300 } },
      { label: 'Wegzoll erheben', effects: { influence: -1, money: 200 } },
      { label: 'Sie weiterziehen lassen' },
    ],
  },
  {
    id: 'vs-saeumer',
    title: 'Säumer am Simplon',
    places: ['brig', 'simplon', 'glis', 'naters', 'visp', 'leuk', 'turtmann', 'sitten'],
    text: 'Ein Zug Kaufleute aus der Lombardei erreicht {ort}, die Saumtiere schwer beladen mit Waren für die Messen der Champagne. Sie suchen Lager, Futter und Leute, die sie weiterbringen.',
    when: { months: [4, 5, 6, 7, 8] },
    bad: false,
    cooldownYears: 2,
    choices: [
      { label: 'Lager und Säumer stellen', cost: { nahrung: 8 }, effects: { influence: 2, money: 360 } },
      { label: 'Nur den Zoll verlangen', effects: { money: 120 } },
      { label: 'Die Händler ziehen lassen', effects: { influence: -1 } },
    ],
  },
  {
    id: 'vs-rhone',
    title: 'Die Rhone tritt über die Ufer',
    places: ['sitten', 'siders', 'visp', 'glis', 'turtmann', 'saillon', 'martigny', 'chamoson', 'ardon', 'conthey', 'monthey', 'vouvry', 'st-maurice', 'raron', 'niedergesteln'],
    text: 'Nach der Schneeschmelze schwillt die Rhone an und reisst bei {ort} an den Dämmen. Schon stehen die ersten Felder unter Wasser.',
    when: { months: [5, 6] },
    bad: true,
    cooldownYears: 2,
    choices: [
      { label: 'Alle Leute an die Dämme', cost: { holz: 15, stein: 10 }, effects: { influence: 1 } },
      { label: 'Korn und Vieh in Sicherheit bringen', effects: { share: { nahrung: -0.04 } } },
      { label: 'Abwarten und beten', effects: { share: { nahrung: -0.08 }, influence: -1 } },
    ],
  },
  {
    id: 'vs-suone',
    title: 'Eine neue Wasserleite',
    places: ['visp', 'saviese', 'siders', 'leuk', 'raron', 'naters', 'st-niklaus', 'zermatt', 'saas', 'ernen', 'moerel', 'anniviers', 'evolene', 'conthey', 'ardon', 'chamoson'],
    text: 'Die Bauern von {ort} wollen Wasser vom Bergbach in einer Suone an den Felsen entlang auf die trockenen Wiesen leiten. Dafür braucht es Holz für die Kännel und viele Hände.',
    when: { months: [3, 4] },
    bad: false,
    cooldownYears: 3,
    choices: [
      { label: 'Die Suone bauen', cost: { holz: 20 }, effects: { resources: { nahrung: 30 }, influence: 2 } },
      { label: 'Eine kleine Leitung genügt', cost: { holz: 8 }, effects: { resources: { nahrung: 10 } } },
      { label: 'Lieber nicht' },
    ],
  },
  {
    id: 'ne-weinlese',
    title: 'Weinlese am See',
    places: ['neuenburg', 'cortaillod', 'colombier', 'boudry'],
    text: 'An den Hängen über dem Neuenburgersee sind die Trauben reif. In {ort} braucht man viele Hände, und die Händler warten schon auf den neuen Wein.',
    when: { months: [8, 9] },
    bad: false,
    cooldownYears: 2,
    choices: [
      {
        label: 'Helfer anwerben und verköstigen',
        cost: { nahrung: 10 },
        effects: { influence: 1, money: 360 },
      },
      { label: 'Mit den eigenen Leuten lesen', effects: { money: 120 } },
      { label: 'Dem Stift ein Fass schenken', effects: { influence: 3 } },
    ],
  },
  {
    id: 'ne-rodung',
    title: 'Rodungsbauern im Jura',
    places: ['le-locle', 'dombresson', 'valangin', 'travers', 'motiers'],
    text: 'Einige Familien wollen oberhalb von {ort} Wald roden und neue Höfe anlegen. Dafür verlangen sie Holz zum Bauen, Saatgut und das Versprechen, frei auf ihrem Land zu sitzen.',
    when: { months: [3, 4, 5] },
    bad: false,
    cooldownYears: 3,
    choices: [
      {
        label: 'Land und Freiheiten gewähren',
        cost: { holz: 15, nahrung: 10 },
        effects: { resources: { brennholz: 25 }, influence: 4 },
      },
      { label: 'Nur das Holz der Rodung nehmen', effects: { resources: { brennholz: 15, holz: 10 } } },
      { label: 'Den Wald stehen lassen', effects: { influence: -1 } },
    ],
  },
  {
    id: 'ne-fehde',
    title: 'Fehde der Herren',
    places: ['neuenburg', 'valangin', 'dombresson', 'boudry', 'le-locle'],
    text: 'Der Graf von Neuenburg und die Aarberger von Valangin liegen wieder im Streit. Bewaffnete ziehen durchs Land, und die Bauern von {ort} fürchten um Vieh und Vorräte.',
    when: { months: [4, 5, 6, 7] },
    bad: true,
    cooldownYears: 3,
    choices: [
      { label: 'Leute auf die Wacht stellen', cost: { nahrung: 12 }, effects: { influence: 2 } },
      { label: 'Den Frieden mit Geld erkaufen', cost: { money: 240 }, effects: { influence: 1 } },
      { label: 'Abwarten und hoffen', effects: { share: { nahrung: -0.08 } } },
    ],
  },
  {
    id: 'ge-messe',
    title: 'Die Genfer Messe',
    places: ['genf', 'carouge', 'versoix', 'cologny', 'hermance'],
    text: 'Zur Messe ziehen Händler, Bankiers und Fuhrleute aus ganz Europa nach Genf. Auch durch {ort} kommen ihre Wagen, und sie fragen nach Futter, Brot und Unterkunft.',
    when: { months: [0, 3, 7, 10] },
    bad: false,
    cooldownYears: 2,
    choices: [
      { label: 'Waren und Herberge anbieten', cost: { nahrung: 12 }, effects: { money: 420 } },
      { label: 'Den Händlern sicheres Geleit geben', cost: { nahrung: 6 }, effects: { influence: 3 } },
      { label: 'Sie ziehen lassen' },
    ],
  },
  {
    id: 'ge-weinlese',
    title: 'Weinlese im Mandement',
    places: ['peney', 'satigny', 'celigny'],
    text: 'An den Hängen um {ort} sind die Trauben reif. Die Winzer bitten um Hilfe, bevor der Herbstregen kommt.',
    when: { months: [8, 9] },
    bad: false,
    cooldownYears: 2,
    choices: [
      {
        label: 'Helfer anwerben und verköstigen',
        cost: { nahrung: 10 },
        effects: { influence: 1, money: 300 },
      },
      { label: 'Mit den eigenen Leuten lesen', effects: { money: 100 } },
      { label: 'Dem Bischof den besten Wein schicken', effects: { influence: 3 } },
    ],
  },
  {
    id: 'ge-fehde',
    title: 'Krieg der Herren',
    places: ['genf', 'hermance', 'jussy', 'peney', 'versoix', 'carouge', 'compesieres'],
    text: 'Der Graf von Genf und die Leute des Dauphins liegen mit Savoyen im Streit. Bewaffnete ziehen an {ort} vorbei, und niemand weiss, wem sie als Nächstes die Scheunen leeren.',
    when: { months: [4, 5, 6, 7] },
    bad: true,
    cooldownYears: 3,
    choices: [
      { label: 'Mauern und Wachen verstärken', cost: { holz: 10, stein: 10 }, effects: { influence: 2 } },
      { label: 'Den Frieden mit Geld erkaufen', cost: { money: 240 }, effects: { influence: 1 } },
      { label: 'Die Vorräte verstecken und abwarten', effects: { share: { nahrung: -0.08 } } },
    ],
  },
  {
    id: 'ag-baeder',
    title: 'Gäste in den Bädern',
    places: ['baden', 'wettingen'],
    text: 'Aus Zürich und dem ganzen Land kommen Leute zur Badenfahrt an die heissen Quellen. In {ort} fragen sie nach Brot, Wein und einem Bett.',
    when: { months: [4, 5, 6, 7, 8] },
    bad: false,
    cooldownYears: 2,
    choices: [
      { label: 'Herbergen öffnen', cost: { nahrung: 8 }, effects: { money: 300 } },
      { label: 'Badestuben heizen', cost: { brennholz: 10 }, effects: { influence: 3, money: 120 } },
      { label: 'Die Gäste weiterschicken', effects: { influence: -1 } },
    ],
  },
  {
    id: 'ag-lachse',
    title: 'Die Lachse ziehen',
    places: ['laufenburg', 'rheinfelden', 'moehlin', 'kaiserstuhl', 'zurzach'],
    text: 'Die Lachse ziehen den Rhein hinauf und sammeln sich unter den Stromschnellen. Die Fischer von {ort} wollen Reusen und Stecheisen bereit machen.',
    when: { months: [9, 10, 11] },
    bad: false,
    cooldownYears: 2,
    choices: [
      { label: 'Reusen bauen', cost: { holz: 6 }, effects: { resources: { nahrung: 25 } } },
      {
        label: 'Den Fang auf den Markt bringen',
        cost: { holz: 4 },
        effects: { resources: { nahrung: 8 }, money: 240 },
      },
      { label: 'Die Fischer gewähren lassen', effects: { resources: { nahrung: 6 } } },
    ],
  },
  {
    id: 'ag-hochwasser',
    title: 'Der Fluss reisst an der Brücke',
    places: ['brugg', 'aarau', 'aarburg', 'mellingen', 'bremgarten-ag', 'klingnau', 'windisch', 'biberstein', 'wildegg', 'zurzach'],
    text: 'Nach Schneeschmelze und Regen steigt der Fluss bei {ort}. Treibholz schlägt gegen die Joche der Brücke, und die Äcker am Ufer stehen unter Wasser.',
    when: { months: [4, 5, 6] },
    bad: true,
    cooldownYears: 2,
    choices: [
      { label: 'Joche verstärken', cost: { holz: 20 }, effects: { influence: 2 } },
      { label: 'Vorräte ans höhere Ufer tragen', effects: { share: { nahrung: -0.04 } } },
      { label: 'Abwarten, bis das Wasser sinkt', effects: { share: { nahrung: -0.08 }, influence: -1 } },
    ],
  },
  {
    id: 'ti-saeumer',
    title: 'Säumer vom Gotthard',
    places: ['airolo', 'faido', 'giornico', 'biasca', 'claro', 'arbedo', 'bellinzona', 'giubiasco', 'bironico'],
    text: 'Ein Zug Säumer mit Tuch und Salz kommt über den Gotthard. In {ort} suchen die Männer Herberge, Futter und frische Tiere für den Weg nach Süden.',
    when: { months: [4, 5, 6, 7, 8, 9] },
    bad: false,
    cooldownYears: 2,
    choices: [
      { label: 'Herberge und Futter verkaufen', cost: { nahrung: 10 }, effects: { money: 360 } },
      { label: 'Den Saumweg mit ihnen ausbessern', cost: { holz: 8 }, effects: { influence: 3, money: 120 } },
      { label: 'Sie weiterziehen lassen', effects: { influence: 0 } },
    ],
  },
  {
    id: 'ti-parteien',
    title: 'Guelfen und Ghibellinen',
    places: ['locarno', 'ascona', 'gordola', 'magadino', 'lugano', 'morcote', 'sonvico', 'carona', 'mendrisio', 'balerna', 'stabio', 'riva-san-vitale', 'bellinzona', 'bironico'],
    text: 'Der Streit zwischen Guelfen und Ghibellinen erreicht {ort}. Bewaffnete beider Parteien ziehen durch die Gassen, und ein Haus ist schon in Flammen aufgegangen. Beide Seiten verlangen, dass der Ort sich erklärt.',
    when: { months: [3, 4, 5, 6, 7, 8, 9] },
    bad: true,
    cooldownYears: 3,
    choices: [
      { label: 'Den Ghibellinen Geld geben', cost: { money: 240 }, effects: { influence: 3 } },
      {
        label: 'Wachen aufstellen und neutral bleiben',
        cost: { nahrung: 8, holz: 6 },
        effects: { influence: 1 },
      },
      {
        label: 'Die Tore schliessen und abwarten',
        effects: { share: { holz: -0.05, nahrung: -0.03 }, influence: -1 },
      },
    ],
  },
  {
    id: 'ti-hochwasser',
    title: 'Hochwasser im Herbst',
    places: ['magadino', 'gordola', 'locarno', 'ascona', 'maggia', 'cevio', 'intragna', 'arbedo', 'giubiasco', 'claro', 'biasca', 'malvaglia'],
    text: 'Nach tagelangem Regen tritt der Fluss bei {ort} über die Ufer. Das Wasser reisst Stege mit, überschwemmt Felder und steht in den Ställen.',
    when: { months: [8, 9, 10] },
    bad: true,
    cooldownYears: 3,
    choices: [
      { label: 'Dämme und Stege neu bauen', cost: { holz: 12, stein: 8 }, effects: { influence: 2 } },
      { label: 'Vieh und Vorräte in die Höhe retten', cost: { nahrung: 6 }, effects: { influence: 1 } },
      { label: 'Das Wasser abwarten', effects: { share: { nahrung: -0.06 } } },
    ],
  },
];
