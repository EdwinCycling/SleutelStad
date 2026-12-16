# Sleutelstad · Roadmap kinderboerderij

13 december 2026 · ontwerp voor 9–12 jaar · één afgeschermde testversie, geen spelersuitrol

## Volgorde: hier pakken we het telkens weer op

| Stap | Waar we aan werken | Door als dit werkt |
| --- | --- | --- |
| 0 · Getest | Eerste erf, hek en poort; konijnkleuren en padtegels | Hok en onderdelen kunnen geplaatst, verwijderd en lokaal heropend worden. Dit is de basis, nog zonder aangesloten-padenregel. |
| 1 · Getest in Chrome | Stad → dukaten → De Steenwerf → bouwplaats → stad | Eén echte stadsopdracht betaalt één keer. Een aankoop verlaagt het saldo, vult voorraad en is handmatig te plaatsen. Terug naar dezelfde stadsplek. Radar: baksteentje draait en verdwijnt. Alleen voorlopige spelwaarden. |
| 2 · Getest | Aangesloten tuinpaden en poorten | Geldige aansluiting en bocht kunnen; losse tegel, verkeerde draai en loskoppelen door verwijderen worden tegengehouden. Eindtegel verwijderen en aangesloten verplaatsen lukt. Oude losse tegels blijven na herladen herkenbaar. |
| 3 · Bouwproef getest | Snel en vrij bouwen op panelenniveau | Een eerste schuurtje van twaalf delen geplaatst en bewaard. In Chrome getest: stadsopdracht, aankoop, draaien, plaatsen en ongedaan maken met voorraadretour. Hierna de gedetailleerde Blender-set in de bouwproef opnemen. |
| 4 · Daarna | Rondlopen op je eigen erf en door je bouwwerk | Wissel tussen bouwen en lopen. Loop van het pad door je eigen poort en deur naar binnen. Een dichte deur of wand houdt je tegen; openen en teruggaan werken. |
| 5 · Daarna | Huis inrichten en afwerken | Drie overtuigende 3D-referentiemeubels. Maak met dezelfde meubels twee kamers met ander behang, andere vloer en andere kleuren. Alles blijft bewaard en je kunt er langs lopen. |
| 6 · Eerst afmaken | Stad en bouwplaats als één speelbare route | Meerdere herkenbaar verschillende buurten met opdrachten, routes en herkenningspunten. Vanuit de stad naar winkel en bouwplaats, bouwen en inrichten, bewaren en probleemloos terug. Stad en bouwplaats zijn pas klaar als die hele lus werkt. |
| 7 · Daarna | Kleine speelproef met 9–12 jaar | Kinderen kunnen zelf iets maken en kiezen vrijwillig een stadsopdracht voor een bouwidee. Test ook smalle laptopvensters en brede desktopschermen; geen telefoonbediening in deze fase. Gebruik de observaties om bediening en uitleg bij te stellen, niet als bewijs van leerwinst. |
| 8 · Latere fase | Dierenkarakter, verblijven en verzorging | Pas na de complete stad en bouwplaats. Het spel legt uit of ruimte of een schuilplek ontbreekt; basiszorg zonder straf voor afwezigheid. Eerst welzijnsregels onderbouwen. Bestaande dieren blijven gewoon in de proef. |
| Later · Apart | Authenticatie en database | Pas nadat stad en bouwplaats als één speelbare route zijn getest. Ontwerp dan inloggen en opslag per speler voor kavel, voorraad, dukaten en voortgang. Bepaal vóór gebruik door leerlingen welke gegevens echt nodig zijn. |
| Later · Apart | Meer dieren en bezoekersplekken; spelbalans | Opbrengsten en winkelprijzen bepalen we pas als de kern leuk en betrouwbaar werkt. |

**Technische scope van de proef:** geen accounts, geen database en geen echte leerlinggegevens. Spelvoortgang blijft lokaal in de browser. Een eventuele Netlify-testlink is een losse stap en hoeft niet op authenticatie of een database te wachten. Er is nu geen Netlify-uitrol gepland.

### Eerst één spel, niet meer losse proeven

**Sleutelstad:** een 3D-ontdek- en bouwspel voor 9–12 jaar. Je maakt opdrachten in de stad, verdient dukaten, kiest onderdelen in de winkel en maakt iets eigens op je kavel. Een eerste speelsessie eindigt als je iets zelf hebt geplaatst en weet hoe je terugkomt.

- **Eén startscherm, één Speel-knop.** Een nieuwe vrije speler begint op de eigen bouwplaats met een gratis poort en bouwset. Terugkerende spelers kunnen verder in hun opgeslagen stad; schoollessen behouden hun eigen ingang. De speler komt niet terecht op technische keuzepagina's voor straatproef, losse ateliers of gegenereerde wereld. Die blijven als ontwikkelgereedschap, niet als tweede spel.
- **Eén doorlopende route.** Kies je poort → leg een eerste pad en bouw iets kleins → verken de stad → verdien dukaten met een opdracht → kies zelf een uitbreiding → bouw verder op dezelfde kavel. Een eerste bouwwerk vraagt geen geld, quiz of winkelbezoek. Naam, dukaten, voorraad en bouwwerk horen bij één lokale save.
- **Eerst één buurt op kwaliteit.** Kies één straat met een bocht, een klein plein, één herkenbaar gebouw en een duidelijke route. Hergebruik de goede bibliotheekonderdelen. Werk glas, ramen, trapjes, aansluiting van weg en stoep, fontein en bewegwijzering af. Bordjes op schaal aan de kant; palen en andere echte obstakels hebben passende botsing. Meet vloeiend lopen en draaien op een laptop. Zie [testpunten uit de speelsessie](Straatproef-beeldeffecten.md).
- **Pas daarna groter.** Gebruik die eerste buurt als meetlat voor de generator en breid dan uit. Geen nieuwe losse proef voor dierverzorging, geen accounts of database, geen publicatie in deze stap.

