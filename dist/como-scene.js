import {mountBouwdoosKraam} from './bouwdoos-kraam.js';
import {comoSurfaceTexture} from './como-stone.js';
import {surfaceProfile,finishRelief,comoVerge} from './como-finishes.js';
import {plantPatches,animate} from './stadsnatuur.js';
import {mountComoWater} from './como-water.js';
import {mountComoNature} from './como-nature.js';
import {canvasRelief} from './models/como/canvas-relief.js';
import {nativePiece} from './props.js';
import {makePatrol,advancePatrol} from './npc-navigation.js';
import {COMO_ANCHORS as A,COMO_SURFACES,COMO_HILL,COMO_BARRIERS,COMO_SHOPS,COMO_GATE_IDS,comoFerryPose,comoHeight,comoHillGround,comoBarrierOpen} from './como-layout.js';
function positionFerry(ferry,time){
   const ship=comoFerryPose(time);
   ferry.position.set(ship.x,ship.y,ship.z);ferry.rotation.set(.013*Math.sin(time*1.12),ship.yaw,.017*Math.sin(time*.94));
}
function positionFerryWake(wakes,time){
   for(const [i,sides] of wakes.entries()){
    const past=comoFerryPose(time-(i+3)*.29),vx=Math.sin(past.yaw),vz=Math.cos(past.yaw);
    sides.forEach((m,j)=>{const side=j?1:-1,d=.68+i*.155;
     m.position.set(past.x-vx*3.48+vz*d,-.171,past.z-vz*3.48-vx*d);
     m.rotation.y=past.yaw+(j?-.31:.31)+Math.PI/2;
    });
   }
}
function positionGull({bird,wings,phase},time){const a=time*.42+phase;
    bird.position.set(Math.sin(a)*(13+phase*.28),3.7+.61*Math.sin(a*1.6)+phase*.17,72+Math.cos(a)*7);bird.rotation.y=a+.6;
    wings.forEach((w,i)=>w.rotation.z=(i===0?-1:1)*(.18+.60*Math.sin(time*7+phase)));
   }
