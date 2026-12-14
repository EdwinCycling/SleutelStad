// One short learning task per find. IDs match the stable alley mission IDs.
const tasks=[
 ['Rekenen · tijd',2,'Op de iPhone staat: ‘Boeken ophalen om 15.20’. Het is nu 14.55. Hoeveel minuten heb je nog?',['15 minuten','25 minuten','35 minuten'],1,'Van 14.55 tot 15.00 is 5 minuten. Daarna nog 20: samen 25 minuten.'],
 ['Taal · samenvatten',2,'In het boek staat: ‘Mila hoorde geritsel. Onder de heg zat een egel. Ze zette voorzichtig een bakje water neer.’ Welke zin vat dit het beste samen?',['Mila helpt een egel die ze bij de heg vindt.','Mila zet een heg om haar tuin.','Mila schrikt en rent weg.'],0,'Een samenvatting noemt de belangrijkste gebeurtenis: Mila vindt de egel en helpt hem.'],
 ['Rekenen · delen',1,'Je hangt 18 fietssleutels op aan 3 rekjes. Op elk rekje komen er evenveel. Hoeveel per rekje?',['3','9','6'],2,'18 gedeeld door 3 is 6. Op 3 rekjes met elk 6 sleutels passen er samen 18.'],
 ['Natuur · planten',1,'De zonnebloem heeft licht en aarde. Wat heeft het zaad ook nodig om te kiemen?',['Zout water','Water','Suiker'],1,'Een zaad neemt water op om te kunnen kiemen. Zout en suiker hoef je niet toe te voegen.'],
 ['Aardrijkskunde · richting',1,'Op deze kaart ligt het noorden boven. In welke richting ga je als je naar rechts loopt?',['Oost','West','Zuid'],0,'Met het noorden boven ligt het oosten rechts en het westen links.'],
 ['Natuur · waarnemen',2,'Je bekijkt twee vogelfoto’s. Welke notitie beschrijft iets dat je echt op de foto kunt zien?',['Deze vogel vindt regen vervelend.','Deze vogel kan niet zingen.','Deze vogel heeft een oranje snavel.'],2,'De kleur van een snavel kun je zien. Wat een vogel voelt of kan zingen, weet je niet uit één foto.'],
 ['Taal · woordsoort',1,'Onder de schets staat: ‘Aan de dunne tak groeien bladeren.’ Welk woord vertelt hoe de tak eruitziet?',['Tak','Dunne','Groeien'],1,'‘Dunne’ beschrijft de tak. Het is een bijvoeglijk naamwoord.'],
 ['Rekenen · inhoud',2,'De gieter kan 2 liter water bevatten. Er zit al 750 milliliter in. Hoeveel kan er nog bij?',['1.250 ml','1.750 ml','250 ml'],0,'2 liter is 2.000 ml. Trek daar 750 ml vanaf: er past nog 1.250 ml bij.'],
 ['Natuur · weer',2,'De weerpaal meet vandaag 7 mm regen en gisteren 3 mm. Welke uitspraak klopt?',['Vandaag viel precies twee keer zoveel regen.','Vandaag viel 10 mm regen.','Vandaag viel 4 mm meer regen dan gisteren.'],2,'Het verschil is 7 min 3: 4 mm. Samen over beide dagen is het 10 mm.'],
 ['Rekenen · patronen',1,'Aan deze kant van de straat staan de huisnummers 2, 4, 6 en 8. Welk nummer verwacht je daarna?',['9','10','12'],1,'De nummers zijn even. Tel steeds 2 erbij: na 8 komt 10.'],
 ['Natuur · geluid',2,'Een fietsbel maakt geluid als je hem laat rinkelen. Wat gebeurt er met het metaal van de bel?',['Het trilt.','Het smelt.','Het trekt vacuüm.'],0,'De bel trilt en laat ook de lucht eromheen trillen. Die trillingen hoor je als geluid.'],
 ['Natuur · seizoenen',1,'In welk seizoen vallen rijpe kastanjes in Nederland meestal van de boom?',['Lente','Zomer','Herfst'],2,'Kastanjes rijpen in de loop van het jaar en vallen meestal in de herfst.'],
 ['Natuur · dieren',2,'Waterdruppels glijden van veel vogelveren af. Waarom is dat handig voor een eend?',['Zo kan hij onder water ademen.','Zo wordt zijn verenpak minder snel doorweekt.','Zo worden zijn veren elke dag langer.'],1,'Een waterafstotend verenpak helpt een eend droog en warm te blijven.'],
 ['Rekenen · geld',2,'Drie speelpenningen zijn samen 75 dukaten waard. Ze zijn allemaal evenveel waard. Wat is één penning waard?',['25 dukaten','15 dukaten','30 dukaten'],0,'75 gedeeld door 3 is 25: 25 + 25 + 25 = 75.'],
 ['Aardrijkskunde · schaal',3,'Op de kade-kaart is elke centimeter 20 meter in het echt. Je meet 4,5 cm tussen de kade en de brug. Hoe ver is dat?',['45 meter','80 meter','90 meter'],2,'4 cm is 80 meter en een halve cm is 10 meter. Samen is dat 90 meter.'],
 ['Taal · samenstellingen',2,'Uit welke twee woorden is ‘hondenpoot’ opgebouwd?',['Hok en poot','Hond en poot','Honden en poten'],1,'De basiswoorden zijn hond en poot. In deze samenstelling hoor en schrijf je er ‘en’ tussen.'],
 ['Rekenen · breuken',2,'De sportfles is voor drie kwart gevuld. De hele fles kan 800 ml bevatten. Hoeveel zit erin?',['600 ml','200 ml','400 ml'],0,'Een kwart van 800 ml is 200 ml. Drie kwart is 3 × 200 = 600 ml.'],
 ['Taal · betekenis',2,'Wat bedoelt iemand meestal met ‘Dat boek verslond ik in één avond’?',['Ik at het papier op.','Ik scheurde de bladzijden eruit.','Ik las het boek snel en met veel plezier uit.'],2,'‘Een boek verslinden’ is figuurlijk: je leest zo graag verder dat je het snel uitleest.'],
 ['Rekenen · oppervlakte',2,'Je maakt een rechthoekig mozaïek van 5 rijen met 4 tegels per rij. Hoeveel tegels zijn er nodig?',['9','20','25'],1,'5 rijen van 4 tegels zijn samen 5 × 4 = 20 tegels.'],
 ['Rekenen · tafels',1,'De tuinbel klinkt 4 keer per bezoek. Er komen 6 bezoekers één voor één. Hoeveel keer klinkt hij?',['24','10','20'],0,'6 bezoekers × 4 keer bellen = 24 keer.'],
 ['Rekenen · tijd',2,'Op de iPhone staat: ‘Muziekles om 16.00’. De les duurt drie kwartier. Hoe laat is die klaar?',['16.30','17.15','16.45'],2,'Drie kwartier is 3 × 15 minuten: 45 minuten. De les eindigt om 16.45.'],
 ['Natuur · planten',1,'Je ziet muntbladeren. Welk zintuig helpt je de munt aan de typische geur te herkennen?',['Gehoor','Reuk','Zicht'],1,'Met je reuk neem je de geur waar. Met je zicht zie je alleen kenmerken als vorm en kleur.'],
 ['Taal · spelling',2,'Welke aanhef begint een Nederlandse ansichtkaart netjes?',['Beste Noor,','beste Noor','Beste noor,'],0,'Begin met een hoofdletter, schrijf de naam met een hoofdletter en zet een komma na de aanhef.'],
 ['Natuur · dieren',2,'Op het zwaluwenbord lees je dat veel zwaluwen in het najaar wegtrekken. Welke verklaring past het best?',['Ze leren dan pas vliegen.','Ze veranderen van kleur.','In de winter zijn hier minder vliegende insecten om te eten.'],2,'Veel zwaluwen trekken naar warmere gebieden, waar ze ook in de winter genoeg insecten vinden.'],
 ['Taal · leestekens',1,'Op de uitnodiging staat: ‘Kom jij ook naar de vertelavond’. Welk leesteken hoort aan het einde?',['Een komma','Een vraagteken','Een dubbele punt'],1,'De zin vraagt om een antwoord. Daarom eindig je met een vraagteken.']
];
export const ALLEY_QUIZZES=Object.freeze(Object.fromEntries(tasks.map(([subject,level,prompt,answers,correct,explanation],i)=>[
 'steegvondst-'+i,Object.freeze({subject,level,prompt,answers:Object.freeze(answers),correct,explanation})
])));