**Eerste erf (16 december, lokaal):** vanuit de gewone knop Spelen is een nieuwe vrije speler naar de gratis poort geleid. Chromium/WebGL 2: twaalf schuurtjesonderdelen en twee stukken klinkerpad via de gewone knoppen geplaatst, na herladen alle veertien zichtbaar en hetzelfde saldo. Vanuit het erf gingen de stadsopdrachten open; een tweede naam kreeg een lege kavel. Schoolstart en live-uitrol vallen buiten deze ronde.

### De Bouwdoos en Mijn erf

1. **Eerste winkel in de Bibliotheekstraat.** Herkenbaar groen uithangbord. Fien Bouwer beantwoordt drie vragen: hoe bouw ik, wat kan ik kopen, waar is mijn erf? Ze gebruikt alleen voorraad, betaalbaar aanbod, kooptoegang en gebouwde onderdelen. Geen betaling of aankoop als onderdeel van het advies.
2. **Erfpoort in twee richtingen.** Eén originele open sci-fi-capsule, met messing voetring, bovenkap, gebogen achterwand en zacht bewegend goudlicht zonder flits. Astra levert de gedetailleerde 3D-modellen en animatie. Eén capsule in de winkel en één vóór de spelerspoort. Rechtstreeks terug naar exact dezelfde winkelpositie; saldo, voorraad en bouwwerk blijven gelijk. Respecteer verminderde beweging. Maak screenshots én een korte clip uit de speeltest zodra de finale modellen erin zitten.
3. **Uitrollen naar wijken.** Bestaande filialen in Parijs en Como bijwerken, eigen filialen voor Parklus, Waterlint en Tramremise. Gebruik één winkelmodule, één inventaris en dezelfde Erfpoortbediening. Elk filiaal krijgt een eigen familielid Bouwer met herkenbaar schort en andere lokale details. Breid het daarna uit naar nieuwe wijkrecepten.
4. **Spelertest en uitrol.** Een kind van 9–12 kan zonder uitleg winkel → advies → erf → dezelfde winkel. Test ook toetsenbord/Xbox, geen animatie waar ingesteld en Windows met WebGL. Niet publiceren op basis van een proefmodel alleen.

**Lokale oplevering 16 december:** De winkel is toegevoegd aan de drie benoemde wijken en onderdeel van elk wijkrecept; de bestaande filialen in Parijs en Como gebruiken dezelfde winkel. Fien en twee varianten van familieleden komen uit de gedeelde 3D-bibliotheek. Alle filialen delen saldo, voorraad en de terugkeerplek. In Chromium zelf getest: Bibliotheekstraat (WebGL 2 plus beide animaties), Tramremise, Waterlint, Parklus, Les Halles, Como en een gegenereerde wijk; daar ook aankoop en aangepast advies, zonder animatie bij verminderde beweging. Automatisch: 313 geslaagd, drie overgeslagen. Windows-launcher getest via zijn Node-ingang, geen fysieke schoollaptop, geen Xbox-hardware of spelertest met kinderen in deze ronde. Niets gepubliceerd.

**Kwaliteitscorrectie 16 december:** Edwin wil niet alleen een beter gezicht, maar ook een geloofwaardig lichaam, armen en houding. Eén Blender-basis per type, met echt afwijkende gezichten, haar, eigen schorten en hetzelfde bewegingscontract. Fien krijgt een geschulpte schouderlijn, aangepaste mouwen met plooien, minder hoekige manchetten, een losse asymmetrische stand en een klein, natuurlijker begroetingsgebaar. Controleer haar vanaf de balie én dichterbij, niet alleen in Blender. De tweede familievariant was niet geregistreerd in de laadcode; beide zijn nu geregistreerd. De basisbelichting van Fien krijgt zacht licht vanuit de voorkant, geen harde schaduwstrepen. Volg [uitvoeringschecklist](superpowers/plans/2026-12-16-familie-bouwer.md) voor de lokale eindtest.

**Lokale eindcontrole na de lichaamscorrectie:** 315 geslaagd, drie overgeslagen; een echte Chromium/WebGL-ronde uit het uitgepakte Windows-testpakket liep van Fien en de Erfpoort naar Mijn erf en terug naar dezelfde winkelpositie. Advies en saldo werkten. Greet en terug naar Idle zijn bevestigd voor alle drie de actuele modellen, inclusief Lite. Alle zes filialenroutes naast de eerste winkelronde zijn geslaagd en beide familievarianten waren in de echte browser geladen. Vergelijking voor/na en korte begroeting opgenomen in het spel. Visuele beoordeling 8,5/10: anatomie, stof en het gebaar zijn overtuigender; handen en gezichtsbeweging blijven de zwakke punten van dichtbij. Geen uitrol.

**Volgende acceptatiestap na deze lokale bouwronde:** fysiek testen op een normale Windows-schoollaptop, vervolgens één leerling van 9–12 zonder uitleg achter het toetsenbord (en apart een Xbox-controller als beschikbaar). Pas daarna over publicatie beslissen. Dit zijn geen afgevinkte tests.



**Eerste speelproef (besloten 16 december):** test met een speler van 9–12, zonder uitleg vooraf. Vindt die de gratis onderdelen, legt die zelfstandig iets neer en kiest die zelf iets waarvoor een stadsopdracht de moeite loont? Daarna pas een eenvoudige kijkroute voor klasgenoten toetsen: via de klasseigen Klaswijk, alleen met toestemming van de maker, zonder bouw- of meeneemrechten. Geen publiek delen en geen dierverzorging voor deze test.

**Spelerscherm binnen die kern:** [Mijn Sleutelstad](Mijn-Sleutelstad.md) bundelt spullen, dukaten, opdrachten en voortgang. De ontwerp- en acceptatiecriteria staan apart; dit is nog niet gebouwd.

