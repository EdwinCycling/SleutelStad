import * as T from './vendor/three.module.min.js';
import {nativePiece} from './props.js';
import {readingCourt} from './leeshof.js';
export function mountCourt(seed,{scene,host,gl,box,sign}){
 const plan=readingCourt(seed), group=new T.Group();
 scene.add(group);
 const old=['bank','plantenbak','lantaarn','platdak'];
 const names=[...new Set(plan.parts.map(p=>p.id))];
 let loaded=0,errors=0;
 host.dataset.hof='laden';host.dataset.hofAantal=names.length;
 for(const id of names){
  const path=(old.includes(id)?'bouwdoos/':'leeshof/')+id+(gl?'':'-Lite')+'.glb';
  nativePiece(path).then(source=>{
   if(!group.parent)return;
   for(const p of plan.parts.filter(p=>p.id===id)){
    const o=source.clone(true);o.position.set(p.x,p.y,p.z);o.rotation.y=p.yaw;
    if(id==='parket')o.traverse(m=>{if(m.isMesh)m.userData.courtFloor=true;});
    group.add(o);
   }
   loaded++;
  }).catch(()=>{errors++;}).finally(()=>{
   if(!group.parent)return;
   host.dataset.hofGeladen=loaded;host.dataset.hofFouten=errors;
   host.dataset.hof=errors?'fout':loaded===names.length?'klaar':'laden';
  });
 }
 const B=(x,y,z,w,h,d,color)=>box(x,y,z,w,h,d,color,false,group);
 B(16.44,-.07,5,18.05,.199,8.6,'#a68972');
 for(let i=0;i<21;i++)B(12.79,.031,.95+.406*i,10.36,.003,.014,'#806650');
 B(21.6,3.216,5,7.28,.112,7.29,'#f4e8d3');
 B(21.6,3.352,5,7.35,.187,7.41,'#245353');
 for(const x of [19.19,21.58,23.97])B(x,3.107,5,.154,.158,6.72,'#825133');
 for(const z of [3.47,6.53]){
  B(20.94,.051,z,3.73,.01,.329,'#975244');
  const l=new T.PointLight('#ffce92',8,5);l.position.set(22.27,2.33,z);group.add(l);
 }
 B(20.94,.05,5,3.73,.007,2.78,'#8c4234');
 for(const z of [3.73,6.27])B(20.94,.057,z,3.73,.006,.044,'#e1b875');
 function label(x,y,z,w,h,t,back=false){
  const m=sign(x,y,z,w,h,t,'#173f3b','#ffe7ac');group.add(m);m.rotation.y=back?Math.PI/2:-Math.PI/2;
 }
 label(17.941,2.863,5,1.73,.385,'BUURTBIEB');
 label(9.257,3.409,5,1.73,.352,plan.label.toUpperCase());
 label(18.38,2.871,5,1.602,.361,'NAAR HET ATRIUM',true);
 label(23.422,1.446,5,.748,.131,'LEESTIPS');
 label(24.806,2.521,5,2.17,.43,'DE LEESKAMER');
 label(9.82,3.415,5,1.673,.369,'ATRIUM',true);
 return {...plan,group};
}