export function mountComo(T,scene,box,shape,sign,ground,npc,webgl){
 const group=new T.Group(), proxies=new T.Group();scene.add(group);group.add(proxies);
 const assets=[];
 const nature=mountComoNature(T,group,webgl);
 const lake=webgl?mountComoWater(T,group):null;
 const finishes=new Map(),paint=new Map();
 function finish(type){
  if(!webgl||!type)return null;
  if(!finishes.has(type)){
   const tex=comoSurfaceTexture(T,type,finishRelief);
   finishes.set(type,{...tex,type,bumpScale:type==='porfier'?.025:type==='grind'?.026:type==='masonry'?.042:.014,scale:type==='ground'?.41:.88});
  }
  return finishes.get(type);
 }
 function aged(mesh,type){
  if(!webgl)return mesh;
  const make=(base)=>{
   const key=base.uuid+'|'+type;
   if(!paint.has(key)){
    const tex=finish(type),m=base.clone();m.setValues({map:tex.map,bumpMap:tex.bump,bumpScale:tex.bumpScale});
    paint.set(key,m);
   }
   return paint.get(key);
  };
  mesh.material=Array.isArray(mesh.material)?mesh.material.map(make):make(mesh.material);
  return mesh;
 }
 function place(path,x,y,z,yaw=0,scale=1,parent=group,decorator){
  const task=nativePiece('como/'+path+'.glb').then(model=>{
   model.position.set(x,y,z);model.rotation.y=yaw;
   Array.isArray(scale)?model.scale.set(...scale):model.scale.setScalar(scale);
   if(!webgl&&['Monumenten/como.duomo','Monumenten/como.loggia','Monumenten/como.trifora','Gevels/como.corte','Markt/como.gelato'].includes(path)){
    model.traverse(o=>{if(o.isMesh){o.userData.reliefY=1.5;o.userData.arch=true;}});
   }
   decorator?.(model);parent.add(model);return model;
  }).catch(()=>null);
  assets.push(task);return task;
 }
 function ageRuins(model){
  if(!webgl)return;
  model.traverse(o=>{
   if(!o.isMesh)return;
   const tint=(mat)=>{
    const name=mat.name;
    if(!mat.color)return mat;
    if(!['Coppo','Castagno','Moltrasio','Rosa','Grigio','Salvia'].includes(name))return mat;
    const m=mat.clone();
    if(name==='Coppo'||name==='Castagno')m.color.lerp(new T.Color('#645141'),.69);
    else m.color.lerp(new T.Color('#a2957f'),.43);
    m.roughness=.91;
    return m;
   };
   o.material=Array.isArray(o.material)?o.material.map(tint):tint(o.material);
   if(o.geometry.getAttribute('uv')&&!o.material.map)aged(o,model.userData.ruinDoor?'wood':'flagstone');
  });
 }
 const mast=(x,z,path,yaw=0,offset=0,scale=1)=>place(path,x,comoHeight(x,z)+offset,z,yaw,scale);
 const frames=[
  [-17.2,38.2,'Gevels/como.rosa',Math.PI*.5],[-16.1,39.8,'Gevels/como.sole',Math.PI*.5],
  [-8.7,51.25,'Gevels/como.plint',0],[-10.8,53.35,'Gevels/como.sole',Math.PI],
  [5.12,42.84,'Markt/como.gelato',0],[4.1,43.04,'Markt/como.cono',0,1.34,.4],
  [15.35,58.4,'Markt/como.banco',Math.PI*.9,0,.8],[-4.5,59.7,'Markt/como.banco',0,0,.75],
  [-12.7,51.25,'Gevels/como.corte',0,0,.75],
  [-16.3,63.15,'Kade/como.bitta',0],[-10.9,62.9,'Kade/como.bitta',0],[10,63.0,'Kade/como.bitta',0],
  [34.35,86.6,'Monte/como.sigillo3',Math.PI/2,1.42,.8],
  [39.6,86.62,'Monte/como.sigillo4',-Math.PI/2,1.42,.8],
  [37.6,88.2,'Monte/como.sigillo6',Math.PI,1.42,.8],
  [25.1,55.6,'Rilievo/como.roccia1',0,.12,.87],[36.5,60.9,'Rilievo/como.roccia2',.7,.1,.76],
  [27.2,66.1,'Rilievo/como.roccia1',2,0,.72],[39.1,77.5,'Rilievo/como.roccia2',.8,.12,1.02],
  [36.8,82.52,'Monte/como.arco',Math.PI,0,1.22]
 ];
 for(const x of frames)mast(...x);
 // This district animates only nearby; never leave its ferry at the city origin.
 const ferry=new T.Group();positionFerry(ferry,0);group.add(ferry);
 place('Kade/como.battello',0,0,0,-Math.PI/2,.84,ferry);
 for(let x=-9.2;x<=8.4;x+=2.4)place('Kade/como.riva',x,-.84,62.85);
 place('Kade/como.pontile',-12.5,-.83,65,.05,1);

 const sphere=new T.SphereGeometry(1,10,7),cyl=new T.CylinderGeometry(1,1,1,8);
 const b=(x,y,z,w,h,d,c,solid=false,parent=group)=>box(x,y,z,w,h,d,c,solid,parent);
 const tree=(x,z,n)=>{const y=x>24&&z>42?comoHillGround(x,z)+.038:comoHeight(x,z);shape(cyl,x,y+.51,z,.11,1.05,.11,'#645844',group);
  for(let i=0;i<3;i++){const a=i*2.39+n;shape(sphere,x+Math.cos(a)*.24,y+1.5+i*.21,z+Math.sin(a)*.18,.5,.75,.49,['#536f45','#6f874e','#738f50'][i],group);}
 };
 function planeCity(){
  const qs=[];
  for(let z=12;z<64;z+=2)for(let x=z<26?-14:-22;x<26;x+=2)qs.push({kind:'soil',color:x>18?'#8b976d':'#aa9f83',y:-.018,layer:0,points:[[x,z],[x,z+2],[x+2,z+2],[x+2,z]]});
  // Continue the slope well past the visible trail, rather than ending
  // it in a geometric cut above the town or at the first hairpin.
  for(let z=42;z<103;z+=.875)for(let x=24;x<69;x+=.875){
   const shade=(Math.round(x/4)+Math.round(z/4))%5;
   qs.push({kind:'hillside',color:['#737d55','#7b8460','#7e8661','#707d56','#808963'][shade],y:0,layer:.4,
    points:[[x,z],[x,z+.875],[x+.875,z+.875],[x+.875,z]]});
  }
  for(let z=52.1,r=0;z<60.2;z+=.54,r++)for(let x=-6.75+(r%2)*.49;x<6.63;x+=.97){
   const color=['#c2af96','#c6b39a','#c8b59d','#c3af98'][(Math.abs(Math.round(x*13+z*23)))%4];
   qs.push({kind:'tile',color,y:.055,layer:5,points:[[x,z],[x,z+.516],[x+.945,z+.516],[x+.945,z]]});
  }
  for(let i=0;i<60;i++){
   const x=-23+i*.79;
   if(x>-14.45&&x<-10.53)continue;
   const z=63.62+.095*Math.sin(i*.72), z0=z-.19,z1=z+.20;
   const y=.027+.019*Math.sin(i*2.7),color=['#c5b7a0','#b9ac94','#a99d87','#c0b49a'][i%4];
   qs.push({kind:'shore-cap',color,y,layer:4.7,points:[[x,z0],[x-.025,z1],[x+.75,z1],[x+.77,z0]]});
   for(let j=0;j<2;j++){
    const c=['#a49d83','#999783','#aca18c'][((i+2*j)%3)];
    b(x+.37,-.13-.19*j,z+.12,.746,.176,.43,c);
   }
  }
  ground([...qs,...COMO_SURFACES.filter(s=>!webgl||s.kind!=='como-water')],-98,(x,z,s)=>s.kind==='como-water'?s.y:s.kind==='hillside'?comoHillGround(x,z):comoHeight(x,z)+s.y,webgl?kind=>finish(surfaceProfile(kind)):null);
 }
 planeCity();
 function mountain(x,z,w,h,d,phase,far){
  const vertices=[],colors=[],nc=new T.Color(),cols=far?['#849bac','#9babba','#dce6e9']:['#536d60','#648275','#81948b'];
  const n=20,m=9, peak=(i,j)=>{
   const u=i/n,v=j/m,t=2*u-1;
   const ridge=(1-t*t)*(.69+.19*Math.sin(u*19+phase)+.12*Math.cos(u*36-phase)), cap=Math.sin(Math.PI*v)**.44;
   const y=h*cap*Math.max(.04,ridge)+h*.056*Math.sin(29*u+v*15+phase)*cap;
   return [x+t*w*.5,y,z+(v-.5)*d];
  };
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
   const ps=[peak(i,j),peak(i,j+1),peak(i+1,j+1),peak(i+1,j)];
   for(const k of [0,1,2,0,2,3]){
    const p=ps[k];vertices.push(...p);
    const snowy=far&&p[1]/h>.62+Math.sin(i*.88)*.085;
    nc.set(cols[snowy?2:((i+j)%3===0?1:0)]).multiplyScalar(.96+.08*Math.sin(i*3+j));colors.push(nc.r,nc.g,nc.b);
   }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false}));proxies.add(mesh);
 }
 mountain(-26,171,94,34,32,1,true);mountain(28,188,107,48,35,3,true);mountain(-53,133,64,28,30,7,false);mountain(57,109,66,34,46,5,false);mountain(88,93,65,41,31,9,false);
 const horizonModels=new T.Group();group.add(horizonModels);
 if(!webgl){
  proxies.visible=false;
  const byBand=new Map();
  for(const [color,depth,face] of canvasRelief){
   const key=color+':'+depth;const entry=byBand.get(key)??{color,depth,faces:[]};entry.faces.push(face);byBand.set(key,entry);
  }
  for(const {color,depth,faces} of byBand.values()){
   const m=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({color}));
   m.userData.groundFaces=faces;m.userData.groundOrder=-112+(4-depth)*.35;horizonModels.add(m);
  }
 }

 if(webgl)Promise.all(['brunate','ovest','curva','cresta','neve'].map(id=>place('Rilievo/como.'+id,0,-.8,69,
 Math.PI,[-.072,.081,.072],horizonModels,model=>{model.userData.comoRelief=id;model.traverse(o=>{if(o.isMesh){
  o.material=o.material.clone();o.material.fog=true;
  if(o.material.emissive){
   o.material.emissive.set(id==='neve'?'#9eb1c0':'#6e8899');
   o.material.emissiveIntensity=['cresta','neve','curva'].includes(id)?.36:.12;
  }
 }});}))).then(models=>{
  horizonModels.visible=models.every(Boolean);proxies.visible=!horizonModels.visible;
 });
 const wake=new T.Group();group.add(wake);
 const wakes=Array.from({length:12},(_,i)=>[-1,1].map(side=>box(0,0,0,.7,.006,.055,new T.MeshBasicMaterial({color:'#dff4e8',transparent:true,opacity:.46-i*.026,depthWrite:false}),false,wake)));
 positionFerryWake(wakes,0);
 const waters=new T.Group();group.add(waters);
 const ripple=new T.MeshBasicMaterial({color:'#c6e4df',transparent:true,opacity:.29,depthWrite:false,fog:true});
 for(let i=0;i<(webgl?0:45);i++){const x=-45+(i*57%66),z=69+(i*31%61); const r=b(x,-.183,z,.25+(i*5%17)*.12,.008,.024+(i%3)*.008,ripple,false,waters);r.userData.phase=i*.69;}
 for(const x of [-14.04,-10.93])for(const z of [65.5,67.1,68.6])b(x,.39,z,.17,1.05,.17,'#554838');
 for(let i=0;i<17;i++)b(-12.5,.01,64.7+i*.24,3.04,.074,.22,i%3===0?'#976f50':'#a18362');
 function house(x,z,w,d,h,plaster,face=1,shop){
  const y=comoHeight(x,z), f=z+d*.5*face;
  const inside=COMO_SHOPS.find(s=>s.x===x&&s.z===z);
  if(!inside){aged(b(x,y+h/2,z,w,h,d,plaster,true),'plaster');aged(b(x,y+.24,z,w+.06,.48,d+.04,'#ad9c84'),'masonry');}
  else{
   const {doorX,inward,accent}=inside,halfGap=1.02,wing=d/2-halfGap;
   const shopKit=inside.id==='como-werf'?'steenwerf':inside.id.slice(5);
   const detailShelf=(px,py,pz,angle,proxy,scale=1)=>{
    if(!webgl)return;
    place('Botteghe/web/como.'+shopKit,px,py,pz,angle,scale,group,model=>{
     model.userData.comoShopKit=shopKit;
     model.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;}});
    }).then(model=>{if(model)proxy.forEach(o=>{o.visible=false;});});
   };
   for(const zs of [-1,1]){
    aged(b(x,y+h/2,z+zs*(d/2-.09),w,h,.18,plaster,true),'plaster');
    aged(b(doorX,y+1.15,z+zs*(halfGap+wing/2),.16,2.3,wing,plaster,true),'plaster');
    b(doorX-inward*.05,y+.04,z+zs*.91,.16,.12,.19,'#9b7958');
   }
   aged(b(x+inward*(w/2-.09),y+h/2,z,.18,h,d,plaster,true),'plaster');
   b(doorX,y+2.3+(h-2.3)/2,z,.18,h-2.3,d,plaster);
   b(x,y+3.32,z,w,.16,d,plaster);
   b(x,y+3.2+(h-3.2)/2,z,w,h-3.2,d,plaster);
   aged(b(x,y+.018,z,w,.09,d,'#977854'),'wood');
   for(let i=0;i<8;i++)b(x-w*.43+i*w*.122,y+.067,z,.014,.006,d-.21,'#795a3c');
   for(const side of [-1,1]){
    b(doorX-inward*.078,y+1.09,z+side*.88,.15,2.15,.135,accent);
    const shelfZ=z+side*(d/2-.38);
    aged(b(x+inward*.90,y+.82,shelfZ+side*.22,1.86,1.62,.075,'#745638',true),'wood');
    for(const edge of [-.90,.90])b(x+inward*.90+edge,y+.80,shelfZ,.08,1.62,.46,'#886748');
    for(let i=0;i<4;i++)aged(b(x+inward*.92,y+.34+i*.43,shelfZ,1.78,.075,.47,'#bc9466'),'wood');
    const stock=[];
    for(let i=0;i<9;i++){
     const px=x+inward*(.27+(i%3)*.51),pY=y+.45+Math.floor(i/3)*.43;
     stock.push(b(px,pY,shelfZ,.26,.24,.21,
       (inside.id==='como-libreria'?['#923f32','#687e64','#405b7a']:inside.id==='como-werf'?['#9b7761','#9d5746','#c1a68b']:['#7c8155','#cbaa61','#9d5940'])[i%3]));
    }
    const turn=side>0?Math.PI:0;
    for(const row of [side>0?1:2]){
     for(let i=0;i<2;i++)detailShelf(x+inward*(.51+i*.78),y+.38+row*.43,shelfZ-side*.020,turn,
      stock.slice(row*3,row*3+3),.91-i*.035);
    }
   }
   b(doorX-inward*.04,y+2.27,z,.19,.15,1.89,accent);
   sign(inside.name.toUpperCase(),doorX-inward*.18,y+2.58,z,Math.min(3.2,d-.35),.37,accent).rotation.y=-inward*Math.PI/2;
   aged(b(x+inward*1.32,y+.47,z,.59,.9,1.72,accent,true),'wood');
   aged(b(x+inward*1.32,y+.94,z,.74,.088,1.83,'#d7ad79'),'wood');
   b(x+inward*1.23,y+1.05,z+.36,.27,.15,.25,'#4e4b42');
   const indoorTitle=inside.id==='como-werf'?'DE BOUWDOOS':inside.id==='como-libreria'?'LIBRI · CARTE':'PRODOTTI LOCALI';
   sign(indoorTitle,x+inward*(w/2-.2),y+2.16,z,Math.min(d-.57,2.4),.38,accent).rotation.y=-inward*Math.PI/2;
   const counterStock=[];
   for(let i=0;i<4;i++){
    const zz=z-.53+i*.17;
    if(inside.id==='como-alimentari'){counterStock.push(shape(cyl,x+inward*1.20,y+1.05,zz,.062,.17,.062,i%2?'#6a7446':'#b8a748'));counterStock.push(shape(cyl,x+inward*1.20,y+1.164,zz,.039,.056,.039,'#815e3e'));}
    else if(inside.id==='como-libreria')counterStock.push(b(x+inward*1.17,y+1.015+i*.055,z-.35,.25,.053,.34,['#7d5140','#5b686e','#9d7e55','#708755'][i]));
    else counterStock.push(b(x+inward*1.19,y+1.04+(i%2)*.048,zz,.29,.12,.133,['#ad765c','#b15c4a','#c0a376','#9c8461'][i]));
   }
   detailShelf(x+inward*1.19,y+.985,z-.30,-inward*Math.PI*.5,counterStock,1.08);
   for(let i=0;i<5;i++)b(x+inward*.51,y+.11,z+(i-2)*.16,.85,.009,.15,i%2?'#775f47':accent);
   if(webgl){const lamp=new T.PointLight('#ffdf9f',5,5,2);lamp.position.set(x,y+2.65,z);group.add(lamp);}
   b(x,y+2.6,z,.43,.12,.43,'#fff0c8');
  }
  // Irregular stone courses and a narrow rainwater downpipe add depth at street level.
  for(const zSign of [-1,1]){
   const zz=z+zSign*(d*.5+.026);
   for(let row=0;row<3;row++)for(let i=0;i<Math.floor(w/.55);i++){
    const span=Math.floor(w/.55),xx=x+(i-(span-1)/2)*.53+(row%2-.5)*.11;
    aged(b(xx,y+.095+row*.126,zz,.508,.113,.054,['#b7a58d','#9e917d','#c3ae99','#ae9a84'][Math.abs((i+row*3+Math.round(x))%4)]),'flagstone');
   }
   const xPipe=x+w*.45;shape(cyl,xPipe,y+h*.479,zz+.062,.057,h*.91,.057,'#6d6c60',group);
   for(let cy=y+.41;cy<y+h-.14;cy+=1.17)shape(cyl,xPipe,cy,zz+.062,.072,.054,.072,'#514f45',group);
  }
  b(x,y+h-.24,z,w+.12,.14,d+.12,'#e1c4a0');b(x,y+h+.06,z,w+.23,.18,d+.24,'#c18460');
  for(let i=0;i<2;i++){const p=b(x,y+h+.32,z+(i-.5)*d*.48,w+.28,.12,d*.56,'#ac654e');p.rotation.x=i?.27:-.27;}
  const shutters=['#4f634c','#46656a','#77574b'][Math.abs(Math.round(x))%3];
  for(let j=1;j<=Math.floor((h-1.6)/1.7);j++)for(let i=0;i<3;i++){
   const q=x+(i-1)*w*.29,k=y+.62+j*1.72;
   b(q,k,f+.03*face,.65,.95,.1,'#eee0c2');b(q,k,f+.085*face,.46,.74,.05,'#586b68');
   for(const dir of [-1,1]){
    b(q+dir*.42,k,f+.09*face,.27,.87,.08,shutters);
    for(let n=0;n<6;n++)b(q+dir*.42,k-.33+n*.132,f+.14*face,.24,.02,.025,'#393e31');
   }
   b(q,k-.48,f+.12*face,.86,.075,.22,'#d7c9b0');
   if((i+j)%3===1){b(q,k-.5,f+.27*face,.72,.095,.34,'#c5b194');for(let s=-3;s<=3;s++)b(q+s*.1,k-.27,f+.4*face,.018,.4,.018,'#48483c');b(q,k-.07,f+.4*face,.75,.025,.025,'#48483c');}
  }
  // Alle zichtzijdes krijgen luiken, dorpels en een natuurstenen sokkel.
  for(const side of [-1,1]){
   const X=x+side*w*.5;
   for(let j=1;j<=Math.floor((h-1.6)/1.7);j++)for(const dz of [-d*.26,d*.23]){
    const z0=z+dz,y0=y+.60+j*1.72;
    b(X+side*.04,y0,z0,.1,.97,.65,'#d7c6a9');b(X+side*.092,y0,z0,.035,.78,.48,'#576d6e');
    for(const k of [-1,1]){
     b(X+side*.102,y0,z0+k*.42,.068,.88,.25,shutters);
     for(let q=0;q<5;q++)b(X+side*.14,y0-.30+.15*q,z0+k*.42,.024,.021,.205,'#46493c');
    }
    b(X+side*.116,y0-.48,z0,.23,.072,.85,'#d4c6b0');
   }
  }
  const back=z-d*.5*face;
  for(let j=1;j<=Math.floor((h-1.6)/1.7);j++)for(const dx of [-w*.22,w*.22]){
   const xx=x+dx,yy=y+.59+j*1.72;
   b(xx,yy,back-.045*face,.61,.90,.09,'#dbcaac');b(xx,yy,back-.098*face,.45,.72,.035,'#546b68');
   for(const k of [-1,1])b(xx+.40*k,yy,back-.12*face,.25,.83,.07,shutters);
   b(xx,yy-.45,back-.10*face,.8,.075,.22,'#d4c4a9');
  }
  if(!inside)aged(b(x,y+.73,f+.04*face,.76,1.45,.12,shop?'#284d45':'#7b654a'),'wood');
  if(shop&&!inside){const t=sign(shop,x,y+1.76,f+.1*face,Math.min(w-.2,2.7),.29,'#374f41');if(face<0)t.rotation.y=Math.PI;
   const aw=b(x,y+1.56,f+.33*face,w*.71,.08,.56,'#ded2ad');aw.rotation.x=.18*face;
   for(let i=-3;i<=3;i++)b(x+i*w*.1,y+1.53,f+.61*face,w*.047,.12,.038,'#a75244');}
 }
 const tint=['#c3836b','#d5a071','#d9c09d','#c8ae7b','#e2c5a5','#c1a08a'];
 for(const [i,[x,z,w,d,h,f,shop]] of [
  [-6,21,5,4,5,1], [6.4,22,5.1,3.6,6,-1],[-5,32.5,3.9,5,4.6,1],[4.4,35,5,4.4,5.9,-1],
  [-7.3,40,4,3.2,5.9,1],[4.6,40.5,5,4,5.0,1,'GELATERIA'],[-16,34.4,4,4.8,5.9,1],[-16,43.2,5,5,6.6,-1],
  [17.6,35,4.4,4.3,6.4,1,'ALIMENTARI'],[17.4,41,4,3.5,5.4,1,'DE BOUWDOOS'],[-9.5,54.2,3.8,4,6.2,1,'LIBRERIA'],
  [12,55.3,4.6,4.2,6.8,1,'CAFFÈ'],[16.7,55.9,4.2,3.4,5.8,1],[5,26.8,3.5,2.4,4.7,-1]
 ].entries())house(x,z,w,d,h,tint[i%tint.length],f,shop);
 const z=19,y=comoHeight(0,z),towerProxy=new T.Group();group.add(towerProxy);
 for(const x of [-2.49,2.49]){b(x,y+3.4,z,1.5,6.8,2.1,'#aa9477',true,towerProxy);b(x,y+6.84,z,1.56,.23,2.24,'#c6af8a',false,towerProxy);}
 b(0,y+5.23,z,3.56,3.12,2.03,'#ae9980',false,towerProxy);
 for(let i=0;i<9;i++){let a=Math.PI*i/8;const o=b(1.63*Math.cos(a),y+3+1.3*Math.sin(a),z-1.04,.48,.35,.15,'#d1b896',false,towerProxy);o.rotation.z=a-Math.PI/2;}
 sign('PORTA TORRE · COMO',0,y+4.75,z-1.12,2.96,.32,'#675c46').rotation.y=Math.PI;
 const tower=new T.Group();group.add(tower);
 Promise.all([place('Monumenten/como.porta',0,y,17.29,Math.PI,[1.28,1.13,.77],tower),
  ...[5.42,8.48,11.54].map(a=>place('Monumenten/como.torre',0,y+a,17.29,Math.PI,[1.28,.96,.77],tower))]).then(parts=>{
   if(parts.every(Boolean)){towerProxy.visible=false;for(const x of [-2.4,2.4])b(x,y+1.35,18.75,1.34,2.7,2.95,'#aa9477',true).visible=false;}
   else tower.visible=false;
 });
 function church(x,z,duomo){
  const y=comoHeight(x,z),w=duomo?5.8:3.5,d=duomo?4.5:2.4,h=duomo?8:4.7, tone=duomo?'#e7d9bb':'#c2af8c';
  const fallback=new T.Group();group.add(fallback);
  const depth=d-1,span=w*.88,centerZ=z-.5;
  aged(b(x,y+h*.34,centerZ,span,h*.68,depth,tone,true),'flagstone');
  if(duomo){
   for(const side of [-1,1]){
    const xWall=x+side*span/2;
    aged(b(xWall+side*.06,y+.224,centerZ,.20,.43,depth+.07,'#b7aa94'),'masonry');
    for(let i=0;i<4;i++){
     const zz=centerZ+(i-1.5)*depth*.283;
     aged(b(xWall+side*.114,y+1.93,zz,.27,3.8,.26,'#d7c9ae'),'flagstone');
     aged(b(xWall+side*.14,y+3.82,zz,.30,.23,.38,'#bcae93'),'flagstone');
     if(i===3)continue;
     const cZ=zz+depth*.139;
     aged(b(xWall+side*.024,y+2.85,cZ,.067,1.56,.54,'#d7c7a6'),'flagstone');
     b(xWall+side*.064,y+2.84,cZ,.033,1.35,.355,'#475453');
     b(xWall+side*.078,y+2.80,cZ,.031,1.24,.050,'#a89980');
     for(let q=0;q<7;q++){
      const a=q*Math.PI/6;const h=b(xWall+side*.091,y+3.47+Math.sin(a)*.214,cZ+Math.cos(a)*.241,
       .065,.072,.118,q%3?'#dfd2b7':'#b8ab94');h.rotation.x=(a-Math.PI/2)*side;
     }
    }
    for(const upper of [1.01,4.27])aged(b(xWall+side*.085,y+upper,centerZ,.17,.139,depth+.12,'#c6b99d'),'flagstone');
   }
  }
  b(x,y+h*.4,z+.4,w,h*.8,.50,tone,false,fallback);
  b(x,y+h*.78,z+.51,w*.65,.24,.55,'#c9bc9c',false,fallback);
  for(const s of [-1,1]){b(x+s*w*.32,y+h*.55,z+d/2+.08,.28,h*.83,.24,'#d2ba92',false,fallback);b(x+s*w*.32,y+h*.96,z+d/2+.09,.38,.48,.35,'#e4d7b6',false,fallback);}
  b(x,y+h*.49,z+d/2+.14,w*.84,.11,.21,'#c7b38f',false,fallback);
  b(x,y+1,z+d/2+.15,1,1.92,.1,'#605045',false,fallback);
  shape(sphere,x,y+h*.65,z+d/2+.04,.65,.65,.2,'#8e9a98',fallback);
  if(duomo){
   shape(sphere,x,y+h*.80,z-.8,1.48,1.04,1.39,'#67887e',group);b(x,y+h*.965,z-.6,.18,.54,.18,'#8b775b');
   place('Monumenten/como.duomo',x,y,z+d/2+.39,0,[.61,.64,.65]).then(q=>{if(q)fallback.visible=false;});
  }
  if(!duomo)sign('SAN FEDELE',x,y+2.35,z+d/2+.18,w*.66,.27,'#65563f');
 }
 church(4.3,46,true);church(-7.3,35.6,false);
 const bro=comoHeight(10.2,47.5);
 b(10.2,bro+3.75,47.3,3.4,2.65,1.55,'#b3a198',false);
 for(const x of [9.18,11.27]){
  mast(x,49.12,'Monumenten/como.loggia',0,0,.88);
  mast(x,49.12,'Monumenten/como.trifora',0,2.80,.88);
 }
 for(const [x,z,n] of [[-18,59,1],[-17,62,2],[-8.8,59,3],[18.8,60,5],[21,56,6]])tree(x,z,n);
 const heights=new T.Group();group.add(heights);
 const verge=comoVerge(COMO_HILL,Object.fromEntries(COMO_GATE_IDS.map(id=>[id,true])));
 const hillPatches=[];
 for(const [x,z,id,s] of [[30.15,49.05,'cipres',.78],[36.3,50.4,'cipres',.85],[38.8,53.35,'linde',.62],[40.6,56.9,'cipres',.77],[41.45,62.15,'cipres',.91],
  [49.3,62.52,'linde',.73],[51.8,71.18,'cipres',.68],[45.3,76.4,'cipres',.87],[43.9,82.34,'linde',.75],[37.6,53.8,'gras',.80],[26.0,54.95,'cipres',.91],[36.7,59,'cipres',.61],[29,64,'cipres',.71],[35.8,72.7,'cipres',.69],[31,77,'linde',.68]]){
  hillPatches.push({id,x,z,y:comoHillGround(x,z)+.025,s,seed:42195+Math.round(z*189),angle:.42});
 }
 for(const [i,p] of verge.entries()){
  if(p.kind==='rock'){
   const geo=i%3===0?new T.DodecahedronGeometry(1,0):new T.IcosahedronGeometry(1,0);
   const rock=shape(geo,p.x,comoHillGround(p.x,p.z)+.037,p.z,p.scale*1.23,p.scale*.61,p.scale*.89,
    ['#908775','#b0a58e','#827b6b','#99917f'][i%4],heights);
   rock.rotation.set(p.yaw*.2,p.yaw,p.yaw*.31);
  }else if(i%2===0)hillPatches.push({id:p.kind==='fern'?'gras':i%4?'salie':'margriet',x:p.x,z:p.z,y:comoHillGround(p.x,p.z)+.019,s:.43+p.scale,seed:8913+i*1127,angle:p.yaw});
 }
 for(const [x,z,id,s] of [[-5.8,53.2,'linde',.73],[7.51,55.15,'cipres',.61],[-13.65,41.59,'salie',1.14],
   [-13.82,42.5,'margriet',.80],[13.93,33.2,'cipres',.78],[20.82,47.79,'struik',1.03],[35,87.7,'gras',.59],[39.24,87.95,'salie',.69]]){
  hillPatches.push({id,x,z,y:comoHeight(x,z)+.023,s,seed:39119+Math.round(z*189),angle:.48});
 }
 plantPatches(heights,hillPatches,webgl);
 const lowerBotany=[];
 if(webgl){
  const first=heights.userData.garden.length-hillPatches.length;
  for(const [i,p] of hillPatches.entries()){
   const variant=p.id==='linde'&&p.z<60?'plataan':p.id==='salie'&&i%2===0?'lavendel':p.id==='gras'&&i%3===0?'berm':null;
   if(variant)lowerBotany.push({p,variant,patch:heights.userData.garden[first+i],root:null,started:false});
  }
 }
 function tuneLowerBotany(player,time){
  for(const entry of lowerBotany){
   const {p,variant,patch}=entry,dist=Math.hypot(player.x-p.x,player.z-p.z);
   if(!entry.started&&dist<22){
    entry.started=true;
    nativePiece('nature/web/natuur.'+variant+'.glb').then(model=>{
     const root=new T.Group();root.position.set(p.x,p.y-.018,p.z);root.rotation.y=p.angle;
     model.scale.setScalar(variant==='plataan'?.73:p.s*.78);
     model.traverse(o=>{if(o.isMesh){o.castShadow=variant==='plataan';o.receiveShadow=true;}});
     root.add(model);heights.add(root);root.userData.comoNatureDetail=variant;entry.root=root;
    }).catch(()=>{});
   }
   if(entry.root){
    patch.root.visible=false;entry.root.visible=dist<38;
    entry.root.rotation.z=Math.sin(time*1.63+p.seed*.04)*(variant==='plataan'?.007:.023);
   }
  }
 }

 const ruinY=comoHeight(37,85.7);
 for(const x of [34.55,36.98,39.42])for(let i=0;i<5;i++){
  const h=ruinY-1.6+i*.303;b(x,h,87.3,2.4,.31,4.0-(i%2)*.12,i%3===0?'#aaa18b':'#9b9177');
 }
 for(const [x,z] of [[34.09,85.72],[39.74,85.63],[34.5,88.24],[39.2,88.75]])b(x,ruinY-1.2,z,1.65,2.43,1.62,'#9b947e');
 place('Monte/como.campanile',34.1,ruinY,88.3,Math.PI/2,1.02);
 for(const [x,z,id,yaw] of [[34.2,85.65,6,Math.PI/2],[39.75,85.5,9,-Math.PI/2],[37,88.52,6,Math.PI],[35.3,88.53,3,Math.PI]])place('Monte/como.muro'+id,x,ruinY,z,yaw,1.13,group,ageRuins);

 for(const [x,z,w,d,h] of [[34,86,.44,5.6,2.2],[40,86,.4,5.7,2.6],[37,88.6,6.25,.44,2.5],[34.1,83.8,1.45,.46,1.3],[39.9,83.8,1.55,.46,1.45],[34.6,88,1.4,1.5,4.8]]){
  aged(b(x,ruinY+h/2,z,w,h,d,'#9b947e',true),'masonry');
  for(let n=0;n<6;n++){const q=(n-2.5)/6;b(x+(w>.6?q*w:0),ruinY+h+Math.abs(Math.sin(n*2+w))*.16,z+(w<.6?q*d:0),w>.6?w*.14:w,.15+n%2*.18,w>.6?d:d*.14,n%2?'#938a73':'#a59b85');}
 }
 // Layered ruin stones and leaner plants replace flat, smooth rectangular faces.
 for(const [x,z,n,yaw] of [[34.30,85.22,8,.07],[39.58,85.41,7,-.06],[35.61,88.18,7,1.53],[38.47,88.24,6,1.52]]){
  for(let i=0;i<n;i++)for(let row=0;row<3;row++){
   const k=(i-(n-1)/2)*.34,xx=x+Math.sin(yaw)*k,zz=z+Math.cos(yaw)*k;
   const h=.14+.032*Math.sin(i*4.4+row),w=.15+.021*Math.sin(i*.62+row);
   const detail=aged(b(xx,ruinY+.16+row*.151,zz,w,h,.32,['#89816c','#aa9f83','#9d8c77','#b3a78a'][(i+2*row)%4]),'masonry');
   detail.rotation.y=yaw+.09*Math.sin(i*2.7+row);
  }
 }
 const gates=new Map();
 for(const g of COMO_BARRIERS){
  const {x,z,dx,dz}=g,y=comoHeight(x,z),p=new T.Group(),wide=g.id==='como-ruine-deur'?2.8:g.id==='como-boothuis-hek'?3.1:2.26;
  p.position.set(x,y,z);p.rotation.y=Math.atan2(dx,dz);group.add(p);
  for(const side of [-1,1]){
   const pin=side*wide*.55;
   aged(b(pin,.74,0,.215,1.48,.26,'#786953',false,p),'wood');
   aged(b(pin,.10,0,.48,.20,.47,'#9b907a',false,p),'masonry');
   b(pin,1.47,0,.24,.065,.285,'#454640',false,p);
   for(const level of [.36,.91]){
    b(pin-side*.074,level,.149,.137,.11,.041,'#413e34',false,p);
    for(const offset of [-.047,.047])shape(cyl,pin+offset,level,.174,.022,.021,.022,'#a49d83',p).rotation.x=Math.PI/2;
   }
  }
  const blade=new T.Group();p.add(blade);for(let n=0;n<8;n++)aged(b((n/7-.5)*wide,.56,0,.062,1.12,.08,n%3?'#5e4d3a':'#6d5841',false,blade),'wood');
  for(const h of [.31,.86])b(0,h,0,wide,.095,.10,'#71563f',false,blade);
  if(g.id==='como-ruine-deur')place('Monte/como.porta_chiusa',0,0,.04,0,1.22,p,model=>{model.userData.ruinDoor=true;ageRuins(model);}).then(m=>{if(m){blade.visible=false;gates.set(g.id,m);}});
  gates.set(g.id,blade);
 }
 // Readable signs sit off the walking line and face the climb and kade.
 for(const g of COMO_BARRIERS.slice(0,4)){
  const tx=g.x-g.dz*1.05-g.dx*.91,tz=g.z+g.dx*1.05-g.dz*.91, y=comoHeight(tx,tz);
  b(tx,y+.51,tz,.075,1.05,.075,'#73624e');
  sign('OPDRACHT · '+(COMO_BARRIERS.indexOf(g)+1),tx,y+1.18,tz,1.34,.27,'#415443').rotation.y=Math.atan2(-g.dx,-g.dz);
 }
 for(const [x,z,txt] of [[34.5,85.8,'MEER · GOLF'],[39.5,85.8,'PAD · ROUTE'],[37,88.3,'TOP · KLOK']]){
  const h=comoHeight(x,z);const marker=sign(txt,x,h+1.4,z,1.18,.28,'#5d5544');marker.rotation.y=txt.startsWith('MEER')?Math.PI/2:txt.startsWith('PAD')?-Math.PI/2:Math.PI;
 }
 for(const [x,color,txt] of [[-15.15,'#af5a4b','VOGEL'],[-12.5,'#486f9c','VIS'],[-9.82,'#af5a4b','VIS']]){
  b(x,-.116,69.55,1.4,.15,1.66,color);
  b(x,.38,69.4,.065,1.03,.065,'#634934');
  sign(txt,x,.92,69.4,.63,.24,'#534537').rotation.y=Math.PI;
 }
 sign('PIAZZA CAVOUR',0,.95,60.9,2.12,.31,'#64604d');
 sign('SENTIERO · CAMPANILE',22,comoHeight(22,46)+1.2,46,2.05,.34,'#405941');
 const people=[
  {id:'como-lucia',name:'Lucia',role:'buurtbewoner',path:[[-3.4,57.5],[-4.2,59.3],[-7,60.7]],hint:'De sleutel van het boothuis verdien je bij het havenbord.',color:'#a46f58'},
  {id:'como-matteo',name:'Matteo',role:'buurtbewoner',path:[[12.9,40.5],[13.07,42.1],[12.68,44.38]],hint:'Ga langs de gelateria naar het plein, of sla af naar het bergpad.',color:'#526d70'},
  {id:'como-ina',name:'Ina',role:'leraar',path:[[0,22],[.03,24.3],[-.35,28.2]],hint:'Het meer ligt achter het plein. In de zijstraten loopt het omhoog.',color:'#888748'}
 ].map(r=>{const [x,z]=r.path[0],node=npc(r.role,x,z,r.color,'#b5876c','#513831',r.id.replace(/-([a-z])/g,(_,c)=>c.toUpperCase()));node.position.y=comoHeight(x,z)+.04;return {...r,node,course:makePatrol(r.path,.68)};});
 for(let i=0;i<32;i++){
  const x=i<18?16.9+(i%6)*.47:24.11+(i%5)*.24,z=i<18?60.5+Math.floor(i/6)*.37:52.77+(i-18)*.59,y=comoHeight(x,z);
  shape(sphere,x,y+.18,z,.23,.21,.23,i%3?'#718350':'#5a773e',group);
  if(i%2===0)shape(sphere,x+.04,y+.36,z+.05,.085,.076,.085,i%3?'#c98682':'#c6a9c5',group);
 }
 function planter(x,z,c){
  const y=comoHeight(x,z); shape(cyl,x,y+.14,z,.23,.28,.23,'#a36b51',group);
  for(let n=0;n<6;n++){const a=n*2.39;shape(sphere,x+Math.sin(a)*.12,y+.28+n%3*.045,z+Math.cos(a)*.13,.14,.12,.13,n%2?'#627d49':'#79925a',group);
  if(n%2===0)shape(sphere,x+Math.sin(a)*.12,y+.42+n%3*.041,z+Math.cos(a)*.13,.055,.05,.05,c,group);}
 }
 for(const [x,z,c] of [[-6.2,54.1,'#c55d59'],[-6.2,56.9,'#c55d59'],[6.1,54.6,'#d4aa4e'],[6.18,58.8,'#da9a9b'],[11.8,53.35,'#c55d59'],[-7.75,52.46,'#da9095'],[13.8,42.27,'#d9aa4d'],[7.25,28.27,'#d4aa4e']])planter(x,z,c);
 for(const x of [6.8,8.0,9.24]){
  const z=57.34,y=comoHeight(x,z);shape(cyl,x,y+.74,z,.36,.065,.36,'#c3a782',group);
  shape(cyl,x,y+.35,z,.035,.69,.035,'#4e4f42',group);
  for(const d of [-1,1]){b(x,y+.39,z+d*.52,.31,.06,.29,'#718366');b(x,y+.64,z+d*.66,.32,.36,.055,'#718366');for(const cx of [-.11,.11])b(x+cx,y+.19,z+d*.52,.028,.38,.03,'#515445');}
 }
 for(const z of [60.75,62.12]){const x=-5.4,y=comoHeight(x,z);b(x,y+.437,z,1.5,.105,.34,'#a0835e');b(x,y+.71,z+.18,1.53,.28,.065,'#a0835e');for(const a of [-.54,.54])b(x+a,y+.23,z,.11,.44,.28,'#5d6557');}
 // West: cloth laundry and book crates. East: a small produce display
 // and a row of terracotta pots. Quay: mooring and fish-market baskets.
 for(const [x,z,c] of [[-13.25,36.4,'#774d5d'],[-12.8,46.6,'#d3774a'],[11.65,33.2,'#d7a646'],[16.35,47.8,'#ce8577'],[-16.7,61.1,'#e1bd71']])planter(x,z,c);
 for(const [x,z,style] of [[-12.72,40,0],[11.3,41.28,1],[-16.83,62.12,2]]) {
  const y=comoHeight(x,z);b(x,y+.22,z,.79,.43,.42,'#846746');
  for(const zOff of [-.22,.22])for(let n=0;n<3;n++)b(x,y+.08+n*.145,z+zOff,.81,.068,.025,'#bd9461');
  for(let n=0;n<7;n++)shape(sphere,x+(n%4-1.5)*.167,y+.45,z+(n%2-.5)*.15,.074,.071,.074,
   [['#ad8252','#785a3a'],['#dcaa3f','#aec85c'],['#748c98','#b2b5ae']][style][n%2],group);
 }
 for(const [x,z] of [[-12.9,37.8],[-13.06,42.6],[14.5,31.8],[13.88,48.2]]){
  const y=comoHeight(x,z),z2=z+.77;
  b(x,y+1.82,z,.09,.19,.1,'#4b4945');
  b(x,y+1.77,z+.14,.053,.04,.32,'#4b4945');
  b(x,y+1.65,z+.29,.12,.25,.13,'#6e735d');
  b(x,y+1.64,z+.29,.078,.15,.14,'#dbc48e');
  if(x<0)for(let i=0;i<3;i++){const c=b(x-.45+i*.38,y+2.8,z2,.29,.39+i*.06,.023,['#e2d3b6','#a15e54','#647b75'][i]);c.rotation.z=(i-1)*.07;}
 }
 // Shop-front details form locally recognizable little scenes.
 const streetDetails=[
  {x:6.25,z:55.38,angle:0,tag:'CAFFÈ AL LAGO',accent:'#8b4436'},
  {x:-8.05,z:55.24,angle:Math.PI*.5,tag:'LIBRI E CARTE',accent:'#5a6250'},
  {x:14.84,z:34.08,angle:-Math.PI*.5,tag:'FRUTTA · OLIO',accent:'#834a38'},
  {x:-12.85,z:40.45,angle:Math.PI*.5,tag:'VIA SAN FEDELE',accent:'#6e695b'}
 ];
 for(const item of streetDetails){
  const {x,z,angle,tag,accent}=item,y=comoHeight(x,z),g=new T.Group();g.position.set(x,y,z);g.rotation.y=angle;group.add(g);
  aged(b(0,.616,0,.77,.94,.085,'#655842',false,g),'wood');
  b(0,1.10,0,.83,.078,.115,'#c7b491',false,g);
  const title=sign(tag,x,y+.77,z,.68,.26,accent);title.position.set(x+.063*Math.sin(angle),y+.77,z+.063*Math.cos(angle));title.rotation.y=angle;
  for(const dx of [-.37,.37])aged(b(dx,.43,.018,.064,.79,.095,'#887450',false,g),'wood');
 }
 for(const [x,z,flip] of [[-7.7,51.25,-1],[9.1,54.0,1],[9.86,55.55,1],[-13.55,35.88,-1],[14.78,46.2,1]]){
  const y=comoHeight(x,z),g=new T.Group();g.position.set(x,y,z);g.rotation.y=flip*Math.PI*.5;group.add(g);
  shape(cyl,0,.14,0,.133,.28,.133,'#a29a8c',g);
  shape(cyl,0,1.47,0,.038,2.77,.038,'#464344',g);
  b(0,2.76,.10,.079,.075,.28,'#464344',false,g);
  b(0,2.56,.25,.19,.28,.18,'#8e8063',false,g);
  b(0,2.57,.26,.136,.213,.137,'#d7c394',false,g);
  for(const a of [-.085,.085])for(const d of [.178,.347])b(a,2.56,d,.018,.293,.018,'#494744',false,g);
  const shade=shape(new T.ConeGeometry(.156,.123,6),0,2.78,.26,1,1,1,'#51524a',g);shade.rotation.y=.27;
 }
 const gulls=Array.from({length:6},(_,i)=>{
  const bird=new T.Group();
  b(0,0,0,.073,.06,.22,'#edecdf',false,bird);
  const wings=[-1,1].map(side=>{const h=new T.Group();bird.add(h);b(side*.14,0,.01,.28,.025,.095,'#e5e3d6',false,h);b(side*.29,0,.014,.078,.018,.076,'#515f67',false,h);return h;});const gull={bird,wings,phase:i*1.72};positionGull(gull,0);group.add(bird);return gull;
 });
 const store=COMO_SHOPS.find(s=>s.id==='como-werf');
 const comoBranch={...store,name:'Como',x:store.counterX,z:store.z,yaw:-Math.PI/2,y:comoHeight(store.counterX,store.z)+.03,keepExisting:true};
 if(new URLSearchParams(location.search).get('school')!=='1')comoBranch.object=mountBouwdoosKraam(T,scene,comoBranch,{box,sign,webgl});
 return {comoBranch,people,assetsReady:Promise.all([...assets,nature.plantsReady,nature.assetsReady]),update(progress,dt,time,player,walkable){for(const [id,p] of gates){const v=comoBarrierOpen(id,progress)?(id==='como-ruine-deur'?3.85:1.9):0;p.position.y+=(v-p.position.y)*Math.min(1,dt*9);}
   nature.update(time,player);animate(heights,player.x,player.z,time,webgl);tuneLowerBotany(player,time);lake?.update(time);
   // Near shore relief was built as a backdrop, not walkable geometry.
   // From the summit we use the physical foreground slope instead.
   const onClimb=player.x>23.1&&player.z>49.2;
   for(const relief of horizonModels.children)if(relief.userData.comoRelief==='brunate'||relief.userData.comoRelief==='ovest')
    relief.visible=!onClimb;
   positionFerry(ferry,time);positionFerryWake(wakes,time);
   ripple.opacity=.20+.085*Math.sin(time*.7);for(const line of waters.children)line.rotation.y=Math.sin(time*1.8+line.userData.phase)*.18;
   for(const r of people){const pos=r.node.position,step=advancePatrol(r.course,time<(r.pauseUntil??0)?0:dt,walkable);if(!step)continue;
     r.node.position.set(step.x,comoHeight(step.x,step.z)+.04,step.z);
     if(step.speed>0)r.node.rotation.y=Math.atan2(step.dx,step.dz);
     r.node.userData.actor.update(dt,{speed:step.speed,distance:player?Math.hypot(pos.x-player.x,pos.z-player.z):20});
   }
   for(const gull of gulls)positionGull(gull,time);
 }};
}
