import {lines,maker,choiceTable} from './question-bank-common.mjs';
import {variantTable} from './question-bank-math.mjs';
const q=maker('kaart','Kaartlezen','maproom');
// Match the existing interactive kaart-vlieger diagram. No images or external
// network requests are required to solve these exercises.
const names={A1:'boerderij', B1:'bibliotheek', C1:'Boekenmarkt', D1:'speeltuin', A2:'moestuin', B2:'plein', C2:'fontein', D2:'bushalte', A3:'school', B3:'fietsenrek', C3:'brug', D3:'park'};
const cols='ABCD';
const xy=cell=>[cols.indexOf(cell[0]),Number(cell[1])-1];
const cell=(x,y)=>cols[x]+(y+1);
const dirs={N:[0,-1,'noorden'],E:[1,0,'oosten'],S:[0,1,'zuiden'],W:[-1,0,'westen']};
const format=step=>`${step[1]||1} ${step[1]&&step[1]!=='1'?'vakken':'vak'} naar het ${dirs[step[0]][2]}`;
const walks=(level,depth,data)=>lines(data).map(([start,...steps])=>{
 let [x,y]=xy(start);const path=[start];
 for(const step of steps){const [dx,dy]=dirs[step[0]],length=Number(step[1]||1);x+=dx*length;y+=dy*length;
  if(x<0||x>=4||y<0||y>=3)throw Error(`Kaartpad gaat buiten de kaart: ${[start,...steps].join(' ')}`);
  path.push(cell(x,y));
 }
 const target=path.at(-1),travel=steps.map(format).join(', daarna ');
 return q.map(`loop-${start}-${steps.join('-')}`,level,depth,`Start bij ${names[start]} (${start}). Ga ${travel}. Klik op het vak waar je eindigt.`,target,`Je route is ${path.join(' → ')}. Je eindigt in ${target} bij ${names[target]}.`, 'Het noorden staat boven. Verplaats je na elke stap alleen in de gevraagde richting.');
});
const geometry = (id,level,depth,title,right,wrong,why,hint='')=>q.choice(id,level,depth,title,right,wrong,why,hint);
const comparisons=(level,data)=>lines(data).map(([id,from,to,via1,via2,a,b,c,d,unit='m'])=>{
 const p=Number(a)+Number(b),r=Number(c)+Number(d);
 if(p===r)throw Error(`Geen verschil in ${id}`);
 const desc=`Via ${via1}: ${a} + ${b} ${unit}. Via ${via2}: ${c} + ${d} ${unit}.`;
 return geometry(id,level,'reason',`Je gaat van ${from} naar ${to}. ${desc} Welke route is het kortst?`,p<r?`Via ${via1}`:`Via ${via2}`,[p<r?`Via ${via2}`:`Via ${via1}`,'Beide even lang'],`Via ${via1} is het ${p} ${unit}, via ${via2} ${r} ${unit}. De route via ${p<r?via1:via2} is dus korter.`,'Tel de twee stukken van elke route apart op.');
});
export function mapQuestions(){
 const recognize=Object.entries(names).map(([id,name])=>q.map(`plek-${id}`,1,'recognize',`Waar op deze kaart staat ${name}? Klik op het juiste vak.`,id,`Je vindt ${name} in vak ${id}.`,'Lees de namen op de kaart.'));
 const steps1=walks(1,'apply',`
A1|E
A1|S
B1|E
B1|W
C1|W
C1|S
D1|W
D1|S
A2|E
A2|N
A2|S
B2|N
B2|S
C2|N
D2|S
D3|W
 `);
 const basicScale=variantTable(q,1,`
schaal-kort-plein|*|2:8|10:40|t|Op de kaart is het plein {a} cm breed. Eén cm betekent {b} m. Hoe breed is het plein in het echt, in meter?|{a} × {b} = {answer} m.|Tel per centimeter steeds evenveel echte meters.
schaal-bieb-tuin|*|2:9|10:60|t|Meet op de plattegrond {a} cm van bieb tot tuin. Per cm is dat {b} meter. Hoeveel meter is dat?|{a} × {b} = {answer} meter.|Gebruik de kaartafstand en de schaal.
schaal-bank|*|2:8|5:15|t|Op een grote kaart ligt het bankje {a} cm van de poort. Iedere cm staat voor {b} m. Hoe ver ligt het bankje in meter?|{a} × {b} = {answer} meter.|Een centimeter op papier staat hier voor meerdere meters.
schaal-spoor|*|2:9|20:75|t|Het oude spoor is op de kaart {a} cm lang. Eén cm is {b} m in het echt. Hoeveel echte meters is dat?|{a} × {b} = {answer} m.|Dezelfde schaal geldt voor iedere cm.
schaal-kade|*|3:9|25:80|t|De rechte kade ziet er op de kaart uit als {a} cm. Elke cm hoort bij {b} m. Geef de echte lengte in m.|{a} × {b} = {answer} m.|Vermenigvuldig de cm met het aantal meter per cm.
schaal-schoolpad|*|2:8|30:80|t|De route van de school naar de bushalte is {a} cm lang op deze kaart. Eén cm staat voor {b} m. Geef de routelengte in m.|{a} × {b} = {answer} m.|De kaart geeft de route van start tot finish.
schaal-muur|*|2:7|3:12|r|Een muur op de plattegrond is {a} cm lang. Per cm is dat {b} m echt. Zoveel meter steen is nodig. Hoeveel meter?|{a} × {b} = {answer} m.|Het bouwplan en de echte muur gebruiken verschillende eenheden.
schaal-sprint|*|3:9|8:30|r|Het bewegingsspel gebruikt een sprintvak dat op een kaart {a} cm meet. Eén cm staat voor {b} m. Hoeveel meter moet je sprinten?|{a} × {b} = {answer} m.|Lees de schaal als meters per centimeter.
schaal-boerderij|*|2:8|12:90|t|Een pad langs de weide meet {a} cm op de kaart. Eén cm = {b} m. Hoeveel echte meters loop je over dat hele pad?|{a} × {b} = {answer} m.|Neem de gehele padlengte mee.
 `);
 const signFacts=choiceTable(q,1,'reason',`
legenda-geen-foto|Je ziet blokjes en lijnen zonder uitleg. Wat op de kaart helpt het snelst om te weten wat de blokjes zijn?|De legenda|De datum|Het schaalgetal|De legenda verklaart de tekens op de kaart.
windpijl|Een kaart heeft een getekende pijl met een N. Waar gebruik je die voor?|Het noorden herkennen|De afstand meten|De openingstijd lezen|De N-pijl laat zien waar het noorden is.
brood-bieb|De legenda zegt dat een boekje een bibliotheek voorstelt. Welk teken volg je als je een boek wil lenen?|Het boekje|Het bushalteteken|Het watertuintje|Met de legenda verbind je het boekje met de bibliotheek.
wegwerk|Een rood kruis in de legenda betekent ‘weg dicht’. Wat doe je als zo'n kruis op jouw gekozen route staat?|Een open andere route zoeken|Denken dat de weg breder wordt|Het kruis als bushalte lezen|De legenda zegt dat je daar niet verder kunt.
kaartschaal-keuze|Waar laat je bij een kaart zien hoeveel echte meters de getekende afstand voorstelt?|Bij de schaal|Bij de titel|Bij de noordpijl|De schaal verbindt afstand op papier met afstand in het echt.
bovenaanzicht|Je wil zien hoe de straten rond een plein lopen. Welk beeld is daarvoor het handigst?|Een plattegrond van boven|Een foto van één voordeur|Een close-up van de fontein|Van boven zie je de straten rondom het plein.
lijn-recht|De kortste rechte lijn van jouw huis naar school steekt een sloot over. Wat vertelt de lijn niet?|Waar je de sloot echt kunt oversteken|Welke kant de school op ligt|Hoe ver school ongeveer hemelsbreed ligt|Een rechte lijn vertelt je niet waar bruggen en paden zijn.
kaart-kiezen|Je zoekt een ingang in een groot schoolgebouw. Welke kaart biedt de meeste bruikbare details?|Plattegrond van de school|Wereldkaart|Kaart van heel Nederland|Op een gebouwplattegrond kun je ingangen en gangen onderscheiden.
 `);
 const steps2=walks(2,'apply',`
A1|E|S
A1|S|E2
A2|N|E2
A2|E2|S
A3|N2|E3
A3|N|E
B1|S2|E
B1|E2|S
B2|W|N
B2|E2|S
B3|N2|E2
B3|W|N2
C1|W2|S2
C2|S|W2
D1|S2|W2
D2|W3|N
 `);
 const reverseScale=variantTable(q,2,`
terug-schaalarchief|/|72:320|8:18|t|De echte steeg is {a} meter lang. Op de kaart staat 1 cm voor {b} m. Hoeveel cm is de steeg op papier?|{a} ÷ {b} = {answer} cm.|Deel de werkelijke meters door de meters per kaartcentimeter.
terug-schaalschool|/|80:450|12:26|t|School en plein liggen {a} m uit elkaar. Per cm op de kaart teken je {b} m. Hoeveel cm staat tussen beide op de kaart?|{a} ÷ {b} = {answer} cm.|Eén cm staat voor steeds hetzelfde stuk echte afstand.
terug-schaalweide|/|60:380|6:14|t|Op de weide moet je {a} meter afleggen. In het ontwerp staat één cm voor {b} meter. Hoeveel centimeter wordt de route op het ontwerp?|{a} ÷ {b} = {answer} cm.|Deel door het aantal meters dat bij elke centimeter hoort.
terug-schaalstraat|/|90:550|10:22|r|De hele straat is {a} meter; je wil die op schaal tekenen met {b} meter per cm. Hoeveel cm moet de straat op het papier worden?|{a} ÷ {b} = {answer} cm.|Je zoekt hoeveel stukjes van {b} m in de straat passen.
terug-schaalfiets|/|120:660|15:30|t|Het fietspad is in werkelijkheid {a} m lang. De legenda zegt: 1 cm = {b} m. Hoeveel centimeter meet het fietspad op de kaart?|{a} ÷ {b} = {answer} cm.|Gebruik de eenheid uit de legenda.
terug-schaalstraatblok|/|200:720|22:38|r|Een zijde van het stratenblok is {a} m. Je tekent {b} m als één centimeter. Zoek de kaartlengte in cm.|{a} ÷ {b} = {answer} cm.|Denk van echt naar papier: de afgebeelde lengte wordt kleiner.
terug-schaalparkpad|/|90:450|9:19|t|Het parkpad is {a} m. In het kaartontwerp gebruik je per cm precies {b} m. Geef het aantal cm dat je tekent.|{a} ÷ {b} = {answer} cm.|Bereken hoe vaak de meters per cm in de echte route passen.
terug-schaalstation|/|120:700|15:32|t|De tocht naar het station is {a} m in het echt. Elke cm op deze kaart staat voor {b} m. Hoeveel cm is de getekende route?|{a} ÷ {b} = {answer} cm.|Een cm op de kaart vervangt een groep echte meters.
terug-schaalboomgaard|/|60:370|7:24|t|In de boomgaard is het {a} m van hek naar brug. Je kaart gebruikt {b} m per cm. Hoeveel cm teken je voor het gegeven stuk?|{a} ÷ {b} = {answer} cm.|Gebruik meters gedeeld door meters per cm.
terug-schaalbouwplaats|/|119:450|11:22|r|Je wil een pad van {a} meter op je bouwplan tekenen. De schaal is {b} meter per cm. Hoeveel cm moet er op het plan staan?|{a} ÷ {b} = {answer} cm.|Kies de bewerking die van grote echte meters naar kaartcentimeters rekent.
schaal-kort-dorpsrand|*|3:10|45:100|t|De dorpsrand is op de kaart {a} cm. Elke cm staat voor {b} m. Bereken de echte randlengte in m.|{a} × {b} = {answer} m.|Overal op deze kaart gebruik je dezelfde schaal.
schaal-halte-en-school|*|3:10|90:180|r|Een klassenkaart toont een rechte afstand van {a} cm. Per cm is dat {b} m. Hoeveel echte meters is de lijn?|{a} × {b} = {answer} m.|Je rekent een rechte lijn om, niet de route langs wegen.
 `);
 const shorter2=comparisons(2,`
route-gracht|school|plein|de brug|de kade|90|65|80|100
route-markt|bibliotheek|markt|de kerk|de fietsenstalling|45|56|40|70
route-tuin|park|moestuin|de vijver|de speeltuin|120|85|105|90
route-winkel|bushalte|winkel|het plein|de steeg|52|64|80|45
route-schuur|dorpsingang|schuur|de molen|de wilg|111|85|79|108
route-atelier|foyer|atelier|de keuken|de gang|14|12|11|10
route-voetbal|kantine|veld|het paadje|het hek|32|23|37|31
route-sporthal|plein|sporthal|school|de speeltuin|95|45|40|92
 `);
 const keyToMap=choiceTable(q,2,'apply',`
waterkleur|De legenda van een kaart noemt een blauw vlak ‘vijver’. Waar wijs je de vijver aan?|In een blauw vlak|Op een gestippelde lijn|Bij de noordpijl|In deze legenda staat blauw voor vijver. Kaarten kunnen andere kleuren gebruiken.
fietspad|Paarse stippels betekenen fietspad, paarse strepen buslijn. Welke volg je op de fiets?|De paarse stippels|De paarse strepen|Alle paarse lijnen|Lees behalve de kleur ook het verschil tussen de lijnvormen.
schaal-1-tot-100|Een plattegrond heeft schaal 1 : 100. Wat stelt 1 cm op papier voor?|100 cm in het echt|1 km in het echt|100 m in het echt|Eén centimeter op papier staat voor honderd centimeter in het echt.
west-op-gedraaide-kaart|De noordpijl van je gedraaide kaart wijst naar links. Welke kant op de kaart is nu het oosten?|Boven|Onder|Rechts|Draai in gedachten een kwartslag rechts vanaf de noordpijl. Op deze kaart ga je dan omhoog.
richting-tegenover|Je loopt recht naar het westen en draait daarna om naar je start. Welke kant kijk je op?|Oosten|Noorden|Zuiden|Oost is tegenovergesteld aan west.
vak-kolom|Op de kaart zijn letters de kolommen en getallen de rijen. In welke kolom staat vak C3?|C|3|B|De letter in de code is de kolom. Hier is dat C.
 `);
 const steps3=walks(3,'apply',`
A1|S2|E3|N
A1|E3|S|W2
A2|N|E3|S2
A2|E2|N|W
A3|E3|N2|W2
A3|N2|E2|S2
B1|S|E2|N
B2|W|S|E3
B3|N2|E|S
C1|W2|S2|E2
C2|E|N|W3
C3|W2|N|E
D1|W3|S|E2
D3|N2|W2|S
 `);
 const detour=comparisons(3,`
omleiding-steeg|poort|fontein|de boog|het bruggetje|137|183|169|141
omleiding-bus|sporthal|bushalte|de kinderboerderij|de markt|240|185|175|260
omleiding-vijver|bibliotheek|park|de vlonder|de hoge brug|151|229|141|242
omleiding-fiets|school|zwembad|het bospaadje|de gracht|367|285|290|349
omleiding-weide|boerderij|andere oever|sluis A|sluis B|229|174|188|233
omleiding-club|plein|sportclub|de noordpoort|de oostpoort|321|459|399|390
omleiding-klei|overstap|museum|de rode wijk|de gele wijk|488|479|493|460
omleiding-historisch|museum|archief|het hofje|de trap|78|59|92|51
omleiding-kapel|dorpsrand|kerk|het zandpad|de molen|143|241|223|172
omleiding-boeken|leeszaal|sorteerkamer|het atrium|de liftgang|21|27|33|14
omleiding-water|de kade|het havenkantoor|de dijk|het park|287|313|275|309
omleiding-pond|fietsenrek|het veer|de hoekkade|de rij woningen|228|236|179|294
omleiding-klas|schoolplein|het verkeerplein|de hoofdstraat|de poort|267|138|167|250
omleiding-station|station|de werf|de brede brug|de oude sluis|473|550|516|493
 `);
 const estimates=lines(`
rietbrug|van huis naar rietbrug|1 op 500|7|35|70|350|1 cm op de kaart is 5 m; 7 × 5 is 35 m.
alleehuis|langs de laan|1 op 2.000|4|80|40|800|1 cm staat voor 20 m en 4 × 20 is 80 m.
waterbocht|langs de waterbocht|1 op 5.000|5|250|25|500|Vijf centimeter staat voor vijf maal 50 m.
stadspark|van ingang naar vijver|1 op 10.000|9|900|90|1.800|Negen centimeter staat voor negen maal 100 m.
eilandpad|over het eiland|1 op 8.000|6|480|48|960|Zes centimeter staat voor zes maal 80 m.
ringpark|van brug naar markt|1 op 12.000|4|480|240|4.800|Vier centimeter staat voor vier maal 120 m.
bibliotheekpad|langs de bibliotheek|1 op 250|8|20|40|80|Acht centimeter staat voor acht maal 2,5 m.
klein-plein|dwars over het plein|1 op 750|12|90|45|180|Twaalf centimeter staat voor twaalf maal 7,5 m.
 `).map(([id,context,scale,length,right,w1,w2,why])=>geometry(`schat-${id}`,3,'reason',`Op een kaart met schaal ${scale} meet je ${length} cm ${context}. Hoeveel meter is dat in het echt?`,`${right} m`,[`${w1} m`,`${w2} m`],why,'Bereken eerst hoeveel meter in het echt bij één cm hoort.'));
 const intersections=lines(`
A1|C3
B1|A2
C1|D3
D1|B2
A2|B1
B2|C1
C2|D3
D2|A1
A3|C2
B3|D1
C3|A2
 `).map(([sameRow,sameCol])=>{
  const target=sameCol[0]+sameRow[1];
  return q.map(`snij-${sameRow}-${sameCol}`,3,'reason',`Zoek het vak in dezelfde rij als ${names[sameRow]} (${sameRow}) én dezelfde kolom als ${names[sameCol]} (${sameCol}). Klik op de kruising.`,target,`Het getal is ${sameRow[1]} en de letter is ${sameCol[0]}; het vak is ${target}.`, 'De rij gaat van links naar rechts, de kolom van boven naar beneden.');
 });
 return [...recognize,...steps1,...basicScale,...signFacts,...steps2,...reverseScale,...shorter2,...keyToMap,...steps3,...detour,...estimates,...intersections];
}
