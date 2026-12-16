import {gzipSync,gunzipSync} from 'node:zlib';
import {initialState,restoreState} from '../dist/steenwerf-core.js';
import {LARGE_EXPANSION_ID} from '../dist/steenwerf-zones.js';
import {storedYard,applyYard,yardView} from './yard.mjs';

export const PILOT_OWNER='noor';
const deny=(ok,message,status=403)=>{if(!ok)throw Object.assign(Error(message),{status});};
const staffless=u=>u?.role==='student'&&u.active!==false;
const sameClass=(a,b)=>a.groupIds.some(g=>b.groupIds.includes(g));
const pack=value=>gzipSync(JSON.stringify(value)).toString('base64');
const unpack=value=>value?JSON.parse(gunzipSync(Buffer.from(value,'base64'),{maxOutputLength:5_000_000})):null;

export function makeYardPilot(fixture){
 const restored=restoreState(fixture);
 deny(restored.parcel.zones===LARGE_EXPANSION_ID&&restored.pieces.length===3000&&new Set(restored.pieces.map(x=>x.key)).size===3000,
  'De Bouwstad is geen geldige testkavel.',400);
 const seed={...initialState(),parcel:restored.parcel,pieces:restored.pieces,playerName:'Noor'};
 const snapshot=s=>({schema:s.schema,parcel:s.parcel,pieces:s.pieces});
 const read=(school,id)=>unpack(school.yardPilot?.[id])??(id===PILOT_OWNER?{...storedYard(),state:structuredClone(seed),published:snapshot(seed)}:storedYard());
 function write(school,id,value){
  const packed=pack(value);
  deny(packed.length<230_000,'Je bouwproef is te groot om te bewaren.',413);
  const items={...school.yardPilot,[id]:packed};
  deny(Object.values(items).reduce((n,x)=>n+x.length,0)<450_000,'De schoolproef zit vol.',413);
  school.yardPilot=items;
 }
 return {
  seed(school){if(!school.yardPilot?.[PILOT_OWNER])write(school,PILOT_OWNER,read(school,PILOT_OWNER));},
  route(action,school,user,{target,operation,rev}={}){
   deny(staffless(user),'Alleen voor leerlingen van de proefschool.');
   if(action==='yard-gallery'){
    return {plots:school.people.filter(p=>p.id!==user.id&&staffless(p)&&sameClass(user,p))
      .map(p=>({p,plot:read(school,p.id).published})).filter(x=>x.plot)
      .map(({p,plot})=>({id:p.id,player:p.name,name:plot.parcel.name}))};
   }
   if(action==='yard-visit'){
    const owner=school.people.find(p=>p.id===target&&p.id!==user.id&&staffless(p)&&sameClass(user,p));
    deny(owner,'Dit erf is niet beschikbaar.',404);
    const visit=read(school,owner.id).published;
    deny(visit,'Dit erf is niet beschikbaar.',404);
    return {state:{...initialState(),...visit,balance:0,stock:{},starterKitGranted:true,playerName:owner.name},visitor:true,pilot:true};
   }
   const current=read(school,user.id);
   if(action==='yard-write'){
    if(operation?.type==='publish'||operation?.type==='unpublish'){
     deny(current.rev===rev,'Je erf is elders gewijzigd. Herlaad eerst.',409);
     current.published=operation.type==='publish'?snapshot(current.state):null;
     current.rev++;
    }else applyYard(current,operation,rev,{large:true});
    write(school,user.id,current);
   }
   return {...yardView(current),pilot:true,published:!!current.published};
  }
 };
}
