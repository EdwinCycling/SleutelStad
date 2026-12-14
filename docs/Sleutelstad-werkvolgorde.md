# Sleutelstad · roadmap naar de eerste docentdemo

**Doel:** een docent van groep 6–8 ziet in circa tien minuten hoe een leerling leert, rondloopt en iets eigens maakt. De eerste docentdemo is lokaal met fictieve gegevens. Een echte klasproef heeft een aparte vrijgave.

## Actuele roadmap · 14 december

**Prioriteit van Edwin, 14 december:** voer Xbox-bediening, stadsuitbreiding en puzzels nu uit in de lokale testversie. De Firebase-proef op HTTPS blijft open als voorwaarde voor een externe schoolproef, niet als blokkade voor deze drie lokale spelverbeteringen.

1. **Lokaal klaar voor een begeleide docentdemo met fictieve gegevens.** De Vlieger kan een les klaarzetten en een leerling toelaten met timer. De leerling beantwoordt een vraag in de stad, verdient dukaten, koopt een bouwdeel en vindt het na herladen terug op het eigen kavel. De docent ziet de voortgang en kan de gefilterde selectie als CSV of PDF downloaden. Deze route is met de Firebase-emulators getest; de openbare versie is niet gewijzigd.
2. **Eerstvolgende mijlpaal: afgeschermde Firebase-proef over HTTPS.** Herhaal dezelfde route met de echte Google-aanmelding voor docenten en leerlingtoegang met goedkeuring, zonder echte leerlinggegevens. Test met twee fictieve scholen: school- en groepsgrenzen, ingetrokken toegang, afgelopen speeltijd, blijvende opslag en exports. Geen openbare schooldemo of echte leerlinggegevens zolang deze controles niet groen zijn. Zie [Firebase-koppeling en uitrolcheck](../school/FIREBASE.md).
3. **Eén grotere, samenhangende stad.** Voeg verbonden, gevarieerde buurten en terugroutes toe, met adressen, pleinen, bruggen, winkels, speelbare interieurs en herkenbare routes naar de bouwplaats. Laad buurten rondom de speler, bewaar de opbouw reproduceerbaar en controleer soepele overgangen en prestaties tijdens het lopen. Behoud één spelversie.
4. **Een grotere vragenbank én nieuwe puzzelvormen.** Begin per type met een kleine inhoudelijk nagekeken set op meerdere niveaus voor 9–12 jaar. Denk aan kaartpuzzels, ordenen, koppelen, speurtochten met aanwijzingen, dienstregelingen lezen en bouwen als oplossingsvorm. Laat de docent filteren op vak, niveau en vraagvorm, met vrije of vaste volgorde en hints aan/uit. Schaal op na de speeltest; beloningen blijven servergestuurd.
5. **Zelfstandig spelen en bouwen afwerken.** Test de eerste route en één huis binnen én buiten met een nieuwe speler op laptop, ook op een smal scherm. Valideer Xbox op een fysieke Windows-controller: lopen, kijken, gebruiken, radar, pauze, menunavigatie, wisselende aanwijzingen na toetsenbord/muis en loskoppelen, en selecteren, draaien en plaatsen op de werf. Toetsenbord en muis blijven beschikbaar.
6. **Kleine begeleide schoolproef.** Eerst één docent, daarna met toestemming en toezicht enkele kinderen. Arbeidsgang, toegankelijkheid, afgeschermde leerlinggegevens, bewaartermijn en verwijderen vóór bredere inzet. Extra dierenverzorging en prijzeneconomie blijven later.

**Lokale uitbreiding:** vanaf wijk 4 voegt de generator een woonstraat en doorsteken toe. Je kunt een blok omlopen en de wereldkaart volgt je buurt. De woonstraat gebruikt bestaande bouwdelen; de nieuwe gevels zijn decor, geen extra speelbare interieurs. De vragenbank heeft 43 extra oefeningen en een achtste vraagvorm (**Kaartvak kiezen**). Een bestaande fictieve school voegt het blok via **Vragenbank** toe met behoud van eerdere vragen. In de stad: linker stick lopen, rechter stick kijken, A gebruiken, X radar, View wereldkaart, Menu pauze. Bedieningsteksten volgen het laatst gebruikte apparaat. Een fysieke Windows-controller is nog niet getest.

**Docentdemo van tien minuten:** maak of open een les, keur een fictieve leerling goed, speel één opdracht, koop en plaats één bouwdeel, open daarna **Voortgang** en exporteer het verslag. Toon het volledige voorbeelderf desgewenst als aparte afsluiter en benoem de profielwissel.

## Bestaande werkvolgorde en testbewijs

Doel: één eerste speelsessie voor 9–12 jaar, op laptop of pc. Eén lokale testversie; niets publiceren.

1. **Start en speelroute.** Eén duidelijke knop **Spelen**. Losse proeven niet meer op het spelersstartscherm. Startplein → opdracht → De Steenwerf → eigen bouwplaats → terug. De lokale test krijgt eenmalig 500 extra dukaten zodat bouwen niet op vragen hoeft te wachten; de normale opdrachtbeloning blijft een aparte test.
2. **Eén buurt afwerken.** Eerst reproduceerbare frametijdmeting tijdens lopen en draaien. Daarna gevels en glas, aansluitende weg en stoep, fontein op schaal en een compact wegwijsbord naast de route met botsing op de paal. Na iedere wijziging vóór/na vanaf dezelfde plek beoordelen, op breed en smal desktop. Geen nieuwe wijken in deze ronde.
3. **Eén zelfgebouwde kamer kunnen betreden.** Pas door als de route en eerste buurt kloppen. Vloer, muren, deur en eenvoudig interieur uit dezelfde voorraad; zelf plaatsen, deur openen, naar binnen lopen en na herladen terugvinden. Eerst klein en aantoonbaar; geen tweede bouwsysteem.

Later: extra wijken, dierenverzorging, spelprijzen, accounts, database, externe testdeploy. De volgorde gaat vóór het aantal uren. Geen extra Codex-run zolang het resterende budget onzeker is.

### Gecontroleerde eerste speelroute (13 december)

In lokale Chrome met een nieuw testprofiel: **Spelen → bibliotheek-pc → juiste antwoord A → +12 dukaten → Verder verkennen** toont een korte hint voor De Steenwerf en opent tegelijk de radar. Andere opdrachten blijven beschikbaar. Daarna zelf naar de winkel gelopen, Korenbloemvloer gekocht voor 3 dukaten (520 → 517 inclusief het lokale testtegoed), door de poort naar de bouwplaats, vloer geplaatst (0 op voorraad, 1 geplaatst) en via dezelfde poort teruggekeerd bij De Steenwerf. De eerste opdracht bleef als gedaan meetellen: 13 B-punten, 2 van 3 opdrachten nog open. Deze proef is niet gepubliceerd.

### Kwaliteitsdoel: één overtuigend huis, binnen én buiten

