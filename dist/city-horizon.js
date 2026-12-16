// Fixed world coordinates: scenery never moves with the player and has no collision.
const STEP=108, SPAN=216, SCALE=6;
export const landscapeAnchor=x=>Math.floor((x+STEP/2-.000001)/STEP)*STEP;
const meadow=['#819868','#8c9d6c','#839767','#8e9c6d','#9ba574'];
const ridge=(x,phase)=>Math.sin(x*.027+phase)*.36+Math.sin(x*.061+phase*2)*.24+Math.sin(x*.156+phase*.7)*.11+Math.sin(x*.318+phase)*.055;
const shore=(x,z)=>z+Math.sin(x*.046)*5+Math.sin(x*.12)*2;
const land=(x,z)=>-.49+.15*Math.sin(.11*x+.13*z);
const palette=(n,colors)=>colors[((n%colors.length)+colors.length)%colors.length];
function ellipsoid(emit,kind,order,center,size,yaw,tones,spots=false){
 const [x,y,z]=center,[rx,ry,rz]=size,c=Math.cos(yaw),s=Math.sin(yaw);
 const at=(u,v)=>{
  const a=u*Math.PI/4,b=v*Math.PI/6,dx=rx*Math.sin(b)*Math.cos(a),dz=rz*Math.sin(b)*Math.sin(a);
  return [x+c*dx-s*dz,y+ry*Math.cos(b),z+s*dx+c*dz];
 };
 for(let i=0;i<8;i++)for(let j=0;j<6;j++){
  const color=spots&&((i+2*j)%9===3||(i>3&&i<7&&j===3))?tones[0]:tones[j<2?2:j<4?1:0];
  const a=at(i,j),b=at(i+1,j),c=at(i+1,j+1),d=at(i,j+1);
  if(j)emit(kind,order,color,[a,b,d]);
  if(j<5)emit(kind,order,color,[b,c,d]);
 }
}
export function landscapeFaces(anchor){
 const out=[],send=(kind,order,color,points)=>out.push({kind,order,color,points});
 const quad=(k,o,c,a,b,d,e)=>{send(k,o,c,[a,b,d]);send(k,o,c,[a,d,e]);};
 for(let x=anchor-SPAN;x<anchor+SPAN;x+=SCALE){
  const n=x/SCALE,q=x+SCALE;
  for(const [z,y,depth,phase,colors,k,order] of [
   [147,28,38,.4,['#839faa','#8faab3','#96aeb8','#8aa5b0'],'mountains',0],
   [121,13,22,2.4,['#809e9c','#86a6a2','#779a98'],'mountains',1],
   [94,5.1,10,3.8,['#789789','#819d8b','#769687'],'hills',2],
  ]){
   const crest=(p)=>[p,Math.max(1.7,y+depth*ridge(p,phase)),z+7*Math.sin(p*.056+phase)];
   const a=[x,-.48,z-13], b=[q,-.48,z-13], c=crest(q), d=crest(x);
   quad(k,order,palette(Math.floor((x+1200)/31),colors),a,b,c,d);
   // Sunlit and shaded strands break up the range without alternating flat panels.
   if((n+60)%3===0){
    const t=.1+.36*Math.abs(Math.sin(n)), mix=(p,r)=>p.map((v,i)=>v+(r[i]-v)*t);
    send(k,order+.15,palette(n+1,colors),[mix(a,d),d,c].map(([u,v,w])=>[u,v,w-.08]));
   }
  }
  if(n%6===0){
   const far=-146,mid=-82,near=-26,x2=x+6*SCALE;
   for(const [a,b] of [[far,mid],[mid,near]])quad('meadow',4,palette(Math.floor(n/3)+(a===far?1:0),meadow),
    [x,land(x,a),a],[x2,land(x2,a),a],[x2,land(x2,b),b],[x,land(x,b),b]);
  }
  const bank=shore(x,33),next=shore(q,33);
  for(let i=0;i<5;i++){
   const a=-26+(bank+26)*i/5,b=-26+(bank+26)*(i+1)/5;
   const c=-26+(next+26)*i/5,d=-26+(next+26)*(i+1)/5;
   quad('meadow',4,palette(Math.floor(n/3)+i,meadow),[x,land(x,a),a],[q,land(q,c),c],[q,land(q,d),d],[x,land(x,b),b]);
  }
  quad('lake',3,'#7faaa9',[x,-.75,bank],[q,-.75,next],[q,-.75,143],[x,-.75,143]);
  quad('lake',3.1,'#93b7ae',[x,-.73,bank],[q,-.73,next],[q,-.73,next+3],[x,-.73,bank+3]);
  for(let i=0;i<7;i++){
   const h=i*8.351+x*9.137, u=x+.4+(Math.sin(h)*.5+.5)*5.2,z=-23+((n*13+i*11)%53+53)%53;
   const y=land(u,z)+.022,v=.035+.16*Math.abs(Math.sin(h*2));
   const foliage=palette(Math.floor(h),['#839366','#8b9b6c','#71895d','#9ca779']);
   send('meadow',4.2,foliage,[[u-.09,y,z],[u+.04,y+v,z+.03],[u+.027,y,z+.025]]);
   send('meadow',4.2,foliage,[[u+.025,y,z],[u+.17,y+v*.74,z-.021],[u+.097,y,z]]);
  }
  for(let i=0;i<6;i++){
   const u=x+(1.77*i+n*.61+600000)%4.5,w=bank+4+i*3.65+1.6*Math.sin(x*.37+i);
   send('lake',3.25,palette(i,['#9fbeb7','#a6c4bd','#8bb1ae']),[[u,-.71,w],[u+1.45,-.71,w+.01],[u+.27,-.71,w+.13]]);
  }
 }
 for(let x=anchor-SPAN+6;x<Math.min(-41,anchor+SPAN-4);x+=27){
  const n=x/18, xx=x-.3+1.6*Math.sin(n*.84), z=-7+5*Math.cos(n*1.14);
  const y=land(xx,z), yaw=Math.sin(n*2)*.54+.19;
  const white=['#3c4740','#c8c3a9','#e2dcc3'], brown=['#604f3a','#9a8261','#b69a76'];
  const colors=Math.round(n)%3===0?brown:white, c=Math.cos(yaw),s=Math.sin(yaw);
  const cow=(dx,dy,dz,size,tones,spots=false)=>ellipsoid(send,'cattle',5,[xx+dx*c-dz*s,y+dy,z+dx*s+dz*c],size,yaw,tones,spots);
  cow(0,.94,0,[.84,.40,.36],colors,colors===white);
  const raised=Math.cos(n*10)>.1, neck=raised?.99:.72, face=raised?1.12:.45;
  cow(.59,neck,0,[.34,.265,.26],colors);
  cow(.87,face,0,[.27,.20,.205],colors);
  cow(1.05,face-.091,0,[.15,.104,.165],['#564b42','#907d70','#ac9386']);
  for(const d of [-1,1]){
   const u=xx+.73*c-d*.21*s,w=z+.73*s+d*.21*c;
   send('cattle',5.01,colors[0],[[u-.13,y+face+.13,w+d*.17],[u+.09,y+face+.13,w],[u-.065,y+face+.04,w]]);
  }
  // Slim legs: flat-shaded silhouette, with dark hooves.
  for(const dx of [-.54,.50])for(const dz of [-.22,.22]){
   const at=(u,v,w)=>[xx+u*c-w*s,y+v,z+u*s+w*c];
   for(const v of [-1,1]) quad('cattle',5,'#505144',
    at(dx-.056,.05,dz+v*.05),at(dx+.056,.05,dz+v*.05),at(dx+.105,.81,dz+v*.074),at(dx-.105,.81,dz+v*.074));
  }
 }
 return out;
}

export function mountCityHorizon(T,scene){
 let anchor,group;
 const mats=new Map();
 return (x,hidden=false)=>{
  const next=landscapeAnchor(x);
  if(next===anchor){if(group)group.visible=!hidden;return;}
  anchor=next;
  if(group){scene.remove(group);for(const mesh of group.children)mesh.geometry.dispose();}
  group=new T.Group();group.name='landschap-horizon';group.visible=!hidden;scene.add(group);
  const batches=new Map();
  for(const f of landscapeFaces(next)){
   const key=f.color+':'+f.order;
   if(!batches.has(key))batches.set(key,{...f,faces:[],pos:[]});
   const batch=batches.get(key);
   batch.faces.push(f.points);batch.pos.push(...f.points.flat());
  }
  for(const {color,order,faces,pos} of batches.values()){
   const geometry=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pos,3));
   if(!mats.has(color))mats.set(color,new T.MeshBasicMaterial({color,fog:false,side:T.DoubleSide}));
   const mesh=new T.Mesh(geometry,mats.get(color));
   // The fallback paints panorama layers first, then regular ground and buildings.
   mesh.userData.groundFaces=faces;mesh.userData.groundOrder=-120+order;
   group.add(mesh);
  }
 };
}
