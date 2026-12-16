import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const assets=process.env.SLEUTELSTAD_DIST?pathToFileURL(resolve(process.env.SLEUTELSTAD_DIST)+'/'):new URL('../dist/',import.meta.url);
const {initialState,PARTS,CELL,buyPart,placementIssue,placementLimit,schoolPlacementLimit,hasRoomRoofSupports,captureBuildSnapshot,restoreBuildSnapshot}=await import(new URL('steenwerf-core.js',assets));
const {expandYard,yardZones}=await import(new URL('steenwerf-zones.js',assets));
const {WALL_FINISHES,canFinishWall}=await import(new URL('steenwerf-finish.js',assets));
const index=JSON.parse(await readFile(new URL('catalogus/index.json',assets),'utf8'));
const items=new Map(index.items.map(i=>[i.id,i]));
for(const p of PARTS)if(p.bounds)items.set(p.id,{id:p.id,version:p.version,bounds:p.bounds,sockets:p.sockets||{}});
const specs=new Map(PARTS.map(p=>[p.id,p]));
const reject=(ok,message,status=400)=>{if(!ok)throw Object.assign(Error(message),{status});};
export const storedYard=(r)=>r??{rev:0,credited:0,state:initialState(),undo:[]};
export function creditYard(r,total){
 if(!Number.isSafeInteger(total)||total<=r.credited)return;
 r.state.balance=Math.min(9999,r.state.balance+total-r.credited);
 r.credited=total;
}
export function applyYard(r,op,rev,{large=false}={}){
 reject(rev===r.rev,'Je kavel is intussen in een ander venster aangepast. Vernieuw eerst.',409);
 reject(op&&typeof op.type==='string','Kies een bouwactie.');
 const s=r.state;
 let undo=null;
 if(op.type==='buy'){
  reject(buyPart(s,op.partId),'Niet genoeg dukaten of voorraadruimte.');
 }else if(op.type==='rename'){
  reject(typeof op.name==='string'&&op.name.trim()&&op.name.trim().length<=80,'Geef je kavel een korte naam.');
  s.parcel={...s.parcel,name:op.name.trim()};
 }else if(op.type==='extend'){
  reject(yardZones(s.parcel).length===1,'Deze bouwvakken zijn al geopend.');
  s.parcel=expandYard(s.parcel);
 }else if(op.type==='undo'){
  reject(r.undo.length>0,'Er is geen bouwstap om terug te draaien.');
  const pieces=restoreBuildSnapshot(s,r.undo.at(-1));
  reject(pieces,'Niet genoeg ruimte in je voorraad.');
  s.pieces=pieces;r.undo.pop();
 }else if(op.type==='place'){
  const p=specs.get(op.partId);
  reject(p&&s.stock[p.id]>0&&s.pieces.length<(large?placementLimit(s.parcel):schoolPlacementLimit(s.parcel)),'Dit onderdeel is niet beschikbaar.');
  reject(typeof op.key==='string'&&/^p-[a-z0-9-]{2,44}$/.test(op.key)&&!s.pieces.some(x=>x.key===op.key),'Dit onderdeel bestaat al.');
  const candidate={key:op.key,partId:p.id,version:p.version,ix:op.ix,iz:op.iz,turn:op.turn};
  const issue=placementIssue(candidate,s.pieces,items,s.parcel);reject(!issue,issue);
  undo=captureBuildSnapshot(s.pieces,{[p.id]:-1});
  s.pieces.push(record(candidate));s.stock[p.id]--;
 }else if(['move','remove','finish'].includes(op.type)){
  const piece=s.pieces.find(x=>x.key===op.key);reject(piece,'Dat onderdeel staat niet op jouw kavel.');
  if(op.type==='remove'){
   const remaining=s.pieces.filter(x=>x.key!==piece.key);
   reject(remaining.every(x=>hasRoomRoofSupports(x,remaining)),'Haal eerst het zadeldak weg.');
   reject(s.stock[piece.partId]<99,'Je voorraad is vol.');
   undo=captureBuildSnapshot(s.pieces,{[piece.partId]:1});s.pieces=remaining;s.stock[piece.partId]++;
  }else if(op.type==='move'){
   const candidate={...piece,ix:op.ix,iz:op.iz,turn:op.turn};
   const issue=placementIssue(candidate,s.pieces.filter(x=>x.key!==piece.key),items,s.parcel);reject(!issue,issue);
   undo=captureBuildSnapshot(s.pieces);Object.assign(piece,record(candidate));
  }else{
   reject(canFinishWall(piece.partId)&&Object.hasOwn(WALL_FINISHES,op.finish),'Deze wand kan die afwerking niet gebruiken.');
   undo=captureBuildSnapshot(s.pieces);
   if(op.finish==='hout')delete piece.finish;else piece.finish=op.finish;
  }
 }else reject(false,'Deze bouwactie bestaat niet.');
 if(undo){r.undo.push(undo);if(r.undo.length>4)r.undo.shift();}
 r.rev++;
 return r;
}
function record(p){return {...p,x:p.ix*CELL,z:p.iz*CELL,rotationY:p.turn*Math.PI/2};}
export function yardView(r){return {rev:r.rev,state:r.state,canUndo:r.undo.length>0};}
