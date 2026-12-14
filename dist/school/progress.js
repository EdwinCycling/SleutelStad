import { icon } from '../ui/icons.js';
const types={choice:'Meerkeuze',truth:'Waar of niet waar',number:'Getal invullen',short:'Kort antwoord',multi:'Meerdere antwoorden',order:'Volgorde',match:'Koppelen'};
const esc=x=>String(x??'').replace(/[<>&"']/g,k=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[k]));
const opts=(x,text=x)=>`<option value="${esc(x)}">${esc(text)}</option>`;
const dt=new Intl.DateTimeFormat('nl-NL',{dateStyle:'medium',timeStyle:'short',timeZone:'Europe/Amsterdam'});
const date=(v)=>v?dt.format(v):'—';
const pct=(a,b)=>b?Math.round(a/b*100):0;
const limited=(o,v)=>o.noDetail?(v?`Min. ${v}`:o.tracked?'0 of onbekend':'—'):String(v);
const result=(q)=>q.solved?'Opgelost':q.attempts>0||q.hintUsed?'Geoefend':'Niet afgerond';
let previousFilters={student:'',group:'',lesson:'',from:'',to:''};

export async function mountProgress(root,api,initialStudent=''){
 root.innerHTML=`<section class="panel progress-filter" aria-label="Verslagfilters">
   <div><p class="eyebrow">Jouw leerlingen</p><h2>Voortgangsverslag</h2><p>Kies een leerling. Gebruik extra filters als je een bepaalde les, groep of periode wilt bekijken.</p></div>
   <form id="progress-form" aria-label="Filter leerlingvoortgang">
     <label>Groep<select name="group"><option value="">Alle eigen groepen</option></select></label>
     <label>Leerling<select name="student" required><option value="">Kies een leerling</option></select></label>
     <label>Les<select name="lesson"><option value="">Alle lessen</option></select></label>
     <label>Van<input type="date" name="from"></label><label>Tot en met<input type="date" name="to"></label>
     <button class="primary" type="submit">Toon voortgang</button>
   </form>
 </section><div id="progress-content" aria-live="polite"><p class="panel muted">Leerlingen ophalen…</p></div>`;
 const form=root.querySelector('form'),content=root.querySelector('#progress-content');
 let options,epoch=0;
 try{options=await api('progress-options');}catch(e){if(root.isConnected)content.innerHTML=`<p class="panel" role="alert">${esc(e.message)}</p>`;return;}
 if(!root.isConnected)return;
 const fields=form.elements;
 fields.group.innerHTML=opts('','Alle eigen groepen')+options.groups.map(g=>opts(g.id,g.name)).join('');
 fields.group.value=options.groups.some(g=>g.id===previousFilters.group)?previousFilters.group:'';
 const setLists=(student=fields.student.value,lesson=fields.lesson.value)=>{
  const group=fields.group.value;
  const pupils=options.students.filter(p=>!group||p.groupIds.includes(group));
  fields.student.innerHTML=opts('','Kies een leerling')+pupils.map(p=>opts(p.id,p.name)).join('');
  fields.student.value=pupils.some(p=>p.id===student)?student:'';
  const p=pupils.find(p=>p.id===fields.student.value);
  const scopes=options.lessons.filter(l=>(!group||l.groupId===group)&&(!p||p.groupIds.includes(l.groupId)));
  fields.lesson.innerHTML=opts('','Alle lessen')+scopes.map(l=>opts(l.id,l.title)).join('');
  fields.lesson.value=scopes.some(l=>l.id===lesson)?lesson:'';
 };
 setLists(initialStudent||previousFilters.student,previousFilters.lesson);
 fields.from.value=previousFilters.from;fields.to.value=previousFilters.to;
 fields.group.addEventListener('change',()=>setLists());fields.student.addEventListener('change',()=>setLists());
 async function show(event){
  event?.preventDefault();
  const current=++epoch;
  if(!fields.student.value)return;
  const query=new URLSearchParams(new FormData(form));
  previousFilters=Object.fromEntries(query);
  content.innerHTML='<p class="panel muted">Leerlingverslag ophalen…</p>';
  try{
   const r=await api('progress?'+query.toString());
   if(current!==epoch||!root.isConnected)return;
   content.innerHTML=render(r,query.toString());
   setupBreakdown(content,r);
  }catch(e){if(current===epoch&&root.isConnected)content.innerHTML=`<p class="panel" role="alert">${esc(e.message)}</p>`;}
 }
 form.addEventListener('submit',show);
 if(fields.student.value)await show();
 else content.innerHTML=options.students.length?'<p class="panel muted">Kies hierboven een leerling om de lessen en leerpunten te zien.</p>':'<p class="panel muted">Er zijn nog geen leerlingen in jouw groepen.</p>';
}

function render(p,query){
 const s=p.summary;
 return `<section class="panel progress-hero" aria-labelledby="student-report-title">
  <div class="report-top"><div><p class="eyebrow">${esc(p.school)} · Leerlingverslag</p><h2 id="student-report-title">${esc(p.student.name)}</h2><p class="muted">${p.groups.map(esc).join(' · ')||'Geen groep'} · ${esc(p.filters.from||'Vanaf het begin')} t/m ${esc(p.filters.to||'vandaag')}</p></div>
  <div class="report-downloads row"><a class="button" download href="./api/progress.csv?${esc(query)}">${icon("download")}<span class="ss-icon-label">Download CSV</span></a><a class="button primary" download href="./api/progress.pdf?${esc(query)}">${icon("download")}<span class="ss-icon-label">Download PDF</span></a></div></div>
  <div class="report-metrics">
    <article><span>Opgeloste vragen</span><strong>${s.solved} <small>van ${s.total}</small></strong></article>
    <article><span>Afgeronde lessen</span><strong>${s.completed} <small>van ${s.sessions}</small></strong></article>
    <article><span>Verdiende B-punten</span><strong>${s.points}</strong></article>
    <article><span>In één keer zonder hint</span><strong>${esc(limited(s,s.independent))}</strong></article>
    <article><span>Foute pogingen</span><strong>${esc(limited(s,s.wrong))}</strong></article>
    <article><span>Vragen met een hint</span><strong>${esc(limited(s,s.hints))}</strong></article>
  </div>
  ${s.noDetail?`<p class="report-note">Bij ${s.noDetail} ${s.noDetail===1?'vraag zijn':'vragen zijn'} pogingen of hints niet volledig vastgelegd. Een streepje betekent ‘onbekend’, niet nul.</p>`:''}
  <p class="muted">Beide downloads gebruiken de getoonde selectie.</p>
 </section>
 ${p.sessions.filter(l=>l.startedAt).length>1?`<section class="panel report-trend"><p class="eyebrow">Van oud naar nieuw</p><h2>Recent lesverloop</h2>
  <div class="trend-grid">${p.sessions.filter(l=>l.startedAt).slice(0,6).reverse().map(l=>`<article><strong>${esc(l.title)}</strong><small>${esc(date(l.startedAt))} · ${esc(l.status)}</small><div class="report-bar" aria-hidden="true"><i style="width:${pct(l.solved,l.total)}%"></i></div><b>${l.solved}/${l.total} vragen · ${l.points} B-punten</b></article>`).join('')}</div>
 </section>`:''}
 <div class="report-split"><section class="panel report-focus"><p class="eyebrow">Voor de volgende oefening</p><h2>Wat valt op?</h2>
  ${p.guidance.map((g,i)=>`<article><span class="report-index">${i+1}</span><div><h3>${esc(g.title)}</h3><p>${esc(g.text)}</p></div></article>`).join('')}
  <p class="muted">Gebaseerd op het spel, niet op een schoolcijfer of een vergelijking met andere leerlingen.</p></section>
  <section class="panel" aria-labelledby="per-heading"><p class="eyebrow">Waar gaat het goed?</p><h2 id="per-heading">Bekijk per onderdeel</h2>
   <div class="row report-break-tabs" aria-label="Verdeling"><button type="button" data-breakdown="subjects" aria-pressed="true">Vak</button><button type="button" data-breakdown="levels" aria-pressed="false">Niveau</button><button type="button" data-breakdown="types" aria-pressed="false">Vraagvorm</button></div>
   <div id="report-breakdown"></div></section></div>
 <section class="panel report-lessons"><p class="eyebrow">Chronologisch</p><h2>Lessen en vragen</h2><p class="muted">Klap een les open voor de vragen, pogingen, hints en tijden. De leerlingantwoorden zelf staan niet in dit verslag.</p>
  ${p.sessions.length?p.sessions.map((l,i)=>lesson(l,i)).join(''):'<p class="report-note">Geen lessen in deze selectie. Probeer andere filters of start een oefenles.</p>'}
 </section>`;
}
function setupBreakdown(content,p){
 const node=content.querySelector('#report-breakdown'),buttons=content.querySelectorAll('[data-breakdown]');
 const show=key=>{
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.breakdown===key)));
  const rows=p[key];
  node.innerHTML=rows.length?rows.map(r=>`<article class="report-subject"><div class="report-subline"><strong>${esc(r.label)}</strong><span>${r.solved} / ${r.total} opgelost</span></div>
   <div class="report-bar" aria-hidden="true"><i style="width:${pct(r.solved,r.total)}%"></i></div>
   <small>${esc(limited(r,r.attempts))} pogingen · ${esc(limited(r,r.hints))} met hint · ${esc(limited(r,r.independent))} in één keer zonder hint</small></article>`).join(''):'<p class="muted">Geen vragen in deze selectie.</p>';
 };
 buttons.forEach(b=>b.addEventListener('click',()=>show(b.dataset.breakdown)));
 show('subjects');
}
function lesson(l,i){
 return `<details class="report-lesson"${i===0?' open':''}>
 <summary><span><strong>${esc(l.title)}</strong><small>${esc(l.group)} · ${esc(date(l.created))}</small></span><span class="tag">${esc(l.status)}</span><span class="lesson-count">${l.solved}/${l.total} vragen · ${l.points} B-punten</span></summary>
 <div class="report-lesson-body"><p class="muted">Start: ${esc(date(l.startedAt))} · Afgerond: ${esc(date(l.finishedAt))} · Speeltijd toegestaan: ${l.approvedMinutes??'—'} min · Tijd tot: ${esc(date(l.endsAt))}</p>
 <div class="report-table-wrap" tabindex="0" role="region" aria-label="Vragen bij ${esc(l.title)}"><table class="report-table"><thead><tr><th>Vraag</th><th>Resultaat</th><th>Pogingen</th><th>Fout</th><th>Hint</th><th>Laatste actie</th></tr></thead><tbody>
 ${l.questions.map(q=>`<tr><th scope="row"><strong>${esc(q.title)}</strong><small>${esc(q.subject)} · niveau ${q.level} · ${esc(types[q.type]||q.type)} · ${esc(q.station)}</small></th>
 <td><span class="result-pill${q.solved?' good':''}">${result(q)}</span></td><td>${q.attempts??'—'}${q.partial?'*':''}</td><td>${q.wrong??'—'}</td><td>${q.hintUsed===null?'—':q.hintUsed?'Ja':'Nee'}</td><td>${esc(date(q.lastAt))}</td></tr>`).join('')}
 </tbody></table></div>${l.questions.some(q=>q.partial)?'<small>* Slechts een deel van de pogingen is gemeten.</small>':''}</div></details>`;
}
