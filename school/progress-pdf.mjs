import {when,typeLabels} from './progress.mjs';

// A small server-side, print-ready A4 report with standard WinAnsi fonts.
// Text is emitted as PDF hex, never as operators or unescaped literal strings.
const win='€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ';
const codes=[128,130,131,132,133,134,135,136,137,138,139,140,142,145,146,147,148,149,150,151,152,153,154,155,156,158,159];
const special=new Map([...win].map((c,i)=>[c,codes[i]]));
function hex(str){
 return Buffer.from([...String(str).normalize('NFC')].map(c=>{
  const n=c.codePointAt(0);if(n>=32&&n<=126||n>=160&&n<=255)return n;
  return special.get(c)??63;
 })).toString('hex');
}
function softWrap(text,n){
 const words=String(text).replace(/\s+/g,' ').trim().split(' '),lines=[];
 let line='';
 for(let w of words){
  if(line&&line.length+w.length+1>n){lines.push(line);line='';}
  while(w.length>n){lines.push(w.slice(0,n));w=w.slice(n);}
  line+=(line?' ':'')+w;
 }
 if(line||!lines.length)lines.push(line);
 return lines;
}
const fmt=n=>n===null?'niet vastgelegd':String(n);
const colors={ink:'.11 .18 .27',teal:'.05 .36 .30',muted:'.28 .35 .40',paper:'.98 .97 .93',line:'.85 .89 .88',purple:'.29 .24 .48',light:'.91 .95 .92'};
export function progressPdf(report){
 const pages=[];
 let ops=[],y=0;
 const rect=(x,top,w,h,c)=>ops.push(`${c} rg ${x} ${842-top-h} ${w} ${h} re f`);
 const txt=(s,x,top,size=10,bold=false,color=colors.ink)=>ops.push(`BT /${bold?'F2':'F1'} ${size} Tf ${color} rg 1 0 0 1 ${x} ${842-top} Tm <${hex(s)}> Tj ET`);
 const line=(top)=>rect(44,top,507,0.7,colors.line);
 function start(){
  ops=[];pages.push(ops);rect(0,0,595,8,colors.teal);
  txt('SLEUTELSTAD · LEERLINGVOORTGANG',44,37,9,true,colors.teal);
  if(pages.length>1)txt(report.student.name,390,37,10,true);
  line(50);y=73;
 }
 const foot=742;
 function reserve(h){if(y+h>foot)start();}
 function paragraph(s,{size=10,bold=false,color=colors.ink,x=44,width=94}={}){
  const n=Math.max(16,Math.floor(width*10/size));
  for(const text of softWrap(s,n)){reserve(size+5);txt(text,x,y,size,bold,color);y+=size+5;}
 }
 function heading(t){reserve(48);y+=9;paragraph(t,{size:15,bold:true,color:colors.teal,width:84});}
 function category(title,rows){
  if(!rows.length)return;
  function tableHead(label){
   reserve(85);heading(label);
   rect(44,y-12,507,19,colors.light);
   txt('Onderdeel',51,y,9,true);txt('Opgelost',288,y,9,true);txt('Pogingen*',355,y,9,true);txt('Met hint*',428,y,9,true);txt('Zelfstandig*',485,y,8.5,true);
   y+=20;
  }
  tableHead(title);
  for(const r of rows){
   if(y+21>foot){start();tableHead(title+' (vervolg)');}
   txt(String(r.label).slice(0,34),51,y,10,true);
   txt(`${r.solved}/${r.total}`,288,y);txt(r.tracked||r.attempts?r.attempts:'-',355,y);
   txt(r.tracked||r.hints?r.hints:'-',428,y);txt(r.tracked||r.independent?r.independent:'-',485,y);
   line(y+5);y+=19;
  }
 }
 start();
 paragraph('Voortgangsverslag',{size:27,bold:true,width:76});
 paragraph(report.student.name,{size:20,bold:true,color:colors.purple,width:67});
 paragraph(report.school+' · '+(report.groups.join(', ')||'Geen groep'),{color:colors.muted});
 const f=report.filters;
 paragraph(`Periode: ${f.from||'vanaf het begin'} t/m ${f.to||'vandaag'}  |  Gemaakt: ${when(report.generatedAt)}`,{color:colors.muted});
 y+=9;
 const summary=report.summary;
 const figures=[
  ['OPGELOSTE VRAGEN',`${summary.solved} / ${summary.total}`],
  ['AFGERONDE LESSEN',`${summary.completed} / ${summary.sessions}`],
  ['B-PUNTEN',String(summary.points)],
  ['IN EÉN KEER ZELF*',summary.tracked?String(summary.independent):'-']
 ];
 const top=y-5;
 figures.forEach(([label,value],i)=>{
  const x=44+i*129;rect(x,top,120,56,i===3?colors.paper:colors.light);
  txt(label,x+8,top+18,7.8,true,colors.muted);
  txt(value,x+8,top+43,19,true,colors.teal);
 });y=top+75;
 heading('Volgende stap in de les');
 for(const g of report.guidance){
  reserve(47);paragraph(g.title,{bold:true});paragraph(g.text,{color:colors.muted});y+=3;
 }
 category('Per vak',report.subjects);
 category('Per niveau',report.levels);
 category('Per vraagvorm',report.types);
 if(summary.total){
  y+=10;paragraph('* Op basis van gemeten acties. Oudere lessen kunnen alleen een uitslag hebben. Toegestane speeltijd is geen meting van actieve tijd.',{size:9,color:colors.muted});
  if(summary.noDetail)paragraph(`Bij ${summary.noDetail} vragen zijn niet alle acties vastgelegd. De cijfers hierboven tellen alleen zichtbare pogingen en hints.`,{size:9,color:colors.muted});
 }
 heading('Lessen en vraagniveau');
 if(!report.sessions.length)paragraph('In deze selectie zijn nog geen lesresultaten. Probeer een andere periode of start een oefenles.');
 for(const l of report.sessions){
  reserve(105);y+=7;rect(44,y-13,507,24,colors.paper);txt(l.status,436,y+2,9,true,colors.purple);
  paragraph(l.title,{size:13,bold:true,width:56});y+=4;
  paragraph(`${l.group} · ${l.solved}/${l.total} opgelost · ${l.points} B-punten`,{bold:true});
  if(l.startedAt||l.approvedMinutes)paragraph(`Start: ${when(l.startedAt)||'-'} · ${l.approvedMinutes??'-'} min toegestaan · Tot: ${when(l.endsAt)||'-'}`,{size:9,color:colors.muted});
  if(l.finishedAt)paragraph('Afgerond om '+when(l.finishedAt),{size:9,color:colors.muted});
  for(const q of l.questions){
   reserve(56);
   paragraph(`${q.n}. ${q.title}`,{bold:true});
   const result=q.solved?'Opgelost':(q.attempts>0||q.hintUsed?'Geoefend':'Niet afgerond');
   paragraph(`${q.subject} · Niveau ${q.level} · ${typeLabels[q.type]||q.type} · ${q.station} · ${result}`,{size:9,color:colors.teal});
   paragraph(q.attempts===null?'Pogingen en hints: niet vastgelegd.':`${fmt(q.attempts)} pogingen · ${fmt(q.wrong)} fout · ${q.hintUsed?'hint gebruikt':'geen hint gebruikt'}${q.partial?' · deel gemeten':''}`,{size:9,color:colors.muted});
   line(y-4);y+=6;
  }
 }
 // The footer is not part of pagination; page objects are generated after total is known.
 for(const [i,p] of pages.entries()){
  p.push(`${colors.line} rg 44 48 507 .7 re f`);
  p.push(`BT /F1 8 Tf ${colors.muted} rg 1 0 0 1 44 30 Tm <${hex('Intern voor docent · Behandel dit verslag vertrouwelijk.')}> Tj ET`);
  p.push(`BT /F2 8 Tf ${colors.muted} rg 1 0 0 1 496 30 Tm <${hex(`${i+1} / ${pages.length}`)}> Tj ET`);
 }
 const objects=[
  '<< /Type /Catalog /Pages 2 0 R /Lang (nl-NL) >>',
  `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_,i)=>`${5+2*i} 0 R`).join(' ')}] >>`,
  '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
  '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'
 ];
 for(const [i,p] of pages.entries()){
  const data=p.join('\n')+'\n';
  objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${6+2*i} 0 R >>`,
   `<< /Length ${Buffer.byteLength(data)} >>\nstream\n${data}endstream`);
 }
 const chunks=['%PDF-1.4\n'],offsets=[];let offset=chunks[0].length;
 for(const [i,obj] of objects.entries()){
  offsets.push(offset);const chunk=`${i+1} 0 obj\n${obj}\nendobj\n`;
  chunks.push(chunk);offset+=Buffer.byteLength(chunk);
 }
 chunks.push(`xref\n0 ${objects.length+1}\n0000000000 65535 f \n${offsets.map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<< /Size ${objects.length+1} /Root 1 0 R >>\nstartxref\n${offset}\n%%EOF\n`);
 return Buffer.from(chunks.join(''),'ascii');
}