**Geslaagd als:** een speler van 9–12 jaar kan uit de gewone winkel en voorraad zonder hulp één huis bouwen, het te voet binnen én buiten bekijken, een kamer naar eigen smaak inrichten, en later exact hetzelfde huis terugvinden. Alles hoort bij hetzelfde opgeslagen kavel; geen aparte binnenwereld of speciaal demonstratiebestand.

| Volgorde | Afmaken | Pas gereed als |
| --- | --- | --- |
| 1 | Kavel en voorraad bewaren | Een herkenbaar proefhuis, saldo en voorraad blijven consistent bij herladen, teruggaan en opnieuw openen. Profielwissels tonen de eigen kavel, niet die van de vorige speler. |
| 2 | Buitenkant afwerken | Vloer, hoekwanden, ramen, deuren en dak sluiten op elkaar aan. Geen zichtbare kieren, zwevende delen of onverwachte overlap, ook niet langs gevels en dakranden. |
| 3 | Binnen kunnen lopen en inrichten | Deuren bewegen en laten je erdoor; wanden stoppen je. Binnen heb je overzicht en kun je meubels plaatsen, draaien, verplaatsen, verwijderen en ongedaan maken. |
| 4 | Materialen en visuele kwaliteit | Keuze uit vloer, muurverf en behang; duidelijke kleurstalen voor meubels en raam-/deurkozijnen. Liever eerst enkele sterke meubels met geloofwaardige schaal en materiaal, zoals houtnerf en stofnaden, dan veel eenvoudige modellen. |
| 5 | Spelerstest en beeldcontrole | Koop, bouw, loop rond, richt in, verlaat en open opnieuw in Chrome op breed en smal desktop. Kijk van buiten naar dak en gevel en binnen op ooghoogte, dicht bij meubels en schuin op wanden. Leg een beeld buiten en binnen vast. Een groen testresultaat vervangt die beeldcontrole niet. |

**Stand 13 december:** kamer met 12 gekochte onderdelen, eigen deur en vaste bouwbalk getest. De voorlopige dakpanelen laten kieren; een afzonderlijke dakproef gaf één inconsistent resultaat na herladen. Eerst vaststellen of de kavel werkelijk verloren ging of een ander testprofiel werd geopend; daarna een sluitend dak en pas dan de interieurafwerking. De rest van de stadsroadmap blijft staan.

**Opslag hertest:** herladen en profielwissel behouden de kavel. Een verouderd tabblad kon eerder een recente aankoop overschrijven; nu weigert Steenwerf de verouderde wijziging en vraagt om te vernieuwen. In Chrome bleef de aankoop na herladen aanwezig en lukte dezelfde naamswijziging daarna wel. Dit is bescherming voor lokale testopslag, geen vervanging van servertransacties.

**Dakproef:** het volledige zadeldak is één herbruikbaar bouwdeel voor 4,8 × 4,8 m. In Chrome als dertiende deel op de kamer geplaatst; door de deur naar binnen gelopen, draagwandverwijdering geweigerd en na herladen alle delen en 444 testdukaten teruggevonden. Functionele basis binnen en buiten bewezen. Hoekige zichtbare vlakken in de Canvas-weergave, mooiere dakmaterialen, meer dakvormen en het interieur blijven open. Geen publicatie.

### Renderproef op hetzelfde testhuis

Lokaal en zonder publicatie: open `/steenwerf.html?vergelijk=1` en kies
Canvas of WebGL 2. Wisselen laat dezelfde camera, deurstand en save staan;
zonder WebGL 2 met werkende dieptetest blijft Canvas actief. Op de gewone
spelpagina verschijnt deze bediening niet. De proef tekent het bestaande
raster in beide renderers; verlichting is een eerste proefinstelling, geen
definitieve afwerking.

Vergelijk de dakrand buiten en het vloer-vlak naast de leestafel binnen
door op beide plekken van renderer te wisselen zonder te bewegen. Wis voor
elke proef de meting en loop vervolgens dezelfde route vanaf de deur.
Noteer mediaan en p95 (de grens voor de traagste 5% van de beelden), aantal
beelden, browser, laptop en venstermaat; geen hardwareconclusie op basis
van de cloud-Canvas-test. WebGPU pas vergelijken als WebGL 2 echt gemeten is.

**Voorbereid voor de derde stand (WebGPU), nog niet aangesloten.**
De bestaande bundels zijn Three.js r180. De bijpassende ongewijzigde
`three.webgpu.min.js` komt uit het reeds aanwezige npm-pakket `three@0.180.0`
(579.780 bytes, SHA-256 `4164104213767dcf6933f86096a8f25d93b95723dab2cf420e2cb3209067698f`).
De `three.core.min.js` uit dat pakket is bytegelijk aan de core van het spel.
Voor de proef laden we alleen bij de expliciete lokale keuze; gebruik dezelfde
scene, camera, modelbestanden, lichten en pixelverhouding. Geen nieuwe
materialen of extra effecten in deze eerste vergelijking. Voor een
WebGPU-meting is succesvolle async initialisatie én de echte WebGPU-backend
vereist; een interne WebGL-terugval telt nooit als derde resultaat. De huidige
renderer moet blijven tekenen tot de kandidaat aantoonbaar werkt.

Het synthetische proefhuis kan op een andere machine zonder handmatig bouwen
worden gereconstrueerd: `node tooling/steenwerf-render-fixture.mjs` print
de gevalideerde toestand (14 onderdelen, 438 testdukaten). De generator
schrijft zelf niets naar browseropslag of spelerdata. Gebruik deze uitsluitend
in een apart lokaal testprofiel. Leg de dakrand en de hoek naast de leestafel
met screenshots vast, plus één korte wandeling per werkende renderer. Meet
drie keer na opwarming van elk renderpad. De beste stand moet de driehoekige
vlakken verminderen zonder nieuwe fouten of meer haperingen. Publicatie en
een wijziging van de standaardrenderer vallen buiten de proef.

**Interieurvoortgang 14 december:** parket en boekenkast uit Leeshof zitten
in de gewone winkel en voorraad. In de lokale browser zijn ze gekocht.
Een parkettegel bovenop de bestaande vloer werd geweigerd; vervangen op
dezelfde plek lukte wel. Daarna de kast gedraaid en geplaatst, herladen
(15 onderdelen, 426 testdukaten) en door de voordeur naar binnen gelopen.
De rekken zijn herkenbaar, maar de visuele kwaliteit in Canvas is nog niet
de eindkwaliteit. Muurafwerking, kleurkeuze en de hardwarevergelijking
blijven open. Niets gepubliceerd.

### Bouw- en testlus met eindpunt

