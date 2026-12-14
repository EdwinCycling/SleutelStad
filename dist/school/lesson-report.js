import {icon} from '../ui/icons.js';
const esc=value=>String(value??'').replace(/[<>&"']/g,key=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[key]));
const date=value=>value?new Date(value).toLocaleString('nl-NL',{dateStyle:'short',timeStyle:'short'}):'—';
const state={finished:'Afgerond',done:'Afgerond',complete:'Afgerond',playing:'Speelt nu',expired:'Tijd verstreken',ended:'Tijd verstreken',stopped:'Les gestopt',waiting:'Wacht op toestemming',approved:'Startcode klaar',unstarted:'Niet begonnen',notStarted:'Niet begonnen',not_started:'Niet begonnen',paused:'Gepauzeerd'};
const flat=(items)=>Array.isArray(items)?items:[];
const counts=(label,value)=>`<article><strong>${value??0}</strong><span>${label}</span></article>`;
const nameOf=s=>s.name??s.student?.name??s.studentName??'Leerling';
const idOf=s=>s.id??s.student?.id??s.studentId;
const metric=(row,...keys)=>keys.map(k=>row[k]).find(x=>x!=null);
function download(lessonId,format,studentId=''){
 const query=new URLSearchParams({lessonId});if(studentId)query.set('studentId',studentId);
 const label=format==='xlsx'?'Excel':'PDF';
 return `<a class="button" download href="./api/lesson-report.${format}?${esc(query)}">${icon('download')}<span class="ss-icon-label">${label}</span></a>`;
}
export async function mountLessonReport(node,api,lessonId){
 node.innerHTML='<section class="panel"><p role="status">Lesrapport ophalen…</p></section>';
 if(!lessonId){node.innerHTML='<section class="panel"><h2>Geen les geselecteerd</h2><button data-tab="lessen">Naar lessen</button></section>';return;}
 try{
  const report=await api('lesson-report?'+new URLSearchParams({lessonId}));
  if(!node.isConnected)return;
  const {lesson={},summary={}}=report;
  const students=flat(report.students??report.roster);
  const title=lesson.title??report.title??'Afgelopen les';
  const detail=s=>{
   const id=idOf(s),rows=flat(s.questions);
   return `<details class="report-lesson"><summary><strong>${esc(nameOf(s))}</strong><span>${esc(s.statusLabel||state[s.status??s.state]||'Niet begonnen')}</span><span class="lesson-count">${metric(s,'points','bPoints')??0} B-punten</span></summary>
   <div class="report-lesson-body"><div class="panel-title"><div><p>${metric(s,'solved','done','correct')??0} goed · ${metric(s,'answered','attempts','answers')??0} pogingen · ${metric(s,'incorrect','wrong','errors')??0} fouten</p><p class="muted">Gestart: ${date(s.startedAt)} · Laatste activiteit: ${date(s.lastActivityAt)}</p></div><div class="row" aria-label="Export voor ${esc(nameOf(s))}">${id?download(lessonId,'xlsx',id)+download(lessonId,'pdf',id):''}</div></div>
   ${rows.length?`<div class="report-table-wrap"><table class="report-table"><thead><tr><th>Vraag</th><th>Resultaat</th><th>Pogingen</th><th>Hint</th></tr></thead><tbody>${rows.map(q=>`<tr><th scope="row">${esc(q.title)}<small>${esc(q.subject)} · niveau ${esc(q.level)}</small></th><td>${q.solved?'Goed':q.attempts?'Nog niet goed':'Niet beantwoord'}</td><td>${q.attempts??0}</td><td>${q.hintUsed?'Ja':'Nee'}</td></tr>`).join('')}</tbody></table></div>`:'<p class="muted">Voor deze leerling zijn nog geen vraagresultaten vastgelegd.</p>'}
   </div></details>`;
  };
  node.innerHTML=`<section class="panel lesson-report-header"><div class="panel-title"><div><p class="eyebrow">Lesrapport · ${esc(lesson.groupName??lesson.group??report.groupName??'')}</p><h2>${esc(title)}</h2><p>${lesson.closedAt?'Gestopt op '+date(lesson.closedAt):'Tussenstand'}</p></div><div class="row" aria-label="Export van de hele les">${download(lessonId,'xlsx')}${download(lessonId,'pdf')}</div></div>
  <div class="live-metrics">${counts('Leerlingen',metric(summary,'students','enrolled','studentCount')??students.length)}${counts('Gestart',metric(summary,'studentsStarted','started','startedCount'))}${counts('Goed opgelost',metric(summary,'solved','done','correct'))}${counts('B-punten totaal',metric(summary,'points','bPoints'))}</div><button data-tab="lessen">Terug naar lessen</button></section>
  <section class="panel"><p class="eyebrow">Per leerling</p><h2>Hoe ging het?</h2><p>Klap een leerling open om de vragen, pogingen, hints en downloads te zien.</p>${students.map(detail).join('')||'<p class="muted">Er zijn geen leerlingen in dit lesrapport.</p>'}</section>`;
 }catch(e){if(node.isConnected)node.innerHTML=`<section class="panel"><h2>Lesrapport niet beschikbaar</h2><p role="status">${esc(e.message)}</p><button data-tab="lessen">Terug naar lessen</button></section>`;}
}
