const fail=(s,m)=>{throw Object.assign(Error(m),{status:s});};
const nlSort=new Intl.Collator('nl',{numeric:true});
export const when=(value)=>Number.isFinite(value)&&value>0?new Intl.DateTimeFormat('nl-NL',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Amsterdam'}).format(value):'';
const calendar=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Amsterdam',year:'numeric',month:'2-digit',day:'2-digit'});
const day=v=>v>0?calendar.format(v):'';
const allowed=(u,g)=>u.role==='lead'||u.role==='teacher'&&u.groupIds.includes(g);
const labels={pc:'Bibliotheek-pc',bus:'Bushalte',wall:'Wandscherm',office:'Stadsatelier',home:'Lindehuis',market:'Boekenmarkt',maproom:'Kaartenhuis'};
export const typeLabels={choice:'Meerkeuze',truth:'Waar of niet waar',number:'Getal invullen',short:'Kort antwoord',multi:'Meerdere antwoorden',order:'Volgorde',match:'Koppelen',map:'Vak op de kaart aanklikken'};
const states={done:'Afgerond',playing:'Bezig',paused:'Gepauzeerd',expired:'Tijd verstreken',stopped:'Les gestopt',waiting:'Wacht op toestemming',approved:'Startcode klaar',unstarted:'Niet begonnen'};
export function recordAction(run,id,kind,time,correct=false){
 const activity=run.activity??={};
 const q=Object.hasOwn(activity,id)?activity[id]:(activity[id]={attempts:0,wrong:0,hintUsed:false,firstAt:time,lastAt:time,...(!run.trackingVersion?{partial:true}:{})});
 if(kind==='hint')q.hintUsed=true;
 else{q.attempts=Math.min(999,q.attempts+1);if(correct)q.solvedAt=time;else q.wrong=Math.min(999,q.wrong+1);}
 q.lastAt=time;
 return q;
}
export function reportOptions(s,u){
 if(!['lead','teacher'].includes(u.role))fail(403,'Alleen docenten kunnen voortgang bekijken.');
 const groups=s.groups.filter(g=>allowed(u,g.id)).map(g=>({id:g.id,name:g.name}));
 const ids=new Set(groups.map(g=>g.id));
 const students=s.people.filter(p=>p.role==='student'&&p.groupIds.some(id=>ids.has(id)))
  .map(p=>({id:p.id,name:p.name,groupIds:p.groupIds.filter(id=>ids.has(id))})).sort((a,b)=>nlSort.compare(a.name,b.name));
 const lessons=s.lessons.filter(l=>ids.has(l.groupId)).map(l=>({id:l.id,title:l.title,groupId:l.groupId,open:l.open}));
 return {groups,students,lessons};
}
const aggregate=rows=>({
 total:rows.length,solved:rows.filter(r=>r.solved).length,opened:rows.filter(r=>r.firstAt||r.attempts>0||r.solved).length,
 attempts:rows.reduce((n,r)=>n+(r.attempts??0),0),wrong:rows.reduce((n,r)=>n+(r.wrong??0),0),
 hints:rows.filter(r=>r.hintUsed===true).length,independent:rows.filter(r=>r.firstIndependent===true).length,
 tracked:rows.filter(r=>r.attempts!==null&&!r.partial).length,noDetail:rows.filter(r=>r.attempts===null||r.partial).length
});
function grouped(rows,key,val){
 const bins=new Map();
 for(const r of rows){const id=r[key];if(!bins.has(id))bins.set(id,[]);bins.get(id).push(r);}
 return [...bins].sort(([a],[b])=>nlSort.compare(String(a),String(b))).map(([id,list])=>({id,label:val(id),...aggregate(list)}));
}
function dateFilter(value){
 if(!value)return '';
 if(!/^\d{4}-\d{2}-\d{2}$/.test(value)||!Number.isFinite(Date.parse(value))||new Date(value).toISOString().slice(0,10)!==value)fail(400,'Kies geldige datums.');
 return value;
}
export function progressReport(s,u,raw,clock=Date.now()){
 const options=reportOptions(s,u);
 const questionBank=new Map((s.questions||[]).map(q=>[q.id,q]));
 const student=options.students.find(p=>p.id===raw.student);
 if(!student)fail(404,'Dit leerlingverslag is niet beschikbaar.');
 const group=raw.group||'',lesson=raw.lesson||'',from=dateFilter(raw.from),to=dateFilter(raw.to);
 if(from&&to&&to<from)fail(400,'De einddatum ligt voor de begindatum.');
 if((group&&!student.groupIds.includes(group))||(lesson&&!options.lessons.some(l=>l.id===lesson&&student.groupIds.includes(l.groupId)&&(!group||l.groupId===group))))fail(404,'Dit leerlingverslag is niet beschikbaar.');
 const seen=new Set(),sessions=[];
 const lessons=s.lessons.filter(l=>student.groupIds.includes(l.groupId)&&(!group||l.groupId===group)&&(!lesson||l.id===lesson));
 const byLesson=new Map(lessons.map(l=>[l.id,l]));
 function add(l,r){
  const created=r?.startedAt||r?.requestedAt||l.openedAt||0,d=day(created);
  if((from||to)&&(!d||(from&&d<from)||(to&&d>to)))return;
  const done=new Set(r?.done||[]);
  const assigned=r?(Array.isArray(r.questions)&&r.questions.length?r.questions:l.questions||[]):(l.poolIds?[]:l.questions||[]);
  const questions=assigned.map((q,i)=>{
   const a=r?.activity&&Object.hasOwn(r.activity,q.id)?r.activity[q.id]:null;
   const complete=done.has(q.id),known=Boolean(a||!r?.startedAt||r.trackingVersion===1&&!complete);
   return {n:i+1,id:q.id,title:q.title,subject:q.subject,level:q.level,depth:q.depth??questionBank.get(q.id)?.depth??null,type:q.type,station:labels[q.station]||q.station,
    solved:complete,attempts:known?(a?.attempts||0):null,wrong:known?(a?.wrong||0):null,hintUsed:known?Boolean(a?.hintUsed):null,
    firstIndependent:known&&!a?.partial?complete&&a?.attempts===1&&!a.hintUsed:null,partial:!!a?.partial,firstAt:a?.firstAt||null,lastAt:a?.lastAt||null};
  });
  const a=aggregate(questions);
  const state=a.total>0&&a.solved===a.total?'done':!l.open?'stopped':l.pausedAt?'paused':!r?'unstarted':!r.startedAt?(r.approvalUntil>clock?'approved':'waiting'):r.endsAt>clock?'playing':'expired';
  sessions.push({id:r?.id||l.id,title:l.title,group:options.groups.find(g=>g.id===l.groupId)?.name||'',status:states[state],
   created,startedAt:r?.startedAt||null,finishedAt:r?.finishedAt||null,endsAt:r?.endsAt||null,approvedMinutes:r?.minutes||null,
   points:r?.points||0,questions,...a});
 }
 for(const r of s.requests.filter(r=>r.studentId===student.id&&byLesson.has(r.lessonId))){
  seen.add(r.lessonId);add(byLesson.get(r.lessonId),r);
 }
 for(const l of lessons)if(l.open&&!seen.has(l.id))add(l,null);
 sessions.sort((a,b)=>b.created-a.created||nlSort.compare(a.title,b.title));
 const all=sessions.flatMap(l=>l.questions),summary={...aggregate(all),
  sessions:sessions.length,completed:sessions.filter(l=>l.status===states.done).length,
  started:sessions.filter(l=>l.startedAt).length,points:sessions.reduce((sum,l)=>sum+l.points,0)};
 const guidance=[];
 const retry=all.find(q=>q.attempts>0&&!q.solved);
 const practiced=all.find(q=>q.solved&&(q.hintUsed||q.wrong>0));
 const strength=all.find(q=>q.firstIndependent);
 if(retry)guidance.push({title:'Pak een vraag opnieuw op',text:`${retry.subject}: bespreek “${retry.title}” en laat de leerling één gevonden aanwijzing verwoorden.`});
 if(practiced)guidance.push({title:'Oefen het daarna zonder hint',text:`“${practiced.title}” lukte met hulp of na een nieuwe poging. Kies een vergelijkbare vraag op niveau ${practiced.level}.`});
 if(strength)guidance.push({title:'Geef ruimte voor uitdaging',text:`${strength.subject}: “${strength.title}” lukte in één keer zonder hint. Laat de leerling de aanpak uitleggen of probeer een stap hoger.`});
 if(!guidance.length)guidance.push({title:'Verzamel eerst wat voorbeelden',text:'Voor deze selectie is er nog te weinig informatie over de aanpak. Kies één korte opdracht en bespreek samen hoe de leerling begint.'});
 return {school:s.school?.name||'Basisschool De Vlieger',student:{id:student.id,name:student.name},groups:options.groups.filter(g=>student.groupIds.includes(g.id)&&(!group||g.id===group)).map(g=>g.name),
  generatedAt:clock,filters:{group,lesson,from,to},summary,sessions,guidance,
  subjects:grouped(all,'subject',x=>x),levels:grouped(all,'level',x=>'Niveau '+x),types:grouped(all,'type',x=>typeLabels[x]||x)};
}
const safeCell=value=>{
 const v=String(value??'');
 // Prevent formula evaluation, including cells starting with whitespace/control chars.
 const safe=/^[\s\u0000-\u0020\u007f\ufeff]*[=+@-]|^[\t\r\n]/u.test(v)?"'"+v:v;
 return '"'+safe.replaceAll('"','""')+'"';
};
export function csvReport(p){
 const header=['Leerling','School','Groep','Les','Lesstatus','Aangevraagd of gestart','Start','Afgerond om','Speeltijd tot','Toegestane minuten','B-punten les (één keer per les)','Vraagnummer','Vak','Niveau','Vraagtype','Plek','Vraag','Resultaat','Pogingen','Foute pogingen','Hint gebruikt','In één keer zonder hint','Eerste actie','Laatste actie','Meetdekking'];
 const label=v=>v===null?'Niet vastgelegd':v?'Ja':'Nee';
 const number=v=>v===null?'Niet vastgelegd':v;
 const lines=[header];
 for(const l of p.sessions)for(const q of l.questions)lines.push([
  p.student.name,p.school,l.group,l.title,l.status,when(l.created),when(l.startedAt),when(l.finishedAt),when(l.endsAt),l.approvedMinutes,q.n===1?l.points:'',
  q.n,q.subject,q.level,typeLabels[q.type]||q.type,q.station,q.title,q.solved?'Opgelost':(q.attempts>0||q.hintUsed?'Geoefend':'Niet afgerond'),
  number(q.attempts),number(q.wrong),label(q.hintUsed),label(q.firstIndependent),when(q.firstAt),when(q.lastAt),q.partial?'Deel gemeten':q.attempts===null?'Niet vastgelegd':'Volledig'
 ]);
 return '\ufeff'+lines.map(row=>row.map(safeCell).join(';')).join('\r\n')+'\r\n';
}