- Doel van deze lus: één ingerichte, beloopbare kamer vanuit de gewone spelersroute. De speler komt via stad en winkel op de eigen werf, kiest vloer en meubels, past minstens één wand aan, loopt door de voordeur en vindt dezelfde kavel, keuzes, voorraad en saldo terug na herladen.
- Werk één stap tegelijk. Per stap: bouwen, eigen Chrome-test en testsuite, bewijs vastleggen en pas dan opleveren en verder. Test aan het eind breed en smal. Na één gerichte herstelpoging bij een blokkade stop je met oorzaak en concrete vervolgstap. Uiterlijk na vier geplande controles stoppen; geen parallelle of herhaalde opdracht voor hetzelfde werk.
- Bij behalen van het doel stopt de lus. Bereid de volgende mijlpaal voor, **één mooie, doorlopende buurt**, maar start die niet automatisch. Begin daar met één vergelijkbare route van startplein naar bibliotheek. Leg nulmeting en vaste kijkhoeken vast; pas daarna stoep/weg-overgangen en gevels gericht aan. Toets looproute, zichtbare naden, bord- en fonteinmaat en frametijd vóór/na. De WebGL/WebGPU-hardwarevergelijking blijft een aparte afhankelijkheid, geen reden om meer wijken te genereren.

**Wandafwerking 14 december:** per dichte Korenbloemwand zijn origineel
hout, saliegroene verf en linnenbehang beschikbaar. Alleen binnenvlak,
houtlijst en rode gevel behouden; geen voorraadmutatie. In Chrome:
verschillende afwerkingen in dezelfde kamer gezet, ongedaan maken,
opnieuw kiezen, herladen, rondlopen en vanaf buiten gecontroleerd.
Grafische Canvas-artefacten staan los van de opgeslagen muurkeuze.

### Buurtfase gestart op 14 december

- Nulroute vanaf de normale startknop: in een fictief lokaal profiel begint de speler recht voor de bibliotheekdeur. Rechtdoor lopen en E bij de pc opent de kaartvraag; antwoord A levert nog steeds eenmalig 12 dukaten op. De feitelijke start ligt voor de ingang, niet midden op een apart plein.
- Vergelijking vóór/na bij dezelfde startcamera: bij het donkere HUD, de opdrachtregel en meldingen liep de donkere tekst van het startscherm door. Gemeten tekstkleur 36/56/45 vóór, 255/245/225 na; geen verandering aan wereldcamera, looproute, score of bibliotheekmodel.
- Eerste referentiemeting met de aanpasbare lokale meter `/?routemeting=1`: Cloud Chrome, Canvas, venster 1363 × 936; lopen 235 frames, mediaan 16,7 ms/p95 33,3 ms; draaien 66 frames, 16,7/33,4 ms. Eén referentierit, geen conclusie voor andere hardware. Voor een volgende wijziging: vaste startcamera, gelijke venstermaat, korte draai heen/terug vóór de deur, dan rechtdoor naar de pc. Drie herhalingen voor een prestatieoordeel.
- Volgende afgebakende taak: maak de bestrating op weg van de straat naar de voordeur één herkenbare overgang. Leg de schuine kijkhoek vóór/na vast en controleer op naden, onzichtbare obstakels en de ongewijzigde pc-route. Nog geen nieuwe wijk of publicatie.

**Bibliotheekentree:** de oude losse grote tegels zijn vervangen door een
doorlopende bestrating tussen bestaande stoep en deuren. Een lichte
klinkerstrook stuurt naar de vlakke drempel; aan weerszijden warmere klinkers.
Zelfde startpositie, opdracht, botsingsregels en speelwereld. De pc-vraag
opende vanuit de normale spelersingang na de wijziging. Beide beelden vanaf
dezelfde kijkhoek staan in de testbibliotheek. Op die lage kijkhoek blijft
in Canvas een diagonale plak gevel over de deuropening tekenen; dit was
ook vóór de stoepwijziging zichtbaar en is geen botsingsprobleem. Los dat
gericht op vóór meer gevels worden gedetailleerd.

