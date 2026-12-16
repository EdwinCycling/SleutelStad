// Fixed zone IDs in an absolute 1.2 m grid. Opening a neighbour never translates old parts.
export const YARD_CELL=1.2,ZONE_HALF=12,ZONE_GRID_HALF=9;
export const EXPANSION_ID='erfpaden-1';
const zone=(id,label,ix,iz)=>Object.freeze({id,label,ix,iz,x:ix*YARD_CELL,z:iz*YARD_CELL});
const FIRST=zone('poortvak','Bestaand erf',0,0);
const EAST=zone('oostweide','Oostweide',20,0);
const NORTH=zone('noorderhof','Noorderhof',0,-20);
const single=Object.freeze([FIRST]),expanded=Object.freeze([FIRST,EAST,NORTH]);
export const LARGE_EXPANSION_ID='erfpaden-25';
const more=[];
for(let z=-2;z<=2;z++)for(let x=-2;x<=2;x++){
 if((x===0&&z===0)||(x===1&&z===0)||(x===0&&z===-1))continue;
 const dir=[z<0?'Noord':z>0?'Zuid':'',x<0?'west':x>0?'oost':''].join('')||'Midden';
 more.push(zone('wijk-'+x+'-'+z,dir[0].toUpperCase()+dir.slice(1)+' · '+(Math.max(Math.abs(x),Math.abs(z))===2?'buiten':'binnen')+' '+(x+3)+'/'+(z+3),x*20,z*20));
}
const large=Object.freeze([...expanded,...more]);
export function yardZones(parcel){return parcel?.zones===LARGE_EXPANSION_ID?large:parcel?.zones===EXPANSION_ID?expanded:single;}
export function expandLargeYard(parcel){return {...parcel,zones:LARGE_EXPANSION_ID};}

export function expandYard(parcel){return {...parcel,zones:EXPANSION_ID};}
export function zoneAt(parcel,x,z){
 if(![x,z].every(Number.isFinite))return null;
 return yardZones(parcel).find(a=>Math.abs(a.x-x)<=ZONE_HALF&&Math.abs(a.z-z)<=ZONE_HALF)??null;
}
export function yardContains(parcel,x,z,r=0){
 if(!Number.isFinite(r)||r<0)return false;
 return !!zoneAt(parcel,x,z)&&[-r,r].every(dx=>[-r,r].every(dz=>zoneAt(parcel,x+dx,z+dz)));
}
export function placementCell(parcel,ix,iz){
 return [ix,iz].every(Number.isInteger)&&yardZones(parcel).some(a=>Math.abs(ix-a.ix)<=ZONE_GRID_HALF&&Math.abs(iz-a.iz)<=ZONE_GRID_HALF);
}
export function placementBounds(parcel,b){
 return !!b&&[b.minX,b.maxX].every(x=>[b.minZ,b.maxZ].every(z=>zoneAt(parcel,x,z)));
}
export function zoneSnap(parcel,x,z){
 const a=zoneAt(parcel,x,z);
 if(!a)return null;
 const clamped=index=>Math.round(Math.max(-ZONE_GRID_HALF,Math.min(ZONE_GRID_HALF,index)));
 return {zone:a.id,ix:a.ix+clamped((x-a.x)/YARD_CELL),iz:a.iz+clamped((z-a.z)/YARD_CELL)};
}
// Common access paths extend the existing T, with no change to the saved building grid.
export const EXTENSION_PATHS=Object.freeze([
 {id:'naar-oostweide', points:[[10.8,-2.4],[15,-2.4],[21,-2.4],[26,1.8],[34,1.8]],width:2.4},
 {id:'naar-noorderhof',points:[[0,-3.6],[0,-9],[0,-15],[-3.4,-21],[-3.4,-32]],width:2.4}
]);

// Keep the new public access corridors clear. This never changes the
// existing placement rules in the old centre (including older layouts).
function intersectsSegmentBox(a,b,box,pad){
 let t0=0,t1=1;
 for(const [axis,low,high] of [[0,box.minX-pad,box.maxX+pad],[1,box.minZ-pad,box.maxZ+pad]]){
  const v=a[axis],d=b[axis]-v;
  if(Math.abs(d)<1e-8){if(v<low||v>high)return false;continue;}
  const lo=(low-v)/d,hi=(high-v)/d;
  t0=Math.max(t0,Math.min(lo,hi));t1=Math.min(t1,Math.max(lo,hi));
  if(t0>t1)return false;
 }
 return true;
}
export function extensionPathReserved(parcel,ix,iz,bounds){
 if(![EXPANSION_ID,LARGE_EXPANSION_ID].includes(parcel?.zones)||Math.abs(ix)<=ZONE_GRID_HALF&&Math.abs(iz)<=ZONE_GRID_HALF)return false;
 return EXTENSION_PATHS.some(p=>p.points.some((a,i)=>i>0&&intersectsSegmentBox(p.points[i-1],a,bounds,p.width*.5+.45)));
}
