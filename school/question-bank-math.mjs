import {lines,maker} from './question-bank-common.mjs';
const q=maker('rek','Rekenen','pc');
const depths={h:'recognize',t:'apply',r:'reason'};
const ops={'+':'add','-':'subtract','*':'multiply','/':'divide'};
export const variantTable=(builder,level,text)=>lines(text).map(row=>{
 const [id,op,rangeA,rangeB,depth,title,why,hint,station]=row;
 const limits=range=>{const [min,max=min]=range.split(':').map(Number);return [min,max];};
 let [minA,maxA]=limits(rangeA),[minB,maxB]=limits(rangeB);
 // Bound the matchable Cartesian product for the lesson server. Keep each
 // authored order of magnitude and a broad centered window in both fields.
 const wa=maxA-minA+1,wb=maxB-minB+1;
 if(wa*wb>30_000){
  const a=Math.min(wa,Math.max(1,Math.floor(Math.sqrt(30_000*wa/wb))));
  const b=Math.min(wb,Math.floor(30_000/a));
  minA+=Math.floor((wa-a)/2);maxA=minA+a-1;
  minB+=Math.floor((wb-b)/2);maxB=minB+b-1;
 }
 if(!depths[depth]||!ops[op]||!title||!why||!hint)throw Error(`Ongeldige rekensom: ${id}`);
 return builder.number(id,level,depths[depth],title,'{answer}',why,hint,{
  ...(station?{station}:{}),variant:{kind:'arithmetic',operation:ops[op],minA,maxA,minB,maxB}
 });
});
export function mathQuestions(){
 const tables=Array.from({length:9},(_,i)=>i+2).map(n=>q.number(`tafel-${n}`,1,'recognize',`Tafel van ${n}: hoeveel is {a} × {b}?`,'{answer}',`{a} groepjes van {b} zijn samen {answer}.`,`Tel telkens ${n} erbij of gebruik een tafel die je al kent.`,{variant:{kind:'arithmetic',operation:'multiply',minA:1,maxA:10,minB:n,maxB:n}}));
 return [...tables,...variantTable(q,1,`
boeken-optellen|+|8:31|6:26|t|Op de onderste plank staan {a} boeken en op de bovenste {b}. Hoeveel boeken staan er samen?|{a} + {b} = {answer} boeken.|Tel de boeken van beide planken bij elkaar.
markt-optellen|+|15:65|7:30|t|Je verdient op de markt {a} dukaten. Daarna ontvang je nog {b} dukaten. Hoeveel heb je verdiend?|Samen is dat {a} + {b} = {answer} dukaten.|Tel de twee verdiensten op.|market
fietsvolk|+|12:39|11:33|t|Bij school staan {a} fietsen. Er komen {b} fietsen bij. Hoeveel staan er nu?|{a} + {b} = {answer} fietsen.|Begin met de fietsen die er al stonden.|wall
uitstap-optellen|+|15:39|10:37|t|Er gaan {a} leerlingen uit groep 6 en {b} uit groep 7 mee. Hoeveel leerlingen zijn dat?|Samen gaan {answer} leerlingen mee: {a} + {b}.|Neem de leerlingen van beide groepen mee in je som.|bus
munten-tegoed|+|7:39|13:38|t|In de spaarpot van Noor zitten {a} dukaten en in haar jaszak nog {b}. Hoeveel dukaten heeft ze bij elkaar?|{a} + {b} = {answer} dukaten.|Tel zak en spaarpot samen.|home
tuinieren-appels|+|14:45|14:45|t|Het ene fruitkrat heeft {a} appels en het andere heeft er {b}. Hoeveel appels zijn het samen?|{a} + {b} = {answer} appels.|Je zoekt het totaal van twee kratten.|market
post-brieven|+|42:78|10:21|t|De postbode bezorgt eerst {a} brieven en daarna {b}. Hoeveel brieven bezorgt die in totaal?|Samen zijn dat {answer} brieven: {a} + {b}.|Tel bij het eerste aantal het tweede op.|office
getallenlijn-vooruit|+|14:69|5:24|h|Op de getallenlijn sta je bij {a}. Je gaat {b} stappen vooruit. Op welk getal eindig je?|Je telt {b} op bij {a} en komt op {answer}.|Vooruit gaan maakt het getal groter.
markt-saldo|-|28:100|7:27|t|Je hebt {a} dukaten en betaalt {b} dukaten voor verf. Hoeveel dukaten blijven over?|Na betaling blijven {a} − {b} = {answer} dukaten over.|Van je tegoed gaat de prijs af.|market
bibliotheek-terug|-|27:73|7:23|t|In de kar liggen {a} boeken. De bibliothecaris ruimt er {b} op. Hoeveel blijven in de kar?|{a} − {b} = {answer} boeken.|Haal de opgeruimde boeken van het totaal af.
stoelen-vrij|-|40:90|16:35|t|In de zaal staan {a} stoelen. Er zitten al {b} mensen. Hoeveel stoelen zijn nog vrij?|{a} − {b} = {answer} vrije stoelen.|Trek bezette plaatsen af van alle stoelen.|office
bus-lege-zitplaatsen|-|32:56|12:31|t|De bus heeft {a} zitplaatsen. Er zijn {b} zitplaatsen bezet. Hoeveel zitplaatsen zijn vrij?|{a} − {b} = {answer} zitplaatsen.|Neem alle zitplaatsen min de bezette.|bus
zaaien-verschil|-|32:65|12:29|r|Het groene zakje heeft {a} zaden, het gele heeft {b} zaden. Hoeveel meer heeft het groene?|Het verschil is {a} − {b} = {answer} zaden.|Hoeveel zaden zou je bij het gele zakje moeten doen?|market
getallenlijn-terug|-|21:82|6:20|h|Op de getallenlijn sta je bij {a}. Ga {b} stappen achteruit. Welk getal zie je?|Omdat je teruggaat: {a} − {b} = {answer}.|Achteruit gaan maakt het getal kleiner.
voetbal-verschil|-|22:45|7:21|r|Op een clubdag wint het team {a} partijspelletjes en een tweede team {b}. Hoeveel meer wint het eerste team?|Het verschil is {a} − {b} = {answer}.|Vergelijk de twee aantallen; tel ze niet op.|wall
pagina-lezen|-|25:80|7:24|t|Een stripboek heeft {a} pagina’s. Je hebt er {b} gelezen. Hoeveel moet je nog lezen?|Er resteren {a} − {b} = {answer} pagina’s.|Haal de gelezen pagina’s van het totaal af.|home
eieren-dozen|*|2:8|6:10|t|Er zijn {a} volle eierdozen met {b} eieren per doos. Hoeveel eieren zijn het samen?|{a} × {b} = {answer} eieren.|Elk doosje is een even groot groepje.|market
rekken-schoenen|*|2:9|3:7|t|Bij gym staan {a} rekken met ieder {b} paar schoenen. Hoeveel paar zijn het?|{a} × {b} = {answer} paar.|Tel in paren, niet in losse schoenen.|wall
bloemenpotten|*|3:10|2:6|t|Op {a} vensterbanken staan per vensterbank {b} bloempotten. Hoeveel bloempotten zie je?|{a} × {b} = {answer} bloempotten.|Het aantal potten is op elke vensterbank gelijk.|home
bankjes-plein|*|2:8|2:5|t|Op het plein staan {a} bankjes. Elk bankje heeft plaats voor {b} kinderen. Voor hoeveel kinderen is er plek?|{a} × {b} = {answer} kinderen.|Neem voor elk bankje hetzelfde aantal zitplaatsen.|maproom
koekjes-schalen|*|3:8|3:10|t|Er liggen {a} schalen op tafel met {b} koekjes per schaal. Hoeveel koekjes liggen er?|Samen liggen er {answer} koekjes: {a} × {b}.|Tel steeds het aantal koekjes op één schaal.|home
stippen-rooster|*|3:9|3:10|r|Je tekent een rooster met {a} rijen. In elke rij staan {b} stippen. Hoeveel stippen heb je nodig?|{a} rijen × {b} stippen per rij = {answer} stippen.|Combineer de rijen en de stippen per rij.|pc
bouw-tiles|*|3:8|4:10|r|Je legt een tegelstrook in {a} rijen van {b} tegels. Je gebruikt alleen hele tegels. Hoeveel leg je?|{a} × {b} = {answer} tegels.|Denk aan rijen die allemaal even lang zijn.|office
potloden-etuis|*|2:7|3:9|t|Er zijn {a} etuis met {b} potloden per etui. Hoeveel potloden zijn dat?|{a} × {b} = {answer} potloden.|Ieder etui bevat hetzelfde aantal potloden.|wall
boeken-karren|*|2:8|4:10|t|Elke kar heeft {b} boeken. Er staan {a} volle karren klaar. Hoeveel boeken zijn het?|{a} × {b} = {answer} boeken.|Eén kar is één groepje.
stickers-delen|/|12:48|2:8|t|Je deelt {a} stickers eerlijk over {b} kinderen. Hoeveel krijgt ieder?|{a} gedeeld door {b} is {answer} stickers per kind.|Maak groepen met evenveel stickers.|home
appel-zakjes|/|12:60|2:8|t|Stop {a} appels in zakjes van telkens {b} appels. Hoeveel volle zakjes krijg je?|{a} ÷ {b} = {answer} zakjes.|Hoeveel groepjes van die grootte passen erin?|market
leerlingen-rij|/|16:48|2:6|t|Op het plein staan {a} leerlingen. Ze maken {b} even grote rijen. Hoeveel leerlingen staan in elke rij?|{a} ÷ {b} = {answer} leerlingen in één rij.|Verdeel gelijk over alle rijen.|wall
pionnen-spel|/|16:50|2:7|r|De spelmaker heeft {a} pionnen. Je stopt {b} pionnen in ieder doosje. Hoeveel doosjes kan hij vullen?|{a} ÷ {b} = {answer} doosjes.|Bedenk hoe vaak de inhoud van één doosje in het totaal past.|home
fiets-wielen|/|14:52|2|r|In de werkplaats vind je {a} fietswielen. Voor één gewone fiets zijn {b} wielen nodig. Voor hoeveel fietsen is dit voldoende?|{a} ÷ {b} = {answer} fietsen.|Elke fiets gebruikt een paar wielen.|office
snoep-verdelen|/|15:54|3:6|t|Je verdeelt {a} dropjes over {b} bakjes. Ieder bakje krijgt evenveel. Hoeveel liggen in één bakje?|{a} ÷ {b} = {answer} dropjes.|Verdeel het totaal eerlijk.|market
voorbeeld-delen|/|14:60|2:9|h|Welk getal krijg je als je {a} deelt door {b}?|{a} ÷ {b} = {answer}.|Welke tafel helpt je om terug te rekenen?
hout-plank|/|18:72|2:8|t|Je zaagt een lat van {a} cm in {b} even lange delen. Hoeveel cm is elk deel? Reken zonder zaagverlies.|{a} ÷ {b} = {answer} cm per deel.|Deel de hele lengte door het aantal gelijke delen.|office
zaaibakjes|/|16:48|2:8|r|In een bakje passen {b} zaden. Met alle {a} zaden maak je volle bakjes. Hoeveel bakjes zijn dat?|{a} ÷ {b} = {answer} volle bakjes.|Gebruik de omgekeerde tafel van het aantal per bakje.|market
 `),...variantTable(q,2,`
voorraad-totaal|+|150:840|68:490|t|In twee magazijnvakken liggen {a} en {b} schriften. Hoeveel schriften liggen er in beide vakken?|{a} + {b} = {answer} schriften.|Tel honderden, tientallen en eenheden apart op.|office
bus-minuten-reis|+|22:75|17:52|t|Een busrit duurt {a} minuten. Je loopt daarna nog {b} minuten. Hoeveel minuten duurde rit plus lopen?|{a} + {b} = {answer} minuten.|Laat de tijd in minuten staan.|bus
bibliotheek-leden|+|110:760|72:530|r|De bieb heeft {a} jeugdleden en {b} volwassen leden. Hoeveel kaarten zijn nodig als ieder lid één kaart krijgt?|Iedereen krijgt één kaart: {a} + {b} = {answer} kaarten.|Wie heeft allemaal een pas nodig?
kassabon-cent|+|150:600|85:499|t|Op de kassabon staat {a} cent voor fruit en {b} cent voor brood. Wat is het totaal in centen?|{a} + {b} = {answer} cent.|Reken geheel in centen.|market
route-paden|+|140:740|155:965|r|Een wandeling volgt eerst {a} meter kade, dan {b} meter parkpad. Hoe lang is de route in meters?|De routelengte is {a} + {b} = {answer} meter.|Tel wegdelen op, niet hemelsbreed meten.|maproom
spaar-doel|+|109:498|110:515|t|Je hebt {a} dukaten gespaard. Je wil {b} bijverdienen. Wat is je doelbedrag?|{a} + {b} = {answer} dukaten.|Je doel is huidig bedrag plus bijverdienen.|home
water-verzamelen|+|120:660|100:490|r|Twee regentonnen bevatten {a} en {b} liter. Hoeveel liter kun je samen overgieten in een grote voorraadbak?|In beide tonnen samen zit {answer} liter: {a} + {b}.|De voorraadbak krijgt water uit beide tonnen.|office
duizendtallen-optellen|+|450:840|400:780|h|Vul de rekentegel aan: {a} + {b} = …|De som is {answer}.|Je kunt eerst de honderdtallen bij elkaar optellen.
koorbezoekers|+|95:380|95:300|t|Bij twee losse voorstellingen komen {a} en {b} bezoekers. Hoeveel bezoeken waren er in totaal?|{a} + {b} = {answer} bezoeken.|Tel bezoeken, niet unieke personen.|wall
werkbank-lengte|+|140:290|35:100|r|Aan de werkbank van {a} cm komt een verlengstuk van {b} cm direct ernaast. Hoe lang wordt de werkbank?|{a} + {b} = {answer} cm.|De twee stukken liggen naast elkaar.|office
voorraad-weg|-|420:999|109:399|t|In een kast liggen {a} schriften. Je deelt er {b} uit. Hoeveel liggen er daarna nog?|{a} − {b} = {answer} schriften.|Trek af wat je weggeeft.|office
clubleden-verschil|-|410:900|109:399|r|Club A heeft {a} leden en club B {b}. Hoeveel leden moet B erbij krijgen om even groot te worden?|Het ontbrekende aantal is {a} − {b} = {answer}.|Zoek het verschil tussen de clubs.|wall
wandeling-over|-|750:1200|165:720|t|Het wandelpad is {a} meter lang. Noor heeft {b} meter gelopen. Hoeveel meter moet ze nog lopen?|{a} − {b} = {answer} meter.|Haal de gelopen meters van de hele route af.|maproom
meerliter-bak|-|160:510|42:145|r|De bak kan {a} liter bevatten. Er zit al {b} liter in. Hoeveel liter kan er nog bij?|Er is ruimte voor {a} − {b} = {answer} liter.|Vergelijk wat erin past met wat erin zit.|office
wisselgeld-cent|-|550:900|183:539|t|Je geeft {a} cent voor een boek van {b} cent. Hoeveel cent krijg je terug?|{a} − {b} = {answer} cent wisselgeld.|Vul de prijs in gedachten aan tot wat je gaf.|market
trap-afstand|-|350:800|130:340|r|Op het meetlint zit het ene merkteken bij {a} cm en het andere bij {b} cm. Hoeveel cm zitten de merken uit elkaar?|{a} − {b} = {answer} cm tussen de twee merken.|De afstand is niet hetzelfde als de grootste meting.|office
boekkast-capaciteit|-|220:690|61:200|t|In het archief passen {a} mappen. Er zijn al {b} plekken bezet. Voor hoeveel mappen is nog plaats?|{a} − {b} = {answer} mappen.|Zoek het aantal vrije plekken.
rekenmuur-onder|-|400:900|121:380|h|Deze rekentegel mist een getal: {a} − {b} = …|{a} − {b} = {answer}.|Trek eerst de tientallen of honderdtallen af.
verbruik-bij-meter|-|605:980|211:577|r|De kilometerteller stond vorige maand op {b} km en nu op {a} km. Hoeveel km is er bijgekomen?|{a} − {b} = {answer} km.|Vergelijk de twee meterstanden.|bus
budget-spaarpot|-|800:1200|326:780|r|Het spaarplan is {a} dukaten. Je hebt {b}. Hoeveel dukaten ontbreken nog?|{a} − {b} = {answer} dukaten.|Je zoekt het verschil tussen doel en saldo.|home
rekenrooster|*|11:35|4:12|h|Hoeveel is {a} × {b}?|{a} × {b} = {answer}.|Splits het grootste getal in tientallen en eenheden.
tegelvloer|*|11:25|6:14|t|Een rechthoekige vloer heeft {a} rijen met {b} vierkante tegels per rij. Hoeveel tegels zijn nodig?|{a} × {b} = {answer} tegels.|Denk aan de rijen en tegels per rij.|office
boekenbestelling|*|11:27|3:11|t|Elke klas bestelt {a} schriftjes. Er bestellen {b} klassen. Hoeveel schriftjes worden geleverd?|{a} × {b} = {answer} schriftjes.|Voor iedere klas bestel je evenveel.
traphoogte|*|12:21|12:23|r|De trap heeft {a} treden van {b} cm hoogte. Hoe groot is het hoogteverschil over alle treden in cm?|{a} × {b} = {answer} cm.|Steeds komt dezelfde hoogte erbij.|office
busreis-heen-terug|*|32:85|2|r|De busrit heen is {a} km. Voor heen en terug telt die afstand {b} keer mee. Hoeveel km is de rondreis?|{a} × {b} = {answer} km.|De terugweg is hier even lang als de heenweg.|bus
meter-decimeter|*|12:79|10|t|Een pad meet {a} meter. Elke meter is {b} decimeter. Hoeveel decimeter meet het pad?|{a} × {b} = {answer} dm.|Van meters naar decimeters wordt het getal groter.|maproom
kaartjes-nieuw|*|12:45|3:12|t|De toegang kost {a} dukaten per groep. Er betalen {b} groepen. Wat betalen ze samen?|{a} × {b} = {answer} dukaten.|De prijs per groep is steeds gelijk.|market
graad-product|*|12:35|12:29|h|De som bij het Stadskantoor is {a} × {b}. Vul het product in.|Het product is {answer}.|Een product is de uitkomst van vermenigvuldigen.|office
bussen-plaatsen|*|22:54|3:8|r|Er zijn {b} kleine bussen, elk met {a} zitplaatsen. Hoeveel personen passen er zittend in alle bussen?|{b} × {a} = {answer} personen.|Combineer de plaatsen per bus met het aantal bussen.|bus
emmers-liters|*|11:25|4:16|r|Om water te verplaatsen gebruik je {a} emmers van precies {b} liter. Hoeveel liter verplaats je met alle volle emmers?|{a} × {b} = {answer} liter.|Ga uit van hetzelfde aantal liters in iedere emmer.|office
bibliotheektassen|/|88:350|4:12|t|Je verdeelt {a} boeken over {b} tassen. In iedere tas gaan evenveel boeken. Hoeveel boeken gaan er in één tas?|{a} ÷ {b} = {answer} boeken per tas.|Deel het totaal door het aantal tassen.
groepjes-huiswerk|/|36:150|3:9|r|Een school maakt {b} even grote projectteams uit {a} leerlingen. Hoe groot is één team?|{a} ÷ {b} = {answer} leerlingen.|Alle teams zijn even groot.|wall
rekken-vullen|/|90:390|6:12|t|Een krat bevat {b} boeken. Er zijn {a} boeken. Hoeveel kratten kun je precies vullen?|{a} ÷ {b} = {answer} kratten.|Gebruik de boekencapaciteit per krat.|market
meten-cm-dm|/|110:900|10|t|Met {b} cm per dm: hoeveel dm is {a} cm?|{a} ÷ {b} = {answer} dm.|Van een kleinere eenheid naar een grotere: het getal wordt kleiner.|office
breuk-gelijk|/|30:160|3:8|t|Verdeel {a} broodjes eerlijk over {b} picknickgroepen. Hoeveel broodjes is 1/{b} deel van dit totaal?|{a} ÷ {b} = {answer} broodjes.|De noemer vertelt in hoeveel gelijke delen je verdeelt.|home
donkere-deel-schaal|/|48:420|4:12|r|Een echte route meet {a} meter. Op een plattegrond telt 1 cm als {b} meter. Hoeveel cm wordt de route op deze kaart?|{a} ÷ {b} = {answer} cm.|Verdeel de meters in stukjes die telkens één kaartcentimeter zijn.|maproom
plafond-lampen|/|42:144|3:8|r|Het plan bevat {a} lampjes verdeeld over {b} even grote ruimtes. Hoeveel komen er per ruimte als alle lampjes gebruikt worden?|{a} ÷ {b} = {answer} lampjes per ruimte.|Verdeling over gelijke ruimten betekent hier delen.|office
gelijk-deelsom|/|72:250|4:11|h|Vul het getal aan: {a} ÷ {b} = …|Het quotiënt is {answer}.|Gebruik vermenigvuldigen om je uitkomst te controleren.
fruit-halve-kist|/|50:180|2|t|In {b} gelijke kisten zitten samen {a} peren. Hoeveel peren zitten er in één kist?|{a} ÷ {b} = {answer} peren per kist.|Neem de helft van het totaal.|market
 `),...variantTable(q,3,`
pakket-op-vracht|+|1200:8900|850:7200|r|Een laadplan noemt {a} gram voor een pakket en {b} gram voor een tweede pakket. Wat geeft de weegschaal voor beide samen in gram aan?|{a} + {b} = {answer} gram.|Reken eerst in één eenheid.|office
kaart-omweg|+|1150:9500|600:4650|r|De route over het fietspad is {a} meter. Door een omweg komt er {b} meter bij. Wat is de nieuwe afstand in meters?|{a} + {b} = {answer} m.|Tel alleen de omweg bij de oorspronkelijke route op.|maproom
inwoners-wijken|+|1100:9785|1350:8650|t|Wijk A telt {a} inwoners en wijk B {b}. Hoeveel inwoners wonen er samen in deze twee wijken?|{a} + {b} = {answer} inwoners.|Splits eventueel in duizenden en kleinere aantallen.|office
finish-tijd-seconden|+|720:2500|120:1315|r|Een wedstrijd duurt {a} seconden. Het opruimen duurt nog {b} seconden. Hoeveel seconden duren wedstrijd en opruimen samen?|{a} + {b} = {answer} seconden.|Houd de tijden in dezelfde eenheid.|wall
saldo-na-spaar|+|2150:8900|365:2325|t|Je club heeft {a} dukaten gespaard en ontvangt {b} extra. Hoe hoog is het nieuwe saldo?|{a} + {b} = {answer} dukaten.|Nieuw saldo betekent oud saldo plus de ontvangst.|market
materiaal-daken|+|160:795|155:725|r|Voor twee losse daken zijn {a} en {b} panelen nodig. Eén bestelling levert alles. Hoeveel panelen moet je bestellen?|{a} + {b} = {answer} panelen.|Voeg de hoeveelheden van de twee te bouwen daken samen.|office
museum-telling|+|1200:7600|900:4300|t|De tentoonstelling heeft op zaterdag {a} bezoeken en op zondag {b}. Hoeveel bezoeken tel je voor het weekend?|{a} + {b} = {answer} bezoeken.|Verzamel de twee dagsommen.|wall
optellen-uitlijnen|+|1035:9850|1365:6750|h|Bereken {a} + {b} precies. Rond niet af.|De exacte uitkomst is {answer}.|Zet eenheden onder eenheden, tientallen onder tientallen.
capaciteit-watervaten|+|1360:4850|1250:3260|r|Een tuin heeft twee watervaten: {a} liter in het eerste, {b} liter in het tweede. Wat is de totale hoeveelheid water als niets verloren gaat?|{a} + {b} = {answer} liter.|Zoek de totale hoeveelheid, niet het verschil.|office
boodschap-gram|+|320:1990|210:1290|t|Twee zakken ingrediënten wegen {a} g en {b} g. Hoeveel gram moet je keukenweegschaal minstens aankunnen om ze samen te wegen?|{a} + {b} = {answer} g.|De weegschaal draagt beide gewichten tegelijk.|home
dagstand-museum|-|4100:9800|1080:3950|r|De teller bij de ingang staat nu op {a}, bij opening stond die op {b}. Hoeveel bezoekers zijn er vandaag bijgeteld?|{a} − {b} = {answer} bezoekers.|Trek de beginstand af van de eindstand.|wall
wisselgeld-groot|-|7500:16000|3200:7450|t|Je betaalt {a} cent voor bouwmateriaal met een prijs van {b} cent. Hoeveel cent wisselgeld krijg je terug?|{a} − {b} = {answer} cent.|Reken in centen, niet euro’s.|market
water-tekort|-|2700:7800|1150:2600|r|De tank moet tot {a} liter worden gevuld. Er zit al {b} liter in. Hoeveel liter voeg je toe om precies tot dat merkteken te komen?|{a} − {b} = {answer} liter.|Het ontbrekende deel is het verschil.|office
hoogteverschil|-|890:2650|240:830|r|Boven op een heuvel ben je {a} m boven zeeniveau, onderaan {b} m. Hoeveel meter ben je gestegen?|{a} − {b} = {answer} m hoogteverschil.|De stoep onderaan lag niet op zeeniveau.|maproom
bezoekersdoel|-|2300:5200|1070:2240|t|Het doel voor het festival is {a} bezoeken. De teller staat op {b}. Hoeveel bezoeken zijn nog nodig om het doel te bereiken?|{a} − {b} = {answer} bezoeken.|Vergelijk het werkelijke aantal met het doel.|wall
schuur-bouwvoorraad|-|1350:7150|440:1319|r|De werf houdt {a} panelen klaar en levert {b} panelen aan een ander dorp. Hoeveel panelen kunnen daarna nog naar het schoolproject?|{a} − {b} = {answer} panelen.|De geleverde panelen zitten niet meer in de voorraad.|office
gewicht-zonder-verpakking|-|510:2350|120:485|r|Een gesloten doos weegt {a} gram. De lege doos zou {b} gram wegen. Hoeveel gram weegt de inhoud?|{a} − {b} = {answer} gram.|Trek het gewicht van de verpakking af.|office
aftrekken-uitlijnen|-|5100:9650|1270:4950|h|Bereken het verschil: {a} − {b}. Vul het exacte getal in.|Het exacte verschil is {answer}.|Reken eventueel terug met optellen.
rit-kilometerteller|-|11500:18000|9250:11450|r|Bij het vertrek was de kilometerteller {b} km. Bij thuiskomst is hij {a} km. Hoeveel kilometer is de heen-en-terugrit samen?|{a} − {b} = {answer} km.|Trek de startstand van de eindstand af.|bus
spaardoel-rest|-|1150:6770|350:1100|r|Je wil {a} dukaten aan gereedschap uitgeven, maar hebt {b} dukaten. Hoeveel moet je eerst nog verdienen?|{a} − {b} = {answer} dukaten.|Haal het saldo van de gewenste prijs af.|market
omrekenen-m-naar-cm|*|12:96|100|t|Een straat is {a} meter lang. Een meter telt {b} cm. Hoeveel centimeter is de straat lang?|{a} × {b} = {answer} cm.|Eén meter is honderd centimeter.|maproom
kg-naar-g|*|12:47|1000|t|De compostzakken wegen samen {a} kilogram. Een kilogram is {b} gram. Hoeveel gram is dat?|{a} × {b} = {answer} g.|Gram is kleiner dan kilogram, dus het getal wordt groter.|office
klassenminuten|*|2:8|60|t|De excursie duurt {a} uur. Elk uur heeft {b} minuten. Hoeveel minuten duurt de excursie?|{a} × {b} = {answer} minuten.|Tel voor elk uur zestig minuten.|bus
zalen-planken|*|32:95|12:28|r|Een werkplaats levert {a} sets met {b} planken per set. Hoeveel losse planken ontvang je?|{a} × {b} = {answer} planken.|Kies de bewerking waarmee je gelijke sets combineert.|office
woningen-oppervlakken|*|12:35|14:37|t|Een rechthoekig gebouw is {a} meter lang en {b} meter breed. Hoe groot is het vloeroppervlak in vierkante meter?|{a} × {b} = {answer} m².|Oppervlakte telt vierkante meters, niet meters langs de rand.|office
pakketten-gr|*|100:850|6:18|r|Een postpakket weegt {a} gram. Je stapelt {b} even zware pakketten. Hoeveel gram bedraagt het totale gewicht van de pakketten?|{a} × {b} = {answer} g.|Elke doos heeft hetzelfde gewicht.|office
rol-water|*|30:120|8:27|t|Een kraan vult iedere minuut {a} liter in een grote tank. Hoeveel liter komt er in {b} minuten binnen als het tempo gelijk blijft?|{a} × {b} = {answer} liter.|De snelheid in liters per minuut blijft gelijk.|office
rondrit-cart|*|25:75|12:36|r|Een bezorgkar rijdt {a} km per uur. Hij rijdt {b} uur op dezelfde snelheid. Hoeveel km rijdt hij in totaal?|{a} × {b} = {answer} km.|Denk aan afstand per uur maal het aantal uren.|bus
route-schalen|*|12:31|25:120|r|Een route op schaal meet {a} cm. Elke centimeter staat voor {b} meter. Hoeveel meter is de echte route?|{a} × {b} = {answer} meter.|Vermenigvuldig de kaartafstand met de meters per centimeter.|maproom
parkkaart-geluid|*|15:72|14:40|h|Op het scherm staat {a} × {b}. Vul het product in zonder af te ronden.|Het product is {answer}.|Splits één factor in tientallen en eenheden.
kas-omzet|*|14:68|14:49|r|De boekenkraam verkoopt {b} boeken voor telkens {a} dukaten. Hoeveel dukaten betaalt iedereen samen?|{b} × {a} = {answer} dukaten.|Je berekent de totale verkoop, niet wat er per boek terugkomt.|market
tegelwand|*|21:62|12:35|r|In een rechthoekige muur met {a} rijen zitten {b} tegels per rij. Hoeveel tegels moet je meenemen als niets breekt?|{a} × {b} = {answer} tegels.|We zoeken de hele muur; denk in gelijke rijen.|office
mm-naar-cm|/|180:970|10|t|Een werkstuk meet {a} mm. Een centimeter bestaat uit {b} mm. Hoeveel cm is dat?|{a} ÷ {b} = {answer} cm.|Deel naar een grotere eenheid.|office
cm-naar-m|/|1300:9800|100|t|Een steeg is {a} cm lang. Een meter bestaat uit {b} cm. Geef de lengte in meters.|{a} ÷ {b} = {answer} meter.|Groepeer centimeters per meter.|maproom
percent-kwart|/|120:520|4|r|Er staan {a} boeken in de kast. 25% ervan gaat naar een andere groep. Dat is 1/{b} deel. Hoeveel boeken gaan weg?|25% is een kwart. {a} ÷ {b} = {answer} boeken.|25 van 100 is hetzelfde deel als een kwart.
percent-tien|/|250:1320|10|r|De club verkoopt {a} kaarten. Tien procent (1/{b} deel) gaat naar de jeugdgroep. Hoeveel kaarten krijgt die?|{a} ÷ {b} = {answer} kaarten.|Een tiende is één van tien gelijke delen.|wall
percent-half|/|220:990|2|t|Er zijn {a} deelnemers. De helft, dus 1/{b} deel, kiest voor de proefroute. Hoeveel deelnemers zijn dat?|{a} ÷ {b} = {answer} deelnemers.|Neem één van twee gelijke delen.|bus
breuk-groep|/|144:430|5:12|r|De school heeft {a} stuks lesmateriaal. Een klas krijgt één van {b} gelijke delen. Hoeveel stuks ontvangt die klas?|{a} ÷ {b} = {answer} stuks.|Deel het totaal door het aantal gelijke porties.|wall
gemiddeld-per-groep|/|250:990|5:15|r|Samen halen {b} teams {a} punten. Hoeveel punten is dat gemiddeld per team?|{a} ÷ {b} = {answer} punten per team.|Een gemiddelde is wat ieder zou krijgen bij eerlijk verdelen.
snelheid-op-route|/|120:720|3:12|r|Een bus rijdt {a} km in {b} uur met steeds dezelfde snelheid. Hoeveel km rijdt hij per uur?|{a} ÷ {b} = {answer} km per uur.|Deel de afgelegde afstand door het aantal uren.|bus
opmeten-stroken|/|84:960|3:12|r|Een zaalstrook is {a} cm lang. Je deelt hem in {b} stukken van gelijke lengte. Hoe lang is elk stuk in cm?|{a} ÷ {b} = {answer} cm.|Elk stuk moet precies even lang zijn.|office
oppervlak-zijde|/|120:960|6:19|r|Een rechthoekige tuin heeft een oppervlakte van {a} m² en is {b} meter breed. Hoe lang is de tuin in meters?|{a} ÷ {b} = {answer} m.|Lengte maal breedte geeft de oppervlakte. Reken terug.|office
quotient-toets|/|288:950|7:19|h|Bereken het quotiënt van {a} en {b}: {a} ÷ {b}.|Het quotiënt is {answer}.|Je kunt je antwoord controleren met de omgekeerde vermenigvuldiging.
getal-onbekend|/|110:960|5:15|r|Ik vermenigvuldig een onbekend heel getal met {b}. De uitkomst is {a}. Welk getal had ik?|{answer} × {b} = {a}. Je vindt het met {a} ÷ {b}.|Delen draait vermenigvuldigen om.
 `)];
}