**World-taste beoordeeld (geen installatie):** houd per verbetering een
vaste speelcamera en een kijkhoek voor details aan. Gebruik echte beelden
voor maat en materiaal; bijvoorbeeld de [Delftse entree bij RCE/Wikimedia
Commons](https://commons.wikimedia.org/wiki/File:Overzicht_van_de_voorgevel_met_entree_-_Delft_-_20399209_-_RCE.jpg)
als visuele referentie, niet als spelasset. Vergelijk beeld én speelroute;
onze lokale framemeter rapporteert de werkelijk actieve renderer. De
[externe skill](https://github.com/StarKnightt/world-taste) en scripts zijn
alleen gelezen, niet uitgevoerd. Geen buildafhankelijkheid of rendererwissel.

**Bibliotheekgevel:** de schuine baksteenplaat in de deuropening was Canvas:
de textuur werd als parallellogram getekend terwijl het geprojecteerde
gevelvlak trapeziumvormig was. Alleen de bibliotheekbaksteen wordt nu op
het echte gevelvlak afgeknipt. De voor/na-opname met dezelfde camerakanteling
toont de vrije opening. In Chrome bleef de route via de deur naar de pc
werken; WebGL is niet gewijzigd. De volgende beeldtaak is de straatzijde
op ooghoogte nalopen op schaal, kozijnen en obstakels naast de stoep.

### Eén Sleutelstad: integratie en foutcontrole

**Einddoel.** Eén startscherm, één speler/voortgang, één stad met winkel en
eigen bouwkavel. Geen proeftuin als alternatieve spelmodus. Bestaande
testscènes en bronassets blijven bruikbaar voor ontwikkeling. Zet goedgekeurde
onderdelen in het gewone spel met dezelfde regels; kopieer niet de losse
opslagmodellen. Geen publicatie tijdens deze consolidatie.

| Proeftuin / feedback | Verwerken in het gewone spel | Bewijs / werk dat nog openstaat |
| --- | --- | --- |
| Bibliotheek/Leeshof | Eén opdrachtplek; portiek, tegelstrook en meubels uit dezelfde bibliotheek. | Gevel/drempel en pc getest; verfijnde ramen en trap/aansluitingen nog beoordelen vanaf twee vaste kijkhoeken. |
| Straatproef/Marktsteeg/Stadsproef | Straatprofielen, stoepen en echte 3D-objecten in de buurt, niet als tweede menu. | Fontein uit Stadsproef zichtbaar op de route; bekkenbotser gebruikt gemeten schaal. Stoep bij bibliotheek getest; andere aansluitingen, losse stenen en schokken nog nalopen en herhaalbaar meten. |
| Borden en lampen | Compact bord op een fysiek paaltje; geen breed onzichtbaar scherm. | Radarpaal verkleind en stoep-/lantaarnbotsing op echte diameter; botsing heeft aparte automatische dekking, volgende stap ook visueel vanaf twee zijden. Eerste opdracht en winkelroute blijven bereikbaar. |
| Steenwerf/Het Kromme Erf | Één gewone bouwplaats en voorraad. Het erf is voorbeeldenbank, niet een tweede eigendom van de speler. | De proeflink niet meer zichtbaar vanuit de stadsroute. Uit de stad gekocht, geplaatst, via dezelfde poort terug: saldo en voortgang behouden. Daarna eigen opgeslagen bouwplaats als bron gebruiken voor goedgekeurde onderdelen uit het erf. |
| Dierenwerf, landschap en boerderij | Goedgekeurde modellen in de gedeelde catalogus en op dezelfde kavel. | Dierenverzorging blijft een latere fase; geen tweede player save invoeren. |
| Wereldproef | Goede straatvariatie en wijkrecepten als uitbreiding van dezelfde stad en dezelfde voortgang. | Pas aansluiten nadat eerste wijk en overgang in de normale route goedgekeurd zijn; geen oneindigheid veinzen. |
| Assetcatalogus | Achter de schermen één bron voor bouwdelen; winkel toont alleen wat de speler echt kan gebruiken. | Geen aparte productroute. Proeven zichtbaar met expliciete lokale parameter `?proeven=1`; bestaande bronnen zijn niet verwijderd. |

**Spelertest 14 december:** nieuw lokaal profiel, eerste opdracht → 520
testdukaten → gelopen naar De Steenwerf, 1 vloer gekocht → 517 → door de
poort, vloer daadwerkelijk geplaatst → terug bij dezelfde De Steenwerf
met 517 en 2 van 3 opdrachten nog open. Fontein gezien in de gewone stad,
niet op een testpagina. Niets gepubliceerd.

**Luscontrole 1 · smalle kernroute.** In Chrome op 700 × 760 (dezelfde
spelpagina in een tijdelijk smal kader) met nieuw fictief profiel: eerste
opdracht afgerond, na herladen teruggevonden, fysiek naar De Steenwerf,
vloer gekocht en geplaatst, terug bij dezelfde winkel met 517 dukaten en
twee opdrachten open. Twee echte knelpunten opgelost: Mijn stad liep uit
beeld en de bouwbalk kon ingescrolde winkelknoppen afdekken. Daarna in
dezelfde smalle werf met muis parket gekocht, gekozen en geplaatst;
na herladen 2 vloerdelen en 513 dukaten. De proefreset is op de gewone
stadsroute verborgen. Tijdelijk kader verwijderd; niets gepubliceerd.
Nog open voor volle eindacceptatie: één volledig huis opbouwen vanuit
dezelfde smalle route, plus de nog niet geïntegreerde buurt- en wereldrecepten.

**Luscontrole 2 · bibliotheekgevel en De Steenwerf.** De twee kozijnen
gebruiken één raamdefinitie en delen dezelfde rechthoeken in Canvas en
WebGL. In Canvas worden die rechtstreeks in perspectief getekend, zonder
kromme naden van losse, overlappende vlakken. Het bibliotheekbord zit
op de latei; De Steenwerf houdt een vrije voorkant met palen op de
hoeken en een kleiner zijbordje. In geïsoleerd Chromium op 1363 × 936
(Canvas) twee vaste kijkhoeken visueel gecontroleerd; beide ruitenparen
zijn zichtbaar en de vrijgang bij pc en winkel is gemeten. In dezelfde
browser via Spelen de pc-opdracht beantwoord en daarna De Steenwerf
op straat geopend met de normale speltoetsen (gestuurde testframes).
139 tests groen. Dit is geen meting van schokken of laptop-GPU.
Niets gepubliceerd. Volgende ronde: één echte wijkovergang in de
normale spelersroute, zonder losse proeftuin of tweede opslag.

**Luscontrole · Tramremise bereikbaar.** De gewone Bibliotheekstraat loopt
door naar sporen, stoepen en het eindpunt van de Tramremise. Het oude
automatische eindscherm is nu een optioneel routeoverzicht bij het
eindpunt; doorgaand wandelen en terugkeren gaat over dezelfde poort.
In geïsoleerd Chromium vanuit een fictieve bewaarde voortgang vlak vóór
het poortdoel getest: gesloten onpasseerbaar, sleutel 1→0, wijk in,
overzicht openen, verder verkennen en terug. 61 punten en 508 dukaten
bleven staan. 140 tests groen. Dit is de eerste speelbare wijkverbinding,
geen volledige tweede wijk; niets gepubliceerd.

**Hardwarecheck apart · bouwplaats.** Op Edwins Windows-pc is WebGL 2
geactiveerd en door de dieptetest gekomen. Lopen, deur openen en
binnenkomen zijn in Chrome gezien. De muis werkte eerst alleen bij
bouwen; Rondlopen ondersteunt nu de linkermuisknop ingedrukt houden en
slepen, net als de straat. De vernieuwde kijkrichting is in dezelfde
WebGL-test op zijn pc gecontroleerd. De live versie is niet gewijzigd.

**Wisselplein.** Eerste doorlopende bocht achter de poort, met rails,
stoepband, zijsteeg en een klein plein. Radar en straat gebruiken
dezelfde geometrie. In Chromium via het spelersscherm met een
bewaarde testopdracht langs gesloten/open poort naar het plein gelopen,
daarna via de remise terug; 61 punten en 508 dukaten bleven staan.
142 tests groen. Dit is een bruikbare verbinding, geen eindbeeld.

## Eén stad vanaf Spelen

De eerste scene en de Tramremise gebruiken nu dezelfde weg- en
stoepvlakken voor spelbeeld en radar. De Bibliotheekstraat buigt in twee
richtingen; de aansluiting op de wijkpoort blijft op dezelfde plek.
Fietsen, bank en plantenbakken komen uit de bestaande Blender-set; in
WebGL laden waar beschikbaar de volledige modellen, in Canvas de
lichtere versies. De hoofdingang, opdrachten, toetsen, opslag en toegang
tot de werf zijn behouden. Op Edwins Chrome is de gewone knop Spelen
getest: WebGL actief, bibliotheek binnen, juiste antwoord en 12 dukaten
erbij. In apart Chromium met Canvas werkt ook de route naar de winkel;
de route door de eerste poort, zijsteeg, plein, remise en terug is daar
eveneens opnieuw getest. Geen volledige WebGL-koop/bouw/terug-test
in deze ronde, niets gepubliceerd.

### Volgorde voor samenvoegen en opruimen

1. **Kwaliteit vanaf het startpunt.** Werk links en rechts de gevels,
   straatprofielen, begroeiing en zichtlijnen af met de bestaande
   sfeerbeelden als referentie. Vermijd nieuwe tijdelijke bouwsimulators.
   Meet rendertijd op de echte route; kijk op ooghoogte, niet alleen
   naar een sfeerbeeld. Maak pas na de hele routeproef WebGL ook de
   automatische keuze van de werf. De gewone stad kiest al WebGL bij
   opstart; Canvas vangt mislukte initialisatie op. Verlies van het
   context tijdens spelen is nog niet afgehandeld in de hoofdroute.
2. **De plek is de opgave.** Behoud de pc, het wandscherm en de bushalte.
   Voeg één routevraag toe waarbij een leerling met kaart en herkenbare
   gevels uitzoekt in welke steeg een aanwijzing ligt; daarna een korte
   codespeurtocht over twee locaties. Houd opdrachten vrij te kiezen,
   hints instelbaar en alle beloningen in dezelfde spelerstatus.
3. **Proefingangen opruimen ná bewezen vervanging.** `index.html` en
   `steenwerf.html` blijven de gewone route. `straat-plan.js`,
   `neighborhood-frontage.js`, `catalogus-data.js` en de catalogus
   blijven bronnen, ook als de experimentele pagina's verdwijnen.
   Straat/stad/wereld leveren nog onderdelen; Kromme Erf en dierenwerf
   hebben nog eigen kavelgedrag. Per proef eerst hergebruik registreren,
   afhankelijkheden en bestaande saves nalopen, in de hoofdroute draaien,
   daarna pas de overbodige ingang verwijderen. Bouwcatalogus is
   ontwikkelgereedschap, geen tweede spelerswereld.
4. **Opslaggrens houden.** Behoud huidige leskeys, het oude
   ongescopeerde profiel, wallet/voorraad/bouwdelen en de tabgebonden
   terugkeerpositie. Voeg proefopslag niet blind samen en wis niets.
   Verander de bestaande save niet om geometrie te wijzigen.

## Stad compleet maken vanaf Spelen

De afbouw loopt via één wereld, niet via aparte spelersproeven. Eerste
bouwvolgorde (elk deel krijgt een echte looptest, screenshot en waar
bruikbaar een korte opname):

1. Bibliotheekstraat van ooghoogte: vervang kale blokken met bestaande
   Blender-bouwstenen; controleer detail, schaal, stoep, zijstraat,
   bewegwijzering en botsing, ook als het 3D-model nog laadt.
2. Kantoren en woningen met fysieke open deuren, ingerichte kamers en
   opdrachten op pc, tablet en gevonden telefoon. De schil en
   botsingsvlakken delen dezelfde afmetingen; onbekende deuren krijgen
   geen misleidende interactie. Opdrachten en hints delen de docentregels.
3. Pleinen en zijstraten verbinden met winkel, bouwplaats en bestaande
   poorten. Gebruik bestaande sleutels en voortgang; geef verschillende
   soorten opdrachten (lezen op locatie, rekenen, kaart, code, speurwerk)
   zonder een afzonderlijke eindstand voor iedere wijk.
4. Test van nieuwe start tot opdracht, woning/kantoor, poort, winkel,
   bouwen en terugkeer in Chrome. Controleer herladen, tweede profiel,
   smal venster en prestaties op de echte kaart. Pas daarna de losse
   spelersingangen verwijderen; bronassets en saves blijven. Geen nieuwe
   publicatie of Firebase-wijziging als onderdeel van deze afbouw.

**Gevels en fonteinplein.** Twee gevelblokken zijn nu opgebouwd uit
dezelfde Blender-baaien als de stadsbibliotheek, met baksteenvoegen,
kozijnen, luiken, balkon, pui en twee daken. Het bestaande fonteintje
staat nu op bestrating die aan de stoep aansluit. Dit zijn buitenschillen,
nog geen nieuwe betreedbare panden. In geïsoleerd Chromium zijn de
volle GLB's en het ooghoogtebeeld gecontroleerd met WebGL 2 (SwiftShader);
de bibliotheekopdracht vanaf Spelen gaf +12 dukaten in Canvas op 1280
en 700 px. 147 automatische tests groen. Geen publicatie.

**Stadsatelier.** Vanaf Spelen is aan de linkerzijde, vóór de wijkpoort,
een betreedbare kantoorruimte toegevoegd. De gesloten deur blokkeert de
opening; E opent/sluit hem. Het bureau, parket, werkbon en lamp geven de
ruimte een eigen functie. Op de werk-pc bestelt de speler planken met een
rekenopdracht op niveau 2, optioneel met hint. De opdracht staat in Mijn
stad en geeft één keer 20 B-punten. Zij vervangt niet de drie bestaande
sleutelopdrachten en wijzigt dukaten, sleutel, poortstatus en oude
route-sleutel niet. Gebruik `tooling/verify-city-office.py` voor de
herhaalbare loop- en opslagproef, inclusief leescontrast.

**Volgende adres:** bouw een woonhuis met herkenbare indeling en een
tablet op de eettafel. Gebruik dezelfde deur-/locatiegrens, dezelfde
schermbediening, aparte optionele opdracht-ID en bestaande spelerstatus.
Geef de tablet een ander soort opdracht (taal of route-aanwijzing) en
houd laptop, tablet en telefoon herkenbaar aan hun vorm en interactie.
Pas daarna is het telefoonspoor en een extra sleutel aan de beurt.

Verificatie: de deur, fout antwoord, goed antwoord, terug naar de
straat en hervatten met 20 B-punten doorlopen in geïsoleerd Chromium op
WebGL 2 (software, 1280 px) en Canvas (1280/700 px). Het werk-pc-scherm
haalt gemeten leescontrast van minstens 4,5:1 voor vraag en antwoorden.
Bij Canvas is ook geprobeerd na hervatten opnieuw te scoren; dat werd
tegengehouden. 150 automatische tests groen.

## Delft als referentie voor uitbreidbare wijken

De [Kaart Figuratief van Delft](https://zoeken.stadsarchiefdelft.nl/detail.php?id=211831577&nav_id=19-5)
en de [route langs Voldersgracht, Wijnhaven en Choorstraat](https://www.indelft.nl/nl/routes/2657093428/shoproute-delft)
zijn referenties voor de opeenvolging van kade, brug, zijstraat en plein.
Geen plattegrondafbeelding of echte adressen opgenomen in het spel.
De eerste eigen interpretatie is de Lindengracht. De aansluiting zit
bij het bestaande Wisselplein; de wijkpoort en routepunten behouden
hun bestaande functie. Zichtbare bestrating en radar krijgen dezelfde
gegevens. De twee oevers zijn via bruggen met elkaar verbonden en
water is niet begaanbaar.

De grachtstroken hergebruiken de bestaande versievaste wereldgenerator:
een recept levert de gedeelde aansluitpunten en indeling. Onthoud
dezelfde seed, laad maximaal drie grachtstroken rondom de speler,
verwijder oude geometrie en behoud dezelfde routesave. De limiet in de
generator is technisch eindig. De nieuwe wijk is een eerste proef van
dit principe in het echte spel, niet bewijs dat duizenden verschillende
pleinen, gebouwen en opdrachten al zijn uitgewerkt. Daarna: verbeter
de afwisseling met een singel die aftakt, kromme stegen die uitkomen op
verschillende hofjes en vaste herkenningspunten per wijk. Vervolgens
de spelpositie, gevonden aanwijzingen, telefoonopgave en sleutels
over langere afstanden testen. Geen gewiste proeftuinen of publicatie.

**Lindehuis:** echte voordeur en tablet-opdracht achter dezelfde
wijkpoort, met gedeelde deur- en interactielogica voor woning en atelier.
De eerste test begon in Spelen met een synthetische opgeslagen sleutel:
deze openen, woning in, tablet oplossen (+10), woning uit en herladen.
Getest in Chromium op WebGL 2 (software, 1280 px) en Canvas (1280/700 px).
Punten 61 → 71, sleutel 1 → 0 en 508 dukaten bleven bewaard zoals verwacht.

**Lindengracht gecontroleerd:** vanaf dezelfde start met bewaarde
proefsleutel: poort openen, langs de Tramremise, via Wisselplein de
Lindengracht in, brug oversteken en terug. Browser: WebGL 2 software
1280 px en Canvas 1280/700 px. Bestaande punten en dukaten bleven staan.
Controle van naden en variatie ook op meerdere ver uit elkaar liggende
stroken; geen browsertest over die duizenden delen. 154 tests groen.
De volgende stap is echte kruisende stegen en grotere afwisseling per
wijk, niet het steeds verder verlengen van hetzelfde type gracht.

**Testinstelling wijkpoorten:** op de lokale startpagina staat een vinkje
voor automatisch openen bij het naderen. De stand geldt alleen in het
huidige tabblad; hij wijzigt geen spelerprofiel, opdracht, sleutel, echte
poortstatus of dukaten. De deuren van woningen en het Stadsatelier werken
onveranderd met E. Op een publieke host is het vinkje er niet en wordt
een eventueel opgeslagen testvinkje genegeerd. Uitzetten en opnieuw
starten herstelt het gewone sleutelpad.

**Personages in de spelerswereld.** Leraar en zakkenroller komen uit
dezelfde Blender-rig en de bestaande cataloguscategorie Personages.
In WebGL laden de volledige GLB's; Canvas gebruikt Lite dichtbij en het
eenvoudige model verder weg of wanneer een asset niet beschikbaar is.
Het tempo van de loopanimatie volgt de snelheid van de zakkenroller.
Met E kijkt de leraar naar de speler, groet één keer en gaat terug
naar rust. De bestaande hint, waarschuwingscirkel en spelregels zijn
niet aangepast. Materialen kunnen per figuur een andere kleur krijgen;
kleding en kapsels kunnen tussen de overeenkomstige rigs worden
omgewisseld. Er is nog geen kledingmenu voor spelers. Zie
`tooling/verify-city-characters.py` voor de browsertest.

## Verschillende buurten en voorwerpen

Elke grachtstrook krijgt nu een zijlus met twee aansluitingen op de kade.
De volgorde wisselt hof, markt en tuin af; per strook veranderen vorm,
stoepkleur, naam, kavels en voorwerpen. Dezelfde wereldcode herhaalt bij
terugkeer exact dezelfde inrichting. De stadsbibliotheek levert de
bestaande Blender-onderdelen: onder meer banken, plantenbakken,
lantaarns, fietsenrekken, fontein, boekenkraam en leestafel. De nieuwe
spelerkaart gebruikt de rendergeometrie voor stegen en hofjes. Een
voorwerp wordt alleen een obstakel als het model ook getoond wordt en
wordt zo gekozen dat geen doorgaande lijn of doorgang wordt versperd.

De schaalbare indeling en het eerste ingerichte hof zijn een stap naar
de complete stad, niet het eindpunt. Opleverlat: onderscheidende
buurten op ooghoogte, herkenbare gebouwen waar je echt in kunt,
plaatsgebonden opdrachten en één terugvindbare route/voortgang. Eerst
de telefoonaanwijzing op een echte plek en de route via een bestaand
landmerk met eenduidige beloning; daarna veilig hervatten op dezelfde
plek in een verder gelegen wijk en beeldkwaliteit van de volgende
buurttypes. Geen separate spelversies of vermenging met oude proefsaves.

De loop Molenhof in en uit is getest via twee verschillende stegen
vanuit Spelen in Chromium met WebGL 2 en Canvas. In Canvas is bovendien
door drie grachtstroken gelopen en terug, met maximaal drie geladen
stroken en vrijgegeven oude stroken. 161 tests groen voor deze stap.

**Looproutes van bewoners.** De zakkenroller loopt niet meer volgens een
vrije sinus dwars over de straat. Haar route en die van Noor en Sam
controleren iedere stap op muren, ronde obstakels en afstand tot
andere lopers. Hun oorsprong volgt de bovenkant van het plaveisel.
Noor en Sam staan even stil als je hun de weg vraagt. De herkenbare
donkere jas en roestoranje sjaal zitten op de bestaande zakkenroller.
Chromium (Canvas): alle drie de routes bemonsterd, contact met de
bestrating en geen overlap gemeten; Noor met E aangesproken en getest
dat haar positie tijdens de begroeting niet verandert. Agent en
zittende bewoners wachten op passende Blender-varianten.

**Aanspreekbare wijkagent en bankbewoner.** De wijkagent gebruikt
dezelfde gecontroleerde looproute als de andere bewoners. Vraag met E
om hulp richting de wijkpoort. Mara zit op de bestaande Blender-bank
bij de bibliotheek. Bank en bewoner delen positie en draaiing; de
bewoner verschijnt pas als beide modellen beschikbaar zijn. Met E
zwaait Mara zonder de plaatsing te veranderen, daarna gaat ze terug
naar de zit-rustanimatie. De sit-rig is in Blender/Three.js gecontroleerd
op stoelcontact en voetensteun, en de reguliere route heeft een aparte
ontmoetingstest zonder wijziging aan bestaande punten of sleutels.

**Telefoonspoor van Molenhof tot Boekenmarkt.** Op het bankje ligt een
kleine telefoon (procedureel scèneobject, circa 10 × 18 cm). Het
bestaande bankanker bepaalt positie en draaiing. Pak hem met E;
de aanwijzing wijst naar de echte boekenkraam in de volgende wijk.
Pas na vinden verschijnt daar een doelrichting op de radar. De
telefoon verdwijnt van het bankje en teruggeven levert eenmalig
15 B-punten op zonder een sleutel of dukaten te wijzigen.
Chromium (Canvas, 1100 px) vanaf Spelen getest: vinden, herladen
met aanwijzing, wijk oversteken, teruggeven, herhalen en nogmaals
herladen. Voortgang 61 → 76 punten, 508 dukaten, geen tweede
beloning. 166 automatische tests groen; geen publicatie.

## Einde ochtendlus · veilige hervatplek

De gewone stadsroute bewaart de laatste veilige positie en kijkrichting
per speler in de bestaande route-save. De game toetst de opgeslagen
plek opnieuw aan de huidige loopgrenzen, muren, objecten en echte
wijkpoort. Een proefpoort opent alleen in die tab en geeft geen recht
op hervatten achter een gesloten poort. Oude saves zonder plek starten
zoals voorheen; opdrachten, sleutels en dukaten blijven apart gelden.
Geen publicatie en geen nieuwe opslag of proefversie.

Volgorde voor de volgende aparte mijlpaal, niet gestart in deze lus:

1. Werk de route **Wisselplein → Molenhof → Boekenmarkt** eerst op
   ooghoogte af. Maak veilige ankers voor zithoeken en extra bewoners,
   varieer gevels en kadeobjecten per buurtrecept. Loop heen en terug;
   test voetcontact, trap overgangen, doorgangen, botsing en frametijd
   op een gelijkblijvende route. Hergebruik de catalogus.
2. Voeg langs diezelfde route één herkenbare openbare binnenruimte
   toe met werkende deur en een opdracht die bij de locatie past.
   Controleer toegang, lokalisering en hervatten buiten én binnen.
3. Verifieer vanuit één start de route **opdracht → winkel → bouwen
   → terug naar de stad**, breed en smal, én met een bestaand profiel.
   Ruim proefingangen pas op na aantoonbaar gelijkwaardig gedrag;
   behoud bronassets, testbewijs en bestaande opslag.

De stad en grafische afwerking zijn nog niet compleet.

Acceptatie in Chromium: in een venster van 700 px hervat het spel in
Molenhof en daarna op de Boekenmarkt, met dezelfde aanwijzing,
eenmalig 15 B-punten en behouden saldo. Wisselen naar Pim start op
de Bibliotheekstraat met nul punten. De testpoort is gecontroleerd
op 1050 px, inclusief terugval na herladen, plus afwezigheid van de
testoptie op een niet-lokale host. De kantoorroute en het opnieuw
openen van de deur werken op 1280 én 700 px (Canvas).

## Zithoeken aan de Lindengracht

De eerste twee kadepleintjes hebben herkenbaar verschillende combinaties
van bestrating, catalogusmeubels, beplanting en een lantaarn bij de tweede
plek. Imre en Ravi hebben elk een eigen hint via E; de zitplek en
kijkrichting komen uit de transform van hun bank. Ze blijven op hun
plek als ze groeten. Beide gebruiken dezelfde bestaande rig met eigen
kledingkleuren. Vertrek uit de geladen buurt ruimt de animator op.
De bank met de verloren telefoon in het Molenhof is niet verplaatst.

In Chromium (Canvas, 1100 px) vanaf Spelen via de echte poort gelopen,
beide bewoners aangesproken, zithoogte en draaiing gemeten en terug
naar de Tramremise gelopen. Ook de telefoonroute, herladen en eenmalige
beloning opnieuw getest op 700 px. 169 automatische tests groen.
De geïsoleerde browsertest is geen frametijdmeting op Edwins pc.
Volgend: de eerste openbare binnenruimte met een eigen opdracht;
de achtergrondgevels en flora aan de kade blijven een visueel verbeterpunt.

## Expeditie vanaf de Boekenmarkt

De Boekenmarkt heeft nu twee opdrachten bij de leestafel: een zichtbare
boekenkist met stapels en een oefenkaart met drie bruggen. De combinatie
verdient een permanente kaartsleutel binnen dezelfde spelersvoortgang.
Die opent het Kaartenhuis, een nieuwe openbare binnenruimte aan een zijhof
van de gracht. Binnen ligt een derde opdracht, over wonen bij het water.
De sleutel wordt niet van de gewone wijksleutels afgetrokken; de vragen
en beloningen kunnen niet dubbel worden geïnd.

M opent de wereldkaart naast de bestaande korte radar op R. De kaart
tekent een beperkt venster uit dezelfde bochten, kades, bruggen en stegen
als de 3D-route, met de eigen positie en het Kaartenhuis. De generator
is begrensd tot 10.001 grachtstroken van 27 m, circa 270 km aan hoofdas.
Maximaal drie zijn tegelijk geladen. Het is geen oneindige, volledig
ingerichte stad; vooral het eerste traject heeft maatwerk en opdrachten.

De twee kadehoeken gebruiken nu de bestaande Stadsnatuur-set: vertakte
lindes, bloemen en gras, plus een mus en atalanta, met wind en afstands-LOD.
Animatie volgt de instelling voor minder beweging. Geen nieuwe modellen
naast de catalogus nodig. Geen schoonheidsclaim buiten de bekeken route.

Chromium Canvas (700 px): beide marktvragen, fout antwoord, één sleutel,
kaart, echte wandeling naar het gebouw, deur, binnenopdracht en herladen.
Canvas (1100 px): heen en terug via beide kadebewoners. Chromium software-
WebGL 2 (960 px): Ravi met nieuw groen, en de deur blokkeert zonder
kaartsleutel. 173 automatische tests groen; geen publicatie. Volgende
samenhangende stap: de koop-bouw-terugroute breed en smal afnemen en
van daaruit een tweede wijklus ontwerpen die niet alleen langs een
grachtstrook ligt.

## Lindelaan en de stadsrand

- Eén nieuwe route in het bestaande spel: achter de gracht verbindt de Lindelaan het Molenhof, de Boekenmarkt en de Binnentuin. De kade en bruggen blijven bruikbaar, waardoor er een rondje ontstaat. De plaveisels, overgangen, botsing en kaart komen uit dezelfde routegegevens. De Steenwerf staat ook vóór het openen van de wijkpoort op de wereldkaart. De bestaande winkel opent de kavel via **Door de poort · Mijn bouwplaats**.
- De stad wordt een netwerk, niet een lengtegetal. Voordat we grotere gebieden toevoegen: meerdere wijktypes, echte kruispunten tussen blokken, twee onafhankelijke terugroutes en herkenbare bestemmingen per wijk. Laat de kaart links zien uit het kaartmodel; stream alleen de directe omgeving. Laat oudere gronden en opgeslagen voortgang compatibel.
- Achter Ravi: decorlandschap met gras, grazend vee, een meer, heuvels en berglagen. Het decor wordt met de omgeving geladen uit vaste coördinaten. Het is geen speelgebied, extra dierenmodule of uitbreiding van de wereldgrens.

## De Kromme Weide · Boerderijproef

- Lokaal startscherm → **Open Boerderijproef** zet eenmalig een normale Steenwerf-kavel klaar op een apart spelersprofiel. Geen vervanging van een bestaand opslagrecord. Het erf is gemaakt uit de onderdelenbibliotheek en gebruikt dezelfde regels voor plaatsen, voorraad, opslaan en botsen.
- De startindeling gebruikt 122 geplaatste delen: twee losse Korenbloemgebouwen met ramen, deuren, vloeren, dak en meubels, aangesloten bestrating en een binnenplaats, hekken, schuilhokken, voerbakken en acht dieren. De vijf nieuwe modellen gebruiken de Lite-export van 1.1.0; de grotere Blender-bronnen en volledige versies blijven in de dierenbibliotheek. Voederen, verzorging en vrij rondlopend kuddegedrag zijn nog geen spelregels.
- **Rondlopen** start bij het pad en verbergt het bouwraster. Beide Korenbloemdeuren gebruiken **E**. **Esc** gaat terug naar bewerken. Spelerprofielen, voorraad en opgeslagen veranderingen blijven lokaal gescheiden.
- In de WebGL-wandelstand gebruikt Boerderijproef de vijf volledige diermodellen; Canvas en laden met minder detail kunnen terugvallen op Lite. Met **Dierenbeweging aanzetten** kies je per lokale speler of de dieren bewegen. De standaard volgt de browserinstelling voor verminderde beweging. Het verandert niet de systeeminstelling of andere bewegingen in het spel.
- Beide gebouwdeuren reageren op **E**, een klik op het deurblad en een benoemde knop naast het wandelmenu. Bereik volgt de voorkant van de deur van binnen en buiten; een dichte deur blijft een fysieke blokkade.
- Wandelweer voor Boerderijproef: zichtbare wolken en een decorhorizon met weiden, water en bergen; windprikkel op begroeiing en wimpel; waterdruppels en rimpels in de fontein. **Wind en water** is een eigen lokale spelersinstelling. Met verminderde beweging blijft het uitzicht zichtbaar en zijn bewegingen standaard uit, tenzij de speler ze op de kavel aanzet.
- De geit, drie koeien, hen en het varken volgen korte loopstukken in hun voorbeeldverblijf met een eigen rust- en voederfase. Alleen dieren op de vaste proefplaatsen volgen deze routes. Verplaatste dieren behouden beweging op hun plaats; vrij rondlopen op willekeurige kavels en dynamische kuddebotsingen staan los van deze proef.
- Bij een bestaande bank of een geplaatste houten stoel werkt **E** of **Ga zitten**. Kijk gerust rond terwijl je zit; je loopt pas door nadat je bent opgestaan. Een bestaande kavel wordt niet aangevuld of overschreven om automatisch een stoel te plaatsen.

## Bouwgrond naast De Kromme Weide

- De kavel blijft 500 × 500 m, met een onveranderd raster van 1,2 m. In Boerderijproef kun je bewust **Open twee bouwvakken** kiezen. Dat voegt Oostweide en Noorderhof van 24 × 24 m toe aan het oude erf, samen 1.728 m² daadwerkelijk begaanbare bouwgrond. Andere spelers blijven op het ene vak.
- Het spel bewaart de uitbreiding onder dezelfde speler en met dezelfde absolute rastercoördinaten. De bestaande indeling, voorraad, dukaten en dieren blijven staan. De nieuwe grond is leeg. Bouwen, kiezen en verplaatsen gebruiken dezelfde plaatsingsregels; laat ruimte op de nieuwe vaste erfpaden.
- **Rondlopen** werkt over beide naden. Buiten de drie aangesloten vakken blijft de horizon decor. De andere stukken van de kavel zijn nog niet speelbaar of geladen; deze verandering voegt geen nieuwe boerderij-economie of verzorging toe.


## Bouwknoppen in het speelveld

- Kies een onderdeel, draai het met de pijlen **Links** of **Rechts** en klik pas daarna op een plek. De knoppen blijven beschikbaar als de voorraad dicht is. Een kader met de naam markeert delen onder de muis en blijft rond het aangeklikte deel staan. **Verplaats** zet het deel terug in de voorvertoning; **Stop** annuleert dit zonder wijziging.
- Voorvertoning en bevestiging gebruiken dezelfde plaatsingscontrole. De tekst bij het bouwdeel zegt bijvoorbeeld dat er al een vloer ligt, dat iets buiten het vak steekt of dat het erfpad vrij moet blijven. Een afgekeurde poging kost geen onderdeel.
- Aansluitende hekdelen delen een houten verbindingspaaltje, ook bij een hoek. Een bestaande losse paal gaat voor. De verbinding wordt bij opnieuw laden, verplaatsen, verwijderen en ongedaan maken uit de geplaatste delen afgeleid, zonder extra voorraad of opslagrecord.

## Vragenbank: breedte, diepgang en afwisseling
- Zeven categorieën voor 9–12 jaar: aardrijkskunde, rekenen, taal, geschiedenis, kaartlezen, natuur & techniek en algemene kennis. Per standaardvraag: eigen stabiele ID, station, moeilijkheid (1–3), diepgang (herkennen, toepassen of redeneren), uitleg en waar bruikbaar een hint. Diepgang en moeilijkheid zijn onafhankelijke filters.
- Eén standaardpakket van 1.000 vragen. Een bestaande school behoudt eigen vragen, lessen, aanvragen en scores. Aanvullen gebruikt stabiele ID's en slaat niets dubbel op. De huidige proef draait met fictieve spelers en lokale Firestore; hosted authenticatie blijft een aparte beslissing.
- Docent kan een vaste set kiezen, of een bredere verzameling waaruit leerlingen verschillende vragen krijgen. Een eenmaal uitgegeven vraag blijft in dezelfde les bij herladen en opnieuw antwoorden gelijk. Na uitputting van een kleine verzameling moeten vragen uiteindelijk terugkomen. Bij rekensjablonen verandert de server de getallen en beoordeelt hij het antwoord.
- Kaartvragen benoemen schaal en eenheden. Hemelsbrede afstand en afstand langs een route worden nooit verwisseld. Gebruik SLO [rekenen/schatten](https://www.slo.nl/thema/meer/tule/rekenen-wiskunde/kerndoel-28/), [afstand en schaal](https://www.slo.nl/thema/meer/tule/rekenen-wiskunde/kerndoel-32/?mode=groepen-78-leerling) en [topografie](https://www.slo.nl/thema/meer/tule/orientatie-jezelf-wereld/kerndoel-50/) als niveau- en inhoudsreferentie.

### Groot Parijs
De overgetrokken kern blijft behouden. Zes nieuwe wijken sluiten via doorlopende straten en lussen aan: Les Halles, Marais, Montmartre, Canal Saint-Martin, Faubourg des Ateliers en Jardin du Luxembourg. Buurtplekken (boeken, telefoon, tablet, borden) krijgen in een schoolles de gekozen onderwerpen via de centrale vraagselectie. In vrij spelen is er per plek een korte demonstratie-opdracht. De proefblokken uit de gevelkit zijn echte Blender-modellen en verschijnen alleen dichtbij; gevels op afstand gebruiken eenvoudige volumes. Drie van de twaalf ateliers zijn open: de meubelmakerij in Le Marais (computer), de sluizenwerkplaats aan Canal Saint-Martin (tablet) en de papiermakerij bij Jardin du Luxembourg (boek). De entree is fysiek toegankelijk en de opdracht werkt alleen binnen. Eén bouwrecept stuurt muren, doorgang, vloer, werkbank en botsing aan; het blauwgrijze kaartsymbool wijst de weg. In een schoolles bepaalt de docent nog altijd de vakken en het niveau, niet het voorwerp. Negen gevels hebben nog geen interieur.

**Vaste wijkregel:** een speelwijk krijgt een goed bereikbaar filiaal van De Steenwerf, herkenbaar aan het groen-crème uithangbord en een bruine ruit op de kaart. Alle zes Parijse buurten gebruiken dezelfde winkel, saldo en voorraad; geen afzonderlijke wijkprijzen of testportemonnees in schoollessen. Pas dit ook toe bij volgende wijken.