// A second item-specific question, then a short rotating subject bank.
const second=[
 ['Je telefoon heeft 25% batterij. Welke breuk hoort daarbij?', ['Een kwart','Een helft','Drie kwart'],0,'25% betekent 25 van de 100. Dat is een kwart.'],
 ['De schrijver vertelt wat er gebeurt. Wie maakt de tekeningen in het boek?', ['De uitgever','De illustrator','De drukker'],1,'Een illustrator maakt afbeeldingen die bij de tekst passen.'],
 ['Aan elke sleutelbos hangen 4 sleutels. Hoeveel sleutels hangen er aan 7 bossen?', ['11','24','28'],2,'7 × 4 is 28.'],
 ['Welk deel van een jonge zonnebloem neemt meestal water uit de grond op?', ['De wortels','De bloem','De bladeren'],0,'Wortels nemen water uit de grond op.'],
 ['Op een kaart met noord boven loop je twee blokken naar rechts en één naar links. Waar eindig je ten opzichte van de start?', ['Eén blok westelijk','Eén blok oostelijk','Eén blok noordelijk'],1,'Rechts is oost en links is west. Twee naar oost en één terug is één naar oost.'],
 ['Op de foto zie je drie mussen en twee merels. Welke uitspraak mag je hieruit niet afleiden?', ['Op de foto staan vijf vogels.','Op de foto staan meer mussen dan merels.','Er wonen meer mussen dan merels in heel Nederland.'],2,'Uit één foto kun je niet afleiden wat er in heel Nederland leeft.'],
 ['In het schetsboek lees je: “De takken bogen door de wind.” Wat is het werkwoord?', ['Bogen','Takken','Wind'],0,'“Bogen” zegt wat de takken deden. Het is een vorm van buigen.'],
 ['Je vult vier gieters van elk 1,5 liter. Hoeveel water gebruik je?', ['4 liter','6 liter','8 liter'],1,'Vier halve liters zijn twee hele liters. Tel ze op bij vier liter: zes liter.'],
 ['De weerpaal geeft 8 °C aan. ’s Nachts daalt de temperatuur met 10 graden. Wat geeft hij dan aan?', ['18 °C','2 °C','−2 °C'],2,'8 min 8 is 0. Twee graden verder omlaag kom je op −2 °C.'],
 ['Het pakket weegt 1 kg en 250 gram. Hoeveel gram is dat samen?', ['1.250 gram','1.025 gram','250 gram'],0,'1 kg is 1.000 gram. Met 250 erbij krijg je 1.250 gram.'],
 ['Je hoort de fietsbel achter je. Met welke lichaamsdelen merk je het geluid in de eerste plaats op?', ['Met je ogen','Met je oren','Met je neus'],1,'Je oren vangen de geluidstrillingen uit de lucht op.'],
 ['Wat kan er met een kastanje gebeuren als die op geschikte grond terechtkomt?', ['Hij wordt een bloem zonder blad.','Hij wordt een steen.','Er kan een nieuwe kastanjeboom uit groeien.'],2,'Een kastanje is een zaad. Als het kiemt, kan het uitgroeien tot een kastanjeboom.'],
 ['Waarmee verschillen vogels van alle andere levende diersoorten?', ['Ze hebben veren.','Ze hebben ogen.','Ze leggen eieren.'],0,'Alle vogels hebben veren. Ook veel andere dieren hebben ogen of leggen eieren.'],
 ['Je hebt 120 dukaten en geeft er 45 uit. Hoeveel houd je over?', ['65','75','85'],1,'120 min 40 is 80. Nog 5 eraf geeft 75.'],
 ['Op de kaart ligt de oever aan je westkant. Je kijkt naar het noorden. Aan welke kant is de oever?', ['Rechts','Achter je','Links'],2,'Als je naar het noorden kijkt, is het westen links van je.'],
 ['Op het naamplaatje staat: “Moos is jonger dan Noor.” Is Noor ouder of jonger dan Moos?', ['Ouder','Jonger','Precies even oud'],0,'Als Moos jonger is dan Noor, is Noor ouder dan Moos.'],
 ['In de fles zit een halve liter water. Hoeveel milliliter is dat?', ['50 ml','500 ml','5.000 ml'],1,'Een liter is 1.000 ml. De helft daarvan is 500 ml.'],
 ['“Toen de voorleesmiddag begon, werd het muisstil.” Wat betekent “muisstil”?', ['De kinderen zagen muizen.','Het geluid kwam van muizen.','Je hoorde bijna niets.'],2,'Muisstil betekent dat het heel erg stil is.'],
 ['Er zijn 24 tegels. Je maakt 6 gelijke rijen. Hoeveel tegels komen in elke rij?', ['4','6','18'],0,'24 gedeeld door 6 is 4 tegels per rij.'],
 ['De bel rinkelt eens per drie seconden. Hij klinkt op seconde nul voor het eerst. Wanneer klinkt hij voor de vierde keer?', ['6 seconden','9 seconden','12 seconden'],1,'De vier keren zijn op seconde 0, 3, 6 en 9.'],
 ['Muziekles begint om 16.00. Het is nu 15.35 en je loopt 15 minuten. Hoeveel minuten ben je te vroeg?', ['5 minuten','15 minuten','10 minuten'],2,'Om 15.50 ben je er. Tot 16.00 is het dan nog 10 minuten.'],
 ['Waar op een muntplant groeien nieuwe bladeren?', ['Aan de stengel','Alleen onder de grond','Op de bloemknoppen van andere planten'],0,'De bladeren groeien vanuit punten aan de stengel.'],
 ['Op welke plek schrijf je op een ansichtkaart meestal het adres van de ontvanger?', ['Links bij je bericht','Rechts, onder de postzegel','Over de afbeelding op de voorkant'],1,'Op de achterkant staat je bericht meestal links en het adres rechts.'],
 ['Een zwaluw heeft een gevorkte staart. Welke vorm bedoelt het bord?', ['Een cirkel','Een rechte streep','Een staart die aan het einde in twee punten splitst'],2,'“Gevorkt” betekent dat het uiteinde in twee takken of punten splitst.'],
 ['Op de uitnodiging staat: “Neem je vriend mee!” Wat doet de schrijver met die zin?', ['De schrijver spoort je aan.','De schrijver stelt een vraag.','De schrijver zegt wat gisteren gebeurde.'],0,'De zin zegt wat je kunt doen en gebruikt een uitroepteken: het is een aansporing.']
];
function choiceFor(base,[prompt,answers,correct,explanation]){
 return {subject:base.subject,level:base.level,prompt,answers,correct,explanation};
}
export function questionForAlley(id,completed=0){
 const base=ALLEY_QUIZZES[id];
 if(!base||!completed)return base;
 const slot=Number(id.slice('steegvondst-'.length));
 if(completed===1)return choiceFor(base,second[slot]);
 const domain=base.subject.split(' · ')[0];
 const peers=Object.values(ALLEY_QUIZZES).filter(q=>q!==base&&q.subject.startsWith(domain+' · '));
 // Use each authored question once at this place. Later rounds use fresh numbers.
 const round=completed-2;
 if(round<peers.length)return peers[(round+slot)%peers.length];
 const n=round-peers.length, kind=n%4, x=8+Math.floor(n/4)*2+slot%5, y=3+slot%4;
 let prompt,answer,explanation,subject;
 if(kind===0){
  answer=x-y;
  prompt='Bij deze plek zijn '+x+' voorwerpen gevonden. '+y+' zijn terug bij hun eigenaar. Hoeveel liggen er nog?';
  explanation=x+' min '+y+' is '+answer+'. Dat zijn de voorwerpen die nog op hun eigenaar wachten.';
  subject='Rekenen · aftrekken';
 }else if(kind===1){
  answer=x*y;
  prompt='Er staan '+y+' dozen met elk '+x+' kaartjes klaar voor de speurtocht. Hoeveel kaartjes zijn dat samen?';
  explanation=y+' keer '+x+' is '+answer+'.';
  subject='Rekenen · vermenigvuldigen';
 }else if(kind===2){
  answer=x+y;
  prompt='Naar de ene bestemming loop je '+x+' minuten. Daarna loop je nog '+y+' minuten naar de volgende. Hoeveel minuten loop je in totaal?';
  explanation=x+' plus '+y+' is '+answer+' minuten.';
  subject='Rekenen · tijd';
 }else{
  answer=x;
  prompt='Op het plein verdeel je '+(x*y)+' kaartjes eerlijk over '+y+' teams. Hoeveel kaartjes krijgt elk team?';
  explanation=(x*y)+' gedeeld door '+y+' is '+x+'.';
  subject='Rekenen · delen';
 }
 const options=[answer-2,answer,answer+2];
 const offset=(slot+n)%3;
 return {subject,level:2,prompt,
  answers:options.slice(offset).concat(options.slice(0,offset)).map(String),correct:(4-offset)%3,explanation};
}
