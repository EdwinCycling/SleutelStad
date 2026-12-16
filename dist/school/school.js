import {WATERLINT_CHEST} from '../waterlint-hunt.js';
import {schoolPlaceLabel,cityPlaceWaiting,LETTERPERS_PC} from './city-places.js';
import {mathTypes,withTerms,minimumTerms,maxMathValue,suggestedMathMax} from './math-lesson-options.js';
import { icon } from '../ui/icons.js';
import {mountProgress} from './progress.js';
import {mountLessonReport} from './lesson-report.js';
import {listPeople} from './people-roster.js';
import {listQuestions,changedLabel} from './question-list.js';
import {reviewGesture,questionAnswers} from './question-review.js';
const $=s=>document.querySelector(s),app=$('#app'),notice=$('#notice');
const esc=x=>String(x??'').replace(/[<>&"']/g,k=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[k]));
const station=new URLSearchParams(location.search).get('plek');
const embedded=Boolean(station&&parent!==window);
if(embedded)document.body.classList.add('in-city');
const names={choice:'Meerkeuze',truth:'Waar of niet waar',number:'Getal invullen',short:'Kort antwoord',multi:'Meerdere antwoorden',order:'Zet op volgorde',match:'Koppelen',map:'Klik op de kaart'};
const places={pc:'Bibliotheek-pc',bus:'Bushalte',wall:'Wandscherm',office:'Stadsatelier',home:'Lindehuis',market:'Boekenmarkt',maproom:'Kaartenhuis'};
const mapPlaces={A1:'Boerderij',B1:'Bibliotheek',C1:'Boekenmarkt',D1:'Speeltuin',A2:'Moestuin',B2:'Plein',C2:'Fontein',D2:'Bushalte',A3:'School',B3:'Fietsenrek',C3:'Brug',D3:'Park'};
const subjects=['Aardrijkskunde','Rekenen','Taal','Geschiedenis','Kaartlezen','Natuur & techniek','Algemene kennis'];
const depths={recognize:'Herkennen',apply:'Toepassen',reason:'Redeneren'};
const levels={1:'1 · Instap',2:'2 · Basis',3:'3 · Uitdaging'};
const perPage=30, maxLessonPool=100;
const nlNumber=n=>n.toLocaleString('nl-NL');
let bankPage=1;
let peopleKind='student';
const peopleDefaults=()=>({term:'',group:'',role:'',sort:'az'});
const peopleFilters={student:peopleDefaults(),staff:peopleDefaults()};
const roleName={lead:'Hoofddocent',teacher:'Docent',student:'Leerling'};
const option=(v,label=v,sel=false)=>`<option value="${esc(v)}"${sel?' selected':''}>${esc(label)}</option>`;
const labelTitle=q=>q.variant?q.title.replaceAll('{a}','…').replaceAll('{b}','…')+' · wisselende getallen':q.title;
const flags=(a,b)=>a===b?' checked':'';
const alert=(s)=>{notice.textContent=s;notice.hidden=false;clearTimeout(showTimeout);showTimeout=setTimeout(()=>notice.hidden=true,5500);};
let issuedAccess=null;
let showTimeout,data,tab='lessen',activeLessonId='',groupId='',liveBusy=false,timerSample=null,editing=null,activeQ='',currentPlay=null,feedbackPending=false;
const groupName=id=>data.groups.find(g=>g.id===id)?.name||'Onbekende groep';
const lead=()=>data.person.role==='lead';
const schoolName=()=>data.school?.name||(()=>{try{return sessionStorage.getItem('ss-school-caption')||'Mijn school';}catch{return 'Mijn school';}})();
const goLogin=()=>location.replace('./inloggen.html');
async function api(action,body){
 const opts=body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)};
 const r=await fetch('./api/'+action,{...opts,cache:'no-store'});
 const payload=await r.json().catch(()=>({error:'De schoolserver is niet beschikbaar.'}));
 if(!r.ok)throw Object.assign(Error(payload.error),{status:r.status});return payload;
}
function account(){
 $('#account').innerHTML=data?`<div class="row"><span class="school-pill">${esc(data.person.name)} · ${roleName[data.person.role]}</span><button data-action="logout">Uitloggen</button></div>`:'<span class="school-pill">Mijn school</span>';
}
function teacherLayout(reportStudent=''){
 document.body.classList.add('teacher-room');
 const tabs=[
  ['lessen','Lessen','book'],
  ['live','Les volgen','radar'],
  ['groepen','Groepen','school'],
  ...(lead()?[['mensen','Leerlingen & docenten','people']]:[]),
  ['vragen','Vragenbank','spark'],
  ['voortgang','Voortgang','chart']
 ];
 const section=tab==='report'?'lessen':tab;
 app.innerHTML=`<section class="dash-head teacher-head"><div><p class="eyebrow">${esc(schoolName())} · Docentenkamer</p><h1>Hoi, ${esc(data.person.name)}.</h1><p>Bereid een les voor, volg je groep en kijk terug.</p></div><span class="school-pill">Schooltest</span></section>
  <div class="teacher-shell"><nav class="tabs teacher-nav" aria-label="Docentenmenu">${tabs.map(([id,label,glyph])=>`<button data-tab="${id}" ${section===id?'aria-current="page"':''}>${icon(glyph)}<span class="ss-icon-label">${label}</span></button>`).join('')}</nav><div id="section"></div></div>`;
 const block=$('#section');
 if(tab==='lessen'){block.innerHTML=lessons();filterLesson();}
 if(tab==='live'){block.innerHTML=livePanel();void refreshLive();}
 if(tab==='report'){block.innerHTML='<section id="lesson-report-view"></section>';void mountLessonReport($('#lesson-report-view'),api,activeLessonId);}
 if(tab==='voortgang')void mountProgress(block,api,reportStudent);
 if(tab==='vragen'){block.innerHTML=bank();filter();}
 if(tab==='mensen'&&lead()){block.innerHTML=people();renderPeopleList();}
 if(tab==='groepen')block.innerHTML=groups();
}
function lessonState(l){return !l.open?'Gestopt':l.expired?'Eindtijd bereikt':l.pausedAt||l.status==='paused'?'Gepauzeerd':'Open';}
const openLessons=()=>data.lessons.filter(l=>l.open).slice().reverse();
const endLabel=t=>new Date(t).toLocaleTimeString('nl-NL',{hour:'2-digit',minute:'2-digit'});
const lessonTimeLabel=l=>l.deadlineAt?'Tot '+endLabel(l.deadlineAt):'Max. '+l.minutes+' min.';
function todayDeadline(input){
 const [hours,minutes]=input.value.split(':').map(Number);
 return input.value?new Date().setHours(hours,minutes,0,0):0;
}
function changeLessonTimeMode(){
 const form=$('[data-form="lesson-start"]');if(!form)return;
 const fixed=form.elements.timeMode.value==='end';
 $('#lesson-minutes-field').hidden=fixed;$('#lesson-end-field').hidden=!fixed;
 form.elements.minutes.disabled=fixed;form.elements.endTime.disabled=!fixed;
}
function saveTeacherView(){try{sessionStorage.setItem('ss-teacher-view',JSON.stringify({name:data.person.name,tab,id:activeLessonId}));}catch{}}
const go=(next,id='')=>{tab=next;activeLessonId=id||activeLessonId;editing=null;issuedAccess=null;teacherLayout();saveTeacherView();};
function lessonList(){
 return data.lessons.length?data.lessons.slice().reverse().map(l=>`<article class="card lesson-list-card"><div><h3>${esc(l.title)}</h3><p>${esc(groupName(l.groupId))} · ${l.questionCount} vragen · ${lessonTimeLabel(l)}</p></div><span class="lesson-badge ${l.open?'running':''}">${lessonState(l)}</span><button type="button" class="${l.open?'primary':''}" data-${l.open?'live-lesson':'report-lesson'}="${esc(l.id)}">${l.open?'Volg les':'Open lesrapport'}</button></article>`).join(''):'<p class="muted">Je hebt nog geen lessen gestart.</p>';
}
function requestCards(lessonId){
 const l=data.lessons.find(l=>l.id===lessonId);
 const requests=data.requests.filter(r=>!lessonId||r.lessonId===lessonId);
 if(!requests.length)return '<p class="muted">Nog geen aanvragen. Laat een leerling de les kiezen en toegang vragen.</p>';
 return requests.map(r=>`<article class="card"><h3>${esc(r.student)}</h3><p>${esc(r.lesson)} · ${({waiting:'Wacht op toestemming',approved:'Startcode klaar',playing:'Speelt nu',ended:'Tijd voorbij',paused:'Gepauzeerd',complete:'Afgerond'})[r.state]}</p>
  ${r.pin?`<p>Geef deze eenmalige startcode aan de leerling: <strong class="code">${r.pin}</strong></p>`:''}
  ${['waiting','approved'].includes(r.state)?`<form data-form="approve" class="row"><input type="hidden" name="id" value="${r.id}">${l?.deadlineAt?`<span class="tag">Tot ${endLabel(l.deadlineAt)}</span>`:`<label>Speeltijd in minuten<input name="minutes" type="number" min="1" max="${l?.minutes||45}" value="${Math.min(10,l?.minutes||10)}" required></label>`}<button>${r.pin?'Nieuwe code':'Geef toestemming'}</button></form>`:`<p>${r.done} vragen goed · ${r.points} B-punten</p>`}</article>`).join('');
}
function showLessonStep(step){
 const wizard=$('[data-form="lesson-start"]');if(!wizard)return;
 wizard.querySelectorAll('[data-lesson-step]').forEach(el=>{el.hidden=Number(el.dataset.lessonStep)!==step;});
 wizard.querySelectorAll('[data-step-label]').forEach(el=>{
  if(Number(el.dataset.stepLabel)===step)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');
 });
 $('#les-maken').scrollTop=0;
 wizard.querySelector('[data-lesson-step="'+step+'"] h3')?.focus();
}
function mathLessonForm(){
 return `<fieldset id="math-build" class="math-build" hidden disabled><legend>Rekenen op maat</legend>
 <p class="muted">Vink één of meer types aan. Stel het niveau en bereik per type in. De getallen in de uitkomst kunnen groter zijn dan het gekozen bereik.</p>
 <div class="math-options">${Object.entries(mathTypes).map(([id,[label,max,range]])=>`<section class="math-option">
  <label class="check"><input type="checkbox" name="mathTypes" value="${id}" ${id==='add'?'checked':''}> ${label}</label>
  <fieldset data-math-set="${id}" ${id==='add'?'':'disabled hidden'} aria-label="Instellingen voor ${label}"><div class="math-knobs">
   <label>Niveau<select name="math-${id}-level">${[1,2,3].map(n=>option(n,levels[n],n===1)).join('')}</select></label>
   <label>${range} vanaf<input type="number" name="math-${id}-min" min="${['money','decimal'].includes(id)?0:1}" max="${maxMathValue(id)}" value="${id==='tables'?2:1}" required></label>
   <label>Tot en met<input type="number" name="math-${id}-max" min="${['money','decimal'].includes(id)?0:1}" max="${maxMathValue(id)}" value="${max}" required></label>
   ${withTerms(id)?`<label>Max. getallen per som<select name="math-${id}-terms">${Array.from({length:6-minimumTerms(id)},(_,i)=>option(i+minimumTerms(id))).join('')}</select></label>`:''}
  </div></fieldset></section>`).join('')}</div>
 <label>Vragen per leerling<input name="mathCount" type="number" value="6" min="1" max="12" required><small>Elk gekozen type komt minstens één keer aan bod.</small></label>
 </fieldset>`;
}
function changeLessonSource(){
 const form=$('[data-form="lesson-start"]');if(!form)return;
 const math=form.elements.questionSource.value==='math';
 for(const [selector,enabled] of [['#bank-build',!math],['#math-build',math]]){
  const area=$(selector);area.hidden=!enabled;area.disabled=!enabled;
 }
 let count=0;
 for(const input of form.querySelectorAll('[name=mathTypes]')){
  const row=form.querySelector('[data-math-set="'+input.value+'"]');row.disabled=!input.checked;row.hidden=!input.checked;
  if(input.checked)count++;
 }
 const input=form.elements.mathCount;input.min=Math.max(1,count);if(input.valueAsNumber<count)input.value=count;
}
function lessons(){
 const qs=data.questions.filter(q=>q.active!==false);
 const resumable=openLessons();
 return `<section class="panel lesson-shelf"><h2>Jouw lessen</h2>
 <div class="lesson-entry"><section><h3>Nieuwe les</h3><p>Kies eerst je groep en speeltijd. Daarna kies je de vragen.</p><button class="primary" data-action="lesson-wizard">Nieuwe les voorbereiden</button></section>
 <section><h3>Verder met een les</h3>${resumable.length?resumable.map(l=>`<div class="lesson-continuation"><div><strong>${esc(l.title)}</strong><small>${esc(groupName(l.groupId))} · ${lessonState(l)}</small></div>${lessonState(l)==='Gepauzeerd'?`<button type="button" class="primary" data-action="lesson-resume" data-id="${esc(l.id)}">Les hervatten</button>`:`<button type="button" data-live-lesson="${esc(l.id)}">Volg les</button>`}</div>`).join(''):'<p>Er zijn geen lopende of gepauzeerde lessen.</p>'}</section></div></section>
 <dialog class="school-dialog lesson-composer" id="les-maken" aria-labelledby="lesson-dialog-title"><header class="panel-title lesson-dialog-head"><div><p class="eyebrow">Nieuwe les</p><h2 id="lesson-dialog-title">Les voorbereiden</h2></div><button type="button" data-action="lesson-wizard-close">Sluiten</button></header>
 <form data-form="lesson-start" class="lesson-compose-grid" novalidate>
 <ol class="lesson-steps" aria-label="Stappen"><li data-step-label="1" aria-current="step">1. Groep en instellingen</li><li data-step-label="2">2. Vragen kiezen</li></ol>
 <section class="lesson-settings" data-lesson-step="1"><h3 tabindex="-1">Groep en instellingen</h3>
 <label>Lesnaam<input name="title" value="Op avontuur in Sleutelstad" required maxlength="80"></label>
 <label>Groep<select name="groupId" required>${data.groups.map(g=>option(g.id,g.name)).join('')}</select></label>
 <fieldset class="lesson-timing"><legend>Wanneer stopt het spelen?</legend><div class="lesson-time-choices"><label class="check"><input type="radio" name="timeMode" value="minutes" checked> Na een aantal minuten</label><label class="check"><input type="radio" name="timeMode" value="end"> Op een vaste eindtijd</label></div>
 <label id="lesson-minutes-field">Maximale speeltijd<input name="minutes" type="number" value="10" min="1" max="45" required><small>De tijd begint voor elke leerling bij het starten.</small></label>
 <label id="lesson-end-field" hidden>Eindtijd vandaag<input name="endTime" type="time" required disabled><small>Iedereen stopt op hetzelfde tijdstip, ook na een pauze.</small></label></fieldset>
 <div class="row"><label class="check"><input type="checkbox" name="free" checked> Vrije volgorde</label><label class="check"><input type="checkbox" name="hints" checked> Hints toestaan</label></div>
 <button type="button" class="primary" data-action="lesson-questions">Volgende: vragen kiezen →</button></section>
 <section class="lesson-questions" data-lesson-step="2" hidden><div class="lesson-question-heading"><h3 tabindex="-1">Kies vragen voor de les</h3><p class="muted" id="lesson-step-summary"></p></div>
 <fieldset class="lesson-time-choices math-source"><legend>Waar komen de vragen vandaan?</legend>
 <label class="check"><input type="radio" name="questionSource" value="bank" checked> Vragenbank</label>
 <label class="check"><input type="radio" name="questionSource" value="math"> Rekenen op maat</label></fieldset>
 ${mathLessonForm()}<fieldset id="bank-build" class="lesson-bank-build" aria-label="Vragenbank">
 <div class="lesson-search-card"><label>Zoek op woord<input type="search" id="lesson-search" placeholder="Bijv. breuken of hoofdsteden"></label>
 <div class="fields grid-fields"><label>Vak<select id="lesson-subject"><option value="">Alle vakken</option>${subjects.map(v=>option(v)).join('')}</select></label><label>Moeilijkheid<select id="lesson-level"><option value="">Elke moeilijkheid</option>${[1,2,3].map(v=>option(v,levels[v])).join('')}</select></label></div>
 <details class="lesson-more-filters"><summary>Meer filters</summary><div class="fields grid-fields"><label>Vraagvorm<select id="lesson-type"><option value="">Alle vraagvormen</option>${Object.entries(names).map(([v,n])=>option(v,n)).join('')}</select></label><label>Plek<select id="lesson-station"><option value="">Alle plekken</option>${Object.entries(places).map(([v,n])=>option(v,n)).join('')}</select></label><label>Diepgang<select id="lesson-depth"><option value="">Elke diepgang</option>${Object.entries(depths).map(([v,n])=>option(v,n)).join('')}</select></label></div></details></div>
 <div class="lesson-selection-bar"><output id="lesson-count" aria-live="polite">0 gekozen · ${qs.length} zichtbaar</output><div class="row"><button type="button" data-action="pick-visible">Kies zichtbare vragen</button><button type="button" data-action="clear-lesson-questions">Wis selectie</button></div></div>
 <p class="muted lesson-pick-help">Vink vragen aan. Je selectie blijft bewaard als je verder zoekt.</p><div class="q-list">${qs.map(q=>`<label class="check lesson-question" data-subject="${esc(q.subject)}" data-level="${q.level}" data-depth="${esc(q.depth)}" data-type="${esc(q.type)}" data-station="${esc(q.station)}"><input type="checkbox" name="ids" value="${esc(q.id)}"> <span>${esc(labelTitle(q))}<br><small><span class="q-chip">${esc(q.subject)}</span> <span class="q-chip q-level">${levels[q.level]||q.level}</span> <span class="q-chip q-depth">${depths[q.depth]||'—'}</span><span class="q-meta">${names[q.type]} · ${places[q.station]}</span></small></span></label>`).join('')}</div>
 <div class="lesson-draw-settings"><label class="check"><input type="checkbox" name="draw" checked> Wisselende vragen per leerling</label><small>Maximaal 12 vaste vragen of een verzameling van 100.</small><label id="lesson-draw-count">Vragen per leerling<input name="count" type="number" min="1" max="12" value="6"></label></div>
 </fieldset><p id="lesson-compose-error" role="alert" hidden></p>
 <div class="row lesson-wizard-actions"><button type="button" data-action="lesson-back">← Terug naar instellingen</button><button type="submit" class="primary lesson-open-button">${icon('play')} Open de les</button></div><p class="muted">Daarna zie je de les live. Leerlingen starten pas na jouw toestemming.</p></section></form></dialog>
 <section class="panel"><h2>Lesgeschiedenis</h2><div class="cards">${lessonList()}</div></section>`;
}
const playStates={playing:'Speelt nu',waiting:'Wacht op toestemming',approved:'Startcode klaar',paused:'Gepauzeerd',complete:'Afgerond',ended:'Tijd voorbij',notStarted:'Nog niet begonnen',not_started:'Nog niet begonnen'};
const clockLabel=t=>t?new Date(t).toLocaleTimeString('nl-NL',{hour:'2-digit',minute:'2-digit',second:'2-digit'}):'—';
function livePanel(){
 const lessons=openLessons();
 const l=lessons.find(x=>x.id===activeLessonId)||lessons[0];
 activeLessonId=l?.id||'';
 if(!l)return '<section class="panel"><h2>Er loopt nog geen les</h2><p>Open eerst een les, dan zie je hier wie speelt en hoe het gaat.</p><button class="primary" data-tab="lessen">Naar lessen</button></section>';
 return `<section class="panel live-header"><div class="panel-title"><div><p class="eyebrow">Les volgen · ${esc(groupName(l.groupId))}</p><h2>${esc(l.title)}</h2><span class="lesson-badge ${lessonState(l)==='Open'?'running':''}">${l.expired?'Eindtijd bereikt':lessonState(l)==='Open'?'Les is open':'Les gepauzeerd'}</span></div>${lessons.length>1?`<label>Andere les<select id="live-lesson-select">${lessons.map(x=>option(x.id,x.title,x.id===l.id)).join('')}</select></label>`:''}</div>
 <div class="row"><button data-action="${lessonState(l)==='Gepauzeerd'?'lesson-resume':'lesson-pause'}" data-id="${esc(l.id)}" ${l.expired?'hidden':''}>${lessonState(l)==='Gepauzeerd'?'Hervat les':'Pauzeer les'}</button><button class="warn" data-action="lesson-stop" data-id="${esc(l.id)}">Stop les en open rapport</button></div><p class="muted">${l.deadlineAt?'Eindtijd '+endLabel(l.deadlineAt)+' · Pauzeren verlengt de eindtijd niet.':'Pauzeren bewaart de stand en resterende speeltijd.'} Stoppen opent het lesrapport.</p></section>
 <div id="live-stats"><section class="panel"><p>Lesgegevens ophalen…</p></section></div>
 <section class="panel live-requests"><h2>Startcodes en speeltijd</h2><p>Zie wie wacht en geef per leerling toestemming.</p><div id="requests" class="cards">${requestCards(l.id)}</div></section>`;
}
const liveMetric=(label,val)=>`<article><strong>${val??0}</strong><span>${label}</span></article>`;
async function refreshLive(){
 const id=activeLessonId;if(!id||liveBusy||tab!=='live'||!$('#live-stats'))return;
 liveBusy=true;
 try{
  const log=await api('lesson-live?'+new URLSearchParams({lesson:id}));
  if(tab!=='live'||activeLessonId!==id||!$('#live-stats'))return;
  const {students,summary,events,serverNow,lesson}=log;
  if(!lesson.open){go('report',id);return;}
  const badge=$('.live-header .lesson-badge'),control=$('.live-header [data-action^="lesson-"]:not(.warn)');
  if(badge){badge.textContent=lesson.expired?'Eindtijd bereikt':lesson.paused?'Les gepauzeerd':'Les is open';badge.classList.toggle('running',!lesson.paused&&!lesson.expired);}
  if(control&&!control.disabled){control.hidden=Boolean(lesson.expired);control.dataset.action=lesson.paused?'lesson-resume':'lesson-pause';control.textContent=lesson.paused?'Hervat les':'Pauzeer les';}
  const points=students.reduce((n,x)=>n+x.points,0),done=students.reduce((n,x)=>n+x.done,0);
  $('#live-stats').innerHTML=`<section class="panel"><div class="panel-title"><div><p class="eyebrow">Hele les</p><h2>Wie speelt er?</h2></div><small>Bijgewerkt ${clockLabel(serverNow)}</small></div>
  <div class="live-metrics">${liveMetric('Spelen nu',summary.playing)}${liveMetric('Wachten op start',summary.waiting+summary.approved)}${liveMetric('Goed opgelost',done)}${liveMetric('B-punten totaal',points)}</div>
  <div class="report-table-wrap"><table class="report-table live-table"><thead><tr><th>Leerling</th><th>Status</th><th>Goed / totaal</th><th>B-punten</th><th>Antwoorden · 2 min.</th><th>Laatste activiteit</th></tr></thead><tbody>${students.map(x=>`<tr><th scope="row">${esc(x.name)}</th><td><span class="result-pill ${x.state==='playing'?'good':''}">${playStates[x.state]||'Nog niet begonnen'}</span></td><td>${x.done} / ${x.total||'—'}</td><td>${x.points}</td><td>${x.answersLast2m??0}</td><td>${clockLabel(x.lastActivityAt)}</td></tr>`).join('')||'<tr><td colspan="6">Nog geen leerlingen in deze groep.</td></tr>'}</tbody></table></div></section>
  <section class="panel live-activity"><p class="eyebrow">Laatste 2 minuten</p><h2>Wat gebeurt er?</h2><p><strong>${summary.answersLast2m??0}</strong> antwoorden · <strong>${summary.correctLast2m??0}</strong> goed · <strong>${summary.pointsLast2m??0}</strong> B-punten</p>
  ${events.length?`<ol>${events.slice().sort((a,b)=>b.at-a.at).slice(0,20).map(e=>`<li><time>${clockLabel(e.at)}</time><div><strong>${esc(e.student)}</strong> · ${e.kind==='hint'?'Hint gebruikt':e.correct?'Goed antwoord':'Nog niet goed'}<small>${esc(e.subject)} · ${esc(e.title)}</small></div></li>`).join('')}</ol>`:'<p class="muted">Nog geen antwoorden of hints in de laatste twee minuten.</p>'}</section>`;
 }catch(e){if(tab==='live'&&activeLessonId===id&&$('#live-stats'))$('#live-stats').innerHTML=`<section class="panel"><p role="status">${esc(e.message)}</p></section>`;}
 finally{liveBusy=false;}
}
const bankFields={term:'search',subject:'subject-filter',type:'type-filter',level:'level-filter',depth:'depth-filter',station:'bank-station',from:'bank-from',through:'bank-through',sort:'bank-sort',status:'bank-status'};
const bankDefaults=()=>({sort:'newest'});
let bankFilters=bankDefaults(), questionReturnFocus=null;
let reviewId='', reviewRows=[], reviewBusy=false, reviewPointer=null;
const statusBadge=q=>q.active===false?'<span class="question-status off">Inactief</span>':'<span class="question-status on">Actief</span>';
function bank(){
 const f=bankFilters;
 const select=(key,label,placeholder,items)=>`<label>${label}<select id="${bankFields[key]}">${placeholder?option('',placeholder,!f[key]):''}${items.map(([v,n])=>option(v,n,String(v)===String(f[key]))).join('')}</select></label>`;
 return `<section class="panel bank-panel"><div class="panel-title"><div><p class="eyebrow">In Firestore</p><h2>Vragenbank <span class="tag">${nlNumber(data.questions.length)}</span></h2></div>
 ${lead()?'<button type="button" class="primary" data-action="question-new">+ Vraag toevoegen</button>':''}</div>
 ${lead()?'<div class="row review-switch" role="group" aria-label="Weergave vragenbank"><button type="button" data-action="bank-review">Kaarten beoordelen</button></div>':''}
 <div class="bank-filters"><label class="bank-search">Zoek op vraagtekst<input type="search" id="search" placeholder="Bijv. breuken, hoofdsteden" value="${esc(f.term)}"></label>
 ${select('subject','Vak','Alle vakken',subjects.map(v=>[v,v]))}
 ${select('status','Status','Beide',[['active','Alleen actief'],['inactive','Alleen inactief']])}
 ${select('type','Vraagtype','Alle types',Object.entries(names))}
 ${select('level','Moeilijkheid','Alle niveaus',Object.entries(levels))}
 ${select('depth','Diepgang','Alle diepgang',Object.entries(depths))}
 ${select('station','Plek','Alle plekken',Object.entries(places))}
 ${select('sort','Sorteren op','',[['newest','Laatst gewijzigd: nieuwste eerst'],['oldest','Laatst gewijzigd: oudste eerst'],['az','Vraagtekst A–Z']])}
 <label>Gewijzigd vanaf<input type="date" id="bank-from" value="${esc(f.from)}"></label>
 <label>Gewijzigd t/m<input type="date" id="bank-through" value="${esc(f.through)}"></label></div>
 <div class="panel-title bank-count"><p id="count" class="muted" role="status"></p><button type="button" data-action="bank-clear">Wis filters</button></div>
 <div id="bank-list-wrap" class="report-table-wrap"><table class="report-table bank-table"><thead><tr><th scope="col">Vraag</th><th scope="col">Vak en plek</th><th scope="col">Niveau en diepgang</th><th scope="col">Status</th><th scope="col" id="bank-date-heading">Laatst gewijzigd</th>${lead()?'<th scope="col">Actie</th>':''}</tr></thead><tbody id="results"></tbody></table></div>
 <div id="bank-pagination" class="row bank-pagination"></div>
 ${lead()&&data.standardQuestionCount!==1000?'<button type="button" data-action="question-pack">Vul standaardbank aan tot 1.000</button>':''}
 <p class="muted bank-date-note">Bij oudere vragen waarvan de wijzigingsdatum niet is vastgelegd, staat ‘Onbekend’.</p></section>
 ${lead()?'<dialog class="school-dialog" id="question-dialog" aria-labelledby="question-dialog-title"></dialog><dialog id="review-dialog" class="school-dialog review-dialog" aria-labelledby="review-dialog-title"><header class="panel-title review-heading"><div><p class="eyebrow">Vragenbank</p><h2 id="review-dialog-title">Kaarten beoordelen</h2><p id="review-count" class="muted"></p></div><button type="button" data-action="review-close">Sluiten</button></header><div class="review-stage"><div id="review-panel"></div></div><p id="review-notice" class="review-notice" role="status" aria-live="polite"></p></dialog>':''}`;
}
function questionEditor(q){
 const choices=q?.choices?.join('\n')||'';
 const key=q?(q.type==='match'?'':q.type==='truth'?(q.key[0]==='0'?'waar':'niet waar'):q.type==='map'?q.key[0]:['number','short'].includes(q.type)?q.key.join('|'):q.key.map(k=>Number(k)+1).join(', ')):'';
 return `<form data-form="question"><div class="panel-title"><h2 id="question-dialog-title">${q?'Vraag wijzigen':'Vraag toevoegen'}</h2><button type="button" data-action="question-close" aria-label="Sluit vraagvenster">Sluiten</button></div>
 <input name="id" type="hidden" value="${esc(q?.id)}">
 <div class="fields grid-fields"><label>Type<select name="type" id="editor-type">${Object.entries(names).map(([v,n])=>option(v,n,v===(q?.type||'choice'))).join('')}</select></label><label>Moeilijkheid<select name="level">${Object.entries(levels).map(([v,n])=>option(v,n,+v===(q?.level||1))).join('')}</select></label><label>Diepgang<select name="depth">${Object.entries(depths).map(([v,n])=>option(v,n,v===(q?.depth||'recognize'))).join('')}</select></label>
 <label>Vak<select name="subject">${subjects.map(s=>option(s,s,s===q?.subject)).join('')}</select></label><label>Plek in de stad<select name="station">${Object.entries(places).map(([v,n])=>option(v,n,v===q?.station)).join('')}</select></label></div>
 ${q?.variant?'<p class="muted">Deze rekenvraag krijgt andere getallen per beurt. Laat {a} en {b} in de vraag staan en {answer} als het antwoord. Pas geen tekst aan die een vast getal noemt.</p>':''}
 <label>Vraag<textarea name="title"  required maxlength="260">${esc(q?.title)}</textarea></label>
 <label id="choice-field">Keuzes, één per regel<textarea name="choices" maxlength="970" placeholder="Eerste optie&#10;Tweede optie">${esc(choices)}</textarea></label>
 <label id="key-field"><span id="key-label">Juiste antwoord(en)</span><input name="key" maxlength="970" value="${esc(key)}"></label><p class="muted" id="editor-tip"></p>
 <label>Uitleg na een goed antwoord<textarea name="explanation" required maxlength="400">${esc(q?.explanation)}</textarea></label><label>Hint (optioneel)<input name="hint" maxlength="240" value="${esc(q?.hint)}"></label>
 <p id="question-error" role="alert" hidden></p>
 <div class="row"><button class="primary">Bewaar vraag</button><button type="button" data-action="question-close">Annuleer</button></div>
 </form>`;
}
function openQuestion(id,trigger){
 const dlg=$('#question-dialog');if(!dlg||dlg.open)return;
 questionReturnFocus=trigger;
 dlg.innerHTML=questionEditor(data.questions.find(q=>q.id===id));editorTip();
 dlg.oncancel=e=>{if(dlg.querySelector('button.primary:disabled'))e.preventDefault();};
 dlg.addEventListener('close',()=>{questionReturnFocus?.focus({preventScroll:true});questionReturnFocus=null;},{once:true});
 dlg.showModal();dlg.querySelector('[name=title]').focus();
}
function editorTip(){
 const type=$('#editor-type')?.value;if(!type)return;
 $('#choice-field').hidden=['number','short','truth','map'].includes(type);
 $('#key-field').hidden=type==='match';
 $('#key-label').textContent=type==='map'?'Juist vak op de kaart':'Juiste antwoord(en)';
 $('#editor-tip').textContent=({choice:'Vul het nummer van de juiste keuze in, bijvoorbeeld 2.',truth:'Schrijf waar of niet waar.',number:'Schrijf één getal. Een komma mag.',short:'Scheid meerdere toegestane antwoorden met |.',multi:'Schrijf de nummers van de goede keuzes, bijvoorbeeld 1, 3.',order:'Schrijf de juiste volgorde van de opties, bijvoorbeeld 2, 1, 3.',match:'Schrijf ieder paar als begrip — antwoord.',map:'Klikvraag op de plattegrond van Sleutelstad. Geef één juist vak, bijvoorbeeld B2. De plattegrond is voor alle leerlingen hetzelfde.'})[type];
}
function filter(){
 if(!$('#results'))return;
 const badRange=bankFilters.from&&bankFilters.through&&bankFilters.from>bankFilters.through;
 const all=badRange?[]:listQuestions(data.questions,bankFilters);
 if($('#review-dialog')?.open)showReview(bankFilters.subject?all:[],badRange);
 const pages=Math.max(1,Math.ceil(all.length/perPage));bankPage=Math.min(bankPage,pages);
 const start=(bankPage-1)*perPage;
 $('#count').textContent=badRange?'De einddatum ligt vóór de begindatum.':all.length?`${nlNumber(start+1)}–${nlNumber(Math.min(start+perPage,all.length))} van ${nlNumber(all.length)} vragen`:'Geen vragen met deze filters';
 const dateHeading=$('#bank-date-heading');
 if(bankFilters.sort==='az')dateHeading.removeAttribute('aria-sort');else dateHeading.setAttribute('aria-sort',bankFilters.sort==='oldest'?'ascending':'descending');
 $('[data-action="bank-clear"]').disabled=!Object.keys(bankFields).some(key=>bankFilters[key]&&(key!=='sort'||bankFilters.sort!=='newest'));
 $('#bank-pagination').innerHTML=pages>1?`<button data-action="bank-prev" ${bankPage===1?'disabled':''}>Vorige</button><span>Pagina ${bankPage} van ${pages}</span><button data-action="bank-next" ${bankPage===pages?'disabled':''}>Volgende</button>`:'';
 $('#results').innerHTML=all.slice(start,start+perPage).map(q=>`<tr><th scope="row">${esc(labelTitle(q))}<small>${esc(names[q.type])}</small></th><td>${esc(q.subject)}<small>${esc(places[q.station])}</small></td><td>${esc(levels[q.level])}<small>${esc(depths[q.depth]||'—')}</small></td><td>${statusBadge(q)}</td><td class="bank-date">${changedLabel(q.updatedAt)}</td>${lead()?`<td><button type="button" data-edit="question" data-id="${esc(q.id)}">Wijzig</button></td>`:''}</tr>`).join('')||`<tr><td colspan="${lead()?6:5}">Pas de filters aan om vragen te vinden.</td></tr>`;
}
function showReview(rows,badRange=false,focus=false){
 const panel=$('#review-panel');if(!panel)return;
 reviewRows=rows;
 const index=Math.max(0,rows.findIndex(q=>q.id===reviewId)),q=rows[index];
 reviewId=q?.id||'';
 $('#review-count').textContent=badRange?'De einddatum ligt vóór de begindatum.':rows.length?`Vraag ${nlNumber(index+1)} van ${nlNumber(rows.length)}`:'Geen vragen met deze filters';
 if(!q){panel.innerHTML='<p class="review-empty">'+(!bankFilters.subject?'Selecteer een vak, bijvoorbeeld Rekenen. Daarna beoordeel je de vragen één voor één.':'Probeer een andere status of pas de filters aan.')+'</p>';return;}
 const answers=questionAnswers(q);
 panel.innerHTML=`<article class="card review-card">
  <div class="review-grip" tabindex="0" aria-label="Veegzone: links niet gebruiken, rechts gebruiken, omlaag aanpassen"><div class="panel-title"><span class="eyebrow">${esc(q.subject)} · ${esc(names[q.type])}</span>${statusBadge(q)}</div>
  <h3 id="review-question" tabindex="-1">${esc(labelTitle(q))}</h3>
  <p class="muted review-help">Sleep of veeg: ← Niet gebruiken · → Gebruiken · ↓ Aanpassen</p></div>
  ${q.type==='map'?'<div class="map-grid review-map">'+Object.entries(mapPlaces).map(([code,place])=>`<span class="map-cell ${answers.includes(code)?'correct':''}"><span><small>${code}</small><strong>${place}</strong></span></span>`).join('')+'</div>':visuals(q.visual)}
  <dl class="review-details">
   <div><dt>Juiste antwoord${answers.length>1?'en':''}</dt><dd>${answers.length?answers.map(a=>esc(q.type==='map'&&mapPlaces[a]?`${a} · ${mapPlaces[a]}`:a)).join(q.type==='order'?' → ':'<br>'):'Niet vastgelegd'}</dd></div>
   <div><dt>Moeilijkheid en diepgang</dt><dd>${esc(levels[q.level])} · ${esc(depths[q.depth]||'—')}</dd></div>
   <div><dt>Plek in de stad</dt><dd>${esc(places[q.station])}</dd></div><div><dt>Laatst gewijzigd</dt><dd>${changedLabel(q.updatedAt)}</dd></div>
   ${q.choices?.length&&!['order','match','map'].includes(q.type)?`<div><dt>Antwoordopties</dt><dd>${q.choices.map(esc).join('<br>')}</dd></div>`:''}
   <div><dt>Uitleg</dt><dd>${esc(q.explanation||'Geen uitleg')}</dd></div><div><dt>Hint</dt><dd>${esc(q.hint||'Geen hint')}</dd></div>
  </dl>
  <div class="review-actions"><button type="button" data-action="review-off">← Niet gebruiken</button><button type="button" class="primary" data-action="review-on">Gebruiken →</button><button type="button" data-action="review-edit">↓ Aanpassen</button></div>
  <div class="row review-navigation"><button type="button" data-action="review-prev" ${index===0?'disabled':''}>Vorige kaart</button><button type="button" data-action="review-next" ${index===rows.length-1?'disabled':''}>Volgende kaart</button></div>
 </article>`;
 if(focus){$('#review-dialog').scrollTop=0;($('#review-question')||$('[data-action="review-close"]'))?.focus({preventScroll:true});}
}
function reviewMessage(message){
 const field=$('#review-notice');if(!field)return;
 field.textContent=message;
 clearTimeout(reviewMessage.timer);
 reviewMessage.timer=setTimeout(()=>{if(field.isConnected)field.textContent='';},4400);
}
function openReview(){
 if(!bankFilters.subject){$('#subject-filter').focus();alert('Kies eerst een vak. Open daarna de beoordelingskaarten.');return;}
 const dlg=$('#review-dialog');if(!dlg||dlg.open)return;
 $('#review-notice').textContent='';
 dlg.oncancel=e=>{if(reviewBusy)e.preventDefault();};
 dlg.showModal();filter();
 ($('#review-question')||$('[data-action="review-close"]'))?.focus({preventScroll:true});
}
async function reviewAction(action,{dx=0,dy=0}={}){
 const dialog=$('#review-dialog');
 if(reviewBusy||!dialog?.open||!lead())return;
 const index=reviewRows.findIndex(q=>q.id===reviewId),q=reviewRows[index];
 if(!q)return;
 if(action==='prev'||action==='next'){
  const target=reviewRows[index+(action==='next'?1:-1)];
  if(target){reviewId=target.id;showReview(reviewRows,false,true);}return;
 }
 if(!['off','on','edit'].includes(action))return;
 const active=action==='on',next=reviewRows[index+1],previous=reviewRows[index-1],card=$('.review-card');
 reviewBusy=true;
 try{
  if(action!=='edit'&&active!==(q.active!==false))data=await api('question-status',{id:q.id,active});
  if(!dialog.isConnected||!dialog.open)return;
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const direction=action==='off'?-1:1, x=direction*(dialog.clientWidth+100);
   const from=card.style.transform||'translate3d(0,0,0)';
   const end=action==='edit'?'translate3d(0,100%,0) rotate(0deg)':`translate3d(${x}px,85px,0) rotate(${direction*27}deg)`;
   const mid=action==='edit'?`translate3d(${dx*.18}px,${Math.max(dy,90)}px,0) rotate(1deg)`:`translate3d(${dx+direction*123}px,${Math.min(dy,0)-34}px,0) rotate(${direction*14}deg)`;
   await card.animate([{transform:from},{transform:mid,offset:.46},{transform:end,opacity:0}],{duration:280,easing:'ease-in',fill:'forwards'}).finished;
  }
  if(action==='edit'){
   showReview(reviewRows,false);
   openQuestion(q.id,$('[data-action="review-edit"]'));
   if($('#question-dialog')?.open){
    const toast=document.createElement('p');toast.className='review-editor-toast';toast.setAttribute('role','status');
    $('#question-dialog').prepend(toast);requestAnimationFrame(()=>toast.textContent='Vraag geopend om aan te passen.');
   }
   return;
  }
  reviewId=next?.id||previous?.id||q.id;filter();
  dialog.scrollTop=0;
  ($('#review-question')||$('[data-action="review-close"]'))?.focus({preventScroll:true});
  reviewMessage(active?'Vraag actief voor nieuwe lessen.':'Vraag inactief voor nieuwe lessen.');
 }catch(err){resetReviewCard(card);reviewMessage(err.message);}
 finally{reviewBusy=false;}
}
function resetReviewCard(card){
 if(!card)return;
 card.removeAttribute('data-dragging');card.removeAttribute('data-intent');card.style.transform='';
}
app.addEventListener('pointerdown',e=>{
 const card=e.target.closest('.review-card'),grip=e.target.closest('.review-grip');
 if(!card||!grip||!e.isPrimary||e.button!==0||reviewBusy)return;
 reviewPointer={id:e.pointerId,x:e.clientX,y:e.clientY,question:reviewId,card};
 card.dataset.dragging='true';grip.setPointerCapture(e.pointerId);
});
app.addEventListener('pointermove',e=>{
 const start=reviewPointer;if(start?.id!==e.pointerId)return;
 const dx=e.clientX-start.x,dy=e.clientY-start.y;
 start.card.dataset.intent=reviewGesture(dx,dy);
 start.card.style.transform=`translate3d(${dx}px,${dy}px,0) rotate(${Math.max(-15,Math.min(15,dx*.08))}deg)`;
});
function clearReviewPointer(e){if(reviewPointer?.id!==e.pointerId)return;resetReviewCard(reviewPointer.card);reviewPointer=null;}
app.addEventListener('pointercancel',clearReviewPointer);
app.addEventListener('lostpointercapture',clearReviewPointer);
app.addEventListener('pointerup',e=>{
 const start=reviewPointer;if(start?.id!==e.pointerId)return;
 reviewPointer=null;
 const dx=e.clientX-start.x,dy=e.clientY-start.y;
 const action=start.question===reviewId?reviewGesture(dx,dy):'';
 if(action)void reviewAction(action,{dx,dy});else resetReviewCard(start.card);
});
function people(){
 const p=data.people.find(v=>v.id===editing?.id);
 const student=peopleKind==='student', f=peopleFilters[peopleKind], label=student?'leerling':'docent';
 const count=data.people.filter(v=>v.role==='student').length;
 const kindButton=(kind,title,glyph,n)=>`<button type="button" class="people-tab" data-people-kind="${kind}" aria-pressed="${peopleKind===kind}">${icon(glyph)}<span>${title}</span> <span class="people-tab-count">${n}</span></button>`;
 return `<section class="panel people-panel"><div class="panel-title"><div><p class="eyebrow">Schoolbeheer</p><h2>Leerlingen &amp; docenten</h2></div></div>
 <div class="people-switch" role="group" aria-label="Kies een overzicht">${kindButton('student','Leerlingen','school',count)}${kindButton('staff','Docenten','people',data.people.length-count)}</div>
 ${editing?`<section class="people-editor" aria-labelledby="people-editor-title"><h3 id="people-editor-title">${p?`${esc(p.name)} wijzigen`:`Nieuwe ${label}`}</h3>
 ${p?.role==='student'&&data.identityMode==='firebase'?`<p>${p.alias?'Leerling-ID: '+esc(p.alias):'Nog geen toegangscode.'}</p><button data-action="pupil-access" data-id="${esc(p.id)}">${p.alias?'Vervang toegangscode':'Maak toegangscode'}</button>${issuedAccess?`<div class="card"><strong>Geef deze kaart alleen aan de leerling.</strong><p>Leerling-ID: <b>${esc(issuedAccess.alias)}</b></p><p>Toegangscode: <b>${esc(issuedAccess.access)}</b></p><p>Deze code verschijnt niet opnieuw.</p></div>`:''}`:''}
 <form data-form="person"><input type="hidden" name="id" value="${esc(p?.id)}"><input type="hidden" name="role" value="${esc(p?.role??(student?'student':'teacher'))}">
 <label>${data.identityMode==='firebase'?'Weergavenaam':'Fictieve naam'}<input name="name" required maxlength="60" value="${esc(p?.name)}"></label>
 <fieldset><legend>Groepen · meer dan één mag</legend>${data.groups.map(g=>`<label class="check"><input type="checkbox" name="groupIds" value="${esc(g.id)}"${p?.groupIds.includes(g.id)?' checked':''}> ${esc(g.name)}</label>`).join('')||'<p class="muted">Er zijn nog geen groepen.</p>'}</fieldset>
 <div class="row"><button class="primary">Bewaar ${label}</button><button type="button" data-action="cancel-edit">Annuleer</button></div></form></section>`:''}
 <div class="panel-title people-list-title"><h3>${student?'Leerlingen':'Docententeam'}</h3><button type="button" class="primary" data-action="person-new">+ ${student?'Leerling':'Docent'} toevoegen</button></div>
 <div class="people-filters"><label>Zoek op naam<input id="people-term" type="search" value="${esc(f.term)}" placeholder="Typ een naam"></label>
 <label>Groep<select id="people-group">${option('','Alle groepen',!f.group)}${option(':none','Zonder groep',f.group===':none')}${data.groups.map(g=>option(g.id,g.name,f.group===g.id)).join('')}</select></label>
 ${student?'':`<label>Rol<select id="people-role">${option('','Alle rollen',!f.role)}${option('teacher','Docent',f.role==='teacher')}${option('lead','Hoofddocent',f.role==='lead')}</select></label>`}
 <label>Volgorde<select id="people-sort">${option('az','Naam A–Z',f.sort==='az')}${option('za','Naam Z–A',f.sort==='za')}</select></label></div>
 <div class="panel-title people-results-bar"><p id="people-count" role="status"></p><button type="button" data-action="people-clear">Wis filters</button></div><div id="people-results"></div></section>`;
}
function renderPeopleList(){
 const target=$('#people-results');if(!target)return;
 const list=listPeople(data.people,{kind:peopleKind,...peopleFilters[peopleKind]}), students=peopleKind==='student';
 const total=data.people.filter(p=>students?p.role==='student':p.role!=='student').length;
 $('#people-count').textContent=`${list.length} van ${total} ${students?'leerlingen':'docenten'}`;
 const f=peopleFilters[peopleKind];
 $('[data-action="people-clear"]').disabled=!f.term&&!f.group&&!f.role&&f.sort==='az';
 target.innerHTML=list.length?`<ul class="people-roster">${list.map(v=>`<li><div class="people-name"><strong>${esc(v.name)}</strong>${students?'':`<span class="person-role role-${v.role}">${roleName[v.role]}</span>`}</div><div class="people-group-tags">${v.groupIds.map(id=>`<span>${esc(groupName(id))}</span>`).join('')||'<span class="muted">Geen groep</span>'}</div><div class="people-row-actions">
 ${v.role!=='lead'?`<button type="button" data-edit="person" data-id="${esc(v.id)}" aria-label="Wijzig ${esc(v.name)}">Wijzig</button>`:''}
 ${students?`<button type="button" data-progress="${esc(v.id)}" aria-label="Bekijk voortgang van ${esc(v.name)}">Voortgang</button>`:''}</div></li>`).join('')}</ul>`:`<p class="people-empty">${total?'Geen namen gevonden met deze filters.':students?'Er staan nog geen leerlingen in dit overzicht.':'Er staan nog geen docenten in dit overzicht.'}</p>`;
}
function groups(){
 const selected=data.groups.find(v=>v.id===groupId)||data.groups[0],g=data.groups.find(v=>v.id===editing?.id);
 const members=selected?data.people.filter(p=>p.groupIds.includes(selected.id)):[],kids=members.filter(p=>p.role==='student'),staff=members.filter(p=>p.role!=='student');
 const rows=(list,empty)=>list.length?list.map(p=>`<li><span><strong>${esc(p.name)}</strong><small>${roleName[p.role]}</small></span><span>${lead()&&p.role!=='lead'?`<button data-tab="mensen" data-person-id="${esc(p.id)}">Wijzig groepen</button>`:''} ${p.role==='student'?`<button data-progress="${esc(p.id)}">Voortgang</button>`:''}</span></li>`).join(''):`<li class="muted">${empty}</li>`;
 return `<div class="group-workspace"><section class="panel group-picker"><h2>Groepen</h2><p>Kies een groep om te zien wie erin zit.</p><div class="cards">${data.groups.map(v=>`<button type="button" class="group-option" data-group-id="${esc(v.id)}" aria-pressed="${v.id===selected?.id}"><strong>${esc(v.name)}</strong><small>${data.people.filter(p=>p.role==='student'&&p.groupIds.includes(v.id)).length} leerlingen</small></button>`).join('')||'<p class="muted">Nog geen groepen.</p>'}</div>${lead()?'<button type="button" class="primary" data-action="group-new">Nieuwe groep</button>':''}</section>
 <div>${selected?`<section class="panel"><div class="panel-title"><div><p class="eyebrow">Groepslijst</p><h2>${esc(selected.name)}</h2><p>${kids.length} leerlingen · leerjaar ${selected.level}</p></div>${lead()?`<button data-edit="group" data-id="${esc(selected.id)}">Wijzig groep</button>`:''}</div><h3>Leerlingen</h3><ul class="roster">${rows(kids,'Nog geen leerlingen in deze groep.')}</ul>${lead()?`<h3>Docenten</h3><ul class="roster">${rows(staff,'Nog geen gekoppelde docent.')}</ul><button data-tab="mensen">Leerling of docent toevoegen</button>`:''}</section>`:''}
 ${lead()&&(editing?.id==='new'||g)?`<section class="panel"><h2>${g?'Groep wijzigen':'Groep toevoegen'}</h2><form data-form="group"><input type="hidden" name="id" value="${esc(g?.id)}"><label>Groepsnaam<input name="name" required maxlength="60" value="${esc(g?.name)}"></label><label>Leerjaar<select name="level">${[6,7,8].map(v=>option(v,'Groep '+v,v===(g?.level||7))).join('')}</select></label><div class="row"><button class="primary">Bewaar groep</button><button type="button" data-action="cancel-edit">Annuleer</button></div></form></section>`:''}</div></div>`;
}
function visuals(v){
 if(v==='bus')return '<p class="visual">Bus 12 · vertrekt om <strong>14:18</strong></p>';
 if(v==='river')return '<p class="visual">A ▣ ligt aan de blauwe rivier ～～～ &nbsp; B ▣ staat bij het plein · C ▣ ligt achter het park</p>';
 if(v==='fraction')return '<p class="visual" aria-label="Acht gelijke vakken, drie gekleurd">🟦 🟦 🟦 ⬜ ⬜ ⬜ ⬜ ⬜</p>';
 if(v==='stacks')return '<p class="visual">Stapel 1: ▰▰▰▰ · Stapel 2: ▰▰▰▰ · Stapel 3: ▰▰▰▰</p>';
 if(v==='bridges')return '<p class="visual">Brug A: gesloten · Brug B: hek op het pad · Brug C: open pad naar het Kaartenhuis</p>';
 return '';
}
function answerControls(q){
 if(['number','short'].includes(q.type))return `<label>Jouw antwoord<input name="answers" inputmode="${q.type==='number'?'decimal':'text'}" maxlength="120" required autocomplete="off"></label>`;
 if(q.type==='map'){
   return `<fieldset class="map-puzzle"><legend>Plattegrond · noord is boven ↑</legend><div class="map-grid" role="group" aria-label="Kies een vak op de plattegrond">${q.choices.map(code=>`<label class="map-cell"><input type="radio" name="answers" value="${code}" required><span><small>${code}</small><strong>${mapPlaces[code]}</strong></span></label>`).join('')}</div></fieldset>`;
 }
 if(q.type==='order')return q.choices.map((_,i)=>`<label>Plek ${i+1}<select name="answers" required><option value="">Kies</option>${q.choices.map((c,k)=>option(k,c)).join('')}</select></label>`).join('');
 if(q.type==='match')return q.choices.map(c=>`<label>${esc(c)}<select name="answers" required><option value="">Kies</option>${q.matches.map(m=>option(m.code,m.label)).join('')}</select></label>`).join('');
 return `<fieldset class="options"><legend>${q.type==='multi'?'Kies alle goede antwoorden':'Kies één antwoord'}</legend>${q.choices.map((c,k)=>`<label class="check"><input name="answers" type="${q.type==='multi'?'checkbox':'radio'}" value="${k}"${q.type==='multi'?'':' required'}> ${esc(c)}</label>`).join('')}</fieldset>`;
}
function pupilLayout(){
 const play=data.play;currentPlay=play;
 if(play.endsAt)timerSample={remaining:Math.max(0,play.endsAt-play.serverNow),local:performance.now()};
 else timerSample=null;
 let section='';
 if(['idle','ended'].includes(play.status)){
  section=`<h2>Kies je les</h2>${play.reason?`<p>${esc(play.reason)}</p>`:''}<div class="cards">${data.availableLessons.length?data.availableLessons.map(l=>`<article class="card"><h3>${esc(l.title)}</h3><p>${lessonTimeLabel(l)}</p><button class="primary" data-action="request" data-id="${l.id}">Vraag toegang</button></article>`).join(''):'<p>Je docent heeft nog geen les klaargezet.</p>'}</div>`;
 }else if(['waiting','approved'].includes(play.status)){
  section=`<p class="eyebrow">${esc(play.lesson)}</p><h2>${play.status==='approved'?'Je mag bijna starten!':'Even op je docent wachten.'}</h2><p>${play.status==='approved'?`Je docent geeft je een code van zes cijfers. ${play.deadlineAt?'De eindtijd blijft voor iedereen gelijk.':'De tijd gaat pas lopen als je die invult.'}`:'Vraag je docent om toestemming. Je hoeft dit scherm niet te sluiten.'}</p>
   ${play.status==='approved'?'<form class="pin-form" data-form="unlock"><label>Startcode<input name="pin" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="one-time-code"></label><button class="primary">Start mijn les →</button></form>':''}`;
 }else if(play.status==='paused'){
  section=`<p class="eyebrow">${esc(play.lesson||'Mijn les')}</p><h2>Even pauze</h2><p>Je docent heeft de les gepauzeerd. Je antwoorden, punten en resterende speeltijd blijven bewaard.</p>${embedded?'<p>Je kunt terug naar de stad. Zodra je docent de les hervat, kun je verder.</p>':''}`;
 }else if(play.status==='complete'){
  section=`<div class="summary"><p class="eyebrow">Les afgerond</p><h2>Goed gedaan!</h2><p>${play.done} van ${play.total} vragen opgelost · ${play.points} B-punten</p><p class="muted">De docent kan je resultaat terugzien.</p></div>`;
 }else{
  if(embedded&&(!schoolPlaceLabel(station)||cityPlaceWaiting(play.cityVisits,station))){
   app.innerHTML='<section class="panel"><h2>Kom later terug voor een nieuwe vraag.</h2><button class="primary" data-action="back-city">Verder in de stad</button></section>';return;
  }
  const eligible=play.questions;
  const q=eligible.find(v=>v.id===activeQ)||eligible[0];
  if(!q){app.innerHTML='<section class="panel"><h2>Hier is geen opdracht meer.</h2><button class="primary" data-action="back-city">Verder in de stad</button></section>';return;}

  activeQ=q.id;
  section=`<div class="row"><span class="tag">${esc(play.lesson)}</span><strong class="clock">${icon("clock")}<span class="ss-icon-label" id="timer" role="timer" aria-label="Resterende speeltijd">--:--</span></strong><span>${play.done}/${play.total} klaar · ${play.points} B-punten</span></div>
   ${eligible.length>1?`<label>Kies een opdracht<select id="pick-question">${eligible.map(v=>option(v.id,places[v.station]+' · '+v.title,v.id===q.id)).join('')}</select></label>`:''}
   <p class="eyebrow question-title">${esc(embedded?schoolPlaceLabel(station):places[q.station])} · ${esc(q.subject)} · Niveau ${q.level}${depths[q.depth]?' · '+depths[q.depth]:''}</p><h2>${esc(q.title)}</h2>${visuals(q.visual)}
   <form data-form="answer" class="question-form"><input type="hidden" name="id" value="${esc(q.id)}">${answerControls(q)}<div class="row"><button class="primary">Controleer antwoord</button>${q.canHint?`<button type="button" data-action="hint" data-id="${esc(q.id)}">Geef een hint</button>`:''}</div></form><p id="answer-feedback" class="answer-note" role="status"></p>`;
 }
 if(!embedded&&data.yardPilot)section='<p class="actions"><a class="button primary" href="/steenwerf.html?school=1">Mijn erf</a> <a class="button" href="/school/klaswijk.html">Bekijk erven van je klas</a></p>'+section;
 else if(!embedded&&['playing','complete'].includes(play.status))section+='<p class="actions"><a class="button" href="/steenwerf.html?school=1">Naar mijn bouwplaats</a></p>';
 if(embedded)section='<div class="row"><button data-action="back-city">Verder in de stad</button></div>'+section;
 else if(play.status==='playing')section='<div class="row"><a class="button primary" href="/index.html?school=1">Loop naar je opdracht in de stad →</a></div>'+section;
 app.innerHTML=`<div class="play-wrap"><section class="dash-head"><div><p class="eyebrow">${esc(schoolName())}</p><h1>Hoi, ${esc(data.person.name)}!</h1></div><span class="school-pill">Mijn les</span></section><section class="panel">${section}</section></div>`;
 updateClock();
}
function updateClock(){
 if(!timerSample||!$('#timer'))return;
 const remaining=Math.max(0,Math.ceil((timerSample.remaining-(performance.now()-timerSample.local))/1000));
 $('#timer').textContent=`${Math.floor(remaining/60)}:${String(remaining%60).padStart(2,'0')}`;
 if(!remaining){$('#timer').setAttribute('aria-label','Tijd voorbij');$('form[data-form=answer] button').disabled=true;}
}
function render(){
 account();if(!data){goLogin();return;}
 if(data.person.role==='student')pupilLayout();else teacherLayout();
}
function bodyFor(action,f){
 const body=Object.fromEntries(f);
 if(!body.id)delete body.id;
 if(body.minutes!==undefined)body.minutes=Number(body.minutes);
 if(body.level!==undefined)body.level=Number(body.level);
 if(action==='lesson-start'){
  if(f.get('timeMode')==='end')body.deadlineAt=todayDeadline($('[name=endTime]'));
  delete body.endTime;delete body.timeMode;delete body.questionSource;
  body.hints=f.has('hints');body.free=f.has('free');
  if(f.get('questionSource')==='math'){
   const form=$('[data-form="lesson-start"]'), selected=f.getAll('mathTypes');
   if(!selected.length)throw Error('Kies minstens één rekentype.');
   for(const input of form.querySelectorAll('#math-build input[type=number]:not(:disabled)'))if(!input.checkValidity())throw Error('Vul geldige getallen in voor het gekozen bereik en het aantal vragen.');
   body.math=selected.map(type=>{
    const num=key=>Number(f.get('math-'+type+'-'+key));
    const level=num('level'),min=num('min'),max=num('max');
    if(max<min)throw Error('Bij '+mathTypes[type][0]+' mag het eindgetal niet kleiner zijn dan het begingetal.');
    return {type,level,min,max,...(withTerms(type)?{terms:num('terms')}:{})};
   });
   body.count=Number(f.get('mathCount'));
   for(const key of Object.keys(body))if(key==='mathCount'||key==='mathTypes'||key.startsWith('math-'))delete body[key];
  }else{
   body.ids=f.getAll('ids');
   if(f.has('draw'))body.count=Number(f.get('count'));else delete body.count;
   delete body.draw;
   if(body.ids.length>(f.has('draw')?maxLessonPool:12)||body.count>body.ids.length)throw Error('Kies maximaal 12 vaste vragen, of maximaal 100 vragen voor een wisselende selectie.');
  }
 }
 if(action==='person')body.groupIds=f.getAll('groupIds');
 if(action==='answer'){body.answers=f.getAll('answers');if(embedded)body.place=station;}
 if(action==='question'){
  const type=body.type,k=body.key.trim(),read=k=>k.split(',').map(p=>p.trim()).map(p=>/^\d+$/.test(p)?String(Number(p)-1):'?');
  body.choices=body.choices.split('\n').map(s=>s.trim()).filter(Boolean);
  body.key=type==='match'?body.choices.map((_,i)=>String(i)):type==='truth'?([/^(waar|niet waar)$/i.test(k)?(k.toLowerCase()==='waar'?'0':'1'):'?']):type==='map'?[k.toUpperCase()]:
   type==='number'?[k]:type==='short'?k.split('|'):read(k);
 }
 return body;
}
app.addEventListener('submit',async e=>{
 const form=e.target;if(!form.dataset.form)return;e.preventDefault();
 const action=form.dataset.form,btn=e.submitter;
 if(action==='lesson-start'){
  if($('[data-lesson-step="2"]').hidden){$('[data-action="lesson-questions"]').click();return;}
  const fromBank=form.elements.questionSource.value==='bank';
  if(fromBank&&!$('#lesson-draw-count').hidden&&!form.elements.count.reportValidity())return;
  const error=$('#lesson-compose-error');error.hidden=true;
  if(fromBank&&!form.querySelector('[name=ids]:checked')){
   error.textContent='Kies minstens één vraag voordat je de les opent.';error.hidden=false;error.scrollIntoView({block:'nearest'});return;
  }
 }
 if(btn)btn.disabled=true;
 try{
  const result=await api(action,bodyFor(action,new FormData(form)));
  if(action==='answer'){
   const keyReady=embedded&&station===LETTERPERS_PC&&result.play?.letterpers==='ready';
   const chestOpened=embedded&&station===WATERLINT_CHEST.id&&result.correct;
   $('#answer-feedback').textContent=result.feedback+(keyReady?' De archiefsleutel ligt naast de computer.':'')+
    (embedded&&station==='parklus-postkast'&&result.correct?' De zilveren sleutel ligt in het postvak.':'')+
    (chestOpened?` De kist gaat open. Je verdient ${(currentPlay.questions.find(q=>q.id===activeQ)?.level??1)*4} dukaten.`:'');
   if(result.correct){feedbackPending=true;form.querySelectorAll('input,select,button').forEach(el=>el.disabled=true);
    const next=document.createElement('button');next.className='primary';next.type='button';next.textContent='Verder →';next.onclick=()=>{feedbackPending=false;data.play=result.play;pupilLayout();};$('#answer-feedback').after(next);next.focus();
   }
   return;
  }
  if(action==='lesson-start'){
   const created=result.lessons.find(l=>!data.lessons.some(old=>old.id===l.id));
   data=result;if(created){go('live',created.id);alert('Les geopend. Leerlingen kunnen nu toegang vragen.');return;}
  }
  if(action==='group'){
   const created=result.groups.find(v=>!data.groups.some(old=>old.id===v.id));
   if(created)groupId=created.id;
  }
  data=result;
  if(action==='question'){
   const prevFocus=questionReturnFocus,id=form.elements.id.value;
   $('#question-dialog').close();filter();
   const replacement=id?[...$('#results').querySelectorAll('[data-edit="question"]')].find(b=>b.dataset.id===id):prevFocus;
   ($('#review-dialog')?.open&&id?$('#review-question'):replacement||$('[data-action="question-new"]'))?.focus({preventScroll:true});
   questionReturnFocus=null;
   if($('#review-dialog')?.open)reviewMessage('Vraag bewaard in Firestore.');else alert('Vraag bewaard in Firestore.');return;
  }
  if(['person','group'].includes(action)){editing=null;alert('Bewaard in Firestore.');}
  render();
 }catch(err){
  if(action==='answer'&&$('#answer-feedback'))$('#answer-feedback').textContent=err.message;
  else if(action==='question'&&$('#question-error')){const note=$('#question-error');note.textContent=err.message;note.hidden=false;note.scrollIntoView({block:'nearest'});}
  else if(action==='lesson-start'&&$('#lesson-compose-error')){const note=$('#lesson-compose-error');note.textContent=err.message;note.hidden=false;note.scrollIntoView({block:'nearest'});}
  else alert(err.message);
 }finally{if(btn&&btn.isConnected&&!(action==='answer'&&feedbackPending))btn.disabled=false;}
});
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.progress){tab='voortgang';editing=null;issuedAccess=null;teacherLayout(b.dataset.progress);saveTeacherView();return;}
 if(b.dataset.liveLesson){go('live',b.dataset.liveLesson);return;}
 if(b.dataset.reportLesson){go('report',b.dataset.reportLesson);return;}
 if(b.dataset.groupId){groupId=b.dataset.groupId;editing=null;teacherLayout();return;}
 if(b.dataset.peopleKind){peopleKind=b.dataset.peopleKind;editing=null;issuedAccess=null;teacherLayout();$(`[data-people-kind="${peopleKind}"]`)?.focus();return;}
 if(b.dataset.tab){bankPage=1;tab=b.dataset.tab;editing=b.dataset.personId?{id:b.dataset.personId}:null;issuedAccess=null;
  if(b.dataset.personId)peopleKind=data.people.find(v=>v.id===b.dataset.personId)?.role==='student'?'student':'staff';
  teacherLayout();if(b.dataset.personId)$('form[data-form=person] input[name=name]')?.focus();saveTeacherView();return;}
 if(b.dataset.edit==='question'){openQuestion(b.dataset.id,b);return;}
 if(b.dataset.edit){editing={id:b.dataset.id};issuedAccess=null;teacherLayout();const f=$('form[data-form="'+b.dataset.edit+'"]');f?.querySelector('input:not([type=hidden]),textarea')?.focus();return;}
 const action=b.dataset.action;if(!action)return;
 if(action==='lesson-wizard'){
  const dialog=$('#les-maken');if(dialog.open)return;
  dialog.oncancel=e=>{if(dialog.querySelector('[type=submit]:disabled'))e.preventDefault();};
  dialog.showModal();changeLessonTimeMode();changeLessonSource();showLessonStep(1);return;
 }
 if(action==='lesson-wizard-close'){const d=$('#les-maken');if(!d?.querySelector('[type=submit]:disabled'))d?.close();return;}
 if(action==='lesson-back'){showLessonStep(1);return;}
 if(action==='lesson-questions'){
  const form=$('[data-form="lesson-start"]');
  const fixed=form.elements.timeMode.value==='end',end=form.elements.endTime;
  end.setCustomValidity(fixed&&end.value&&todayDeadline(end)<=Date.now()?'Kies een tijd later vandaag.':'');
  for(const name of ['title','groupId',fixed?'endTime':'minutes'])if(!form.elements[name].reportValidity())return;
  $('#lesson-step-summary').textContent=groupName(form.elements.groupId.value)+' · '+(fixed?'Tot '+end.value:'Max. '+form.elements.minutes.value+' min.')+' · '+(form.elements.hints.checked?'Hints aan':'Hints uit')+' · '+(form.elements.free.checked?'Vrije volgorde':'Vaste volgorde');
  showLessonStep(2);return;
 }
 if(action==='question-new'){openQuestion('',b);return;}
 if(action==='question-close'){const dlg=$('#question-dialog');if(!dlg?.querySelector('button.primary:disabled'))dlg?.close();return;}
 if(action==='bank-review'){openReview();return;}
 if(action==='review-close'){if(!reviewBusy)$('#review-dialog')?.close();return;}
 if(action.startsWith('review-')){await reviewAction(action.slice(7));return;}
 if(action==='bank-clear'){
  bankFilters=bankDefaults();bankPage=1;
  for(const [key,id] of Object.entries(bankFields))$(`#${id}`).value=bankFilters[key]||'';
  $('#search').focus();filter();return;
 }
 if(action==='bank-prev'||action==='bank-next'){bankPage+=action==='bank-prev'?-1:1;filter();$('#count').scrollIntoView({block:'nearest'});return;}
 if(action==='pick-visible'||action==='clear-lesson-questions'){
  let selected=app.querySelectorAll('.lesson-question input:checked').length;
  for(const row of app.querySelectorAll('.lesson-question')){
   const input=row.querySelector('input');
   if(action==='clear-lesson-questions')input.checked=false;
   else if(!row.hidden&&!input.checked&&selected<maxLessonPool){input.checked=true;selected++;}
  }
  if(action==='pick-visible'&&selected>12)$('input[name=draw]').checked=true;


  filterLesson();return;
 }
 if(action==='person-new'){editing={id:'new'};issuedAccess=null;teacherLayout();$('form[data-form=person] input[name=name]')?.focus();return;}
 if(action==='people-clear'){
  Object.assign(peopleFilters[peopleKind],peopleDefaults());
  for(const key of ['term','group','role','sort']){const field=$('#people-'+key);if(field)field.value=peopleFilters[peopleKind][key];}
  $('#people-term').focus();renderPeopleList();return;
 }
 if(action==='group-new'){editing={id:'new'};teacherLayout();$('form[data-form=group] input[name=name]')?.focus();return;}
 if(action==='cancel-edit'){editing=null;issuedAccess=null;teacherLayout();return;}
 if(action==='back-city'){parent.postMessage('sleutelstad:terug',location.origin);return;}
 b.disabled=true;
 try{
  if(action==='pupil-access'){
   if(data.people.find(p=>p.id===b.dataset.id)?.alias&&!confirm('Oude toegangscode intrekken en een nieuwe maken?'))return;
   issuedAccess=await api(action,{id:b.dataset.id});data=await api('view');teacherLayout();return;
  }
  if(action==='logout'){await api('sign-out',{});try{sessionStorage.removeItem('ss-school-caption');}catch{}goLogin();return;}
  if(action==='hint'){$('#answer-feedback').textContent=(await api('hint',{id:b.dataset.id,...(embedded?{place:station}:{})})).hint;return;}
  if(action==='question-pack'){
   const result=await api(action,{});data=await api('view');editing=null;alert(result.added?`${result.added} extra oefenvragen toegevoegd. In totaal staan er ${nlNumber(result.total)} in Firestore.`:'Deze oefenvragenset staat al in Firestore. Er is niets dubbel toegevoegd.');render();return;
  }
  if(action==='lesson-stop'&&!confirm('Les definitief stoppen? Kies Pauzeer les als je later met dezelfde stand verder wilt.'))return;
  data=await api(action,action==='request'?{lessonId:b.dataset.id}:{id:b.dataset.id});
  if(action==='lesson-stop'){go('report',b.dataset.id);return;}
  if(action==='lesson-resume'){go('live',b.dataset.id);alert('Les hervat. Leerlingen kunnen verder.');return;}
  if(action==='lesson-pause')alert('Les gepauzeerd. De stand is bewaard.');
  render();
 }catch(err){alert(err.message);}finally{if(b.isConnected)b.disabled=false;}
});
app.addEventListener('input',e=>{if(e.target.id==='search'){bankFilters.term=e.target.value;bankPage=1;filter();}if(e.target.id==='lesson-search')filterLesson();if(e.target.id==='people-term'){peopleFilters[peopleKind].term=e.target.value;renderPeopleList();}});
app.addEventListener('change',e=>{
 const id=e.target.id;
 if(['people-group','people-role','people-sort'].includes(id)){peopleFilters[peopleKind][id.slice(7)]=e.target.value;renderPeopleList();return;}
 const bankKey=Object.keys(bankFields).find(k=>bankFields[k]===id);
 if(bankKey){bankFilters[bankKey]=e.target.value;bankPage=1;filter();}
 if(id==='live-lesson-select'){go('live',e.target.value);return;}
 if(id==='editor-type')editorTip();
 if(id==='pick-question'){activeQ=e.target.value;pupilLayout();}
 if(['lesson-level','lesson-subject','lesson-type','lesson-station','lesson-depth'].includes(id))filterLesson();
 if(e.target.name==='timeMode')changeLessonTimeMode();
 if(e.target.name==='count'&&e.target.closest('#lesson-draw-count'))e.target.dataset.edited='true';
 if(e.target.name==='ids'||e.target.name==='draw')filterLesson();
 if(['questionSource','mathTypes'].includes(e.target.name))changeLessonSource();
 if(e.target.matches('#math-build input[name$="-max"]'))e.target.dataset.custom='true';
 if(e.target.matches('#math-build select[name$="-level"]')){
  const row=e.target.closest('[data-math-set]'),type=row.dataset.mathSet;
  const min=row.querySelector('input[name$="-min"]'),max=row.querySelector('input[name$="-max"]');
  if(!max.dataset.custom)max.value=Math.max(Number(min.value),suggestedMathMax(type,Number(e.target.value)));
 }
});
function filterLesson(){
 const s=$('#lesson-subject')?.value||'',l=$('#lesson-level')?.value||'',t=$('#lesson-type')?.value||'',p=$('#lesson-station')?.value||'',d=$('#lesson-depth')?.value||'',term=$('#lesson-search')?.value.toLowerCase().trim()||'';
 if(!$('#lesson-count'))return;
 const rows=[...document.querySelectorAll('.lesson-question')];let visible=0;
 rows.forEach(row=>{const show=(!s||s===row.dataset.subject)&&(!l||l===row.dataset.level)&&(!t||t===row.dataset.type)&&(!p||p===row.dataset.station)&&(!d||d===row.dataset.depth)&&(!term||row.textContent.toLowerCase().includes(term));row.hidden=!show;if(show)visible++;});
 const selected=document.querySelectorAll('[name=ids]:checked').length;
 $('[data-action=pick-visible]').disabled=!visible||selected>=maxLessonPool;
 $('[data-action=clear-lesson-questions]').disabled=!selected;
 $('#lesson-draw-count').hidden=!$('input[name=draw]').checked;
 const limit=$('#lesson-draw-count input');limit.max=String(Math.max(1,Math.min(12,selected)));
 if(!limit.dataset.edited)limit.value=String(Math.min(6,+limit.max));
 else if(+limit.value>+limit.max&&selected>0)limit.value=limit.max;
 $('#lesson-count').textContent=`${selected} gekozen · ${visible} zichtbaar`;
}
setInterval(updateClock,250);
setInterval(async()=>{
 if(!data||document.hidden||feedbackPending||app.querySelector('button[data-action]:disabled:not([hidden]),form button:disabled'))return;
 try{
  const view=await api('view?kort=1');
  if(view.person.role==='student'){
   if(view.play.status!==currentPlay?.status||JSON.stringify(view.availableLessons)!==JSON.stringify(data.availableLessons)){data=view;pupilLayout();}
  }else if(tab==='live'){
   if(JSON.stringify(view.requests)!==JSON.stringify(data.requests)&&!$('#requests')?.contains(document.activeElement)){
    data.requests=view.requests;if($('#requests'))$('#requests').innerHTML=requestCards(activeLessonId);
   }
   await refreshLive();
  }
 }catch(err){if(err.status===401){data=null;render();}}
},2200);
try{data=await api('view');
 if(data.person.role!=='student')try{
  const saved=JSON.parse(sessionStorage.getItem('ss-teacher-view')||'null');
  if(saved?.name===data.person.name&&['lessen','live','report','groepen','mensen','vragen','voortgang'].includes(saved.tab)&&
   (saved.tab!=='mensen'||lead())&&(!['live','report'].includes(saved.tab)||data.lessons.some(l=>l.id===saved.id))){tab=saved.tab;activeLessonId=saved.id||'';}
 }catch{}
 render();}catch(e){if(e.status===401)goLogin();else alert(e.message);}