**Eigen bouwplaats:** iedere speler krijgt één kavel van 500 × 500 meter. De speler kiest een eigen naam, kan die aanpassen en ziet die bij de poort, op de bouwplaats en bij de terugroute. Naam en bouwwerk horen bij hetzelfde opgeslagen spel; in de afgeschermde proef blijft dat lokaal, zonder accounts of openbaar delen. Start met een overzichtelijk bouwvak bij de poort en maak de rest van de eigen kavel bereikbaar, zonder dat de speler eerst extra grond hoeft te kopen. Sla alleen de naam en de aangebrachte wijzigingen op; laad rondom de speler alleen de delen van het terrein die nodig zijn. Dit is gepland, de huidige proef gebruikt nog het kleine raster.

**Speelbare bouwproef: Het Kromme Erf.** Op de eigen kavel bouwen we zelf een kinderboerderijdorp via de gewone knoppen van de speler, met hergebruikte straat- en stadsobjecten. Vanaf de poort loopt een krom klinkerpad langs verschillende kleine huizen naar een plein met fontein. De Korenbloem, een sloot met bruggetje en een verscholen moestuin geven het een eigen karakter. Bouw alsof je 10 bent: plezier en onverwachte hoekjes vóór een perfect recht stratenplan. Laat ook open gras. Aanvaard als plaatsing, paden, teruglopen naar de poort, opslaan en herladen werken. De conceptafbeelding is geen spelerstest; dierenzorg blijft voor later.

**Architectuur vóór verdere uitbreiding:** [Architectuurcheck](Sleutelstad-architectuur.md): één benoembare kavel en gedeelde bouwregels. Bewaar bestaande bouwsels, voorraad en saldo tijdens de overgang. Voor de eerste volgende proef: een Korenbloem-bouwdeel kopen, vanuit het zijpaneel kiezen, plaatsen en terugdraaien.

**Twee woonwijkrecepten (kaartreferenties van Edwin):**
- **Waterlint, geïnspireerd op De Bras:** meerdere parallelle waterarmen en woonstraten, korte dwarsstraten, bruggetjes en kleine tuinen tussen de huizen. Gebruik de waterarmen om routes te laten splitsen en weer aansluiten; minstens één brug en één tweede route per speelblok.
- **Parklus, geïnspireerd op de wijk rond het Baken in Pijnacker:** slingerend water door een groot groen hart, met drie herkenbare woonclusters eromheen. Voetpaden door het park vormen korte routes; de brede buitenroute blijft bruikbaar als je geen zijpaadje neemt. Een speelplek, schoolplein en brug zijn oriëntatiepunten. Geef iedere wooncluster iets eigens om te vinden, bijvoorbeeld een infobord bij de speeltuin, een boek bij een leestafel of een telefoon bij een bushalte.
- Bouw beide met herbruikbare straat-, stoep-, water- en brugdelen. Gebruik eigen spelplaatsnamen, geen echte adressen. Controleer in WebGL dat de straten, looproutes, bruggen en minimap op elkaar aansluiten. Laat een speler via minstens twee routes terugkeren zonder vast te lopen.

**Waterlint – tweede gracht:** eerste woonwijkrecept gebouwd naast het Appelpoortje. Twee dwarsstraten verbinden de bestaande route met een tweede waterlint. Twee verschillende bruggetjes verbinden de kades; rond de woonrij kun je een extra lus maken. Voortuinen, riet, bomen en straatmeubilair komen uit gedeelde onderdelen. De wijk heet Waterlint in de kaart en op de borden. Het wijkbord toont in vrij spelen de kaart en doet in een schoolles mee als gewone opdrachtplek, ongeacht vak of vraagtype. Waterlint heeft uitsluitend moderne huizen: lichte of donkere baksteen, verticale houten latten, platte of verspringende daken en een inpandige buitenruimte. Parklus behoudt zijn historische trap-, hals-, klok- en tuitgevels. Het Raamhuis en Het Hoekhuis hebben een deur die opent, echte wanden en een ingerichte begane grond. De tablet en het boek gebruiken de gewone lesselectie; de overige huizen zijn nog niet betreedbaar. De plaats van de huizen, straatlijnen en speurtocht blijft voor deze stap gelijk. Waterlint is op dit moment de compacte proef: de exacte lijnen uit de eerste referentiekaart moeten nog over deze proef worden gelegd, met behoud van de spelsleutels en vindplekken.

**Waterlint – snuffelroute:** vier verspreide vondsten (schetsboek, brief, fietsbel en koperen sleutel). In Mijn stad past de sleutel op de brugwachterskist; goed antwoorden opent het deksel en beloont één keer met een buurtpenning en B-punten. In een schoolles zijn brief, boek en kist extra plekken voor de vraag van de docent; een juist antwoord bij de kist opent het deksel en verdient de gewone lesdukaten. Geen vindplaatsen op de kaart. `node tooling/export-city-maps.mjs` genereert het gebiedsoverzicht (wijken 1–41) en Waterlint in detail rechtstreeks uit de speelwereld.

**Parklus – getraceerde wijkkaart:** de Waterlint-proef wordt niet klakkeloos gekopieerd. Parklus volgt de hoofdwaterlopen, de straatassen en het centrale groen van Edwins kaart rond Het Baken op basis van handmatig overgetrokken controlepunten. Een verschaalde speelwijk; geen reproductie van ieder adres, perceel, voetpad of gebouw. De twee nieuwe aansluitingen zijn speltoevoegingen, naar de Leessteeg bij de Boekenmarkt en de Sleutelgang. De woonblokken gebruiken zeventiende-eeuwse trap-, hals-, klok- en tuitgevels en gewone rijwoningen. Riet, lindes, mussen en vlinders komen uit de gedeelde natuurset. Schoolplein, parkhuis en speeltuin zijn herkenningspunten; het parkbord is een vraagdrager in de schoolles. Deze wijk doorbreekt de enkele oost-westas. Daarna de eerste kaart nauwkeuriger inbrengen in Waterlint.

