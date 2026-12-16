import {EXTENSION_PATHS,yardZones,ZONE_HALF} from './steenwerf-zones.js';
import {roadRibbonFaces,curbRibbonFaces} from './world-junction.js';
const square=(x,z,a,b,y)=>[[x-a,y,z-b],[x-a,y,z+b],[x+a,y,z+b],[x+a,y,z-b]];
function ribbon(T,group,faces,color,order){
 if(!faces.length)return;
 const pos=faces.flatMap(f=>[...f.slice(0,3),f[0],f[2],f[3]].flat());
 const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pos,3));
 const mesh=new T.Mesh(g,new T.MeshBasicMaterial({color,side:T.DoubleSide}));
 mesh.userData.groundFaces=faces;mesh.userData.groundOrder=order;group.add(mesh);
}
export function attachYardExtension(T,parent,parcel){
 const extra=yardZones(parcel).slice(1);
 if(!extra.length)return null;
 const root=new T.Group(),grids=new Map();parent.add(root);
 root.name='Aangrenzende bouwgrond';
 for(const {id,x,z} of extra){
  const grid=new T.Group();grid.visible=false;root.add(grid);grids.set(id,grid);
  ribbon(T,root,[square(x,z,ZONE_HALF,ZONE_HALF,.002)],'#788e58',-98.95);
  const stripes=[];
  for(let i=-9;i<=9;i++){
   stripes.push(square(x+i*1.2,z,.011,ZONE_HALF,.017),square(x,z+i*1.2,ZONE_HALF,.011,.017));
  }
  ribbon(T,grid,stripes,'#b1aa8a',-98.1);
  const bound=[...[-ZONE_HALF,ZONE_HALF].map(o=>square(x+o,z,.027,ZONE_HALF,.018)),
   ...[-ZONE_HALF,ZONE_HALF].map(o=>square(x,z+o,ZONE_HALF,.027,.018))];
  ribbon(T,grid,bound,'#cfb17b',-98.08);
 }
 for(const p of EXTENSION_PATHS){
  const {faces}=roadRibbonFaces(p.points,p.width*.5,.027,null,8);
  ribbon(T,root,faces,'#8a806b',-98);
  const inner=roadRibbonFaces(p.points,p.width*.44,.032,null,8).faces;
  const colors=['#aa9580','#ac9884','#b09b85'];
  colors.forEach((c,k)=>ribbon(T,root,inner.filter((_,i)=>((i*17+(i>>2))%3)===k),c,-97.98));
  const edges=[-1,1].flatMap(side=>curbRibbonFaces(p.points,side*p.width*.47,.035,side*.058,null,8));
  ribbon(T,root,edges,'#c6b39a',-97.96);
 }
 grids.root=root;return grids;
}
