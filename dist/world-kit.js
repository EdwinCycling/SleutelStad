import {mountCourt} from './leeshof-scene.js';
import {courtFree} from './leeshof.js';
import * as T from './vendor/three.module.min.js';
import {canvasRenderer} from './fallback.js';
import {generate,loadedIndexes} from './world-code.js';
import {neighborhood,curveSamples} from './bends.js';
import {curbRibbonFaces,PLAZA_JOIN_Y,reachesSquare,roadRibbonFaces,targetSquareBoundary} from './world-junction.js';
import {attachModel,hasModel,nativePiece} from './props.js';
import {streetFixtures,touchesFootprint} from './street-assets-layout.js';
import {streetRecipes,modulePlacements} from './modular-street.js';
import {bouwdoos} from './bouwdoos-manifest.js';
import {waypostLayout} from './world-waypost-layout.js';
export function makeKit(host,rules=1){
 const scene=new T.Scene();scene.background=new T.Color('#b6d2d3');scene.fog=new T.Fog('#b6d2d3',rules>=2?18:24,rules>=2?48:68);
 const camera=new T.PerspectiveCamera(65,1,.08,150);
 const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl2',{antialias:true});
 const renderer=gl?new T.WebGLRenderer({canvas,context:gl,antialias:true}):canvasRenderer();
 if(gl){renderer.setPixelRatio(Math.min(1.55,devicePixelRatio));renderer.outputColorSpace=T.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;}
 host.append(renderer.domElement);host.dataset.renderer=gl?'webgl':'canvas';
 scene.add(new T.HemisphereLight('#fff8e9','#95a5a4',2.55));
 const sun=new T.DirectionalLight('#fff3d4',2.25);sun.position.set(-11,20,7);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-14,right:14,top:16,bottom:-20,far:65});sun.shadow.bias=-.0006;scene.add(sun);
 const cube=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,10),round=new T.SphereGeometry(1,12,10);
 const activeModels=new Set();
 const modularNodes=new Set();
 const matmap=new Map(), signmap=new Map(), planes=new Map(), zones=new Map(), fixed=new T.Group();scene.add(fixed);
 const soften=new T.MeshStandardMaterial({color:'#aad4cb',transparent:true,opacity:.26,depthWrite:false,roughness:.27});
 function mat(color){if(!matmap.has(color))matmap.set(color,new T.MeshStandardMaterial({color,roughness:.81}));return matmap.get(color);}
 function shape(mesh,parent,x,y,z,w,h,d,m){
  const o=new T.Mesh(mesh,typeof m==='string'?mat(m):m);o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=h>.16&&!(o.material.transparent);o.receiveShadow=true;parent.add(o);return o;
 }
 let scope=fixed, blockers=[], routeBlockers=blockers;
 function box(x,y,z,w,h,d,m,collide=false,parent=scope){const o=shape(cube,parent,x,y,z,w,h,d,m);if(collide)routeBlockers.push({x,z,w,d});return o;}
 function sign(x,y,z,w,h,t,b='#30474c',fg='#fff3d8'){
  // Keep the text materials finite even when many segments stream past.
  const key=t+'|'+b+'|'+fg;if(!signmap.has(key)){
   const c=document.createElement('canvas');c.width=768;c.height=192;const g=c.getContext('2d');g.fillStyle=b;g.fillRect(0,0,768,192);g.strokeStyle='#ffffff38';g.lineWidth=7;g.strokeRect(10,10,748,172);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font='800 61px system-ui';g.fillText(t,384,100,712);
   const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;signmap.set(key,new T.MeshBasicMaterial({map:tex}));
  }
  const pKey=w+'|'+h;if(!planes.has(pKey))planes.set(pKey,new T.PlaneGeometry(w,h));const p=new T.Mesh(planes.get(pKey),signmap.get(key));p.position.set(x,y,z);scope.add(p);return p;
 }
 function planter(x,z,n=.2){
  box(x,.19,z,.67,.38,.67,'#736b57',true);
  shape(cyl,scope,x,.95,z,.075,1.24,.075,'#665445');
  for(let i=0;i<5;i++){let a=i*2.39+n;shape(round,scope,x+Math.cos(a)*.30,1.62+(i%3)*.17,z+Math.sin(a)*.30,.44,.42,.45,['#769252','#819951','#5a7954'][i%3]);}
 }
 function lamp(x,z){shape(cyl,scope,x,1.34,z,.048,2.7,.048,'#425c58');box(x,2.68,z,.28,.11,.29,'#ffe0a2');box(x,2.77,z,.33,.06,.33,'#385149');}
 function bench(x,z,c='#a27851'){for(let i=0;i<4;i++)box(x,.47,z+i*.10,1.55,.064,.091,c);box(x,.78,z-.07,1.55,.21,.08,c);for(const d of [-.58,.58])box(x+d,.22,z+.14,.077,.49,.32,'#445654');}
 // Fixed atrium. The two stairs share a walkable gallery with a view into the hall.
 box(0,-.055,-1.7,16,.16,21.2,'#b9b19c');
 box(0,.041,-4.65,11,.05,12.4,'#caa886');
 for(let i=0;i<18;i++)box(0,.069,1-i*.61,10.8,.008,.012,i%3?'#a88a6f':'#9a805f');
 for(const x of [-5.64,5.64]){
  box(x,2.8,-4.45,.12,5.6,13,'#c29d7e',true);
  for(let z=1.5;z>-10;z-=1.4)box(x,3.8,z,.25,3.85,.085,'#576266');
  for(let z=.8;z>-9.6;z-=1.43)box(x+(x<0?.075:-.075),3.7,z,.035,1.4,1.07,soften);
  box(x/Math.abs(x)*4.45,2.88,-8.25,2.22,.25,2.3,'#b89575');
 }
 for(const x of [-4.8,-2.8,2.8,4.8]){
  box(x,2.87,1.67,.17,5.75,.22,'#4d6366');
  box(x,3.28,1.67,1.7,4.3,.065,soften);
 }
 box(0,5.45,1.64,11.4,.36,.33,'#405456');
 for(let z=1.7;z>-10.5;z-=1.2)box(0,5.65,z,11.4,.13,.105,'#4a6264');
 for(const x of [-3.6,-1.8,0,1.8,3.6])box(x,5.63,-4.35,.10,.13,12.1,'#4a6264');
 box(0,5.69,-4.45,11.4,.055,12.2,soften);
 sign(0,3.14,1.80,3.3,.63,'BUURTHUIS  ·  ATRIUM','#374f50');
 sign(0,2.45,-10.25,3.12,.51,'NAAR DE WOONWIJK','#335652');
 for(const x of [-3.2,3.2])box(x,2.78,-10.45,5.0,5.56,.19,'#9bafa3',true);
 // Keep the central back opening clear (x between -0.7 and 0.7 was too narrow).
 for(const b of blockers.filter(b=>b.z===-10.45)){b.w=4.2;b.x=Math.sign(b.x)*3.56;}
 for(const o of fixed.children.filter(o=>o.position.z===-10.45)){o.scale.x=4.2;o.position.x=Math.sign(o.position.x)*3.56;}
 box(0,2.93,-8.35,10.9,.26,2.4,'#ab8c73');
 box(0,3.53,-7.21,6.11,.8,.046,soften);
 box(0,3.98,-7.21,6.11,.065,.09,'#526662');
 box(0,3.55,-9.5,10.8,.8,.048,soften);
 box(0,3.98,-9.5,10.8,.06,.09,'#526662');
 for(const x of [-4.04,4.04]){
  for(let j=0;j<20;j++){const h=(j+1)*.15,z=-2-(j+.5)*.2575;box(x,h/2,z,1.84,h,.265,'#bb976e');box(x,h-.018,z+.12,1.84,.028,.043,'#786553');}
  for(const s of [-1,1]){for(let j=0;j<6;j++){const z=-2-j*.96;box(x+s*.88,.48+j*.555,z,.038,.96,.04,'#586259');}
   const r=box(x+s*.88,2.45,-4.575,.047,.045,5.96,'#586259');r.rotation.x=.527;}
 }
 planter(-2.28,-3.6,4);planter(2.26,-6.8,1);bench(2.3,-4.3);bench(-2.26,-6.35);
 for(const x of [-1.52,1.52])box(x,1.36,-11.65,.21,2.72,.24,'#355759');
 const gate=new T.Group();fixed.add(gate);
 box(0,1.39,-11.65,2.86,2.76,.09,soften,false,gate);
 for(const x of [-1.43,0,1.43])box(x,1.4,-11.65,.045,2.89,.12,'#72bfb9',false,gate);
 box(0,2.82,-11.65,3,.08,.14,'#5e9f9b',false,gate);
 const key=new T.Group();fixed.add(key);
 box(0,3.43,-8.40,.75,.86,.50,'#597b71',false,key);
 box(0,3.91,-8.4,.80,.13,.62,'#435f5b',false,key);
 const emblem=shape(round,key,0,4.32,-8.38,.22,.21,.10,'#ffc47f');box(.24,4.32,-8.38,.40,.12,.08,'#ffc47f',false,key);box(.40,4.24,-8.38,.09,.19,.09,'#ffc47f',false,key);
 const gableGeo=(()=>{
  // roof planes plus front/back gables; units are centered in local x and z, with the eave at y=0
  const p=[[-.5,0,-.5],[.5,0,-.5],[0,1,-.5],[-.5,0,.5],[.5,0,.5],[0,1,.5]],t=[[3,4,5],[1,0,2],[0,3,5],[0,5,2],[4,1,2],[4,2,5]];
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(t.flatMap(f=>f.flatMap(i=>p[i])),3));g.computeVertexNormals();return g;
 })();
 function roofline(x,y,z,w,d,r,style){
  const tone=roofs[style];
  if(rules===1||style===1){box(x,y+.16,z,w+.18,.32,d+.18,tone);box(x+.10,y+.39,z,w-.54,.2,d-.67,tone);return;}
  const g=shape(gableGeo,scope,x,y+.015,z,w+.25,r,d+.27,tone);g.userData.renderRealGeometry=true;
  const left=box(x-.82,y+.38,z,.048,.067,d+.32,'#d7c3a6'),right=box(x+.82,y+.38,z,.048,.067,d+.32,'#d7c3a6');
  left.position.x=x-w*.27;right.position.x=x+w*.27;left.position.y=right.position.y=y+r*.46;
  for(const s of [-1,1])box(x+s*(w+.19)*.5,y+.025,z,.085,.083,d+.35,'#c7aa91');
  box(x+.88,y+r*.73,z-.49,.25,.64,.31,'#865b48');
  box(x+.88,y+r*.73+.34,z-.49,.35,.08,.42,'#62524a');
 }
 const roofs=['#70594e','#6e7775','#926a57'], facades=['#b07860','#bd916f','#bcaa8f','#8c9a83','#aa8b7b'], doors=['#49726c','#b57958','#3e505b','#99655f'];
 function house(g,z,x){
  const width=3.12,d=4.35,h=2.12+g.floors*1.6,c=facades[g.facade];
  box(x,h/2,z,width,h,d,c,true);
  roofline(x,h,z,width,d,.79+.13*g.roof,g.roof);
  if(rules>=2){box(x,.26,z+d/2+.011,width,.45,.06,'#99836b');box(x,h-.16,z+d/2+.025,width,.09,.08,'#c6a889');}
  for(let floor=0;floor<g.floors;floor++){
   const y=1.6+floor*1.51;
   for(const dx of [-.84,.84]){
    box(x+dx,y,z+d/2+.011,.84,.99,.072,'#e1ceb0');
    box(x+dx,y,z+d/2+.051,.69,.84,.047,floor?'#8ea6a2':'#bcaa7c');
    box(x+dx,y,z+d/2+.075,.036,.87,.023,'#dbc8a7');
    if(rules>=2){
     box(x+dx,y-.53,z+d/2+.097,.91,.078,.20,'#d3b798');
     box(x+dx,y+.23,z+d/2+.077,.68,.028,.022,'#e1ceb0');
     if(!floor&&(g.facade+g.door)%2===0){box(x+dx,y-.44,z+d/2+.22,.59,.14,.18,'#8e775e');for(let j=0;j<4;j++)shape(round,scope,x+dx-.217+j*.14,y-.35+(j%2)*.026,z+d/2+.235,.103,.08,.082,j%2?'#789354':'#82995e');}
    }
   }
   const side=x>0?x-width/2:x+width/2;
   for(const dz of [-1.08,.54]){
    box(side,y,z+dz,.052,.99,.81,'#e1ceb0');
    box(side+(x>0?-.048:.048),y,z+dz,.052,.83,.66,'#7c9b9b');
   }
  }
  box(x,1.02,z+d/2+.079,.64,2.02,.08,doors[g.door]);box(x+.19,1.02,z+d/2+.127,.063,.071,.04,'#dfba8a');
  box(x,.13,z+d/2+.25,1.08,.24,.46,'#d7c6a9');
  if(rules>=2){
   box(x-.35,1.02,z+d/2+.122,.06,2.1,.07,'#e0c29e');box(x+.35,1.02,z+d/2+.122,.06,2.1,.07,'#e0c29e');
   box(x,2.11,z+d/2+.115,.82,.11,.14,'#dbc3a3');box(x,1.78,z+d/2+.15,.45,.37,.036,'#a8b2a1');
  }
 }
 function paving([ax,az],[bx,bz],color){
  box((ax+bx)/2,.022,(az+bz)/2,Math.abs(bx-ax)+2.32,.055,Math.abs(bz-az)+2.24,color);
 }
 function discard(v){v.group.traverse(o=>{if(o.userData.groundFaces)o.geometry.dispose();if(o.userData.modular)modularNodes.delete(o);});scene.remove(v.group);}
 function surface(faces,color,order){
  const pos=[];for(const f of faces)for(let i=1;i<f.length-1;i++)pos.push(...f[0],...f[i],...f[i+1]);
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.computeVertexNormals();
  const o=new T.Mesh(geo,mat(color));o.userData.groundFaces=faces;o.userData.groundOrder=order;o.receiveShadow=true;scope.add(o);return o;
 }
 function ribbon(line,width,y,color,order,exclusion=null){
  const {points,faces}=roadRibbonFaces(line,width,y,exclusion);surface(faces,color,order);
  return points;
 }
 function disc(x,z,a,b,y,color,order){
  const pts=Array.from({length:28},(_,i)=>{const a0=(i/28)*Math.PI*2;return [x+Math.cos(a0)*a,y,z-Math.sin(a0)*b];});
  surface(pts.map((v,i)=>[[x,y,z],v,pts[(i+1)%pts.length]]),color,order);
 }
 function railEdge(points,offset,y,color,exclusion=null){
  surface(curbRibbonFaces(points,offset,y,.083,exclusion),color,-94.5);
 }
 function recordModel(key){
  activeModels.add(key);host.dataset.blenderModels=[...activeModels].sort().join(',');
 }
 function placeStreetFixture(id,entry,fallback){
  if(!entry||!hasModel(id)){fallback();return;}
  const point=new T.Group(),proxy=new T.Group(),outer=scope,bs=routeBlockers;
  point.position.set(entry.x,id==='fietsenrek'?.065:.004,entry.z);point.rotation.y=entry.yaw;outer.add(point);point.add(proxy);
  const marker={x:entry.x,z:entry.z,w:entry.width,d:id==='fietsenrek'?1.2:3.65,yaw:entry.yaw};bs.push(marker);
  attachModel({id,container:point,proxy,webgl:!!gl,width:entry.width,onReady:(key,extent)=>{
   marker.d=extent.depth;recordModel(key);
  },onFail:()=>{
   const savedScope=scope,savedBs=routeBlockers;
   scope=outer;routeBlockers=bs;fallback();scope=savedScope;routeBlockers=savedBs;
  }});
 }
 function angleHouse(h,z,x,yaw,scale=1){
  const outer=scope,before=routeBlockers;const g=new T.Group();outer.add(g);g.position.set(x,0,z);g.rotation.y=yaw;g.scale.setScalar(scale);
  scope=g;routeBlockers=[];house(h,0,0);scope=outer;routeBlockers=before;
  const w=(Math.abs(Math.cos(yaw))*3.12+Math.abs(Math.sin(yaw))*4.35)*scale,d=(Math.abs(Math.sin(yaw))*3.12+Math.abs(Math.cos(yaw))*4.35)*scale;
  before.push({x,z,w,d});
 }
 function waypost(post){
  const {pole,board,blocker,label,color}=post;
  box(pole.x,pole.y,pole.z,pole.width,pole.height,pole.depth,'#4d635c',false,scope);
  routeBlockers.push(blocker);
  sign(board.x,board.y,board.z,board.width,board.height,label,color);
 }
 function mountParts(parent,proxy,parts){
  const read=p=>{
   const {glb,lite}=bouwdoos.modules[p.id];
   return nativePiece('bouwdoos/'+(gl?glb:lite)).then(model=>{
    model.position.set(p.x,p.y,p.z);model.rotation.y=p.yaw;return model;
   });
  };
  Promise.all(parts.map(read)).then(models=>{
   if(!parent.parent||!modularNodes.has(parent))return;
   const composition=new T.Group();
   composition.add(...models);parent.add(composition);parent.userData.comp=composition;
   proxy.visible=false;
   for(const p of parts)recordModel('kit-'+p.id);
   host.dataset.bouwdoosRevision=String(+(host.dataset.bouwdoosRevision||0)+1);
  }).catch(()=>{parent.userData.loadFailed=true;});
 }
 function deferredParts(point,proxy,parts){
  const data=point.userData;data.modular=true;data.want=parts;data.proxy=proxy;modularNodes.add(point);
 }
 function updateDetail(pos){
  if(rules<3)return;
  for(const node of modularNodes){
   const o=node.userData,d=Math.hypot(node.position.x-pos.x,node.position.z-pos.z);
   if(d<(gl?24:13)&&!o.started){o.started=true;mountParts(node,o.proxy,o.want);}
   if(o.comp){
    const show=d<(gl?35:18);
    o.comp.visible=show;o.proxy.visible=!show;
   }
  }
  host.dataset.bouwdoosZichtbaar=String([...modularNodes].filter(o=>o.userData.comp?.visible).length);
  host.dataset.bouwdoosFouten=String([...modularNodes].filter(o=>o.userData.loadFailed).length);
  host.dataset.bouwdoosRecepten=[...modularNodes].filter(o=>o.userData.recipe&&o.userData.comp?.visible).map(o=>o.userData.recipe).join(' | ');
 }
 function modularHouse(recipe){
  const {width:w,depth:d,height:h}=bouwdoos.grid,W=w*recipe.base.length;
  const floors=recipe.upper.length?2:1, H=h*floors;
  // The world-coordinate x is the street-facing wall, not the assembly's center.
  const point=new T.Group(),proxy=new T.Group();
  point.position.set(recipe.x+recipe.side*d/2,.006,recipe.z);
  point.rotation.y=recipe.yaw;scope.add(point);point.add(proxy);
  routeBlockers.push({x:point.position.x,z:point.position.z,w:W,d,yaw:recipe.yaw});
  box(0,H/2,0,W,H,d,'#a96952',false,proxy);
  box(0,H+.13,0,W+.10,.26,d+.10,'#4e595a',false,proxy);
  for(let f=0;f<floors;f++)for(let i=0;i<recipe.base.length;i++){
   const variant=f?recipe.upper[i]:recipe.base[i],xx=(i-(recipe.base.length-1)/2)*w;
   const yy=variant==='door'?1.02:1.55, hh=variant==='door'?2.04:variant==='shop'?1.93:1.21;
   box(xx,yy+f*h,d/2+.03,variant==='shop'?1.98:1.07,hh,.08,variant==='door'?'#514e40':'#668486',false,proxy);
  }
  if(gl)box(0,H/2,0,W-.60,H-.08,d-.66,'#7a5344',false,point);
  const parts=modulePlacements(recipe,bouwdoos.grid);
  point.userData.recipe=recipe.base.join('/')+' · '+recipe.upper.join('/')+' · '+recipe.roof;
  deferredParts(point,proxy,gl?parts:parts.filter(p=>p.yaw!==Math.PI));
 }
 function modularProp(id,x,z,yaw,fill){
  const saved=scope, point=new T.Group(),proxy=new T.Group();
  point.position.set(x,.072,z);point.rotation.y=yaw;saved.add(point);point.add(proxy);
  scope=proxy;fill();scope=saved;
  deferredParts(point,proxy,[{id,x:0,y:0,z:0,yaw:0}]);
 }
 function curved(plan,seed){
  const {z,side}=plan, n=neighborhood(plan),[jx,jz]=n.junction,[px,pz]=n.square;
  const fixtures=streetFixtures(plan,[px,pz]);
  const pathTone=plan.variant==='passage'?'#d8b98f':'#e0cba6';
  box(0,-.071,z-10,26.50,.15,20.06,plan.variant==='tuin'?'#aab58b':'#b1aa91');
  const paths=[
   {id:'arrival',points:n.arrival,width:1.42},
   {id:'branchL',points:n.branchL,width:1.15},
   {id:'branchR',points:n.branchR,width:1.40},
   {id:'depart',points:n.depart,width:1.36}
  ];
  // Branch pavement and raised curb strips formerly ran under the plaza; in Canvas their later curb order then drew across its face.
  const plazaBoundary=targetSquareBoundary(seed,plan.index,rules,px,pz),joinY=plazaBoundary?PLAZA_JOIN_Y:.066;
  for(const {id,points,width:w} of paths){
   const join=reachesSquare(id)?plazaBoundary:null;
   ribbon(points,w+.15,.037,'#a3947b',-98.2,join);
   ribbon(points,w,.054,pathTone,-97.8,join);
   railEdge(points,w-.18,join?joinY:.060,'#ecdbbc',join);railEdge(points,-w+.09,join?joinY:.061,'#ecdbbc',join);
  }
  disc(jx,jz,1.95,1.16,.058,pathTone,-96.8);
  if(plazaBoundary){
   const rim=plazaBoundary.map(([x,,z])=>[x,joinY,z]);
   surface(rim.map((v,i)=>[[px,joinY,pz],v,rim[(i+1)%rim.length]]),'#ddc6a5',-96);
  }else disc(px,pz,4.35,2.42,joinY,'#ddc6a5',-96);
  disc(px,pz,3.98,2.2,.068,'#c7ae92',-95.8);
  for(let i=0;i<7;i++)disc(px+(i-3)*.65,pz+Math.cos(i*.6)*.74,.19,.075,.071,'#dfcdb1',-95.5);
  // A central planted island forces a real split; staggered beds leave a diagonal approach.
  for(const [bx,bz,rx,rz] of [[.15,z-8.25,1.57,2.11],[-.12,z-10.8,1.55,2.46],[.05,z-12.65,1.1,1.32]]){
   disc(bx,bz,rx,rz,.049,'#778b5d',-97.2);
   // Low kerb and shrubs form tangible separators instead of an invisible whole-city grid.
   disc(bx,bz,rx*.83,rz*.94,.078,plan.variant==='passage'?'#897759':'#839468',-94.0);
   routeBlockers.push({x:bx,z:bz,w:rx*1.52,d:rz*1.65});
   for(let j=0;j<4;j++){const a=j*2.39+z;shape(round,scope,bx+Math.cos(a)*rx*.53,.23+(j%2)*.10,bz+Math.sin(a)*rz*.63,.36,.33,.32,['#7b945f','#738a57','#778355','#91a069'][j]);}
  }
  planter(-.02,z-9.08,z);planter(.19,z-11.69,z+1);
  const passageSide=plan.variant==='passage'?1:plan.variant==='tuin'?-1:side;
  const recipes=rules>=3?streetRecipes(seed,plan):null;
  for(let j=0;j<3;j++){
   if(j===2&&recipes){for(const recipe of recipes)modularHouse(recipe);continue;}
   const k=plan.houses[j*2],m=plan.houses[j*2+1];
   const left=()=>angleHouse(k,z-4.1-j*5.42,-7.42+(j===2?.41:0),1.22+(j%2)*.38,.83);
   const right=()=>angleHouse(m,z-4.8-j*5.57,7.44-(j===0?.37:0),-1.22-(j%2)*.36,.84);
   if(j===1)placeStreetFixture('hoekpand',fixtures.hoekpand,left);else left();
   if(j===0)placeStreetFixture('portiek',fixtures.portiek,right);else right();
  }
  for(const x of [-4.3,4.4])lamp(x,z-5.0);
  const posts=waypostLayout(paths,{leftLabel:passageSide<0?'TUIN LINKS':'TUIN / PLEIN',rightLabel:passageSide>0?'PASSAGE RECHTS':'PLEIN RECHTS'});
  for(const post of posts)waypost(post);
  const path=passageSide===1?n.branchR:n.branchL, mid=path[2];
  if(plan.variant==='passage'){
   for(let j=0;j<4;j++)for(const dx of [-.93,.93])box(mid[0]+dx,1.23,mid[1]+1.64-j*1.12,.12,2.46,.14,'#536766');
   const roof=box(mid[0],2.53,mid[1]-.025,2.22,.13,4.58,'#526966');roof.rotation.y=passageSide*.08;
   sign(mid[0],2.34,mid[1]+2.02,1.89,.38,'PASSAGE','#3f5959');
  }else{
   planter(mid[0]-passageSide*.93,mid[1]+1.31,9);bench(mid[0]+passageSide*.87,mid[1]-.76);
  }
  if(rules>=3){
   modularProp('bank',px-2.40,pz+.43,0,()=>bench(0,0));
   modularProp('lantaarn',px+3.03,pz+.39,0,()=>lamp(0,0));
   modularProp('plantenbak',px+4.05,pz+1.12,-.22,()=>box(0,.27,0,.81,.54,.66,'#706e62'));
  }else{bench(px-2.40,pz+.31);lamp(px+3.03,pz+.39);}
  placeStreetFixture('fietsenrek',fixtures.fietsenrek,()=>{});
  sign(px,2.18,pz-.85,2.16,.42,plan.variant==='tuin'?'BINNENTUIN':'BUURTPLEIN','#415f55');
  const obj=(id,x,z,yaw,width,fill)=>{
   const parent=scope, point=new T.Group(), placeholder=new T.Group();point.position.set(x,.073,z);point.rotation.y=yaw;parent.add(point);point.add(placeholder);
   scope=placeholder;fill();scope=parent;
   if(plan.index===0)attachModel({id,container:point,proxy:placeholder,webgl:!!gl,width,onReady:recordModel});
  };
  obj('abri',px+4.58,pz-.53,-Math.PI/2,4.088,()=>{
   bench(0,0);if(plan.index===0){
    for(const x of [-1.22,1.22])for(const z of [-.47,.47])box(x,1.22,z,.07,2.44,.07,'#48645d');
    box(0,2.47,0,2.60,.14,1.15,'#48645d');box(0,1.38,-.47,2.42,1.92,.025,soften);
   }
  });
  obj('fontein',px,pz,0,3.086,()=>{
   const bowl=shape(cyl,scope,0,.14,0,.70,.25,.70,'#9b9383');bowl.castShadow=false;
   shape(cyl,scope,0,.272,0,.60,.028,.60,'#82b5ad');shape(cyl,scope,0,.43,0,.089,.37,.089,'#818d80');box(0,.68,0,.26,.12,.26,'#9da99c');
  });
  if(plan.index===0){
   routeBlockers.push({x:px,z:pz,r:1.48});
   routeBlockers.push({x:px+5.25,z:pz-.53,w:.15,d:3.58});
  }else routeBlockers.push({x:px,z:pz,w:1.04,d:1.04});
 }
 function create(seed,index){
  const plan=generate(seed,index,rules),{z,side}=plan;const group=new T.Group();scene.add(group);const bs=[];scope=group;routeBlockers=bs;
  if(rules>=2){curved(plan,seed);scope=fixed;routeBlockers=blockers;zones.set(index,{group,bs,plan});return;}
  box(0,-.065,z-10,15.95,.15,20.05,plan.variant==='tuin'?'#9ca68b':'#aba89a');
  for(let i=0;i<plan.path.length-1;i++)paving(plan.path[i],plan.path[i+1],plan.variant==='passage'?'#c3ab94':'#d0bea6');
  for(let j=0;j<3;j++)for(const p of [-1,1])house(plan.houses[j*2+(p===1?1:0)],z-4.1-j*5.58,p*7.35);
  box(0,.58,z-8.55,3.25,1.1,8.35,plan.variant==='tuin'?'#647d55':'#a48b72',true);
  box(-side*4.05,.8,z-8.55,3.09,1.61,1.06,plan.variant==='tuin'?'#718a61':'#a48b72',true);
  if(plan.variant==='tuin'){
   for(let j=0;j<4;j++)planter(j%2?.94:-.94,z-5.8-j*1.97,j);
   bench(side*3.1,z-8.28,'#926d4e');sign(side*3.95,2.35,z-4.98,2.31,.45,'STE​EG NAAR DE TUIN','#516749');
  }else if(plan.variant==='passage'){
   for(let j=0;j<4;j++)for(const dx of [-1.25,1.25])box(side*4.1+dx,1.26,z-5.3-j*1.72,.135,2.51,.15,'#536664');
   box(side*4.1,2.56,z-7.9,2.66,.19,6.45,'#4e6460');
   sign(side*4.1,2.29,z-4.57,2.23,.42,'OVERDEKTE PASSAGE','#436463');
   bench(side*3.7,z-12.8,'#926d4e');
  }else{
   planter(-.95,z-6.2,2);planter(.95,z-10.2,3);bench(side*3.23,z-10.35);sign(side*4.1,2.2,z-4.95,2.1,.42,'HOF VAN DE WIJK');
  }
  for(const x of [-5.03,5.03])lamp(x,z-3);
  box(0,.035,z-17.3,9.7,.052,3.05,'#c5b6a0');
  sign(0,2.33,z-16.7,2.5,.51,plan.variant==='tuin'?'BINNENTUIN':plan.variant==='passage'?'BUURTPLEIN':'WOONHOF','#4c685c');
  for(let i=0;i<11;i++)box(-4.6+i*.91,.070,z-16.4,.076,.008,2.4,'#a39887');
  scope=fixed;routeBlockers=blockers;zones.set(index,{group,bs,plan});
 }
 let oldSeed='';
 let court;
 function stream(seed,z,unlocked){
  if(oldSeed!==seed){
   if(rules===4){
    if(court)scene.remove(court.group);
    court=mountCourt(seed,{scene,host,gl,box,sign});
   }
   for(const v of zones.values())discard(v);zones.clear();oldSeed=seed;}
  const desired=loadedIndexes(z,unlocked,rules);
  for(const [i,v] of zones)if(!desired.includes(i)){discard(v);zones.delete(i);}
  for(const i of desired)if(!zones.has(i))create(seed,i);
 }
 function free(x,z,r=.22){
  if(court&&x>7.55)return courtFree(court,x,z,r);
  if(Math.abs(x)>7.55||z>8.5||z<-200031)return false;
  const touch=b=>touchesFootprint(x,z,b,r);
  if(blockers.some(touch))return false;
  for(const v of zones.values())if(v.bs.some(touch))return false;
  return true;
 }
 function resize(){camera.aspect=Math.max(1,host.clientWidth)/Math.max(1,host.clientHeight);camera.updateProjectionMatrix();renderer.setSize(host.clientWidth,host.clientHeight);}
 resize();addEventListener('resize',resize);
 return {get court(){return court;},scene,renderer,camera,gate,key,zones,stream,free,updateDetail};
}
