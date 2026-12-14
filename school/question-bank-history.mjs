import {lines,maker,choiceTable} from './question-bank-common.mjs';
const q=maker('hist','Geschiedenis','wall');
// Zelfgeschreven lesvragen bij de periodevensters van de Canon van Nederland.
// De situaties over bronnen zijn denkvoorbeelden, niet historische citaten.
const milestones=lines(`
karel|Karel de Grote wordt tot keizer gekroond|800
voc|Oprichting van de VOC|1602
beemster|De Beemster valt droog|1612
kist|Hugo de Groot ontsnapt uit Slot Loevestein|1621
nachtwacht|De Nachtwacht wordt voltooid|1642
eisinga|Het planetarium van Eise Eisinga is af|1781
koning|Willem I wordt koning|1815
spoor|De eerste Nederlandse spoorlijn opent|1839
grondwet|Grote grondwetsherziening in Nederland|1848
havelaar|Max Havelaar verschijnt|1860
slavernij|Wettelijk einde slavernij in Suriname en Caribische koloniën|1863
kiesrecht|Vrouwen krijgen actief kiesrecht in Nederland|1919
dekom|Wij slaven van Suriname verschijnt|1934
indonesie|Indonesië roept de onafhankelijkheid uit|1945
watersnood|De Watersnoodramp treft Nederland|1953
gas|Ontdekking van het aardgasveld bij Slochteren|1959
suriname|Suriname wordt onafhankelijk|1975
`).map(([id,event,date])=>({id,event,year:Number(date)}));
const dateById=new Map(milestones.map(v=>[v.id,v]));
export function historyQuestions(){
 const intro=choiceTable(q,1,'recognize',`
hunebed|Wat was een hunebed oorspronkelijk?|Een graf van grote stenen|Een Romeins badhuis|Een stoomgemaal|Hunebedden zijn stenen grafkamers uit de prehistorie.
archeoloog|Wie onderzoekt oude spullen in de bodem om iets te leren over vroeger?|Een archeoloog|Een treinmachinist|Een postbode|Een archeoloog bestudeert voorwerpen en sporen uit het verleden.
limes|Hoe heette de Romeinse grenszone langs de Rijn?|De limes|De Beemster|De Afsluitdijk|De Romeinse grenszone liep onder meer langs de Rijn.
weg|Waarom legden Romeinen verharde wegen aan?|Om te kunnen reizen en goederen te vervoeren|Om tv-kabels te leggen|Om op de rijbaan tarwe te zaaien|Wegen hielpen bij reizen, handel en bestuur.
willibrord|Welke godsdienst verspreidde Willibrord in onze streken?|Het christendom|Het hindoeïsme|Het boeddhisme|Willibrord reisde als christelijke missionaris.
karel|Welke titel kreeg Karel de Grote in het jaar 800?|Keizer|Burgemeester|Machinist|Karel werd in 800 tot keizer gekroond.
klooster|Wat deden sommige monniken voordat boeken eenvoudig gedrukt konden worden?|Boeken met de hand overschrijven|Boeken met een kopieermachine maken|Radio-uitzendingen opnemen|Kopiisten maakten met de hand nieuwe exemplaren.
hebban|Waarom is ‘Hebban olla vogala’ bekend?|Het is een vroege geschreven tekst in het Nederlands.|Het is een eerste spoorboekje.|Het is een middeleeuwse munt.|De woorden zijn een bekend voorbeeld van vroeg Nederlands in een handschrift.
hanze|Wat was de Hanze?|Een netwerk van handelssteden en kooplieden|Een groep fabrieksschoorstenen|Een vloot van onderzeeërs|Kooplieden en steden werkten samen om handel te drijven.
kogge|Waar gebruikten kooplieden een kogge vaak voor?|Vracht over water vervoeren|Polders droogmaken|Treinen aan elkaar koppelen|Een kogge is een type middeleeuws schip.
bosch|Waar stond Jheronimus Bosch om bekend?|Schilderijen met bijzondere figuren|Een reis naar de maan|De eerste Nederlandse roman op internet|Bosch was een schilder met herkenbare fantasiefiguren.
erasmus|Wie schreef Lof der Zotheid?|Erasmus|Rembrandt|Eise Eisinga|Erasmus was een geleerde en schrijver.
boekdruk|Wat gebeurde door verspreiding van de boekdrukkunst?|Boeken konden in grotere aantallen worden gemaakt.|Iedereen stopte met lezen.|Alle boeken werden handgeschreven.|Met losse letters kon een drukker meerdere afdrukken maken.
karel-v|Welke Karel regeerde over de Nederlanden in de zestiende eeuw?|Karel V|Karel de Grote|Prins Charles|Karel V bestuurde de Nederlanden in de zestiende eeuw.
oranje|Bij welke opstand speelde Willem van Oranje een grote rol?|De Nederlandse Opstand|De Franse Revolutie|De bouw van het eerste station|Hij was een leider van de opstand tegen de Spaanse koning.
republiek|Wat betekent ‘republiek’ voor het staatshoofd?|Het is geen erfelijke koning of koningin.|Het is altijd een spoorweg.|Het moet een erfelijke koning zijn.|Een republiek heeft geen erfelijke monarch als staatshoofd.
voc|Waarvoor stonden de letters VOC?|Verenigde Oost-Indische Compagnie|Volle Overdekte Clubhuizen|Verenigde Onderhouds Centrale|De VOC was een handelsmaatschappij met veel macht in gebieden in Azië.
beemster|Hoe ontstond de Beemsterpolder?|Een meer werd met molens drooggemalen.|Een berg werd afgegraven tot aan het strand.|Bij een rivier werd een stoomtrein neergezet.|De Beemster was een meer en werd door droogmalen land.
grachten|Waarom werden de Amsterdamse grachten uitgebreid in de zeventiende eeuw?|De stad groeide en had meer ruimte nodig.|De eerste vliegtuigen moesten landen.|Er moesten racefietsen op varen.|De grachten hoorden bij de aanleg van nieuwe stadsbuurten.
nachtwacht|Wie schilderde De Nachtwacht?|Rembrandt van Rijn|Vincent van Gogh|Piet Mondriaan|Rembrandt schilderde het groepsportret dat als De Nachtwacht bekendstaat.
kist|Wie ontsnapte uit Slot Loevestein in een boekenkist?|Hugo de Groot|Willem Drees|Vincent van Gogh|Hugo de Groot ontkwam met hulp van mensen die bij hem waren.
atlas|Waarvoor gebruikten mensen een atlas vóór digitale kaarten?|Om kaarten van gebieden te raadplegen|Om een vaas te bakken|Om muziek op te nemen|Een gedrukte atlas verzamelt kaarten in een boek.
huygens|Met welk uurwerk werd Christiaan Huygens bekend?|Een slingeruurwerk|Een digitaal polshorloge|Een waterpas|Een slinger beweegt regelmatig en kan een uurwerk regelen.
schurman|Welke keuze past bij Anna Maria van Schurman?|Ze volgde lessen aan de Universiteit Utrecht.|Ze was machinist op de eerste spoorlijn.|Ze bouwde het eerste Waddeneiland.|Zij volgde als vrouw in de zeventiende eeuw universitair onderwijs.
spinoza|Wat was Spinoza?|Filosoof|Luchtverkeersleider|Treinreiziger|Spinoza schreef filosofisch werk over onder meer mens, natuur en vrijheid.
eisinga|Wat bouwde Eise Eisinga in zijn huis in Franeker?|Een bewegend planetarium|Een ondergrondse trein|Een grote watermolen|Het mechanische model laat zien hoe planeten om de zon bewegen.
patriotten| Waarvoor kwamen de patriotten eind achttiende eeuw onder meer op?|Meer invloed van burgers op het bestuur|Een verbod op papier|Een eigen koning voor elk dorp|Patriotten wilden dat burgers meer invloed kregen.
napoleon|Welk rijk bestuurde Napoleon als keizer?|Het Franse Keizerrijk|Het Romeinse Rijk in de oudheid|De Republiek der Zeven Verenigde Nederlanden|Napoleon was keizer van Frankrijk.
koning|Wie werd in 1815 de eerste koning van het Koninkrijk der Nederlanden?|Willem I|Willem van Oranje|Willem-Alexander|Willem I regeerde vanaf 1815 als koning.
spoor|Tussen welke steden liep de eerste Nederlandse spoorlijn in 1839?|Amsterdam en Haarlem|Delft en Groningen|Utrecht en Maastricht|De eerste treinverbinding liep van Amsterdam naar Haarlem.
grondwet|Wat legt een grondwet onder meer vast?|De basisregels over bestuur en rechten|De prijzen in een winkel|Het dagschema van alle treinen|Een grondwet beschrijft de basis van de staat en rechten.
slavernij|Wat betekent de afschaffing van slavernij?|Slavernij wordt volgens de wet beëindigd.|Je gaat van de ene klas naar de volgende.|De overheid koopt meer peper.|Afschaffing betekent wettelijk beëindigen. In Suriname moesten veel vrijgemaakte mensen daarna nog jaren onder staatstoezicht werken.
multatuli|Wie schreef Max Havelaar onder de naam Multatuli?|Eduard Douwes Dekker|Rembrandt van Rijn|Erasmus|Multatuli was de schrijversnaam van Eduard Douwes Dekker.
zonnebloemen|Welke schilder is beroemd om werken met zonnebloemen?|Vincent van Gogh|Rembrandt van Rijn|Pieter Bruegel de Oude|Van Gogh schilderde een bekende reeks zonnebloemen.
aletta|Waarvoor zette Aletta Jacobs zich in?|Onderwijs en kiesrecht voor vrouwen|De aanleg van Romeinse wegen|Een sneller stoomschip voor de Hanze|Ze was arts en kwam op voor gelijke kansen en stemrecht.
kiesrecht|Wat betekent actief kiesrecht?|Het recht om te stemmen bij verkiezingen|Het recht om bij het station iets gratis te kopen|Het recht om alleen met de bus te gaan|Wie actief kiesrecht heeft, mag bij de betreffende verkiezing stemmen.
mondriaan|Welk kenmerk past bij bekend abstract werk van Piet Mondriaan?|Rechte lijnen en duidelijke kleurvlakken|Een atlas met kaarten|Een parade van stoomtreinen|In deze composities zie je rechte lijnen en kleurvlakken.
anton|Wie schreef Wij slaven van Suriname?|Anton de Kom|Eise Eisinga|Hugo de Groot|Anton de Kom beschreef de geschiedenis en gevolgen van koloniale uitbuiting vanuit Surinaams perspectief.
anne|Wat schreef Anne Frank toen zij zat ondergedoken?|Een dagboek|Een spoorboekje|Een nieuw grondwetsboek|Anne schreef in haar dagboek over het leven tijdens de oorlog.
verzet|Wat betekent ‘verzet’ als het over een bezetting gaat?|Niet meewerken en proberen tegen te werken|Verderop gaan wonen en niets doen|Een nieuw perron bouwen|Mensen in het verzet hielpen om een bezetter tegen te werken.
delta|Waarom zijn in Nederland de Deltawerken gebouwd?|Om het land beter tegen hoog zeewater te beschermen|Om vracht alleen per vliegtuig te vervoeren|Om een groter planetarium te bouwen|Na de Watersnoodramp werd de bescherming tegen hoog zee- en rivierwater verbeterd.
drees|Met welke basisvoorziening voor ouderen is Willem Drees verbonden?|Een ouderdomsuitkering|Een toegangskaart voor de bioscoop|Een nieuwe Romeinse munt|Maatregelen onder Drees vormden de basis voor inkomen op oudere leeftijd.
annie|Welke schrijfster bedacht Jip en Janneke?|Annie M.G. Schmidt|Anne Frank|Aletta Jacobs|Annie M.G. Schmidt schreef veel verhalen, ook over Jip en Janneke.
indonesie|Welk gebied riep in 1945 de onafhankelijkheid uit na de Japanse bezetting?|Indonesië|Denemarken|IJsland|Indonesië riep de onafhankelijkheid uit in 1945; in 1949 droeg Nederland de soevereiniteit over.
suriname|Welk land werd in 1975 onafhankelijk van Nederland?|Suriname|Noorwegen|Zwitserland|Suriname werd in 1975 een onafhankelijke staat.
eu|Wat doen landen in de Europese Unie samen?|Op verschillende terreinen afspraken maken|Elkaars talen verbieden|Ieder spoorwegstation dezelfde naam geven|De EU is een samenwerking van Europese landen.
gas|Wat werd in 1959 in Groningen ontdekt bij Slochteren?|Een groot aardgasveld|De eerste Romeinse zwaardfabriek|Een oud vulkaaneiland|Bij Slochteren werd een groot gasveld gevonden.
tv|Wat veranderde voor gezinnen met televisie in huis?|Ze konden thuis uitzendingen met bewegend beeld en geluid ontvangen.|Ze moesten nieuws alleen nog op papier lezen.|Ze konden geen films meer bekijken.|Met televisie kwamen uitzendingen met beeld en geluid thuis binnen.
 `);
 const centuries=milestones.slice(0,13).map(({id,event,year})=>{
  const n=Math.ceil(year/100);
  return q.choice(`eeuw-${id}`,2,'apply',`Tijdlijnkaart: ${event} (${year}). Welke eeuw is dat?`,`${n}e eeuw`,[`${n-1}e eeuw`,`${n+1}e eeuw`],`De ${n}e eeuw loopt van ${(n-1)*100+1} tot en met ${n*100}.`, 'Een eeuw eindigt bij een jaar dat op 00 eindigt.',{station:'maproom'});
 });
 const sets=lines(`
Macht door de eeuwen|karel|voc|koning
Water en laagland|beemster|spoor|watersnood
Boeken en bestuur|kist|grondwet|havelaar
Kaart van de zeventiende eeuw|voc|beemster|nachtwacht
Van penseel naar techniek|nachtwacht|eisinga|gas
Verre reizen en reizen over land|voc|spoor|indonesie
Op weg naar andere wetten|koning|grondwet|slavernij
Veranderende rechten|slavernij|kiesrecht|suriname
Van planetarium naar aardgas|eisinga|spoor|gas
Boeken vertellen|havelaar|dekom|suriname
Gebeurtenissen na 1900|dekom|indonesie|watersnood
Naar moderne energie|beemster|eisinga|gas
Op andere voeten|karel|spoor|kiesrecht
Van opstand naar nieuwe regels|kist|koning|grondwet
19e eeuw in een notendop|spoor|grondwet|havelaar
Langs drie vensters|nachtwacht|slavernij|dekom
 `).map(([label,...ids])=>{
  const ordered=ids.map(id=>dateById.get(id)).sort((a,b)=>a.year-b.year);
  const items=ordered.map(({year,event})=>`${year} · ${event}`);
  return q.order(`tijd-${label}`,2,'apply',`Tijdlijn ‘${label}’: zet de kaartjes van vroeg naar laat.`,items,`De juiste volgorde van de jaartallen is ${ordered.map(x=>x.year).join(' → ')}.`,'Vergelijk eerst de jaartallen.',{station:'maproom'});
 });
 const source=choiceTable(q,2,'apply',`
lokaal|Welke bron toont het best hoe dit specifieke klaslokaal in 1900 was ingericht?|Een foto van dat lokaal uit 1900|Een kaart van Rome|Een modern fantasieverhaal|De foto kan de inrichting van het lokaal rechtstreeks laten zien.
dienst|Waar vind je of er in 1910 op een specifieke dag een trein stond gepland?|In het toenmalige spoorboekje|Op de website van een modeltreinenwinkel|In een gedicht over een station|Een spoorboekje toont de geplande ritten en tijden.
dagboek|Waar lees je hoe iemand in zijn dagboek over een gebeurtenis dacht?|Op de eigen dagboekpagina|In een modern schoolrooster|Op een postzegel zonder afbeelding|Een dagboek kan het eigen perspectief tonen.
brief|Wat is de beste plek om te zien wat een inwoner in 1850 aan de gemeente vroeg?|De bewaarde brief van die inwoner|Een foto van de huidige burgemeester|Een moderne satellietkaart|De brief kan het verzoek precies noemen.
gracht|Wat helpt het best om te zien of een gracht vroeger doorliep?|Een stadsplattegrond uit de bedoelde periode|Een recept uit dezelfde tijd|Een hedendaagse buskaart|De plattegrond kan de vroegere loop weergeven.
munt|Welke bron laat het portret op een oude munt zien?|De munt zelf|Het geluidsniveau in een fabriek|Een raam van de kerk|Je kunt het portret op de munt direct bekijken.
zetel|Wat gebruik je bij de vraag hoeveel zetels iedere partij bij een bepaalde verkiezing kreeg?|De officiële uitslag|Een toneelstuk over een dorp|Een gevelsteen van het stadhuis|De uitslag toont de verdeling van zetels.
kaart-maker|Welke bron laat het best zien wie een kaart tekende en wanneer?|De gesigneerde en gedateerde kaart|Een tweede kaart zonder naam|Een modern liedje over de straat|Naam en datum verbinden de kaart met de maker.
bouwtijd|Wat helpt uit te zoeken waarom een oude brug werd vervangen?|Een besluit van de gemeente met de reden|Een foto van een andere brug|Een nieuw woordenboek|In het besluit kan de aanleiding zijn beschreven.
kleding|Welke bron geeft de meest directe informatie over een bewaard kledingstuk?|Het kledingstuk zelf|Een zwart-witfoto zonder beschrijving|Een hedendaags modeblad|Onderzoek het kledingstuk zelf, inclusief eventuele verkleuring.
schoolreglement|Wat kan vertellen hoe laat een school in 1880 officieel begon?|Het toenmalige schoolreglement|De tekst van een liedje|Een aquarel van een weiland|Een schoolreglement kan de officiële begintijd vermelden.
paklijst|Met welke bron kun je nagaan welke spullen iemand gepland had om mee te nemen op reis?|De paklijst van die reis|Een landkaart van een ander werelddeel|Een foto van een onbekende schuur|De paklijst vermeldt wat mee moest.
 `);
 const timeDetect=milestones.map(({id,event,year},i)=>{
  const before=year-7-(i%11),after=year+4+(i%17);
  return q.choice(`ooggetuige-${id}`,3,'reason',`‘${event}’ staat op een kaart met jaar ${year}. Welke getuige kon in dat jaar al geboren zijn?`,`Iemand geboren in ${before}`,[`Iemand geboren in ${after}`,`Iemand geboren in ${after+11}`],`Wie in ${before} is geboren, leefde in ${year} al. Of die persoon er echt bij was, weet je niet.`,'Vergelijk de geboortejaren met het jaar van de gebeurtenis.',{station:'maproom'});
 });
 const cases=choiceTable(q,3,'reason',`
foto-kleren|Op één foto uit 1910 draagt iedereen op het plein nette kleren. Wat mag je daaruit afleiden?|Op die foto waren de mensen zo gekleed.|Iedereen was toen altijd zo gekleed.|Er woonden geen kinderen in de stad.|Een momentopname laat niet ieders dagelijkse kleding zien.
vondst-vis|In een oude afvalkuil liggen veel visgraten. Wat kun je voorzichtig zeggen?|Vis was waarschijnlijk aanwezig op die plek.|Iedereen at elke dag alleen vis.|Alle mensen waren vissers.|De resten zijn een aanwijzing, geen bewijs voor iedere maaltijd.
winkelbord|Een oude winkel draagt een bord ‘Brood’. Wat weet je uit die bron?|Brood werd daar aangeboden of aangekondigd.|Het brood was het lekkerste van de stad.|Iedereen kocht daar dagelijks.|Het bord toont een aanbod, niet de mening van klanten.
brug-datum|Op een kaart uit 1700 staat geen brug. Op een kaart uit 1750 wel. Wat is een redelijke vervolgstap?|Zoek bouwdocumenten om het precieze jaar te vinden.|Kies zonder bewijs het jaar 1701.|Zeg dat in 1700 geen water bestond.|Twee kaarten leveren niet vanzelf een precieze bouwdatum.
bodem-laag|Bij een opgraving liggen bakstenen en potscherven. Wat helpt te bepalen wat ouder is?|De laag en vindplaats van elke vondst noteren|Alles meteen in dezelfde emmer doen|Afgaan op het grootste voorwerp|De plek in de bodem kan helpen begrijpen in welke tijd iets terechtkwam.
lof-lied|Een loflied uit de tijd van een koning noemt hem geweldig. Hoe controleer je of meer mensen zo dachten?|Lees ook bronnen van mensen met andere meningen.|Lees het lied nog een keer en kies altijd voor de dichter.|Neem alle lof letterlijk als feit.|Een loflied vertegenwoordigt niet meteen iedereen.
twee-kranten|Twee kranten noemen een ander aantal bezoekers van hetzelfde oude feest. Wat is verstandig?|Kijken waar elk aantal vandaan komt en of er meer bronnen zijn.|Altijd de kleinste krant geloven.|Het grootste getal automatisch kiezen.|Verschillende telmethoden en belangen kunnen verschil geven.
school-herinnering|Oma vertelt dat er vroeger een school bij de brug stond. Waarmee kun je die herinnering controleren?|Een kaart of bouwdossier uit die tijd|Een moderne weersverwachting|Een schoolboek over ruimtevaart|Kaart en dossier kunnen een plek en periode bevestigen.
handelaar-brief|Een handelaar schrijft dat zijn waren beter zijn dan die bij een andere kraam. Waarom kan dat gekleurd zijn?|Hij wil zijn eigen waren verkopen.|De datum ontbreekt altijd in oude brieven.|Handelaren konden niet schrijven.|Een bron kan een commercieel doel hebben.
straat-autos|Op een foto uit 1950 zie je auto's. Wat weet je zeker?|Op die foto zijn auto's zichtbaar.|In elk huis woonde een autobezitter.|In 1950 reed niemand meer op de fiets.|Een foto toont een geselecteerd moment en een gekozen plek.
molen-verplaatst|Een molenkaartje vermeldt ‘verplaatst in 1920’. Een eerdere kaart toont hem elders. Wat stelt dat voor?|Het kan verklaren waarom de molen op verschillende plekken staat.|Het bewijst dat alle molens verplaatst zijn.|Het zegt dat op die plek nog nooit is gemalen.|De huidige plek hoeft niet dezelfde te zijn als op de oude kaart.
dagboek-maaltijd|Een kind schrijft over het eten aan tafel. Welke vraag kun je met dat dagboekfragment alleen niet goed beantwoorden?|Wat andere gezinnen die dag aten|Welk eten dit kind noemt|Welke woorden de schrijver op dat moment opschreef|Het dagboek vertelt over het eigen gezin, niet over iedere tafel in de stad.
haven-schilderij|Een oud schilderij toont een haven vol schepen. Waar moet je rekening mee houden?|De schilder kan de werkelijkheid anders hebben weergegeven.|Het is precies dezelfde soort registratie als een meterstand.|De schilder was zeker bij elke reis aanwezig.|Kunst kan informatie geven maar ook keuzes of fantasie bevatten.
hout-gaten|Een stuk oud hout heeft twee gaten. Iemand zegt: ‘Dat was beslist een kinderstoel.’ Waarom is dat te sterk?|Gaten alleen vertellen niet precies wat het voorwerp was.|Hout heeft nooit gaten.|Alle oude spullen waren kinderstoelen.|Voor zo’n conclusie is meer nodig, bijvoorbeeld de vorm en de vindplaats.
gevelsteen|De tekst ‘1820’ staat in een gevelsteen. Waarmee controleer je of het hele huis toen is gebouwd?|Bouwgegevens en oudere kaarten van hetzelfde pand|Alleen het huisnummer van de buren|De huidige prijs van een brood|Een gevelsteen kan ook later zijn verplaatst of vervangen.
twee-talen|Dezelfde haven staat met verschillende namen op kaarten uit twee talen. Wat controleer je eerst?|De ligging van de plek op beide kaarten|De kaart met de langste naam krijgt altijd gelijk.|Een haven kan nooit twee namen hebben.|Steden kunnen in verschillende talen een andere naam hebben.
twee-getuigen|Je interviewt twee mensen over hun oude wijk. Wat doe je als de herinneringen verschillen?|Noteer beide versies en zoek aanvullend bewijs.|Verwijder beide verhalen.|Verander beide versies zodat ze gelijk zijn.|Verschillende herinneringen kunnen helpen nieuwe bronnen te zoeken.
postkaart-brug|Een postkaart toont een open brug, zonder jaartal. Wanneer was die brug precies open?|Dat weet je niet met alleen deze kaart.|Altijd op woensdag.|Precies toen de huidige brug werd gebouwd.|Zonder datum geeft dit beeld geen exacte tijd.
polder-gevolg|Een dorp krijgt na droogmalen van een meer veel nieuw land. Wat kan een direct gevolg zijn?|Er is ruimte voor akkers op de vrijgekomen bodem.|Alle rivieren stromen omhoog.|Er ontstaan vanzelf spoorrails.|Op drooggevallen grond kan, als de bodem geschikt is, land worden gebruikt.
druk-gevolg|Een drukker maakt honderd kopieën van een blad. Wat verandert er ten opzichte van één handgeschreven blad?|Dezelfde tekst bereikt makkelijker meerdere lezers.|Elke kopie heeft automatisch een andere auteur.|Er kunnen geen woorden meer op papier.|Meer exemplaren kunnen op verschillende plekken gelezen worden.
trein-gevolg|Op de nieuwe spoorlijn gaat een rit sneller dan de koets op dezelfde route. Wat levert dit direct op?|Mensen en goederen komen sneller aan.|Mensen stoppen meteen overal met lopen.|Goederen kunnen alleen over zee reizen.|De trein vermindert de reistijd op die route, niet op elke route.
kade-gevolg|Nieuwe Amsterdamse grachten krijgen kades. Wat is voor handelaren een direct voordeel?|Handelsschepen kunnen bij meer plekken lossen.|Alle gebouwen worden vanzelf hoger.|Er zijn voortaan geen wegen nodig.|Een kade is een plek om goederen tussen schip en wal te verplaatsen.
stem-gevolg|Vrouwen krijgen actief kiesrecht. Wat betekent dat voor een vrouw die ook aan de overige kiesvoorwaarden voldoet?|Ze mag bij verkiezingen zelf stemmen.|Ze moet stemmen voor alle buren.|Ze kan geen kandidaat meer zijn.|Actief kiesrecht is het recht om een stem uit te brengen.
water-gevolg|Na de Watersnoodramp komen er nieuwe dammen en stormvloedkeringen. Wat is het doel?|Een stormvloed minder snel het land laten overstromen.|Alle neerslag boven Nederland tegenhouden.|Ervoor zorgen dat de zee zoet wordt.|Deze bouwwerken beperken het risico door hoog zeewater.
archief-gevolg|Een archief verzamelt oude brieven en laat mensen die raadplegen. Wat levert dit op?|Onderzoekers kunnen oude berichten vergelijken.|De brieven veranderen van inhoud.|De oorspronkelijke ontvangers leven weer.|Bronnen bewaren maakt later onderzoek mogelijk.
hanze-gevolg|Twee middeleeuwse steden spreken af elkaars koopvaarders te helpen. Wat kan dat voor de handel doen?|Handelaren kunnen met minder gedoe op beide plekken zakendoen.|Alle schepen krijgen gratis nieuwe zeilen.|Handelaren hoeven nooit meer een prijs af te spreken.|Samenwerking kan het reizen en handelen makkelijker maken.
kaart-gevolg|Een tentoonstelling zet een oude kaart naast een nieuwe kaart van dezelfde straat. Wat kun je direct doen?|Zichtbare veranderingen in het stratenplan vergelijken.|Bewijzen wat iedere bewoner dacht.|Het exacte weer ontdekken van beide jaren.|De kaarten tonen hoe de straten op verschillende momenten zijn getekend.
verf-gevolg|Een restaurator kan onder vernis een tweede verflaag zien. Welke vraag wordt daardoor mogelijk?|Of de schilder later iets aan het werk veranderde|Hoeveel sterren er buiten stonden|Wat de buurman vandaag koopt|Lagen kunnen laten zien wat eerder of later is geschilderd.
besluit-gevolg|Een oude bron vertelt wie een besluit mocht nemen maar noemt de uitkomst niet. Wat heb je aanvullend nodig?|Een bron waarin het uiteindelijke besluit staat|Nog een plaatje van de buitengevel|De radio van de buren|Een bron over bevoegdheid vertelt niet wat werkelijk besloten is.
bouw-redenering|Een school uit 1900 heeft een grote centrale kachel. Wat ondersteunt dat er vroeger geen radiatoren in die klas waren?|Oude inventarislijsten en foto's van dezelfde klas|Eén foto van een moderne school|De kachel van een ander gebouw|Combineer bronnen die over dezelfde plek en tijd gaan.
oorsprong-object|Een Romeinse munt wordt bij een middeleeuws huis gevonden. Wat is een zorgvuldige conclusie?|De ouderdom van de munt is niet automatisch het bouwjaar van het huis.|Elk huis met zo'n munt is Romeins.|De munt bewijst dat het huis een winkel was.|Munten kunnen worden meegenomen of later in de bodem terechtkomen.
 `);
 return [...intro,...centuries,...sets,...source,...timeDetect,...cases];
}
