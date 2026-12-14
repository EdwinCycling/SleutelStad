import {lines,maker,choiceTable} from './question-bank-common.mjs';
const q=maker('taal','Taal','pc');
export function languageQuestions(){
 const plurals=lines(`
muis|muizen|De s verandert hier in een z.
vos|vossen|De s verdubbelt voor -en.
brief|brieven|De f verandert in een v.
schip|schepen|Hier verandert de klinker ook.
glas|glazen|De schrijfwijze verandert in glazen.
weg|wegen|Schrijf één e in de open lettergreep we-.
raam|ramen|Schrijf één a in de open lettergreep ra-.
bal|ballen|De l verdubbelt na de korte a.
bus|bussen|De s verdubbelt na de korte u.
kat|katten|De t verdubbelt na de korte a.
stof|stoffen|De f verdubbelt in dit meervoud.
foto|foto’s, foto's|Schrijf een apostrof voor de meervouds-s.
kind|kinderen|Dit meervoud eindigt op -eren.
ei|eieren|Dit meervoud eindigt op -eren.
 `).map(([one,many,why])=>q.short(`meer-${one}`,1,'apply',`Schrijf het meervoud van ‘${one}’.`,many.split(', ').map(x=>x.trim()),`Het meervoud van ${one} is ${many.split(',')[0]}. ${why}`,'Denk aan de vorm met ‘twee’ ervoor.'));
 const spelling=choiceTable(q,1,'recognize',`
bieb-spel|Hoe spel je de plek waar je boeken leent?|bibliotheek|biblioteek|biebliotheek|De juiste spelling is bibliotheek.
apotheek-spel|Hoe spel je het woord voor de plek waar je medicijnen haalt?|apotheek|apoteek|appotheek|De juiste vorm is apotheek.
station-spel|Welk bord heeft het juiste woord voor de plek waar de trein stopt?|station|stasjion|staatsion|Je schrijft station.
straat-spel|Welke spelling past in ‘We lopen door de …’?|straat|strat|schtraat|Je schrijft straat met aa.
regen-spel|Welke spelling past in ‘Door de … wordt het plein nat’?|regen|reegen|reggen|Je schrijft één e in de eerste, open lettergreep.
fiets-spel|Hoe spel je het voorwerp met twee wielen en trappers?|fiets|fietsj|fietz|Je schrijft fiets met s.
koelkast-spel|Welke spelling hoort bij ‘De melk staat in de …’?|koelkast|koel kast|koellkast|Koelkast is één samengesteld woord.
bladeren-spel|Wat is in ‘In de herfst vallen de …’ goed gespeld?|bladeren|blaaderen|bladderen|Je schrijft één a in de open lettergreep bla-.
pauze-spel|Welke spelling hoort bij ‘Na de les hebben we …’?|pauze|pouze|pauzze|Pauze schrijf je met au en één z.
spreekbeurt-spel|Welk woord staat goed gespeld op het rooster?|spreekbeurt|sprekbeurt|spreek beurt|Spreekbeurt schrijf je aan elkaar.
 `);
 const antonyms=lines(`
top|bodem|de top en de bodem van een pot
stil|luid|een heel stille of juist luide bel
leeg|vol|een lege of een volle beker
voor|achter|voor of achter het hek
zacht|hard|zachte of harde klei
vroeg|laat|een vroege of late bus
open|dicht|een open of dichte deur
dik|dun|een dik of dun stapeltje papier
 `).map(([word,right,example])=>q.short(`tegen-${word}`,1,'recognize',`Vul het tegengestelde woord aan: ${word} ↔ …`,right,`Hier zijn ${word} en ${right} tegenstellingen.`,`Denk aan ${example}.`,{station:'home'}));
 const punctuation=lines(`
vraag-bus|Hoe laat komt de bus|?|Deze zin stelt een vraag.
zin-aankomst|Ik ben weer thuis|.|Een mededeling eindigt meestal met een punt.
vraag-kleur|Welke kleur heeft de deur|?|Je vraagt iemand iets.
oproep-gevaar|Pas op|!|Een waarschuwing die je uitroept krijgt vaak een uitroepteken.
vraag-schuur|Waar is de schuur|?|Deze woorden vormen een vraag.
zin-huiswerk|De groep maakt huiswerk|.|Dit is een gewone mededeling.
uitroep-hoera|Hoera, we hebben gewonnen|!|Een enthousiaste uitroep kan eindigen met een uitroepteken.
vraag-slot|Mag ik de sleutel lenen|?|Een verzoek in vraagvorm eindigt met een vraagteken.
 `).map(([id,line,right,why])=>q.choice(id,1,'apply',`Schrijf met ${right==='!'?'een uitroep':right==='?'?'een vraag':'een rustige mededeling'}: ‘${line}’. Welk eindteken past het best?`,right,['?','.','!'].filter(x=>x!==right),why,'Lees de zin hardop in je hoofd.',{station:'wall'}));
 const join=lines(`
zonnebloem|zon en bloem|zonnebloem|De samenstelling bevat -ne-.
buskaart|bus en kaart|buskaart|Schrijf de delen direct achter elkaar.
regenjas|regen en jas|regenjas|Je schrijft regenjas als één woord.
dorpsplein|dorp en plein|dorpsplein|In dorpsplein staat een tussen-s.
boekenkast|boek en kast|boekenkast|Je schrijft boekenkast met -en-.
broodtrommel|brood en trommel|broodtrommel|De d blijft staan in brood.
paardenstal|paard en stal|paardenstal|In paardenstal hoor je meestal paarden als eerste deel.
paddestoel|padden en stoel|paddenstoel|Paddenstoel wordt met dubbel d en tussen-n geschreven.
voetbalveld|voetbal en veld|voetbalveld|De twee woorden vormen samen één woord.
parkbank|park en bank|parkbank|Parkbank gaat zonder spatie.
klaslokaal|klas en lokaal|klaslokaal|Schrijf de woorddelen aan elkaar.
waterfles|water en fles|waterfles|Een samenstelling schrijf je meestal aan elkaar.
 `).map(([id,pieces,right,why])=>q.short(`samen-${id}`,2,'apply',`Gebruik ${pieces} om één samengesteld woord te maken.`,right,why,'Schrijf één woord zonder spatie.',{station:'home'}));
 const grammar=choiceTable(q,2,'apply',`
pv-wijntje|Welk woord verandert als je ‘Wies stapt op de bus’ in het meervoud zet?|stapt|op|bus|‘Wies en Pim stappen op de bus.’ Stapt verandert in stappen.
onderwerp-regen|Wie of wat is het onderwerp van ‘Na de lunch begint de regen’?|de regen|de lunch|Na|De regen begint. De regen is het onderwerp.
bijvoeglijk-schuur|Welk woord vertelt in ‘de rode schuur’ hoe de schuur eruitziet?|rode|de|schuur|Rode beschrijft de schuur.
zelfstandig-piano|Welk woord is een zelfstandig naamwoord in ‘De piano klinkt zacht’?|piano|klinkt|zacht|Piano is de naam van een ding.
pv-boek|Welk woord is de persoonsvorm in ‘De jongen leest een boek’?|leest|jongen|boek|Met meerdere jongens wordt het ‘lezen’.
onderwerp-paarden|Wat is het onderwerp in ‘In de wei draven twee paarden’?|twee paarden|in de wei|draven|Vraag: wie draven? Twee paarden.
werkwoord-kookt|Welk woord laat zien wat de kok doet: ‘De kok kookt soep’?|kookt|kok|soep|Kookt is het werkwoord.
bijvoeglijk-pad|Welk woord past bij een bijvoeglijk naamwoord in ‘Via het kronkelige pad lopen we terug’?|kronkelige|via|lopen|Kronkelige vertelt iets over pad.
voorzetsel-bank|Welk woord zegt waar de kat zit in ‘De kat zit onder de bank’?|onder|kat|zit|Onder geeft de plaats ten opzichte van de bank aan.
onderwerp-winkel|Wat is het onderwerp in ‘Morgen opent onze winkel om tien uur’?|onze winkel|morgen|om tien uur|Vraag: wat opent? Onze winkel.
lidwoord-park|Welk lidwoord hoort bij ‘park’ in ‘We lopen door … park’?|het|de|den|Het park is de gewone vorm in deze zin.
pv-fietsen|Welk woord wordt ‘fietst’ als je ‘De kinderen fietsen naar huis’ verandert in ‘Het kind … naar huis’?|fietsen|kinderen|huis|Fietsen verandert in fietst.
zin-keuze|Welke zin heeft één duidelijke handeling en een onderwerp?|De vogel zingt op het dak.|Op het dak een vogel.|Een glimmend dak.|De vogel is het onderwerp; zingt is de handeling.
voornaamwoord-vriendin|Welk woord kan Noor vervangen in ‘Noor leest de brief’?|Zij|Daar|Gisteren|‘Zij leest de brief’ verwijst naar Noor.
 `);
 const past=lines(`
rennen|De hond … gisteren naar de deur.|rende|rent|rennen
lopen|Gisteren … de kat over het hek.|liep|loopt|lopen
schrijven|Gisteren … Noor haar naam op het kaartje.|schreef|schrijft|geschreven
maken|Vorig jaar … ik mijn eerste bouwwerk.|maakte|maak|maken
worden|Het plein … vorige week opgeknapt.|werd|wordt|worden
vinden|Ik … een uur geleden een sleutel bij de boom.|vond|vind|vinden
zien|Hij … net een kraai op het dak.|zag|ziet|zien
kiezen|Ze … gisteren allemaal voor de blauwe route.|kozen|kiezen|gekozen
kopen|We … vorig jaar een kaart van de stad.|kochten|kopen|koopt
 `).map(([id,text,right,a,b])=>q.choice(`verleden-${id}`,2,'apply',`Welke vorm past in ‘${text}’?`,right,[a,b],`De zin speelt in het verleden; hier schrijf je ‘${right}’.`,'Kijk naar het woord dat de tijd aangeeft.',{station:'wall'}));
 const alphabet=lines(`
boomwoorden|boom|boon|boor
regenwoorden|regen|regenton|regenwater
boekwoorden|boek|boekenbon|boekenkast
fietswoorden|fiets|fietsbel|fietspad
raamwoorden|raam|raad|raak
kleiwoorden|klei|klein|klep
kleurenwoorden|blauw|bleek|blond
straatwoorden|straat|strak|strand
 `).map(([id,...words])=>{const right=words.sort((a,b)=>a.localeCompare(b,'nl'));return q.order(id,2,'apply',`Zet de woorden op alfabetische volgorde: ${[...words].reverse().join(', ')}.`,right,`De juiste volgorde is ${right.join(' → ')}.`,'Zoek de eerste letter die verschilt.');});
 const reading=choiceTable(q,3,'reason',`
lezen-spoor|De bank onder het afdak is droog. De bank ernaast zit vol plassen. Welke verklaring past het best?|Een afdak hield de regen tegen.|De regen viel in de bibliotheek.|De droge bank staat onder water.|De plek onder het afdak is beschut tegen regen.
lezen-bibliotheek|Op de deur staat: ‘Vandaag dicht door onderhoud. Breng boeken naar de buitendeur met groene gleuf.’ Waar laat je je retourboek?|In de groene gleuf buiten|Op een gesloten leeszaal|Op het plein op de grond|De boodschap zegt hoe je vandaag toch iets kunt inleveren.
lezen-voetspoor|Mila zag korrels rond de kapotte zak, en op de foto liep net een duif weg. Wat weet Mila zeker?|Er lagen korrels rond de zak.|De duif maakte het gat.|Er was niemand anders in de buurt.|Je ziet de korrels; de oorzaak van het gat is alleen een vermoeden.
lezen-bus|‘Door werk aan de brug rijdt bus 4 tot het plein. Vanaf daar rijdt een vervangbus.’ Je wil verder dan het plein. Wat doe je?|Op het plein overstappen op de vervangbus.|In bus 4 blijven tot het eindpunt van vroeger.|Elke bushalte overslaan.|De mededeling noemt het plein als overstappunt.
lezen-lamp|Sam zet een lampje bij de sleutelbos zodat anderen er niet naast grijpen. Waarom zet hij het lampje daar?|Dan kunnen anderen de sleutels beter zien.|Dan worden de sleutels groter.|Dan kan de sleutelbus vertrekken.|Een lampje verlicht juist de plek van de sleutelbos.
lezen-regen|‘Tocht gaat door, tenzij het onweert.’ Het motregent zonder onweer. Wat volgt uit deze zin?|De tocht gaat volgens dit bericht door.|De tocht is beslist afgelast.|De tocht mag alleen bij zon.|‘Tenzij’ geeft de uitzondering; motregen is niet de genoemde uitzondering.
lezen-markt|‘Op woensdag markt, behalve in de vakantie.’ Het is woensdag in de schoolvakantie waar het bericht over gaat. Is er volgens dit bord markt?|Nee, dit is de uitzondering.|Ja, want iedere woensdag telt.|Alleen als je vooraan staat.|Het bord maakt een uitzondering voor de vakantie.
lezen-plaatskaart|Op je kaartje staat ‘Buitenpodium bij regen verplaatst naar de hal.’ Het regent. Waar ga je heen?|Naar de hal|Naar het buitenpodium|Naar de plek waar je het kaartje kocht|De plaats verandert bij regen naar de hal.
lezen-leenboek|‘Lever het boek uiterlijk vrijdag in.’ Het is donderdag. Wat weet je?|Je mag donderdag nog vóór de deadline inleveren.|Vrijdag is te vroeg.|Pas zaterdag mag je inleveren.|Uiterlijk betekent: het mag ook eerder.
lezen-jas|Lena zegt bij aankomst ‘Ik moet die straks nog ophangen’ en houdt een natte jas vast. Wat bedoelt ze met ‘die’?|Haar natte jas|De kapstok zelf|De regen buiten|Het voorwerp in haar handen past bij het werkwoord ophangen.
lezen-prijsbord|‘Neem één appel gratis als je brood koopt.’ Timo koopt alleen appels. Welke conclusie klopt?|Dit aanbod geldt niet voor Timo.|Alle appels zijn voor iedereen gratis.|Timo krijgt gratis brood.|Een brood kopen is de voorwaarde voor één gratis appel.
lezen-klok|‘De poort sluit om zes uur. Wie binnen is, kan nog via de uitgang naar buiten.’ Wat begrijp je na zes uur?|Je kunt niet meer naar binnen via de poort, maar wel naar buiten via de uitgang.|Je kunt nergens meer naar buiten.|De poort blijft voor iedereen open.|De tekst maakt verschil tussen entree en uitgang.
lezen-kortste|‘De wandelroute duurt normaal twintig minuten. Vandaag duurt hij langer door een omleiding.’ Wat weet je?|Vandaag duurt de wandeling meer dan twintig minuten.|De wandeling duurt vandaag exact één uur.|Er is geen route vandaag.|Het bericht zegt langer, maar noemt geen precieze tijd.
lezen-caramba|‘De lamp doet het nog, maar de klok staat stil.’ Welk woord geeft het verschil tussen de twee delen aan?|maar|de|het|‘Maar’ leidt hier een tegenstelling in.
lezen-geschenk|Welk woord maakt duidelijk dat ‘Ik denk dat de doos van jou is’ geen zekerheid uitdrukt?|denk|doos|jouw|Met ‘ik denk’ zegt de spreker dat het niet vaststaat.
 `, 'Gebruik alleen wat het verhaal je vertelt.');
 const relation=lines(`
verbinding-omdat|De leerlingen nemen een paraplu mee … het regent.|omdat|maar|voordat|De regen is de reden, dus hier past ‘omdat’.
verbinding-hoewel|Ze gaat op de fiets … het regent, want ze vindt bewegen belangrijk.|hoewel|omdat|zodra|Hoewel geeft aan dat regen haar niet tegenhoudt.
verbinding-voordat|Sla het werk op … je de computer uitzet.|voordat|nadat|omdat|Eerst opslaan, dan uitzetten: gebruik ‘voordat’.
verbinding-daarom|Het ijs is dun. … blijven de kinderen op de kant.|Daarom|Hoewel|Toch|Het dunne ijs is de reden om op de kant te blijven.
verbinding-tenzij|Morgen gaan we naar buiten, … het onweert.|tenzij|zodat|omdat|Tenzij introduceert een uitzondering.
verbinding-zodra|Wacht bij de halte. Stap in … de bus stopt.|zodra|waardoor|omdat|Zodra noemt het moment waarop je mag instappen.
verbinding-zodat|Zet een lamp bij het bord … het ook in het donker leesbaar blijft.|zodat|tenzij|hoewel|Zodat beschrijft het gewenste gevolg.
verbinding-terwijl|‘… Pim de verf mengt, roert Noor de soep.’ Het gebeurt tegelijk.|Terwijl|Nadat|Voordat|Terwijl geeft gelijktijdigheid aan.
verbinding-desondanks|De geheime route was lastig. … vond de groep de sleutel.|Desondanks|Daarom|Vervolgens|Desondanks drukt uit dat iets ondanks een moeilijkheid lukt.
werkwoord-antwoord|In ‘De leerling … nu op de vraag’ hoort tegenwoordige tijd. Welke vorm past?|antwoordt|antwoordde|geantwoord|Bij ‘de leerling’ hoort de stam antwoord plus t.
werkwoord-verhuis|In ‘Morgen … hij naar een ander huis’ hoort tegenwoordige tijd. Welke vorm past?|verhuist|verhuisd|verhuizen|Bij hij schrijf je de stam verhuis plus t.
werkwoord-word|In ‘… jij later timmerman?’ hoort de tegenwoordige tijd. Kies de juiste vorm.|Word|Wordt|Worden|Staat jij direct achter de persoonsvorm, dan vervalt de extra t.
werkwoord-verbreed|In ‘Het team … morgen de stoep’ gaat het om een plan. Kies de tegenwoordige tijd.|verbreedt|verbreed|verbreedden|De stam verbreed krijgt een t bij het team.
referentie-stukken|‘De ramen staan naast de dozen. De timmerman tilt ze op en schuift ze in de kozijnen.’ Waar verwijst ‘ze’ naar?|De ramen|De kozijnen|De timmerman|Ramen passen in kozijnen. Dat geeft de verwijzing aan.
referentie-hoofdstuk|‘Leen deze boeken. Lees daarna eerst hoofdstuk drie ervan.’ Waar verwijst ‘ervan’ naar?|De boeken|De bibliotheek|De nummerkaart|Je leest het derde hoofdstuk van de genoemde boeken.
 `).map(([id,text,right,a,b,why])=>q.choice(id,3,'apply',id.startsWith('verbinding-')?`Welk verbindingswoord past bij ‘${text}’?`:text,right,[a,b],why,'Kijk naar de betekenis en de plek van het woord.',{station:'home'}));
 const editorial=choiceTable(q,3,'reason',`
feit-eentafel|Welke zin bevat een feit dat je meteen kunt controleren?|Op tafel liggen drie kaarten.|De kaarten zijn heel knap gedrukt.|De mooiste tafel staat in school.|Je kunt het aantal kaarten tellen. ‘Heel knap’ en ‘mooiste’ zijn meningen.
feit-museum|Welk deel van ‘In het leukste museum liggen vijf botten’ is duidelijk controleerbaar?|Er liggen vijf botten.|Het is het leukste museum.|Iedereen houdt van het museum.|Het aantal botten is telbaar. ‘Leukste’ is een mening.
mening-speeltuin|Welke zin is een mening?|Dit is de leukste speeltuin van de wijk.|Er staan twee schommels.|Er is een hek om de speeltuin.|‘Leukste’ hangt af van wie je het vraagt.
context-mail|Je schrijft aan iemand die je niet kent. Welke opening maakt het doel meteen duidelijk?|Beste beheerder, kunt u mij vertellen waar de ingang is?|Hoi! Die daar is het toch?|Ik vind deuren mooi.|De eerste zin noemt de vraag waarvoor je schrijft.
context-aanwijzing|Welke route-instructie is het duidelijkst voor iemand die hier voor het eerst is?|Ga bij de fontein rechtsaf naar de rode deur.|Ga zoals altijd daarheen.|Ga naar die ene plek.|De fontein en rode deur zijn herkenningspunten.
context-samenvatting|De tekst gaat over hoe een schooltuin water bespaart. Welke titel dekt het onderwerp het best?|Water slim gebruiken in de schooltuin|Een les in de gymzaal|Onze mooiste plant|De titel noemt zowel de tuin als het besparen van water.
context-ontbreekt|‘De les begint morgen daar.’ Welke wijziging maakt dit bericht het meest bruikbaar?|Zet plaats én begintijd erbij.|Maak de tekst rood.|Haal ‘morgen’ weg.|De lezer weet nog niet waar of hoe laat hij er moet zijn.
context-legenda|Het bijschrift beschrijft een kaart met tien wachthuisjes. Welke zin past eronder?|De stippen op deze kaart tonen de tien wachthuisjes.|Ik denk dat dit de beste kaart is.|Houd van mooie bussen!|Een bijschrift legt uit wat je in het beeld ziet.
context-alinea|Een alinea vertelt hoe je boeken leent en inlevert. Welke zin past daar niet bij?|Een spin heeft acht poten.|Je hebt een pas nodig.|Inleveren kan bij de balie.|De zin over spinnen gaat niet over boeken lenen.
context-aankondiging|Welke zin spreekt de lezers aan om iets te doen?|Lever je kaartje in bij de ingang.|De kaartjes liggen in een doos.|De ingang is groen geverfd.|‘Lever’ geeft een opdracht.
 `);
 const sequences=lines(`
brief|Zet een korte brief in volgorde, van het begin tot het eind.|Begroeting|Kern van de brief|Slotgroet
handleiding|Lees de instructies voor de boekenkast: wat doe je eerst en wat komt daarna?|Lees het bouwplan|Zet de kast volgens het plan in elkaar|Controleer of de afgewerkte kast stabiel staat
bericht|Maak een leesbare aankondiging, van herkenning naar uitleg.|Titel van de activiteit|Datum en plaats van de activiteit|Hoe je je kunt aanmelden
wandelroute|Zet de route op volgorde: je wordt gevraagd eerst bij school te verzamelen; daarna gaat de route over de brug, met de bibliotheek als finish.|Verzamel bij school|Steek de brug over|Meld je bij de bibliotheek
nieuws|Zet de taken van een verslaggever op volgorde als je pas wilt publiceren nadat de bronnen gecheckt zijn.|Verzamel informatie|Controleer de bronnen|Publiceer het bericht
 `).map(([id,title,...steps])=>q.order(`rang-${id}`,3,'reason',title,steps,`De logische volgorde is ${steps.join(' → ')}.`, 'Lees wat je al gedaan moet hebben voor de volgende stap.'));
 return [...plurals,...spelling,...antonyms,...punctuation,...join,...grammar,...past,...alphabet,...reading,...relation,...editorial,...sequences];
}
