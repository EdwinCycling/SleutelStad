import {deflateRawSync} from 'node:zlib';

const fail=(status,message)=>{throw Object.assign(new Error(message),{status});};
const collator=new Intl.Collator('nl',{numeric:true,sensitivity:'base'});
const ms=value=>Number.isFinite(Number(value))&&Number(value)>0?Number(value):0;
const labelStatus={playing:'Speelt',paused:'Gepauzeerd',finished:'Afgerond',expired:'Tijd verstreken',stopped:'Les gestopt',waiting:'Wacht op toestemming',approved:'Goedgekeurd, nog niet gestart',unstarted:'Niet gestart'};
const fmtDate=value=>ms(value)?new Intl.DateTimeFormat('nl-NL',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Amsterdam'}).format(Number(value)):'';
const subjectName=value=>String(value||'Overig').slice(0,100);

function authorize(data,user,lesson){
 if(!user||!['lead','teacher'].includes(user.role))fail(403,'Alleen bevoegde docenten kunnen lesrapporten bekijken.');
 const group=data.groups?.find(g=>g.id===lesson.groupId);
 if(!group||user.role==='teacher'&&!Array.isArray(user.groupIds)||user.role==='teacher'&&!user.groupIds.includes(lesson.groupId))fail(403,'Je beheert deze les niet.');
 return group;
}
function uniqueEvents(requests,now){
 const seen=new Set(),events=[];
 for(const run of requests)for(const e of run.liveEvents||[]){
  if(!e||!['answer','hint'].includes(e.kind)||!ms(e.at)||now-e.at>120000||e.at>now)continue;
  const id=String(e.id||`${run.id}:${e.at}:${e.kind}`);if(seen.has(id))continue;seen.add(id);
  events.push({id,at:Number(e.at),kind:e.kind,studentId:run.studentId,studentName:run.studentName,
   correct:e.kind==='answer'&&typeof e.correct==='boolean'?e.correct:null,subject:subjectName(e.subject),level:e.level??null,
   title:String(e.title||'').slice(0,180),pointsEarned:Number.isFinite(Number(e.pointsEarned))?Number(e.pointsEarned):0});
 }
 return events.sort((a,b)=>b.at-a.at);
}
function summarize(events,run){
 const answers=events.filter(e=>e.kind==='answer'),correct=answers.filter(e=>e.correct===true).length,
  incorrect=answers.filter(e=>e.correct===false).length;
 if(run?.activity&&Object.keys(run.activity).length){
  const rows=Object.values(run.activity),attempted=rows.reduce((n,r)=>n+(Number(r?.attempts)||0),0),wrong=rows.reduce((n,r)=>n+(Number(r?.wrong)||0),0),hints=rows.filter(r=>r?.hintUsed===true).length;
  if(attempted||hints)return {answered:attempted,correct:Math.max(0,attempted-wrong),incorrect:wrong,hints,accuracy:attempted?Math.round(Math.max(0,attempted-wrong)/attempted*100):null};
 }
 return {answered:answers.length,correct,incorrect,hints:events.filter(e=>e.kind==='hint').length,
  accuracy:answers.length?Math.round(correct/answers.length*100):null};
}

/** A teacher-only report for one lesson. No PIN, answer key or login secret is returned. */
export function lessonReport(data,user,raw={},clock=Date.now()){
 const lessonId=String(raw.lessonId||raw.lesson||'').trim();
 if(!lessonId||lessonId.length>100)fail(400,'Kies een les.');
 const lesson=data.lessons?.find(x=>x.id===lessonId);
 if(!lesson)fail(404,'Deze les is niet beschikbaar.');
 const group=authorize(data,user,lesson),now=Number.isFinite(clock)?clock:Date.now();
 const runs=(data.requests||[]).filter(r=>r.lessonId===lesson.id);
 const people=new Map((data.people||[]).map(p=>[p.id,p]));
 // Snapshot the class at lesson start so that a later group edit does not erase the report.
 let roster=Array.isArray(lesson.roster)?lesson.roster.map(p=>({id:String(p.id),name:String(p.name||'Leerling')})):
  (data.people||[]).filter(p=>p.role==='student'&&p.groupIds?.includes(lesson.groupId)).map(p=>({id:p.id,name:p.name}));
 const seen=new Set(roster.map(p=>p.id));
 for(const r of runs)if(!seen.has(r.studentId)){const p=people.get(r.studentId);if(p&&p.role==='student'&&p.groupIds?.includes(lesson.groupId)){roster.push({id:p.id,name:p.name});seen.add(p.id);}}
 roster=roster.filter(p=>p.id&&p.name).sort((a,b)=>collator.compare(a.name,b.name));
 const allowedIds=new Set(roster.map(p=>p.id));
 const rosterRuns=runs.filter(r=>allowedIds.has(r.studentId));
 const eventsByRun=new Map();
 for(const r of rosterRuns){
  const events=(r.liveEvents||[]).filter(e=>e&&['answer','hint'].includes(e.kind)&&ms(e.at)).map(e=>({...e,studentId:r.studentId,studentName:roster.find(p=>p.id===r.studentId)?.name||''}));
  eventsByRun.set(r.id,events);
 }
 const recentActivity=uniqueEvents(rosterRuns.map(r=>({...r,studentName:roster.find(p=>p.id===r.studentId)?.name||''})),now);
 const students=roster.map(p=>{
  const runsForStudent=rosterRuns.filter(r=>r.studentId===p.id).sort((a,b)=>ms(b.startedAt||b.requestedAt)-ms(a.startedAt||a.requestedAt));
  const run=runsForStudent[0]||null;
  if(!run){
   const assigned=Array.isArray(lesson.questions)?lesson.questions:[];
   return {id:p.id,name:p.name,status:'unstarted',statusLabel:labelStatus.unstarted,requestedAt:null,startedAt:null,finishedAt:null,
    minutes:null,remainingMs:0,elapsedMs:0,pausedTotalMs:0,points:0,questionCount:assigned.length||Number(lesson.drawCount)||0,solved:0,answered:0,correct:0,incorrect:0,hints:0,accuracy:null,lastActivityAt:null,events:[],
    questions:assigned.filter(q=>q&&q.id).map(q=>({id:String(q.id),title:String(q.title||'Opdracht').slice(0,180),subject:subjectName(q.subject),level:q.level??null,
     type:String(q.type||''),station:String(q.station||''),solved:false,attempts:null,wrong:null,hintUsed:null,firstAt:null,lastAt:null}))};
  }
  const events=eventsByRun.get(run.id)||[],startedAt=ms(run.startedAt),requestedAt=ms(run.requestedAt),
   finishedAt=ms(run.finishedAt),pausedAt=ms(run.pausedAt),end=finishedAt||(lesson.open?now:ms(lesson.closedAt)||now),
   pausedTotal=ms(run.pausedTotalMs)+(pausedAt?Math.max(0,now-pausedAt):0);
  const questions=Array.isArray(run.questions)&&run.questions.length?run.questions:(Array.isArray(lesson.questions)?lesson.questions:[]),solvedIds=new Set(Array.isArray(run.done)?run.done:[]),
   completed=!!finishedAt||!!(questions.length&&solvedIds.size>=questions.length),counts=summarize(events,run);
  let status;
  if(pausedAt)status='paused';else if(completed)status='finished';else if(!lesson.open)status='stopped';
  else if(!startedAt)status=ms(run.approvalUntil)>now?'approved':'waiting';
  else if(ms(run.endsAt)&&ms(run.endsAt)<=now)status='expired';else status='playing';
  const elapsedMs=startedAt?Math.max(0,Math.min(end,now)-startedAt-pausedTotal):0;
  const remainingMs=pausedAt?Math.max(0,ms(run.pausedRemainingMs)):status==='playing'?Math.max(0,ms(run.endsAt)-now):0;
  const questionProgress=questions.filter(q=>q&&q.id).map(q=>{
   const action=run.activity&&Object.hasOwn(run.activity,q.id)?run.activity[q.id]:null;
   return {id:String(q.id),title:String(q.title||'Opdracht').slice(0,180),subject:subjectName(q.subject),level:q.level??null,
    type:String(q.type||''),station:String(q.station||''),solved:solvedIds.has(q.id),attempts:action?Number(action.attempts)||0:null,
    wrong:action?Number(action.wrong)||0:null,hintUsed:action?!!action.hintUsed:null,firstAt:action?ms(action.firstAt)||null:null,lastAt:action?ms(action.lastAt)||null:null};
  });
  return {id:p.id,name:p.name,status,statusLabel:labelStatus[status],requestedAt:requestedAt||null,startedAt:startedAt||null,
   finishedAt:finishedAt||null,endsAt:ms(run.endsAt)||null,minutes:Number.isFinite(Number(run.minutes))?Number(run.minutes):Number.isFinite(Number(lesson.minutes))?Number(lesson.minutes):null,
   remainingMs,elapsedMs,pausedTotalMs:pausedTotal,points:Number.isFinite(Number(run.points))?Number(run.points):0,
   questionCount:questions.length||Number(lesson.drawCount)||0,solved:solvedIds.size,...counts,questions:questionProgress,lastActivityAt:events.reduce((latest,e)=>Math.max(latest,ms(e.at)),0)||Object.values(run.activity||{}).reduce((latest,e)=>Math.max(latest,ms(e.lastAt)),startedAt)||null,
   events:events.sort((a,b)=>a.at-b.at).map(e=>({at:Number(e.at),kind:e.kind,correct:e.kind==='answer'&&typeof e.correct==='boolean'?e.correct:null,
    subject:subjectName(e.subject),level:e.level??null,title:String(e.title||'').slice(0,180),pointsEarned:Number(e.pointsEarned)||0}))};
 });
 const counts=students.reduce((a,s)=>{a[s.status]++;a.points+=s.points;a.solved+=s.solved;a.questionSlots+=s.questionCount;a.answered+=s.answered;a.correct+=s.correct;a.incorrect+=s.incorrect;a.hints+=s.hints;a.elapsedMs+=s.elapsedMs;return a;},
  {students:students.length,unstarted:0,waiting:0,approved:0,playing:0,paused:0,finished:0,expired:0,stopped:0,points:0,solved:0,questionSlots:0,answered:0,correct:0,incorrect:0,hints:0,elapsedMs:0});
 const subjects=new Map();
 for(const e of recentActivity){if(!subjects.has(e.subject))subjects.set(e.subject,{subject:e.subject,answers:0,correct:0,hints:0});const s=subjects.get(e.subject);if(e.kind==='answer'){s.answers++;if(e.correct===true)s.correct++;}else s.hints++;}
 return {school:String(data.school?.name||'Sleutelstad'),generatedAt:now,
  lesson:{id:lesson.id,title:String(lesson.title||'Les'),groupId:lesson.groupId,group:group.name,open:!!lesson.open,
   pausedAt:ms(lesson.pausedAt)||null,openedAt:ms(lesson.openedAt)||null,closedAt:ms(lesson.closedAt)||null,
   minutes:Number.isFinite(Number(lesson.minutes))?Number(lesson.minutes):null,totalPausedMs:ms(lesson.totalPausedMs),hints:lesson.hints!==false,free:!!lesson.free},
  summary:{...counts,accuracy:counts.answered?Math.round(counts.correct/counts.answered*100):null,
   solvedPercentage:counts.questionSlots?Math.round(counts.solved/counts.questionSlots*100):0,
   recentEvents:recentActivity.length,studentsStarted:students.filter(s=>s.startedAt).length},
  students,recentActivity,subjects:[...subjects.values()].sort((a,b)=>collator.compare(a.subject,b.subject))};
}

function selectReport(report,studentId=''){
 if(!studentId)return {...report,students:report.students};
 const pupil=report.students.find(s=>s.id===studentId);if(!pupil)fail(404,'Deze leerling hoort niet bij deze les.');
 const states=['unstarted','waiting','approved','playing','paused','finished','expired','stopped'];
 return {...report,summary:{...report.summary,...Object.fromEntries(states.map(s=>[s,Number(pupil.status===s)])),students:1,studentsStarted:Number(!!pupil.startedAt),points:pupil.points,solved:pupil.solved,questionSlots:pupil.questionCount,solvedPercentage:pupil.questionCount?Math.round(pupil.solved/pupil.questionCount*100):0,answered:pupil.answered,
  correct:pupil.correct,incorrect:pupil.incorrect,hints:pupil.hints,elapsedMs:pupil.elapsedMs,accuracy:pupil.accuracy},students:[pupil],
  recentActivity:report.recentActivity.filter(e=>e.studentId===studentId)};
}

const xlsxSafe=value=>String(value??'').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'');
const xml=value=>xlsxSafe(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&apos;');
function col(n){let out='';for(n++;n;n=Math.floor((n-1)/26))out=String.fromCharCode(65+(n-1)%26)+out;return out;}
function sheetXml(rows){
 const body=rows.map((row,ri)=>`<row r="${ri+1}">${row.map((v,ci)=>{const ref=`${col(ci)}${ri+1}`;if(typeof v==='number'&&Number.isFinite(v))return `<c r="${ref}"><v>${v}</v></c>`;return `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${xml(v)}</t></is></c>`;}).join('')}</row>`).join('');
 return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="18"/><sheetData>${body}</sheetData><autoFilter ref="A1:${col(Math.max(0,...rows.map(r=>r.length))-1)}${Math.max(1,rows.length)}"/></worksheet>`;
}
function zip(files){
 const local=[],central=[];let offset=0;
 const crcTable=zip.crcTable||(zip.crcTable=Array.from({length:256},(_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0;}));
 const crc=buf=>{let c=0xffffffff;for(const b of buf)c=crcTable[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0;};
 for(const [name,content] of files){const n=Buffer.from(name),raw=Buffer.from(content),compressed=deflateRawSync(raw),sum=crc(raw),lh=Buffer.alloc(30);
  lh.writeUInt32LE(0x04034b50,0);lh.writeUInt16LE(20,4);lh.writeUInt16LE(0,6);lh.writeUInt16LE(8,8);lh.writeUInt32LE(sum,14);lh.writeUInt32LE(compressed.length,18);lh.writeUInt32LE(raw.length,22);lh.writeUInt16LE(n.length,26);
  const localPart=Buffer.concat([lh,n,compressed]);local.push(localPart);
  const ch=Buffer.alloc(46);ch.writeUInt32LE(0x02014b50,0);ch.writeUInt16LE(20,4);ch.writeUInt16LE(20,6);ch.writeUInt16LE(0,8);ch.writeUInt16LE(8,10);ch.writeUInt32LE(sum,16);ch.writeUInt32LE(compressed.length,20);ch.writeUInt32LE(raw.length,24);ch.writeUInt16LE(n.length,28);ch.writeUInt32LE(offset,42);
  central.push(Buffer.concat([ch,n]));offset+=localPart.length;
 }
 const directory=Buffer.concat(central),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50,0);end.writeUInt16LE(files.length,8);end.writeUInt16LE(files.length,10);end.writeUInt32LE(directory.length,12);end.writeUInt32LE(offset,16);
 return Buffer.concat([...local,directory,end]);
}
export function lessonXlsx(report,studentId=''){
 const p=selectReport(report,studentId),st=p.students,started=s=>fmtDate(s.startedAt),minutes=s=>(s.elapsedMs/60000).toFixed(1),
  status=p.lesson.pausedAt?'Gepauzeerd':p.lesson.open?'Bezig':'Gestopt';
 const overview=[['Lesrapport Sleutelstad'],['Les',p.lesson.title],['School',p.school],['Groep',p.lesson.group],['Status',status],['Gestart',fmtDate(p.lesson.openedAt)],['Gestopt',fmtDate(p.lesson.closedAt)],['Gemaakt',fmtDate(p.generatedAt)],[],['Leerlingen','Gestart','Niet gestart','Wacht op toestemming','Goedgekeurd, nog niet gestart','Bezig','Gepauzeerd','Afgerond / verstreken','Punten','Opgelost','Opdrachten totaal','Antwoorden','Goed','Fout','Hints','Actieve minuten'],
  [p.summary.students,p.summary.studentsStarted,p.summary.unstarted,p.summary.waiting,p.summary.approved,p.summary.playing,p.summary.paused,p.summary.finished+p.summary.expired+p.summary.stopped,p.summary.points,p.summary.solved,p.summary.questionSlots,p.summary.answered,p.summary.correct,p.summary.incorrect,p.summary.hints,minutes(p.summary)]];
 const studentRows=[['Leerling','Status','Start','Afgerond','Toegestaan (min)','Resterend (min)','Actief gespeeld (min)','Gepauzeerd (min)','Punten','Vragen','Opgelost','Antwoorden','Goed','Fout','Hints','Nauwkeurigheid (%)','Laatste activiteit']];
 for(const s of st)studentRows.push([s.name,s.statusLabel,started(s),fmtDate(s.finishedAt),s.minutes??'',Math.ceil(s.remainingMs/60000),minutes(s),(s.pausedTotalMs/60000).toFixed(1),s.points,s.questionCount,s.solved,s.answered,s.correct,s.incorrect,s.hints,s.accuracy??'',fmtDate(s.lastActivityAt)]);
 const activityRows=[['Tijd','Leerling','Gebeurtenis','Vak','Niveau','Opdracht','Goed?','Punten']];
 for(const e of p.recentActivity)activityRows.push([fmtDate(e.at),e.studentName,e.kind==='hint'?'Hint gebruikt':'Antwoord',e.subject,e.level??'',e.title,e.correct===null?'':e.correct?'Goed':'Opnieuw proberen',e.pointsEarned]);
 const detailRows=[['Leerling','Tijd','Gebeurtenis','Vak','Niveau','Opdracht','Goed?','Punten']];
 for(const s of st)for(const e of s.events)detailRows.push([s.name,fmtDate(e.at),e.kind==='hint'?'Hint gebruikt':'Antwoord',e.subject,e.level??'',e.title,e.correct===null?'':e.correct?'Goed':'Opnieuw proberen',e.pointsEarned]);
 const questionRows=[['Leerling','Opdracht','Vak','Niveau','Vraagvorm','Plek','Resultaat','Pogingen','Fout','Hint gebruikt','Eerste actie','Laatste actie']];
 for(const s of st)for(const q of s.questions||[])questionRows.push([s.name,q.title,q.subject,q.level??'',q.type,q.station,q.solved?'Opgelost':'Niet opgelost',q.attempts??'Niet vastgelegd',q.wrong??'Niet vastgelegd',q.hintUsed===null?'Niet vastgelegd':q.hintUsed?'Ja':'Nee',fmtDate(q.firstAt),fmtDate(q.lastAt)]);
 const files=[['[Content_Types].xml',`<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${[1,2,3,4,5].map(i=>`<Override PartName="/xl/worksheets/sheet${i}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
  ['_rels/.rels','<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
  ['xl/workbook.xml','<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Lesoverzicht" sheetId="1" r:id="rId1"/><sheet name="Leerlingen" sheetId="2" r:id="rId2"/><sheet name="Laatste 2 minuten" sheetId="3" r:id="rId3"/><sheet name="Alle acties" sheetId="4" r:id="rId4"/><sheet name="Per opdracht" sheetId="5" r:id="rId5"/></sheets></workbook>'],
  ['xl/_rels/workbook.xml.rels','<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+[1,2,3,4,5].map(i=>`<Relationship Id="rId${i}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i}.xml"/>`).join('')+'</Relationships>'],
  ['xl/worksheets/sheet1.xml',sheetXml(overview)],['xl/worksheets/sheet2.xml',sheetXml(studentRows)],['xl/worksheets/sheet3.xml',sheetXml(activityRows)],['xl/worksheets/sheet4.xml',sheetXml(detailRows)],['xl/worksheets/sheet5.xml',sheetXml(questionRows)]];
 return zip(files);
}

export function lessonCsv(report,studentId=''){
 const p=selectReport(report,studentId),header=['Leerling','Status','Aangevraagd','Start','Afgerond','Toegestaan min','Actief gespeeld min','Gepauzeerd min','Punten','Vragen','Opgelost','Antwoorden','Goed','Fout','Hints','Nauwkeurigheid %'];
 const cell=v=>{let s=String(v??'');if(/^[\s\u0000-\u0020\u007f\ufeff]*[=+@-]/u.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';};
 return '\ufeff'+[header,...p.students.map(s=>[s.name,s.statusLabel,fmtDate(s.requestedAt),fmtDate(s.startedAt),fmtDate(s.finishedAt),s.minutes??'',(s.elapsedMs/60000).toFixed(1),(s.pausedTotalMs/60000).toFixed(1),s.points,s.questionCount,s.solved,s.answered,s.correct,s.incorrect,s.hints,s.accuracy??''])].map(row=>row.map(cell).join(';')).join('\r\n')+'\r\n';
}

// Small, dependency-free A4 PDF. All variable strings are encoded as WinAnsi hex,
// so names/titles cannot inject PDF commands.
const winAnsi=new Map([['€',128],['…',133],['–',150],['—',151],['‘',145],['’',146],['“',147],['”',148],['•',149],['·',183]]);
function pdfHex(value){return Buffer.from([...String(value??'').normalize('NFC')].map(c=>{const cp=c.codePointAt(0);return cp>=32&&cp<=126||cp>=160&&cp<=255?cp:winAnsi.get(c)??63;}).map(n=>n.toString(16).padStart(2,'0')).join(''),'ascii').toString('ascii');}
function wrap(text,max=88){const words=String(text??'').replace(/\s+/g,' ').split(' '),out=[];let line='';for(const w of words){if(line&&line.length+w.length+1>max){out.push(line);line='';}line+=(line?' ':'')+w;}if(line||!out.length)out.push(line);return out;}
export function lessonPdf(report,studentId=''){
 const p=selectReport(report,studentId),pages=[],ink='.12 .18 .25',teal='.04 .39 .34',muted='.36 .41 .45',line='.82 .86 .86';let ops=[],y=0;
 const text=(value,x,top,size=10,bold=false,color=ink)=>ops.push(`BT /${bold?'F2':'F1'} ${size} Tf ${color} rg 1 0 0 1 ${x} ${842-top} Tm <${pdfHex(value)}> Tj ET`);
 const rule=top=>ops.push(`${line} rg 44 ${842-top} 507 .7 re f`);
 const newPage=()=>{ops=[];pages.push(ops);ops.push(`${teal} rg 0 834 595 8 re f`);text('SLEUTELSTAD · LESRAPPORT',44,38,10,true,teal);text(p.lesson.title,330,38,9,true);rule(52);y=78;};
 const para=(value,{size=10,bold=false,color=ink,x=44,max=90,step=15}={})=>{for(const t of wrap(value,max)){if(y>765)newPage();text(t,x,y,size,bold,color);y+=step;}};
 const heading=value=>{y+=8;para(value,{size:15,bold:true,color:teal,step:21});};
 const status=p.lesson.pausedAt?'Gepauzeerd':p.lesson.open?'Bezig':'Gestopt';
 newPage();para('Lesverslag',{size:27,bold:true,color:teal,step:34});para(p.lesson.group+' · '+p.school,{size:12,bold:true,step:20});para(`Status: ${status} · Gestart: ${fmtDate(p.lesson.openedAt)||'niet vastgelegd'} · Gestopt: ${fmtDate(p.lesson.closedAt)||'nog bezig'}`,{color:muted});para(`Gegenereerd: ${fmtDate(p.generatedAt)}`,{color:muted});y+=9;
 const s=p.summary;heading('Overzicht');
 for(const row of [[`Leerlingen: ${s.students} totaal, ${s.studentsStarted} gestart`,`Niet gestart: ${s.unstarted} · bezig: ${s.playing} · gepauzeerd: ${s.paused}`],
  [`Punten: ${s.points} · opgeloste opdrachten: ${s.solved}`,`Antwoorden: ${s.answered} · goed: ${s.correct} · fout: ${s.incorrect} · hints: ${s.hints}`],
  [`Nauwkeurigheid: ${s.accuracy===null?'nog geen antwoorden':s.accuracy+'%'}`,`Totale actieve speeltijd: ${(s.elapsedMs/60000).toFixed(1)} minuten`]]){para(row[0],{bold:true});para(row[1],{color:muted});y+=4;}
 heading(studentId?'Leerlingrapport':'Per leerling');
 for(const child of p.students){if(y>690)newPage();para(`${child.name} · ${child.statusLabel}`,{size:13,bold:true,color:teal,step:18});
  para(`Punten ${child.points} · opdrachten opgelost ${child.solved}/${child.questionCount} · antwoorden ${child.answered} (${child.correct} goed, ${child.incorrect} fout) · hints ${child.hints}`,{size:9});
  para(`Start ${fmtDate(child.startedAt)||'niet gestart'} · actief ${(child.elapsedMs/60000).toFixed(1)} min · gepauzeerd ${(child.pausedTotalMs/60000).toFixed(1)} min · nauwkeurigheid ${child.accuracy===null?'—':child.accuracy+'%'}`,{size:9,color:muted});
  const pupilEvents=studentId?child.events:p.recentActivity.filter(e=>e.studentId===child.id);
  if(pupilEvents.length){para('Recente acties:',{size:9,bold:true});for(const e of pupilEvents.slice(-5)){para(`${fmtDate(e.at)} · ${e.kind==='hint'?'Hint gebruikt':e.correct===true?'Goed antwoord':e.correct===false?'Antwoord opnieuw proberen':'Antwoord'} · ${e.subject}${e.title?' · '+e.title:''}`,{size:8,color:muted,step:12,max:104});}}
  else para('Nog geen zichtbare antwoord- of hintacties.',{size:8,color:muted});rule(y+1);y+=15;
  if(studentId){para('Opdrachten in deze les:',{size:9,bold:true});for(const q of child.questions||[]){para(`${q.solved?'Opgelost':'Niet opgelost'} · ${q.subject} · niveau ${q.level??'—'} · ${q.title}`,{size:8,color:muted,step:12,max:104});para(`Pogingen: ${q.attempts===null?'niet vastgelegd':q.attempts} · fouten: ${q.wrong===null?'niet vastgelegd':q.wrong} · hint: ${q.hintUsed===null?'niet vastgelegd':q.hintUsed?'ja':'nee'}`,{size:8,color:muted,step:12,max:104});}}
 }
 for(const [i,page] of pages.entries()){page.push(`${line} rg 44 48 507 .7 re f`,`BT /F1 8 Tf ${muted} rg 1 0 0 1 44 30 Tm <${pdfHex('Vertrouwelijk leerlingrapport · alleen delen met bevoegde schoolmedewerkers')}> Tj ET`,`BT /F2 8 Tf ${muted} rg 1 0 0 1 510 30 Tm <${pdfHex(`${i+1} / ${pages.length}`)}> Tj ET`);}
 const objects=['<< /Type /Catalog /Pages 2 0 R /Lang (nl-NL) >>',`<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_,i)=>`${5+2*i} 0 R`).join(' ')}] >>`,'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'];
 for(const [i,page] of pages.entries()){const stream=page.join('\n')+'\n';objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${6+2*i} 0 R >>`,`<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}endstream`);}
 const chunks=['%PDF-1.4\n'],offsets=[];let offset=Buffer.byteLength(chunks[0]);for(const [i,obj] of objects.entries()){offsets.push(offset);const chunk=`${i+1} 0 obj\n${obj}\nendobj\n`;chunks.push(chunk);offset+=Buffer.byteLength(chunk);}chunks.push(`xref\n0 ${objects.length+1}\n0000000000 65535 f \n${offsets.map(v=>String(v).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<< /Size ${objects.length+1} /Root 1 0 R >>\nstartxref\n${offset}\n%%EOF\n`);return Buffer.from(chunks.join(''),'ascii');
}