**Parklus – speurroute:** notitie en ansichtkaart geven aanwijzingen; een gevonden koperen sleutel opent het gestreepte hek richting Sleutelgang. De postkast geeft na een geslaagde opdracht een zilveren sleutel voor het groene parkhek. De kompasproef is een optionele tweede opdracht. De versperringen blokkeren echt tot je ze opent en openen niet met de verkeerde sleutel. De omweg via Leessteeg en de brede woonstraat blijft vrij. De kaart toont de status van de hekken, maar verraadt de vindplekken niet. In schoolmodus blijven postkast en kompas dragers voor de toegewezen vraag uit de gewone les; vak en moeilijkheid zijn nooit gekoppeld aan het voorwerp.

**Woonwijken – visuele kwaliteitsronde, lokaal:** Parklus krijgt verweerde baksteen, ramen op zichtbare kopgevels en achterwanden, fijner groen en levende waterlopen; Waterlint krijgt moderne baksteen en pleister, slanke raamdetaillering, afzonderlijke paden naar de voordeur, siertuinen en waterbeweging. Beide gebruiken dezelfde Blender-platanen, bermen en lavendel als Parijs en Como, met lichte varianten op afstand. Stratenlijnen, opdrachten en bestaande sleutels blijven gelijk. De grens van Como ligt niet meer over Waterlint. Volgende ronde: meer bewoonbare gebouwen, de randen en lange zichtlijnen verder vullen en op een echte Windows-laptop de soepelheid vergelijken.

