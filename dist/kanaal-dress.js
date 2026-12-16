import {canalIndustrialDetails,isDutchCanalWater} from './kanaal-industrie.js';
import {mountReflectiveWater} from './como-water.js';
import {parisRiverBoats} from './paris-dress.js';
import {plantPatches} from './stadsnatuur.js';
import {woonMaterial} from './woonkwaliteit.js';
import {upFacingSurfaceTriangles} from './neighborhood-transition.js';

export function mountDutchWater(T,scene,areas){
 const pos=[];
 for(const a of areas)for(const surface of a.surfaces)
  if(isDutchCanalWater(surface))pos.push(...upFacingSurfaceTriangles(surface.points,0));
 if(!pos.length)return null;
 const geometry=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geometry.computeVertexNormals();
 const lake=mountReflectiveWater(T,scene,{geometry,y:.019,river:true,
  nearCamera:c=>c.position.x<-13&&c.position.z>-49&&c.position.z<-26});
 lake.mesh.name='Nederlands hoofdkanaal · reflecterend water';
 return lake;
}
export function mountDutchBanks(area,{T,group,owned,mat,box,gl}){
 if(!gl)return;
 const d=canalIndustrialDetails(area),wall=[],trim=[],line=[],bands=[];
 for(const s of d.walls){
  const A=[s.a,-.024,s.z],B=[s.b,-.024,s.q],C=[s.b,.044,s.q],D=[s.a,.044,s.z];
  wall.push(A,B,C,A,C,D,C,B,A,D,C,A);
  const a=[s.a,.040,s.z-s.s*.045],b=[s.b,.040,s.q-s.s*.045],c=[s.b,.041,s.q+s.s*.142],f=[s.a,.041,s.z+s.s*.142];
  trim.push(a,b,c,a,c,f,c,b,a,f,c,a);
  // A subtle darker waterline under the coping, split by the actual strip.
  bands.push([s.a,.024,s.z-s.s*.013],[s.b,.024,s.q-s.s*.013],[s.b,.038,s.q-s.s*.013],
   [s.a,.024,s.z-s.s*.013],[s.b,.038,s.q-s.s*.013],[s.a,.038,s.z-s.s*.013]);
 }
 const colors=['#857b68','#817c6c','#92836c','#8b8070'],color=colors[area.index%colors.length];
 const mesh=(vertices,material)=>{
  if(!vertices.length)return;
  const g=new T.BufferGeometry(),uv=[];
  g.setAttribute('position',new T.Float32BufferAttribute(vertices.flat(),3));
  for(const [x,y,z] of vertices)uv.push((x-z*.21)*1.12,(Math.abs(y)>.05?y*9:z*.83+y*6));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const o=new T.Mesh(g,material);o.receiveShadow=true;group.add(o);owned.push(g);
 };
 mesh(wall,woonMaterial(T,mat,color,'baksteen'));
 mesh(trim,woonMaterial(T,mat,'#aca18b','flagstone'));
 const bandMat=mat('#596450').clone();bandMat.side=T.DoubleSide;owned.push(bandMat);mesh(bands,bandMat);
 const cap=new T.CylinderGeometry(.082,.104,.21,12),bar=new T.TorusGeometry(.046,.011,7,13);
 owned.push(cap,bar);
 for(const p of d.posts){
  const post=new T.Mesh(cap,mat('#50564c'));post.position.set(p.x,.13,p.z);post.castShadow=true;group.add(post);
  const anchor=new T.Mesh(bar,mat('#8c8a77'));anchor.position.set(p.x,.155,p.z-p.side*.082);group.add(anchor);
 }
 plantPatches(group,d.reeds.map(r=>({id:'riet',x:r.x,y:.014,z:r.z,s:.58+r.seed%4*.11,angle:r.seed*.9,seed:r.seed*19})),gl);
 const boats=d.moorings.length?parisRiverBoats(T,group,box,mat,d.moorings,{dutch:true}):null;
 if(boats){
  for(const p of d.moorings){
   const ax=Math.sin(p.yaw),az=Math.cos(p.yaw),lz=-az,lx=ax;
   for(const s of [-1,1]){
    const x=p.x+s*ax*.90,z=p.z+s*az*.90,postX=x+s*.355,postZ=z+p.side*.89;
    line.push(x,.171,z,(x+postX)*.5,.105,(z+postZ)*.5,(x+postX)*.5,.105,(z+postZ)*.5,postX,.158,postZ);
   }
  }
  const geo=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(line,3));
  const rope=new T.LineBasicMaterial({color:'#695f4a'});owned.push(geo,rope);group.add(new T.LineSegments(geo,rope));
 }
 return {dispose(){boats?.dispose();},animate(t){boats?.update(t);}};
}
