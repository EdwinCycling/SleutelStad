import {cities} from './question-bank-cities.mjs';
import {lines,maker} from './question-bank-common.mjs';
const q=maker('geo','Aardrijkskunde','maproom');
const lookup=new Map(cities.map(([name,code,lat,lon,capital])=>[name,{name,code,lat,lon,capital}]));
function city(name){const row=lookup.get(name);if(!row)throw Error(`Onbekende stad: ${name}`);return row;}
const lang=new Intl.DisplayNames('nl',{type:'region'});
const country=code=>lang.of(code);
const countryIn=code=>(code==='GB'?'het ':code==='US'?'de ':'')+country(code);
const list=(...items)=>items.join(', ');
const radians=x=>x*Math.PI/180;
export function asTheCrowFliesKm(first,second){
 const a=city(first),b=city(second);
 const square=Math.sin(radians(b.lat-a.lat)/2)**2+Math.cos(radians(a.lat))*Math.cos(radians(b.lat))*Math.sin(radians(b.lon-a.lon)/2)**2;
 return 6371.0088*2*Math.asin(Math.sqrt(Math.min(1,square)));
}
const roundKm=km=>{const step=km<35?1:km<130?5:km<500?10:km<1500?25:km<3000?50:100;return Math.round(km/step)*step;};
const val=km=>`${km.toLocaleString('nl-NL')} km`;