**Parijs – eerste speelbare kaartlaag:** het historische kaartvak bepaalt de Seine, de kades, een selectie hoofdassen en herkenbare pleinen; geen exacte metrische kaart of complete reproductie van Parijs. Montmartre ligt buiten dit kaartvak en is als aparte spelverbinding aangelegd: een klim met bordessen naar de witte [Sacré-Cœur](https://www.sacre-coeur-montmartre.com/decouvrir/patrimoine-et-art-sacre/lentree-et-sa-facade/). Het gebouw op de referentiefoto van de rechte straat is het [Panthéon aan het einde van de Rue Soufflot](https://www.paris-pantheon.fr/), dat apart op de kaart staat. Parijs heeft twee doorgangen naar de bestaande stad en drie kleine ateliers tussen de huizen. Franse natuurstenen gevels, zinken mansardes, donkere balkonhekjes en luifels zijn lokale spelmodellen; de gedetailleerde Blender-kit ligt bij de aparte Astra-ontwerpopdracht. De basiliek en Parijse huizen hebben nog geen interieur.

**Stadsuitbreiding, in deze volgorde:**
1. **Fabrieken:** tien verspreide fabrieken met eigen gevel, afmetingen, raamkozijnen, schoorstenen, aansluitende weg en thema. De tien hallen en de eerste binnenroute in [De Letterpers](Sleutelfabriek.md) zitten in de testversie: twee zijgangen, werkplaats, vindbare sleutel en afsluitbaar archief op de begane grond. Volgende stap: hoogtebotsing, een loopbare trap met tussenverdieping en een tweede uitgang; pas daarna meer fabrieksinterieurs. Alle tien voorerven hebben inmiddels een eigen kleur, naam, thematische rekwisieten en een extra vraag; de houten erfpalen en laadmarkeringen houden de hoofdentree vrij. Visuele ronde: dichtbij de originele gedetailleerde Blender-gevelmodules, op afstand Lite; tien thematische machines en voorraden, geglazuurde binnenkozijnen en werklicht. De speelvloer en doorgangen blijven één laag, met botsing op de nieuwe machines.
   - Het Nederlandse hoofdkanaal gebruikt één lokale reflectielaag over beladen stadsdelen, met gemetselde waterkanten, riet, bolders en afgemeerde boten. Er is geen wijziging aan bestaande bruggen, poorten of verbindingen en geen wijziging aan het Parijse of Comomeerwater.
2. **Overdekte winkelpassage:** veel kleine winkels in één doorloopbare hal. Begin met bakker (geld), boekwinkel (taal), reiswinkel (kaartlezen) en een Steenwerf-loket (zelfde voorraad als in de stad).
3. **Spoortraject:** station, perrons en remisesporen met verschillende stilstaande rijtuigen. In de reizigerswagon ligt bijvoorbeeld een telefoon met dienstregeling, in de postwagon een te sorteren stapel brieven en een opdrachtenboek, en de goederenwagon gaat open met een sleutel uit de remise. Beantwoord vragen, verzamel sleutels en open afgesloten compartimenten/kisten. Instappen vanaf perron of laadhelling. Gebruik het bestaande opdrachten-, sleutels- en opslagsysteem; bewegende treinen pas na een doorlooptest met stilstaande wagons.

**Vragen in de hele stad:** in de schooltest is de docentselectie leidend voor elk scherm, boek, toestel of vondst; geen vaste koppeling tussen vak en drager. De tien-plekkenregel geldt per lessessie, ook na herladen, zonder afteller. Nieuwe opdrachtplekken sluiten hierop aan. De vaste voorbeelden in Mijn stad zijn nog niet op dezelfde selectie aangesloten.

**Prioriteit:** eerst stad en bouwplaats compleet maken. Dierenverzorging is geen voorwaarde om die kern af te ronden of te testen.

**Werkafspraak:** één project en één afgeschermde testversie, geen spelersuitrol. Astra Medium voor nieuwe ontwerpen, Blender-kwaliteit en lastige architectuur; Luna Max voor uitvoering en test. Na iedere stap werken we de status en het testbewijs hier bij. De assetlijst hieronder is de voorraad ideeën, niet de bouwvolgorde.

**De Bouwstad – lokale bouwproef:** de bestaande drie vakken blijven op hun plek. Een tweede uitbreiding opent 25 vakken van 24 × 24 m (14.400 m²) en de lokale bouwlimiet is 3.000. De gedeelde winkel hergebruikt 25 extra natuur- en fabrieksonderdelen, met categoriezoeker. Herhaald plaatsen en wandelen per gekozen vak zijn beschikbaar. Het nominale wereldkavel blijft 500 × 500 m; de rest is nog geen bouwgebied. Schoolkavels houden de oude limieten totdat Firestore-opslag en geschiedenis in delen staan.

## Het spel in één zin

Ontdek de groeiende stad, doe een opdracht, verdien dukaten, koop bouwdelen bij De Steenwerf en kom thuis op een boerderij die je zelf hebt gebouwd en waar je doorheen kunt lopen. De bouwplek is het doel; opdrachten geven je middelen voor je eigen plannen. Start direct met een eenvoudige gratis bouwset. Opbrengsten, winkelprijzen en spelbalans beslissen we later.

## Waar we staan

- **Mijn stad:** de normale herlaadtest behield de afgeronde opdracht, 13 B-punten en het saldo; Escape gaf focus terug. Winkel, voorraad, plaatsen en undo zijn eerder via dezelfde route gecontroleerd. De boerderij bij Het Kromme Erf is in Chrome bezocht en hervat. Ze telt 77 extra modelplaatsingen. Bezoekerskant van het geitenhek opener maken voor beter zicht; dierenzorg blijft buiten scope.

- **Het Kromme Erf belopen in Chrome:** van De Steenwerf via poort naar fonteinplein, over de brug, door het paadje naar de moestuin en terug naar de werf. Bewaar plek en hervat bleven werken na herladen. Het is een voorgemonteerd recept met twintig hergebruikte modellen; nog niet op te bouwen via de spelersknoppen. Huidige controle in Canvas, niet WebGL. Niets gepubliceerd.

- **Modulaire bouwproef in Chrome:** een schuurtje gebouwd met twee vloeren, vier wanden, raam, deur en vier dakpanelen. Een herlaadtest behield alle twaalf delen. Een stadsopdracht betaalde 12 testdukaten, een aankoop kostte 4 en ongedaan maken gaf het geplaatste onderdeel terug zonder de aankoop terug te draaien. De losse Korenbloem-set uit Blender is apart getest op passing en nog niet geïntegreerd in het spel.

- **Gemaakt en gecontroleerd in Blender:** twee konijnenvachten (bont en wildkleur), dwerggeit, laag gaashek, houten lattenhek, palen en draaipoorten, konijnenhok, open geitenstal en voederbak. Konijnen hebben rust/snuffel/hup, de geit heeft een stapcyclus. Geen graas-, slaap- of aai-animatie geverifieerd.
- **Gespeeld in de browserproef:** vanaf leeg erf een hok, hek en poort bouwen; konijn rust of hupt afhankelijk van de gesloten omheining; poort open/dicht, minder beweging en bewaren op hetzelfde apparaat. Beide vachten kiezen en rechte padtegels plus bocht leggen en heropenen. Nog geen spelertest op een fysieke iPhone.
- **Gespeeld in de afgeschermde browserproef:** stadsopdracht → eenmalige dukaten → De Steenwerf → aankoop → handmatig bouwen → terug naar de stad. Saldo, voorraad en bouwwerk bleven behouden. Het baksteenpictogram is veraf en dichtbij bekeken en de radar verdween. Geen fysieke iPhone-test.
- **Getest in Chrome (lokale proef):** los plaatsen, verkeerd draaien, los verplaatsen, een middenstuk wissen en de enige poort verwijderen worden geblokkeerd. Geldig verplaatsen en een eindtegel wissen kan. Na herladen blijven zowel het aangesloten pad als oude losse tegels bewaard; die laatste zijn gemarkeerd.
- **Later:** rondlopen door eigen gebouwen, zorg en gedrag, grotere dierencollectie, bezoekers, winkelbalans, eventuele spelersaccounts. Geen echte betalingen of leerlinggegevens in de proef.

### Wat we bij 9–12 jaar willen zien

Binnen vijf minuten maakt een kind iets herkenbaars zonder handleiding. Plaatsingsvoorbeeld vóór bevestigen, tikken of slepen, duidelijke draaiknop, ongedaan maken en weinig tekst. Laat een kind uit zichzelf een nieuw stuk willen en daarvoor een passende opdracht kiezen. Een vrijwillig gekozen opdracht is een beter signaal dan veel ingevulde quizvragen; een korte proef bewijst nog geen leerwinst. Geen dagelijkse verplichting, verlies van dieren of straf omdat je niet speelt.

## Assetbacklog

De eerste opgesomde uitbreidingen per categorie zijn kandidaten, geen belofte dat ze al in de testversie zitten.

1. **Ondergrond, paden en erfgrenzen.** Gele en rode klinkers, tegels, zand, grind, houten vlonder, korte/lange grastinten, modderpoel en zandbakzand. Maak rechte stukken, bochten, kruisingen, uiteinden, stoep-/erfovergangen, een sloot en een klein houten boogbruggetje. Laag gaas en houten latten bestaan; voeg rechte planken en kruislatten toe, lage stenen muurtjes (ook als zitmuur), enkele en dubbele poorten en eventueel decoratieve veeroosters. Kantstukken en brugopritten horen bij hetzelfde systeem.
2. **Dieren.** Konijn: bont en wildkleur bestaan; later hangoor, Vlaamse reus en extra kleurvarianten. Cavia: gladhaar, borstelhaar. Geit: dwerggeit bestaat; later melkgeit en een jong. Schapen: Texelaar en Drents heideschaap met passende hoornvormen. Grotere soorten: roze big, hangbuikzwijn, Bonte Bentheimer; Shetlandpony, Haflinger (pony), Fries paard, grijze ezel; Dexter-koe en kalf; alpaca of lama. Vogels: legkip, zijdehoen, haan, eend, gans, kalkoen, pauw en duif. Maak jongen als eigen geloofwaardige modellen/gedrag, niet enkel verkleinde volwassenen. Voeg zeldzamere soorten pas toe als hun rol en verblijf kloppen.
   - **Paarden- en ponyset:** originele 3D-modellen voor het zwarte Friese paard, de voskleurige Haflinger en twee Shetlanders (effen en zwartbont), met eigen verhoudingen, vachten en bewegingen. Zadels en dekjes bestaan in twee maten als losse bouwelementen; zet er één op het vak van het dier om het te passen. Alleen een passend zadel opent de rijactie. Een zadelrek en dierenverzorging volgen later.
   - **Rijproef De Paardenweide:** bereikbaar via het gewone startscherm, zonder account of databasewijziging. Open de poort, loop de weide in en sluit hem. Druk op **E** bij een gezadeld dier en gebruik **WASD** of de pijltjes voor stapvoets rijden; laat los om te stoppen. **E** of **Esc** laat je afstappen als er vrije ruimte is. Rijden kan alleen in een gesloten omheining van minstens 100 m², met afstand tot het hek. Bezoekers mogen niet rijden. De oefenkavel verandert geen opgeslagen spelererf. De 100 m² is een spelregel, geen paardenwelzijnsadvies.
3. **Verblijven en gebouwen.** Klein hok en open stal bestaan. Voeg centrale boerderijschuur met hooizolder en open stallen toe; geitenberg met rotsen en stammen; konijnenheuvel/caviadorp met schuilhuisjes en tunnels; kippenhok met ren en legnesten; varkensstal met modderbad; duiventil; afgeschermde bijenkasten. Bezoek/beheer: entree met kassa of donatiebox als decor of latere speloptie, theehuisje, toilet met verschoonruimte, kapschuur voor voer en hooi, gereedschapsschuur. Maak vloer, muur, hoek, dak en treden klein genoeg voor variatie; ramen, deuren en meubels blijven complete plaatsbare onderdelen.
4. **Verzorging en interieur.** Trog, klein metaalbakje, hooiruif aan het hek en vrijstaand, vlotterbak, drinkfles en emmer. Later voerautomaat met dukaten, geen echt geld. Kruiwagen (leeg/hooi/mest), hooivork, bezem, schep, hark, vierkante en ronde hooibalen, voerzakken, borstels en kammen bij borstelstation, composthoop/mestvaalt, melkruk en emmer. Verrijking: schuurborstel, geitenklimrek en wip, stro of houtkrullen, warmtelamp als afgeschermd staldetail. Basisvoer eerst vrij beschikbaar; voer kopen blijft een latere optionele uitbreiding zonder afwezigheidsstraf.
5. **Bezoekers en spelen.** Lage wasbak met zeep, laarzenborstel, passende hygiënezuilen. Houten speeltractor, glijbaan, schommel, zandbakgraafmachine, emmertjes en wip-kip of -schaap. Picknicktafel, parkbank, parasol, theehuis-terras en prullenbak met eventuele dierenvorm. Bezoekersroutes apart van dierverblijven logisch maken; breng ze pas tot leven wanneer poorten en lopen werken.
6. **Educatie, landschap en sfeer.** Dierbord in één leesbare kaart: naam, karakter, behoefte en één weetje. Bordjes voor niet voeren/hek sluiten, wegwijzers en entreeboog. Vijver met riet, waterlelies en pomp; appel, peer en knotwilg; zonnebloemen en lavendel; verhoogde moestuinbakken met wortel, sla en pompoen; vogelverschrikker. Oude melkbussen, fietsenrek met kinder- en bakfietsen, regenton, landelijke lampen, keien en paddenstoelen. Hergebruik het stadsgroen en voeg varianten toe waar nodig.

## Gedrag en visuele toestanden

- **Bak of ruif:** vol → halfvol → leeg. Maak één 3D-object met herkenbare vullingstanden in plaats van drie losse gameplay-objecten. Icoon of korte tekst naast kleurverschil.
- **Hok en vloer:** schoon → gebruikt → vuil, met stro, modder of keutels als losse laag. Herstel met één simpele handeling. Alleen veranderen wanneer dat bij het spelen past; geen strafcyclus bij afwezigheid.
- **Dier:** rust, slapen, lopen/hupsen, eten of grazen en een soortspecifieke reactie op benadering. Een nieuwsgierig dier komt kijken; een schuw dier mag afstand houden. Een vriendelijke aai-reactie alleen waar passend, met optionele subtiele feedback. Geen dier voortdurend in beweging.
- **Hek en poort:** geldig/ongeldig plaatsingsvoorbeeld, open/dicht, duidelijke blokkade bij verkeerd aansluiten. **Bordjes:** goed leesbaar op ooghoogte en vanaf een schuine hoek.
- **Leeropdrachten:** laat ze iets opleveren dat bij een eigen bouwplan past. Bijvoorbeeld hekmeters uitrekenen, een plattegrond lezen of een verzorgdier bij passende kenmerken zoeken. Geen verplichte quiz vóór het eerste gratis ontwerp.

## Bibliotheekafspraken

Een stabiele asset-ID per onderdeel, aparte revisie voor uiterlijk en incompatibele bouwregels. Cataloguskaart met schaal, nulpunt, aansluitingen, botsingsvorm, herkomst, animaties en toestanden. Bewaar Blender-masters apart; gebruik lichte spelmodellen en hergebruik materialen. Test na vervangen of een oud erf en dezelfde stadsseed intact blijven. Controleer het beeld in het spel dichtbij én schuin, dierbeweging van opzij en plaatsing op telefoonformaat. Verwar een mobiel browserformaat niet met een test op een echte telefoon.

## Modulair bouwen: muren en dakpanelen, geen losse stenen

### Drie referenties en wat we ervan overnemen

- **[The Sims 4](https://cdn-assets-ts4.pulse.ea.com/Guide/TheSims4_Players_Guide.pdf#page=3):** kamers als bewerkbaar geheel, verstelbare muren en daken, complete inrichtingsvoorbeelden. Voor Sleutelstad: structuur in grotere delen; een deur, raam of meubel blijft één object. Een complete vorm mag helpen starten, maar moet los te bewerken blijven.
- **[Planet Zoo (Frontier)](https://store.steampowered.com/app/703080/Planet_Zoo/):** gedetailleerde verblijven en vrijheid om bouwwerken stuk voor stuk samen te stellen. Neem de rijkdom van de onderdelen en verblijven over, niet de precisiebediening of het vele klikwerk voor beginners.
- **[Two Point Campus](https://www.twopointstudios.com/it/node/1888):** een voetafdruk uitrekken en bevestigen, aparte eenvoudige bediening voor paden. Neem dit als hoofdreferentie voor de eerste minuut: trek een vloer of rij panelen en bevestig. Pas daarna personaliseert de bouwer de details.

**Besluit:** LEGO-achtig **vastklikken**, niet steen voor steen. Start op hetzelfde raster als het erf: 1,20 m als proefmaat, panelen van één of twee vakken breed, met smalle passtukken alleen waar die aantoonbaar nodig zijn. De bestaande stadgevels van 2,40 m kunnen daarmee op twee vakken aansluiten. Houd maatvoering en aansluitingen los van de stijl. Begin met oud baksteen en rood gepotdekseld hout; wit pleisterwerk en natuursteen later. Geen vier kopieën van elk model als een materiaalvariant volstaat.

### Panelen, openingen en accessoires

| Familie | Eerste bruikbare set | Aanvullen daarna |
| --- | --- | --- |
| Vloer en fundering | Beton, houten vlonder met opstap en stro als laag | Klinkervloer, veranda en trappetje, materiaal- en randvarianten |
| Wanden | Dicht paneel, halfhoge stalwand, deur- en raamopening | Vakwerk/steunbalken, open boog, staldeur met afzonderlijk bewegende helften |
| Daken | Schuin paneel, nok, puntgeveldriehoek en plat afdak; rode pannen | Binnen-/buitenhoek voor L-vorm of erker, riet, golfplaat en houten shingles |
| Deuren en luiken | Boerderijdeur en dubbele schuurdeur, als complete onderdelen | Rail-schuifdeur, toiletdeur met pictogram, kassaluik met uitgifteplank |
| Ramen | Halfrond stalraam met spijlen en boerderijraam met roeden | Houten luiken met open/dicht, dakkapel op dak, hooizolderluik met katrolbalk |
| Constructie en gevel | Hoekpaal, schoor, verandapilaar, dakgoot en regenpijp | Regenton, schoorsteen in baksteen/metaal, haan- of koewindwijzer, gestreepte luifel, klimop/klimroos en bloembak |

Bij een raam of deur verandert het wandvlak in een echte opening. Controleer dat een speler door een open deur kan en niet door een dichte wand. Neem positie, rotatie en maat van het aansluitpunt op in de catalogus. Aankleding mag nooit botsing of doorgang verstoren.

### Inrichting en geloofwaardige details

- **Werkplaats:** werkbank met bankschroef, gereedschapsbord met hamers/zagen/sleutels, houten stelling met potten en verfblikken, tractor of zitmaaier als stilstaand decor, kruiwagenplek. Scheppen, harken, hooivorken, bezems en trekkers, gieters, wandhaspel, zakken potgrond/zaagsel/voer op pallet, melkbussen, emmers, groente- en appelkratten, afgedekte houtstapel.
- **Afval, water, energie en veiligheid:** houten afvalbak met klep, grijze/groene kliko, dierprullenbak, afvalscheidingsstation voor papier/plastic/rest, bezem en blik. Buitenwaterkraan met opvangbakje, regenton, schakelkast als decor, zonnepanelen, brandblusser en EHBO-koffer. Afvalscheiding kan optioneel een korte opdracht worden.
- **Winkeltje, kassa en sanitair:** toonbank met kassa, schappen met honing/jam/eieren/knuffels, ijsvriezer, koffiemachine, limonadetap en menubord op ezel; toilet, urinoir, wastafel met spiegel, opklapbare verschoontafel, kapstok en kleurrijk laarzenrek. Bouw eerst één herkenbaar hoekje, geen compleet managementspel.

### Twee functies die klikwerk besparen

1. **Dak voorstellen, niet opleggen.** Bij een gesloten rechthoek stelt het spel één zadeldak voor als doorschijnend voorbeeld. Het kind bevestigt, draait de nok of kiest een ander materiaal; handmatig plaatsen blijft mogelijk. Geen stil overschrijven als je muren verplaatst. Een L-vorm, erker of open stal mag in de eerste ronde zelf opgebouwd worden met dakpanelen; automatische hoeken later.
2. **Groepjes aankleding.** Bijvoorbeeld drie potten, een gieter en een schepje in één klik. Ook: werkbank met bord en emmer, of strobed met ruif. Bewaar zo'n groep als recept met vaste onderdelen, niet als dichtgesmolten model. Na plaatsen kan de speler het geheel verplaatsen of losmaken om één voorwerp te wijzigen; bestaande losse onderdelen blijven beschikbaar.

### Eerste proef voor deze set

Bouw met dezelfde panelen een kleine open schuilstal én een gesloten schuurtje met raam en deur. Gebruik één voorgesteld dak en één handmatig dak. Richt de schuur in met een groepje en verplaats daarna afzonderlijk de gieter. Loop door een open deur naar binnen, controleer dat een dichte deur of muur je tegenhoudt en heropen de proef om te zien dat geometrie, meubels en doorgangen intact blijven. Vergelijk een smal desktopvenster met een breed desktopscherm. De stadsroute en aansluitcontrole van tuinpaden zijn in de lokale proef gecontroleerd. Een grotere Auto-Roof, uitgebreide horeca en prijzen komen later.

## Woninginrichting en kleurkeuze

Een zelfgebouwd huis wordt eigen door wat er binnen staat én door de kleuren die je kiest. Inrichten komt na de eerste rondloopproef. Begin met één kamer goed inrichten; maak de startersset klein genoeg om te overzien, groot genoeg om twee totaal verschillende kamers te maken.

| Ruimte | Bouwstenen voor de catalogus |
| --- | --- |
| Woonkamer | Bank, fauteuil, lage tafel, boekenkast, vloerkleed, staande lamp, gordijnen en plantenpot |
| Keuken en eetplek | Aanrecht, kookblok, gootsteen, open rek, losse eettafel, stoelen, kruk en hanglamp |
| Slaapkamer | Bed, nachtkastje, kledingkast, bureau, leeslamp en beddengoed |
| Badkamer en entree | Wastafel met spiegel, douche, toilet, matje, kapstok, laarzenrek en opbergbank |
| Afwerking | Muurverf of behang, vloerhout, tegels, plinten, raamkozijnen, gordijnen en grotere losse kamerplanten |

**Kleur is een echte keuze, geen apart winkelartikel.** Bied meteen een gratis basispalet: bijvoorbeeld crème, terracotta, saliegroen, nachtblauw, zachtgeel en hout naturel. Presenteer drie voorgestelde combinaties (warm, rustig, vrolijk), maar laat het kind per muur, meubel of stof een eigen kleur kiezen. Probeer een kleur direct op het object, bevestig of maak ongedaan. Gebruik voor knoppen naast een kleurstaal ook een naam en een zichtbaar vinkje. Op een telefoon moet de kleurkiezer het voorbeeld niet bedekken. Later kunnen opdrachten bijzondere patronen of materialen vrijspelen, zonder dat basisverf of meubels onbruikbaar worden.

**Bouwregels.** Zet meubels als complete objecten neer; let op loopruimte naast bed en tafel en op deuren die nog open moeten kunnen. Groepjes zoals leeshoek of eethoek zijn optionele snelstarts en kunnen daarna worden losgemaakt. Sla materiaal/kleurnaam apart op naast het vaste onderdeel-ID, plaatsing en draairichting; een nieuwe kleur verandert geen model, voorraad, botsing of eerder opgeslagen inrichting. Open een oud huis zonder kleurkeuzes met zijn originele materialen.

**Eerste speelproef.** Richt één woonkamer in met bank, tafel, lamp en een gordijn. Gebruik dezelfde meubels voor twee duidelijk verschillende sferen: bijvoorbeeld warm met terracotta en hout, of rustig met salie en nachtblauw. Verf één muur apart, draai de bank en loop van de deur naar de tafel zonder door meubels heen te gaan. Herlaad: inrichting, kleuren en doorgangen moeten gelijk blijven. Test ook op smal scherm: kan een kind zonder uitleg een kleur vinden, proberen en herstellen?

### Vloeren, wanden en behang

- **Vloeren:** begin met eiken planken, visgraatparket, gebakken tegels, beton en tapijt. Later: patroon- en mozaïektegels, natuursteen en een houten vlonder die aansluit op de veranda. Leg per kamer in één keer of plaats afzonderlijke tegels bij de voordeur. Draai planken of het tegelpatroon 90° waar dat zichtbaar verschil maakt.
- **Wanden:** begin met effen verf, bloemen- en strepenbehang, baksteen en een houten lambrisering. Voeg later houten panelen, pleisterwerk en badkamertegels toe. Kies eenvoudig **één wand** of **hele kamer**. De binnenkant is apart af te werken van de buitengevel. Behang gaat netjes door over aansluitende panelen, maar nooit over ramen of deuren.
- **Proef:** leg eiken planken in de woonkamer en tegels in de keuken, met een nette overgang bij de deur. Behang één wand met een doorlopend patroon en laat de andere muren effen. Bekijk het ook vanuit rondloopstand, maak één wijziging ongedaan en controleer na herladen dat de afwerking, meubels en doorgangen intact zijn. Basisstijlen zijn vrij beschikbaar. Bewaar afwerkingskeuzes los van de bouwdelen, zodat opnieuw schilderen de constructie niet verandert.

### Grafische kwaliteitslat voor meubels

De meubels moeten er van dichtbij uitzien als herkenbare echte meubels, niet als gladde, hoekige vervangers. Bouw eerst drie referentiestukken in Blender: **stoffen bank** met afgeronde kussens, lichte inzakkingen, stiknaden en zichtbare stofweving; **eiken tafel** met afgeronde randen, geloofwaardige houtnerf en echte pootverbindingen; **staande lamp** met kap, fijne materiaalovergang, kabel en licht dat logisch valt. Bouw details die het silhouet bepalen als geometrie. Gebruik schaalvaste structuren voor kleinere details. Kleuren wisselen de stof, verf of afwerking, zonder naden, houtnerf of ruwe/gladde materiaaleigenschappen weg te poetsen.

Bewaar de bewerkbare Blender-master en gebruik afgeleide spelmodellen: dicht bij de camera blijft het relevante detail zichtbaar, verder weg volstaat een lichtere weergave. Controleer het meubel in het spel, niet alleen in een Blender-render: op ooghoogte, schuin, in daglicht en bij lamplicht, in twee kleuren en op telefoonformaat. Let op zwevende poten, kussens die door elkaar steken, verkeerde schaal, te glimmende stof en afgesneden details. Keur pas extra sets goed als de drie referentiestukken er overtuigend uitzien én een ingerichte kamer vlot blijft draaien in de geteste browser. Leg beeld en testbeperkingen vast.
