const dayFormat = new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Amsterdam',year:'numeric',month:'2-digit',day:'2-digit'});
const displayFormat = new Intl.DateTimeFormat('nl-NL',{timeZone:'Europe/Amsterdam',year:'numeric',month:'2-digit',day:'2-digit'});
const sortName = new Intl.Collator('nl',{sensitivity:'base',numeric:true});
const normalize = x=>String(x??'').normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase('nl');
const dateKey=at=>Number.isFinite(at)&&at>0&&at<=8.64e15?dayFormat.format(at):'';
export const changedLabel=at=>dateKey(at)?displayFormat.format(at):'Onbekend';

export function listQuestions(questions,{term='',subject='',type='',level='',depth='',station='',from='',through='',sort='newest',status=''}={}) {
 const tokens=normalize(term).trim().split(/\s+/).filter(Boolean);
 const rows=questions.filter(q=>{
  if(status==='active'&&q.active===false||status==='inactive'&&q.active!==false)return false;
  const label=normalize(q.title);
  if(!tokens.every(token=>label.includes(token))||subject&&q.subject!==subject||type&&q.type!==type||level&&q.level!==+level||depth&&q.depth!==depth||station&&q.station!==station)return false;
  if(!from&&!through)return true;
  const day=dateKey(q.updatedAt);
  return !!day&&(!from||day>=from)&&(!through||day<=through);
 });
 return rows.sort((a,b)=>{
  const titleOrder=()=>sortName.compare(a.title,b.title)||sortName.compare(a.id,b.id);
  if(sort==='az')return titleOrder();
  const aKnown=Boolean(dateKey(a.updatedAt)),bKnown=Boolean(dateKey(b.updatedAt));
  return Number(bKnown)-Number(aKnown)||(aKnown?(sort==='oldest'?a.updatedAt-b.updatedAt:b.updatedAt-a.updatedAt):0)||titleOrder();
 });
}
