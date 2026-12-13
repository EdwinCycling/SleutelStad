import {catalog,subjects,stations,selectQuestions,decodeLesson,encodeLesson} from './lessons.js';
export const esc=x=>String(x).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const el=(root,id)=>root.querySelector('#'+id);
const options=a=>a.map(v=>'<option>'+esc(v)+'</option>').join('');
const stationOptions=Object.entries(stations).map(([v,label])=>'<option value="'+v+'">'+label+'</option>').join('');
async function copy(txt,field){try{await navigator.clipboard.writeText(txt);return true;}catch{field.focus();field.select();return false;}}
export function showJoin(card,onStart,onBack){
 const code=location.hash.startsWith('#les=')?location.hash.slice(5):'';
 card.innerHTML='<div class="eyebrow">LEERLING · LESROUTE</div><h2>Voer je lescode in.</h2><p>Je speelt de opdrachten die je leraar heeft gekozen.</p><form id="joinForm" class="form"><label>Lescode<textarea id="joincode" rows="3" maxlength="25000" spellcheck="false" required></textarea></label><p class="formfeedback" role="status" id="joinfeedback"></p><div class="line"><button class="primary" type="submit">Start lesroute</button><button type="button" id="back">Terug</button></div></form>';
 el(card,'joincode').value=code;
 el(card,'joinForm').onsubmit=e=>{e.preventDefault();try{onStart(decodeLesson(el(card,'joincode').value));}catch(err){el(card,'joinfeedback').textContent=err.message;}};
 el(card,'back').onclick=onBack;el(card,'joincode').focus();
}
export function showTeacher(card,onStart,onBack){
 const chosen=new Set(['bus-tijd-01','taal-signaal-01']);let made=[],serial=0;
 card.innerHTML=`
 <div class="eyebrow">LERAAR · ROUTEBOUWER</div><h2>Maak een lesroute.</h2>
 <p>Kies opdrachten voor je klas. Je kunt rekenen en taal combineren, of één vak kiezen.</p>
 <div class="form">
 <div class="formgrid"><label>Naam van de route<input id="lessonName" maxlength="60" value="Rondje door de wijk"></label><label>Groep<select id="group">${options([6,7,8])}</select></label><label>Richtduur (minuten)<input id="minutes" type="number" min="3" max="45" value="15"></label></div>
 <fieldset><legend>Spelregels</legend><div class="pillset"><label><input type="checkbox" id="freeRoute" checked> Vrije volgorde</label><label><input type="checkbox" id="answerHints" checked> Antwoordhints toestaan</label></div><p class="hint">Zet vrije volgorde uit om de selectievolgorde te gebruiken. De radar blijft in beide standen werken.</p></fieldset>
 <fieldset><legend>Toon vakken</legend><div class="pillset">${subjects.map(s=>'<label><input type="checkbox" class="subject" value="'+s+'" checked> '+s+'</label>').join('')}</div></fieldset>
 <label>Toon moeilijkheid<select id="level"><option value="0">Alle niveaus</option><option value="1">1 · Instap</option><option value="2">2 · Basis</option><option value="3">3 · Uitdaging</option></select></label>
 <div><button id="replaceSelection">Kies alleen deze filters</button></div><div class="questionlist" id="questions"></div><p id="count" class="hint" role="status"></p>
 <details id="customPanel"><summary>Voeg een eigen vraag toe</summary>
 <form id="ownForm" class="form">
 <div class="formgrid"><label>Vak<select id="ownSubject">${options(subjects)}</select></label><label>Niveau<select id="ownLevel">${options([1,2,3])}</select></label><label>Locatie<select id="ownStation">${stationOptions}</select></label></div>
 <label>Vraag<input id="ownTitle" required maxlength="220"></label>
 <div class="formgrid"><label>Antwoord A<input id="ownA" required maxlength="100"></label><label>Antwoord B<input id="ownB" required maxlength="100"></label><label>Antwoord C<input id="ownC" required maxlength="100"></label></div>
 <label>Goed antwoord<select id="ownCorrect" aria-label="Goed antwoord"><option value="0">A</option><option value="1">B</option><option value="2">C</option></select></label>
 <label>Uitleg na een goed antwoord<input id="ownExplain" required maxlength="220"></label><label>Hint (optioneel, zonder het antwoord)<input id="ownHint" maxlength="220"></label><div><button type="submit">Voeg vraag toe</button></div></form></details>
 <p class="hint">De code bevat de vragen én antwoorden. Gebruik geen privégegevens of geheime toetsvragen. De site blijft privé.</p>
 <p class="formfeedback" id="lessonFeedback" role="status"></p><div class="line"><button class="primary" id="generate">Maak lescode</button><button id="trial">Speel de route</button><button id="back">Terug</button></div>
 <div id="output" hidden class="form"><label>Lescode<textarea id="lessonCode" rows="2" readonly></textarea></label><label>Leslink<input id="lessonLink" readonly></label><div class="line"><button id="copyCode">Kopieer code</button><button id="copyLink">Kopieer link</button></div></div></div>`;
 const get=id=>el(card,id);get('group').value='7';
 function visibleCatalog(){
  const groups=Array.from(card.querySelectorAll('.subject:checked'),x=>x.value), level=+get('level').value;
  return selectQuestions(groups,level||1,level||3);
 }
 function render(){
  const items=[...visibleCatalog(),...made];
  get('questions').innerHTML=items.map(q=>'<label class="qrow"><input type="checkbox" data-id="'+esc(q.id)+'" '+(chosen.has(q.id)?'checked':'')+'><span><b>'+esc(q.title)+'</b><small>'+esc(q.subject)+' · niveau '+q.level+' · '+esc(stations[q.station])+(q.id.startsWith('eigen-')?' · eigen vraag':'')+'</small></span></label>').join('')||'<p>Geen vragen met deze filters.</p>';
  const outside=[...chosen].filter(id=>!items.some(q=>q.id===id)).length;
  get('count').textContent=chosen.size+' geselecteerd'+(outside?' ('+outside+' buiten je filters)':'')+' · maximaal 12';
 }
 function dirty(){get('output').hidden=true;get('lessonFeedback').textContent='';}
 card.querySelectorAll('.subject').forEach(x=>x.onchange=render);get('level').onchange=render;
 get('replaceSelection').onclick=()=>{const list=visibleCatalog();for(const id of chosen)if(!id.startsWith('eigen-'))chosen.delete(id);for(const q of list)chosen.add(q.id);dirty();render();get('lessonFeedback').textContent='Selectie uit de bibliotheek vervangen. Eigen vragen blijven behouden.';};
 for(const id of ['lessonName','group','minutes','freeRoute','answerHints'])get(id).oninput=dirty;
 get('questions').onchange=e=>{const x=e.target;if(!x.dataset.id)return;if(x.checked)chosen.add(x.dataset.id);else chosen.delete(x.dataset.id);dirty();render();const item=Array.from(get('questions').querySelectorAll('[data-id]')).find(e=>e.dataset.id===x.dataset.id);item?.focus();};
 get('ownForm').onsubmit=e=>{
  e.preventDefault();dirty();
  const q={subject:get('ownSubject').value,level:+get('ownLevel').value,station:get('ownStation').value,title:get('ownTitle').value,answers:['A','B','C'].map(k=>get('own'+k).value),correct:+get('ownCorrect').value,explanation:get('ownExplain').value,hint:get('ownHint').value};
  try{encodeLesson({title:'Validatie',group:7,minutes:15,items:[q]});const id='eigen-'+(++serial);made.push({...q,id});chosen.add(id);e.target.reset();render();get('lessonFeedback').textContent='Eigen vraag toegevoegd en geselecteerd.';}catch(err){get('lessonFeedback').textContent=err.message;}
 };
 function build(){return encodeLesson({title:get('lessonName').value,group:+get('group').value,minutes:+get('minutes').value,free:get('freeRoute').checked,hints:get('answerHints').checked,items:[...chosen].map(id=>id.startsWith('eigen-')?made.find(q=>q.id===id):id)});}
 get('generate').onclick=()=>{try{const code=build();get('lessonCode').value=code;const u=new URL(location.href);u.hash='les='+code;get('lessonLink').value=u.href;get('output').hidden=false;get('lessonFeedback').textContent='Lescode klaar. De leslink werkt voor wie toegang heeft tot de site.';get('lessonCode').focus();}catch(err){get('lessonFeedback').textContent=err.message;}};
 get('trial').onclick=()=>{try{onStart(decodeLesson(build()));}catch(err){get('lessonFeedback').textContent=err.message;}};
 for(const [button,field] of [['copyCode','lessonCode'],['copyLink','lessonLink']])get(button).onclick=async()=>{get('lessonFeedback').textContent=await copy(get(field).value,get(field))?'Gekopieerd.':'Geselecteerd. Gebruik Ctrl+C (of Cmd+C).';};
 get('back').onclick=onBack;render();get('lessonName').focus();
}
