import {pathDistance} from './city-side-streets.js';

// Garden plans are derived from the street recipe, not saved in player data.
// Small cottage front yards and shared green pockets use the same flora kit.
export const GARDEN_STYLES=Object.freeze({
 bloemhof:{ground:'#687944',soil:'#544338',edge:'#998372',plants:['margriet','salie','struik']},
 kruidentuin:{ground:'#74814e',soil:'#584732',edge:'#a59576',plants:['salie','gras','margriet']},
 dorpsgroen:{ground:'#7b8956',soil:'#584332',edge:'#a18768',plants:['struik','margriet','gras']}
});
const styles=Object.keys(GARDEN_STYLES);
const near=(a,b,pad=.02)=>Math.abs(a.x-b.x)<(a.width+b.width)/2+pad&&Math.abs(a.z-b.z)<(a.depth+b.depth)/2+pad;
export function planVillageGardens({index,network,parcels,spine,quarter}){
 const result=[],homes=network.find(s=>s.kind==='woonstraat');
 if(!homes)return result;
 const houses=parcels.map(h=>({...h,width:h.parcelWidth??2.78,depth:h.parcelDepth??3.14}));
 const roadClearance={woonstraat:1.55,laan:2.05,steeg:1.3,doorsteek:1.32,zijhof:1.45,adventure:2.4,steegvondst:1.35};
 const routes=[...network.map(s=>[s.points,roadClearance[s.kind]??1.8]),...quarter.routes.map(r=>[r,1.58])];
 const room=(g)=>{
  if(g.x-g.width/2<spine.at(-1)[0]+.30||g.x+g.width/2>spine[0][0]-.30)return false;
  if(houses.some(h=>near(g,h,.18))||result.some(h=>near(g,h,.14)))return false;
  for(let dx=-g.width/2;dx<=g.width/2+.24;dx+=.24)for(let dz=-g.depth/2;dz<=g.depth/2+.24;dz+=.24){
   const x=g.x+Math.min(dx,g.width/2),z=g.z+Math.min(dz,g.depth/2);
   if(routes.some(([line,distance])=>pathDistance(x,z,line)<distance+.20))return false;
   if(Math.abs(x-quarter.x)<quarter.radius+.30&&Math.abs(z-quarter.z)<quarter.depth+.30)return false;
  }
  return true;
 };
 function add(g){
  if(!room(g))return false;
  const seed=(Math.imul(index+1,23117)+result.length*7919)>>>0;
  result.push({...g,seed,style:styles[(index+result.length)%styles.length]});
  return true;
 }
 const row=houses.filter(p=>p.street==='woonstraat');
 // Leave the entire doorway axis free; plant on one side of the door.
 for(const h of row){
  for(const side of [(h.rowSlot+index)%2?-1:1,(h.rowSlot+index)%2?1:-1]){
   if(add({kind:'voortuin',x:h.x+side*.79,z:h.z+h.depth/2+.84,width:.75,depth:1.20}))break;
  }
 }
 // Bookend the row with deeper gardens. If adjoining parcels already occupy
 // that gap, reserve a little green in a cleared interstitial site by the lane.
 for(const side of [-1,1]){
  const h=row.at(side<0?0:-1);
  if(!h)continue;
  for(const [dx,dz] of [[2.3,.35],[2.65,.85],[3.1,-.28],[2.7,-1.2],[3.65,.40]]){
   if(add({kind:'buurttuin',x:h.x+dx*side,z:h.z+dz,width:1.75,depth:2.20}))break;
  }
 }
 if(!result.some(g=>g.kind==='buurttuin')){
  for(const p of [.36,.66,.48,.22,.79]){
   const [x,z]=homes.points[Math.floor(homes.points.length*p)];
   if(add({kind:'buurttuin',x,z:z+3.1,width:1.65,depth:1.95}))break;
  }
 }
 return result;
}

export function villageGardenPlants(g){
 const s=GARDEN_STYLES[g.style],out=[];
 const put=(id,dx,dz,scale,y)=>out.push({id,x:g.x+dx,z:g.z+dz,s:scale,angle:g.seed%7,y,seed:g.seed+out.length*133});
 put(s.plants[0],-.07,.22,.58,.114);put(s.plants[1],.07,-.24,.60,.114);
 if(g.kind==='buurttuin'){
  put(s.plants[2],.42,.37,.70,.114);
  put('struik',-.47,-.50,.86,.114);
  put(g.style==='kruidentuin'?'margriet':'salie',.43,-.46,.65,.114);
  put('gras',-.45,.47,.68,.114);
  if(g.seed%3===0)put('atalanta',.08,.12,.76,.62);
 }
 return out;
}