export function geographyQuestions(){
 const countryOf=lines(`
Amsterdam|BE|DE
Rotterdam|DE|BE
Utrecht|BE|FR
Groningen|DE|DK
Maastricht|BE|DE
Brussel|NL|FR
Antwerpen|NL|DE
Gent|NL|FR
Brugge|NL|DE
Parijs|BE|IT
Rijsel (Lille)|BE|CH
Lyon|BE|IT
Bordeaux|ES|PT
Berlijn|PL|AT
Keulen|NL|BE
Hamburg|DK|NL
München|AT|CH
Londen|IE|NL
Manchester|IE|DE
Edinburgh|IE|IS
Dublin|GB|IS
Cork|GB|BE
Luxemburg-stad|BE|CH
Zürich|AT|DE
 `).map(([name,...wrong])=>{
  const {code}=city(name);if(wrong.includes(code))throw Error(`Fout land als afleider: ${name}`);
  return q.choice(`land-${name}`,1,'recognize',`In welk land ligt ${name}?`,country(code),wrong.map(country),`${name} ligt in ${countryIn(code)}. Je kunt de stad terugvinden met de atlas.`,name==='Edinburgh'?'Schotland hoort bij dit land.':'Bedenk waar deze stad op de kaart van Europa ligt.',{station:'wall'});
 });
 const province=lines(`
Den Haag|Zuid-Holland|Noord-Holland|Zeeland|Deze stad ligt aan de Noordzeekust bij Scheveningen.
Haarlem|Noord-Holland|Utrecht|Flevoland|Ten westen van Amsterdam vind je deze stad.
Middelburg|Zeeland|Noord-Brabant|Limburg|De stad ligt op Walcheren.
Den Bosch|Noord-Brabant|Gelderland|Limburg|De stad ligt ten zuiden van de Maas.
Arnhem|Gelderland|Utrecht|Overijssel|De Veluwe ligt in dezelfde provincie.
Zwolle|Overijssel|Gelderland|Drenthe|Zoek bij de rivier de IJssel.
Assen|Drenthe|Friesland|Groningen|Assen ligt ten zuiden van de stad Groningen.
Leeuwarden|Friesland|Groningen|Drenthe|De naam Fryslân kom je ook tegen.
Lelystad|Flevoland|Noord-Holland|Overijssel|De stad is gebouwd op land dat vroeger onder water lag.
Utrecht|Utrecht|Gelderland|Noord-Holland|Stad en provincie hebben dezelfde naam.
Groningen|Groningen|Friesland|Drenthe|Stad en provincie hebben dezelfde naam.
Maastricht|Limburg|Noord-Brabant|Zeeland|Denk aan de lange, zuidelijke uitloper van Nederland.
 `).map(([name,answer,a,b,hint])=>q.choice(`provincie-${name}`,1,'recognize',`In welke Nederlandse provincie ligt de stad ${name}?`,answer,[a,b],`De stad ${name} ligt in de provincie ${answer}.`,hint,{station:'wall'}));
 const town=lines(`
BE|Luik|Bremen|Lyon
FR|Toulouse|Valencia|Florence
ES|Sevilla|Napels|Porto
IT|Venetië|Bazel|Bordeaux
PT|Porto|Bordeaux|Valencia
DE|Bremen|Lyon|Zürich
 `).map(([code,right,...wrong])=>{
  if(city(right).code!==code||wrong.some(n=>city(n).code===code))throw Error(`Foute stad-landset: ${code}`);
  return q.choice(`stad-in-${code}`,1,'recognize',`Welke van deze steden ligt in ${countryIn(code)}?`,right,wrong,`${right} ligt in ${countryIn(code)}. ${wrong.map(n=>`${n} ligt in ${countryIn(city(n).code)}`).join('; ')}.`, 'Een stad hoeft geen hoofdstad te zijn.');
 });
 const capitals=lines(`
Lissabon|Madrid|Athene
Madrid|Lissabon|Rome
Rome|Parijs|Wenen
Athene|Rome|Sofia
Wenen|Praag|Boedapest
Kopenhagen|Oslo|Stockholm
Stockholm|Helsinki|Kopenhagen
Oslo|Stockholm|Helsinki
Helsinki|Tallinn|Oslo
Warschau|Praag|Boekarest
Praag|Wenen|Warschau
Boedapest|Boekarest|Sofia
Boekarest|Boedapest|Belgrado
Sofia|Boekarest|Athene
Zagreb|Ljubljana|Belgrado
Ljubljana|Zagreb|Wenen
Riga|Vilnius|Tallinn
Reykjavik|Oslo|Dublin
Tokio|Osaka|Kyoto
Peking (Beijing)|Shanghai|Tokio
Caïro|Alexandrië|Rabat
Rabat|Casablanca|Caïro
Ottawa|Toronto|Vancouver
Mexico-Stad|Washington D.C.|Bogotá
Brasília|Rio de Janeiro|São Paulo
Buenos Aires|Lima (Peru)|Brasília
Canberra|Sydney|Melbourne
Wellington|Auckland|Canberra
 `).map(([name,...wrong])=>{
  const {code,capital}=city(name);if(!capital||wrong.some(n=>city(n).code===code&&city(n).capital))throw Error(`Ongeldige hoofdstadset: ${name}`);
  return q.choice(`hoofdstad-${name}`,2,'recognize',`Wat is de hoofdstad van ${countryIn(code)}?`,name,wrong,`${name} is de hoofdstad van ${countryIn(code)}.`,code==='AU'?'Dit is niet de stad met het beroemde Opera House.':'De grootste stad is niet altijd de hoofdstad.',{station:'pc'});
 });
 const suspect=lines(`
CH|Zürich|Graz|Bremen
PL|Krakau|Praag|Riga
GR|Thessaloniki|Valencia|Luik
IE|Galway|Hamburg|Brugge
SE|Göteborg|Turku|Kopenhagen
CA|Montréal|Liverpool|Melbourne
US|San Francisco|Toronto|Cork
BR|São Paulo|Buenos Aires|Lima (Peru)
JP|Osaka|Shanghai|Hanoi
IN|Mumbai (Bombay)|Nairobi|Bangkok
 `).map(([code,right,...wrong])=>{
  if(city(right).code!==code||wrong.some(n=>city(n).code===code))throw Error(`Ongeldige stadopties ${code}`);
  return q.choice(`pakketpost-${code}`,2,'apply',`Een pakket met landcode ${code} gaat naar ${countryIn(code)}. Voor welke plaats kan dit adres kloppen?`,right,wrong,`${right} ligt in ${countryIn(code)}; de andere twee steden liggen in andere landen.`, 'Controleer bij iedere bestemming het land.',{station:'market'});
 });
 const travelSets=lines(`
ES|Barcelona|Valencia|Porto|Toulouse
IT|Milaan|Napels|Nice|Athene
DE|Hamburg|Frankfurt am Main|Zürich|Bazel
CA|Toronto|Vancouver|New York|Liverpool
 `).map(([code,a,b,c,d])=>{
  if([a,b].some(n=>city(n).code!==code)||[c,d].some(n=>city(n).code===code))throw Error(`Ongeldige reisreeks ${code}`);
  return q.multi(`reisplan-${code}`,2,'apply',`Een klas maakt een reisgids over ${countryIn(code)}. Welke twee steden kunnen erin?`,[a,b],[c,d],`${a} en ${b} liggen allebei in ${countryIn(code)}.`, 'De opdracht vraagt twee steden in hetzelfde land.',{station:'office'});
 });
 const estimatePairs=lines(`
Amsterdam|Rotterdam
Den Haag|Utrecht
Rotterdam|Maastricht
Utrecht|Groningen
Amsterdam|Brussel
Eindhoven|Antwerpen
Amsterdam|Londen
Den Haag|Parijs
Brussel|Berlijn
Hamburg|Kopenhagen
Oslo|Stockholm
Londen|Dublin
Parijs|Rome
Lissabon|Madrid
Madrid|Barcelona
Wenen|Praag
Berlijn|Warschau
Riga|Tallinn
New York|Toronto
San Francisco|Los Angeles
Tokio|Osaka
Sydney|Melbourne
Rabat|Caïro
Londen|New York
 `).map(([a,b])=>{
  const km=asTheCrowFliesKm(a,b),right=roundKm(km),low=roundKm(km*.62),high=roundKm(km*1.52);
  const shown=val(right);
  return q.choice(`schat-${a}-${b}`,3,'apply',`Welke schatting past het best bij de afstand hemelsbreed tussen ${a} en ${b}?`,shown,[val(low),val(high)],`Ongeveer ${shown}. Hemelsbreed betekent: in een rechte lijn van stadspunt naar stadspunt. Een weg kan veel langer zijn.`, 'Denk aan de rechte lijn op een kaart, zonder omwegen.');
 });
 const distanceComparisons=lines(`
Amsterdam|Groningen|Brussel|Parijs
Rotterdam|Utrecht|Antwerpen|Hamburg
Den Haag|Rotterdam|Eindhoven|Berlijn
Brussel|Antwerpen|Londen|Kopenhagen
Parijs|Lyon|Madrid|Oslo
Berlijn|Hamburg|Wenen|Rome
Rome|Napels|Athene|Dublin
Lissabon|Porto|Barcelona|Warschau
New York|Toronto|Washington D.C.|Los Angeles
Vancouver|Los Angeles|Toronto|Mexico-Stad
Tokio|Osaka|Seoel|Bangkok
Sydney|Melbourne|Auckland|Tokio
 `).map(([start,...to],i)=>{
  const [a,b,c]=to;
  const sorted=[a,b,c].map(name=>[name,asTheCrowFliesKm(start,name)]).sort((a,b)=>a[1]-b[1]);
  if(sorted[1][1]-sorted[0][1]<15||sorted[2][1]-sorted[1][1]<15)throw Error(`Afstanden te dicht op elkaar: ${start}`);
  const nearby=i%2===0;
  return q.choice(`vergelijk-${start}`,3,'reason',`Je tekent rechte lijnen van ${start} naar drie steden. Naar welke stad is de lijn het ${nearby?'kortst':'langst'}?`,sorted[nearby?0:2][0],sorted.filter((_,k)=>k!==(nearby?0:2)).map(([name])=>name),`De afstanden hemelsbreed zijn ongeveer ${sorted.map(([name,km])=>`${val(roundKm(km))} naar ${name}`).join(', ')}.`, 'Vergelijk de drie rechte lijnen vanuit hetzelfde startpunt.');
 });
 const positionRows=lines(`
noordelijkst|Amsterdam|Kopenhagen|Madrid
zuidelijkst|Parijs|Rome|Stockholm
westelijkst|Lissabon|Rome|Madrid
oostelijkst|Berlijn|Warschau|Dublin
noordelijkst|Helsinki|Riga|Warschau
zuidelijkst|Caïro|Rabat|Athene
westelijkst|New York|Vancouver|Toronto
oostelijkst|Tokio|Seoel|Bangkok
zuidelijkst|Wellington|Sydney|Auckland
noordelijkst|Oslo|Dublin|Tallinn
 `).map(([direction,...names])=>{
  const lat=direction==='noordelijkst'||direction==='zuidelijkst', axis=lat?'lat':'lon';
  const desc=direction==='noordelijkst'||direction==='oostelijkst';
  const sorted=names.map(city).sort((a,b)=>desc?b[axis]-a[axis]:a[axis]-b[axis]);
  const degree=(x,lat)=>`${Math.abs(Math.round(x))}° ${lat?(x>=0?'NB':'ZB'):(x>=0?'OL':'WL')}`;
  if(Math.round(sorted[0][axis])===Math.round(sorted[1][axis]))throw Error(`Afgeronde coördinaten gelijk: ${names.join(', ')}`);
  const numbers=list(...names.map(name=>`${name} ${degree(city(name)[axis],lat)}`));
  return q.choice(`richting-${direction}-${names[0]}`,3,'reason',`Welke stad ligt het ${direction}? Gebruik de afgeronde coördinaten: ${numbers}.`,sorted[0].name,sorted.slice(1).map(x=>x.name),`${sorted[0].name} ligt hier het ${direction}. ${lat?'Breedteligging geeft noord of zuid aan.':'Lengteligging geeft oost of west aan.'}`,lat?'NB betekent noorderbreedte; ZB betekent zuiderbreedte.':'OL betekent oosterlengte; WL betekent westerlengte.');
 });
 return [...countryOf,...province,...town,...capitals,...suspect,...travelSets,...estimatePairs,...distanceComparisons,...positionRows];
}
