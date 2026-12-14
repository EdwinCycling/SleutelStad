import {generate} from './world-code.js';
import {curbRibbonFaces,roadRibbonFaces} from './world-junction.js';

// Additive generation: never move an existing quest, street or saved player position.
export const SIDE_STREET_REVISION=1;
const styles=[
 {name:'Pottenbakkershof',paving:'#aa8b73',trim:'#bfaa95',relief:[5.5,8.0,7.3,5.3],fronts:[0,1,1,0]},
 {name:'Lijsterhof',paving:'#9ba18a',trim:'#bfc0a4',relief:[6.5,8.6,6.1,4.7],fronts:[3,0,3,0]},
 {name:'Smidssteeg',paving:'#aa9191',trim:'#c6b0a5',relief:[4.7,7.2,8.0,6.9],fronts:[1,3,0,1]},
 {name:'Wevershof',paving:'#b19c80',trim:'#cbbba4',relief:[5.2,5.7,8.2,6.3],fronts:[0,3,1,0]},
];
export const pathDistance=(x,z,path)=>Math.min(...path.slice(1).map(([bx,bz],i)=>{
 const [ax,az]=path[i],dx=bx-ax,dz=bz-az,d=dx*dx+dz*dz;
 const t=d?Math.min(1,Math.max(0,((x-ax)*dx+(z-az)*dz)/d)):0;
 return Math.hypot(ax+t*dx-x,az+t*dz-z);
}));

export function makeCitySideStreet(seed,index,network,occupied){
 const base=network.find(street=>street.kind==='woonstraat')??network.find(street=>street.kind==='laan');
 if(!base)return null;
 const roll=generate(seed,index).houses;
 const flavor=(roll[0].facade+roll[1].roof+roll[2].floors+roll[3].door)%styles.length;
 const style=styles[flavor],points=base.points;
 const at=t=>points[Math.round((points.length-1)*t)];
 const enter=.14+(roll[4].roof)*.036,leave=.84-(roll[5].roof)*.028;
 const begin=at(enter),end=at(leave),span=begin[0]-end[0];
 const controls=[begin,...[.15,.36,.63,.85].map((t,i)=>{
  const [x,z]=at(enter+(leave-enter)*t);
  return [x,z-style.relief[i]+(roll[i].facade-2)*.24];
 }),end];
 const road=roadRibbonFaces(controls,1.20,.072,null,6);
 const surface=(faces,color,y,layer)=>faces.map(face=>({kind:'achterstraat',color,y,layer,
  points:face.map(([x,,z])=>[x,z])}));
 const connections=[begin,end].map(([x,z])=>({kind:'achterstraat',color:style.paving,y:.074,layer:8.5,
  points:Array.from({length:16},(_,i)=>[x+Math.cos(i*Math.PI/8)*1.25,z+Math.sin(i*Math.PI/8)*1.25])}));
 const surfaces=[
  ...surface(road.faces,style.trim,.072,8.3),
  ...connections,
  ...surface(roadRibbonFaces(controls,.87,.076,null,6).faces,style.paving,.076,8.7),
  ...[-1,1].flatMap(side=>surface(curbRibbonFaces(controls,side*.88,.078,side*.07,null,6),style.trim,.078,9))
 ];
 const parcels=[];
 for(const fraction of [.24,.46,.68,.83]){
  const n=parcels.length,ref=roll[Math.round(fraction*5)];
  const [x,z]=road.points[Math.round(fraction*(road.points.length-1))];
  for(const setback of [3.85,4.55,5.25]){
   const house={...ref,id:'hof-'+SIDE_STREET_REVISION+'-'+index+'-'+fraction,x,z:z-setback,facing:1,
    door:style.fronts[Math.round(fraction*4)%4],floors:1+(ref.floors+flavor+n)%2,street:'zijhof'};
   if(occupied.concat(parcels).some(p=>Math.abs(p.x-house.x)<2.93&&Math.abs(p.z-house.z)<3.22))continue;
   if(pathDistance(house.x,house.z,road.points)<3.35||
    network.some(s=>pathDistance(house.x,house.z,s.points)<4.0))continue;
   parcels.push(house);
   break;
  }
 }
 return {kind:'zijhof',id:'zijhof-'+SIDE_STREET_REVISION+'-'+index,name:style.name,
  style:flavor,points:road.points,surfaces,parcels,joins:[begin,end],span};
}
