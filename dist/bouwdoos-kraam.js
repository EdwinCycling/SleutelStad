import {branchPoint,BOUWER_PALETTES} from './bouwdoos-wijken.js';
import {mountCharacter} from './city-characters.js';
import {mountErfpoort} from './erfpoort.js';

export function mountBouwdoosKraam(T,parent,branch,{box,sign,webgl,owned=[]}){
 const stand=new T.Group();stand.name='De Bouwdoos · '+branch.name;parent.add(stand);
 stand.position.set(branch.x,branch.y,branch.z);stand.rotation.y=branch.yaw;
 const hash=[...branch.id].reduce((r,c)=>(r*31+c.charCodeAt(0))>>>0,7);
 const color=BOUWER_PALETTES[hash%BOUWER_PALETTES.length],wood='#795738',cream='#e8cc94';
 const b=(...args)=>box(...args,false,stand);
 if(!branch.keepExisting){
 // Kiosk is entirely behind its approach; nothing is introduced across a street.
 b(0,.044,-1.03,1.76,.085,.93,wood);
 for(const x of [-.78,.78]){
  b(x,1.05,-1.46,.11,2.1,.11,wood);
  b(x,1.05,-.65,.095,2.1,.095,wood);
 }
 b(0,1.07,-1.49,1.63,2.09,.091,color);
 b(0,.45,-.67,1.47,.84,.21,color);
 for(let i=0;i<11;i++)b((i-5)*.136,.47,-.557,.022,.79,.028,'#384a40');
 b(0,.908,-.67,1.65,.088,.32,'#a1784d');
 b(0,2.116,-1.04,1.86,.13,1.14,wood);
 for(let i=0;i<9;i++){
   const cover=b((i-4)*.20,2.052,-.445,.20,.045,.36,i%2?color:cream);
   cover.rotation.x=.24;
 }
 b(0,1.43,-1.38,1.53,.105,.17,'#aa8a60');
 for(const [x,y,z,a,d] of [[-.54,1.53,-1.37,.22,.21],[.5,1.5,-1.36,.19,.15],[-.60,.983,-.72,.21,.067],[.50,.99,-.75,.26,.08]])
  b(x,y,z,a,d,.14,'#bb9660');
 for(const x of [-.68,.64])b(x,.95,-.53,.035,.038,.022,'#ad8b51');
 const board=sign('DE BOUWDOOS',0,1.92,-.51,1.57,.246,color,'#fff0c2');stand.add(board);
 owned.push(board.geometry,board.material,board.material.map);
 }
 const p=branchPoint(branch,1.98,-.84);
 const portal=mountErfpoort(T,parent,{...p,y:branch.y,yaw:branch.yaw,webgl});
 let actor=null;
 function update(seconds,distance){
  if(distance<24&&!actor){
   const keep=new T.Group();keep.position.set(0,.08,-1.08);stand.add(keep);
   // Alternate genuine models when installed. Never instantiate off-screen vendors.
   const role=hash%2?'bouwer-variant':'bouwer-variant-b';
   actor=mountCharacter(keep,new T.Group(),role,{webgl});
   keep.scale.setScalar(.955+(hash%9)*.01);actor.ready.then(ok=>{if(ok)actor.tintApron?.(color);});
  }
  actor?.update(seconds,{distance});
 }
 return {portal,update,greet:()=>actor?.greet(),dispose:()=>actor?.dispose()};
}
