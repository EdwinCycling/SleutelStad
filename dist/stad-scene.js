import {plant,animate,prune} from './stadsnatuur.js';
import {surfaces} from './straatprofiel.js';
import * as T from './vendor/three.module.min.js';
import {canvasRenderer} from './fallback.js';
import {nativePiece} from './props.js';
import {windowAt,coord} from './stad-plan.js';

const PI=Math.PI;
const kit='raam deur boven balkon dakpannen platdak mansarde bank plantenbak lantaarn pui'.split(' ');
const hall='trap overloop klokgevel luifel leestafel straatband wegwijzer fontein'.split(' ');
const paths={abri:'abri-light.glb',huis:'portiek-light.glb',fiets:'fietsenrek-light.glb'};
function file(id){return paths[id]??(kit.includes(id)?'bouwdoos/':hall.includes(id)?'stad/':'leeshof/')+id+'-Lite.glb';}
export function view(host,{canvasOnly=false}={}){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(66,1,.07,85);
 scene.background=new T.Color('#beddeb');scene.fog=new T.Fog('#c4dfec',17,40);
 const canvas=document.createElement('canvas'),gl=canvasOnly?null:canvas.getContext('webgl2',{antialias:true});
 const renderer=gl?new T.WebGLRenderer({canvas,context:gl,antialias:true}):canvasRenderer();
 if(gl){renderer.setPixelRatio(Math.min(1.5,devicePixelRatio));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;}
 host.append(renderer.domElement);host.dataset.renderer=gl?'WebGL 2':'Canvas';
 const sun=new T.DirectionalLight('#fff1ca',2.14);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-18,right:18,top:18,bottom:-18,far:76});sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.00045;
 scene.add(sun,sun.target,new T.HemisphereLight('#fff6e8','#a5a499',2.26));
 const cube=new T.BoxGeometry();
 const paints=new Map(),labels=new Map(),cells=new Map(),loaded=new Set(),failed=new Set(),requested=new Set();
 let group,seed,center,revision=0,previous='';
 function paint(color){if(!paints.has(color))paints.set(color,new T.MeshStandardMaterial({color}));return paints.get(color);}
 function box(x,y,z,w,h,d,c,yaw=0,geo=cube){
  const o=new T.Mesh(geo,paint(c));o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=yaw;o.castShadow=h>.18;o.receiveShadow=true;group.add(o);return o;
 }
 function label(x,y,z,w,h,text,yaw=0,color='#153f40'){
  const key=[w,h,text,color].join('|');
  if(!labels.has(key)){
   const c=document.createElement('canvas');c.width=768;c.height=Math.round(c.width*h/w);
   const ctx=c.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,768,c.height);
   ctx.strokeStyle='#dbae65';ctx.lineWidth=6;ctx.strokeRect(10,10,748,c.height-20);
   ctx.fillStyle='#fff5d8';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 100px system-ui';
   const size=Math.min(c.height*.47,71000/ctx.measureText(text).width);
   ctx.font='bold '+Math.floor(size)+'px system-ui';ctx.fillText(text,384,c.height*.49);
   const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
   labels.set(key,new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex})));
  }
  const o=labels.get(key).clone();
  o.userData.depthBias=text==='BUURTHUIS' ? .54 : .3;o.userData.projectSign=color;o.userData.range=gl?34:22;
  o.rotation.y=yaw;o.position.set(x,y,z);group.add(o);
  if(text==='BUURTHUIS'||text==='LINDELAAN'){
   const back=box(x,y,z-Math.cos(yaw)*.035,w+.024,h+.024,.054,color,yaw);
   back.userData.range=o.userData.range;
  }
 }
 function model(id,x,z,yaw=0,y=0,range=23){
  const parent=group,url=file(id);
  requested.add(url);
  nativePiece(url).then(o=>{
   loaded.add(url);failed.delete(url);
   if(!parent.parent)return;
   o.rotation.y=yaw;o.position.set(x,y,z);o.userData.range=gl?range*1.52:range;
   if(!gl)o.traverse(m=>{
    if(!m.isMesh)return;
    m.userData.depthBias=({wand:-.24,nis:-.24,kast:.24})[id]||0;
    if(id==='klokgevel')m.userData.reliefY=1.289;
    if(id==='poort'){m.userData.reliefY=2;m.userData.arch=true;}
   });
   if(id==='parket'||id==='straatband')o.traverse(n=>{if(n.isMesh)n.userData.courtFloor=true;});
   parent.add(o);revision++;
  }).catch(()=>{failed.add(url);revision++;});
 }
 const pavingMaterial=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 function road(c){
  box(c.x,-.108,c.z,24,.14,24,['#91a978','#839e68','#93a569'][c.n%3]);
  const faces=surfaces(c),geometry=new T.BufferGeometry();
  if(gl){
   const vertices=[],colors=[],indices=[],color=new T.Color();
   for(const {pts,color:hex} of faces){
    const n=vertices.length/3;color.set(hex);
    for(const p of pts){vertices.push(...p);colors.push(color.r,color.g,color.b);}
    indices.push(n,n+1,n+2,n,n+2,n+3);
   }
   geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
   geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   geometry.setIndex(indices);geometry.computeVertexNormals();
  }
  const mesh=new T.Mesh(geometry,pavingMaterial);
  mesh.receiveShadow=true;mesh.userData.pavement=true;
  if(!gl)mesh.userData.streetFaces=faces;
  group.add(mesh);
 }
 function release(g){
  prune(g);
  for(const o of g.children)if(o.userData.pavement)o.geometry.dispose();
  scene.remove(g);
 }
 function room(club){
  const x=-6,z=club?28:-4,s=club?1:-1,yaw=club?PI:0;
  for(const j of [-1,0,1]){
   model(j?'nis':'entree',x+j*2.4,z,yaw);
   model('wand',x+j*2.4,z+s*7.2,yaw+PI);
   for(const side of [-1,1])model(j===-1?'nis':'wand',x+side*3.6,z+s*(3.6+j*2.4),side*PI/2);
   for(let k=-1;k<=1;k++)model('parket',x+j*2.4,z+s*(3.6+k*2.4),0,0,9);
   if(!club)model('platdak',x+j*2.4,z+s*3.6,0,3.2);
  }
  const top=club?4.48:3.2;
  // Stop the roof behind the upper front wall and its dial.
  const lip=club ? .22 : 0;
  box(x,top,z+s*(3.6+lip/2),7.39,.17,7.39-lip,'#f3e4bf');
  box(x,top+.136,z+s*(3.6+lip/2),7.54,.137,7.54-lip,'#214b49');
  for(let j=1;j<=3;j++)box(x,top-.17,z+s*(j*2-.46),6.91,.18,.146,'#745238');
  for(const j of [-1,1]){
   model('hanglamp',x+1.5*j,z+s*3.44,0,top-.955,13);
   if(!club)for(let i=0;i<3;i++)model('kast',x+3.03*j,z-2.42-1.59*i,-j*PI/2,0,13);
  }
  if(club){
   model('klokgevel',x,z,PI,3.2);
   model('luifel',x,z,PI,2.54);
   for(const i of [-1,1])box(x+i*3.46,3.8,z+3.6,.28,1.36,7.2,'#ad5938');
   box(x,3.8,z+7.06,7.2,1.36,.28,'#ad5938');
   model('trap',x,29.3,PI);model('overloop',x,33.2,PI);
   box(x,2.642,34.72,2.93,1.76,.18,'#173236');
   label(x,2.807,34.61,2.69,.76,'DE BUURTQUIZ',PI,'#224955');
   label(x,2.07,34.61,2.14,.344,'GROEP  6  ·  7  ·  8',PI,'#a6492c');
   label(x,2.773,z-1.152,1.98,.333,'BUURTHUIS',PI,'#933e29');
   for(let j of [-1,1])model('kast',x+j*2.77,33.31,PI/2*j,0,13);
  }else{
   model('balie',x,-9.6);model('hanglamp',x,-5.62,0,2.25,12);
   model('poort',x,-2.14);
   model('plantenbak',-8.8,-3.1);
   label(x,2.849,-3.91,1.79,.375,'BUURTBIEB');
   label(x,3.425,-1.88,2.24,.343,'HET LEESHOF');
   label(x,1.444,-9.524,.734,.139,'START DE QUIZ');
   label(x,2.43,-10.777,2.92,.57,'DE LEESKAMER');
   box(x,.049,-6.6,3.91,.005,3.62,'#913f31');
   for(const j of [-1,1])box(x+j*1.78,.055,-6.6,.052,.005,3.62,'#ebba6c');
  }
 }
 function populate(c){
  const {x,z,n,kind}=c;road(c);plant(group,c,gl);
  function border(X,Z,width,depth){
   box(X,.067,Z,width,.076,depth,'#534230');
   for(const sign of [-1,1]){
    box(X,.107,Z+sign*depth*.5,width+.048,.125,.055,'#976949');
    box(X+sign*width*.5,.107,Z,.055,.125,depth,'#855538');
   }
  }
  if(kind==='bieb'){
   room(false);
   for(const sign of [-1,1])border(-6+sign*1.83,-1.71,1.61,.57);
   border(5.19,-4.05,2.54,.48);border(9.36,-4.05,2.51,.48);

   for(let i=-1;i<=1;i++){
    const X=7.36+i*2.4;
    model(i===0?'deur':'pui',X,-4.36);
    model(i===0?'balkon':'boven',X,-4.36,0,3.2);
    model('mansarde',X,-6.76,0,6.4);
   }
   box(7.36,3.2,-6.99,7.17,6.4,4.31,'#9b4b31');
   model('wegwijzer',2.95,-2.87,-1.07);
   for(const [k,t] of ['WOONSTRAAT  ›','‹  LEESHOF','MARKTPLEIN'].entries())label(2.799,2.53-k*.252,-2.787,1.56,.229,t,-1.07,k===1?'#964529':'#154a47');
   model('bank',-5.5,3.64,PI);model('lantaarn',-3.02,-2.76);
   model('leestafel',-7.48,5.95);
  }else if(kind==='straat'){
   for(const X of [17.5,30.5])model('huis',X,-8.76,0,0,26);
   model('abri',19.8,-4.57);
   label(19.8,1.563,-4.86,1.681,.445,'12   Station   14:18',0,'#193651');
   label(19.8,2.41,-3.687,1.94,.352,'LINDELAAN',0,'#193651');
   for(let i=-1;i<=1;i++){
    model(i===0?'deur':'raam',30-i*2.4,4,PI);
    model('boven',30-i*2.4,4,PI,3.2);
    model(n%2?'mansarde':'dakpannen',30-i*2.4,6.4,PI,6.4);
   }
   box(30,3.2,6.554,7.17,6.4,4.48,'#a45136');
   model('fiets',27.6,2.978,PI,0,12);
   model('lantaarn',27.05,-3.43);
  }else if(kind==='plein'){
   room(true);
   border(-3.6,27.61,1.91,.57);border(.97,29,4.16,1.14);
   for(const j of [-10,7.5])model('kraam',j,27.4,PI);
   model('fontein',5.35,28.62);model('lantaarn',-2.7,26.6);
   model('bank',-5.5,19.6);model('leestafel',-8.52,19.63);

  }else{
   for(const a of [-1,1])for(const b of [-1,1]){
    const X=x+a*7.49,Z=z+b*7.61;
    if(n%3===1&&a===b){
     box(X,2.34,Z,5.4,4.76,5.6,n%2?'#ba684c':'#c59268');
     box(X,4.91,Z,5.69,.39,5.81,'#3c5359');
     for(let j=-1;j<=1;j++)for(const h of [1.41,3.49])box(X+j*1.51,h,Z-b*2.81,.854,1.196,.085,'#4a6c75');
    }
   }
  }
 }
 function draw(game,pitch,time=0){
  const [x,z]=game.pos,k=coord(x,z).join();
  if(seed!==game.seed){for(const g of cells.values())release(g);cells.clear();seed=game.seed;center=null;}
  if(k!==center){
   center=k;const wanted=windowAt(x,z);
   for(const [id,g] of cells)if(!wanted.some(p=>p.join()===id)){release(g);cells.delete(id);}
   for(const id of wanted)if(!cells.has(id.join())){
    group=new T.Group();cells.set(id.join(),group);scene.add(group);populate(game.city.get(...id));
   }
   revision++;
  }
  const tick=Math.floor(time*(gl?24:10))/(gl?24:10);
  const signature=[tick,x,z,pitch,game.yaw,revision,host.clientWidth,host.clientHeight].join();
  if(previous===signature)return;
  previous=signature;
  for(const g of cells.values())animate(g,x,z,tick,gl);
  for(const g of cells.values())for(const o of g.children)if(o.userData.range)o.visible=Math.hypot(x-o.position.x,z-o.position.z)<o.userData.range;
  const rise=Math.abs(x+6)<2.16&&z>=29.3&&z<34.84?Math.min(1.12,(z-29.3)*1.12/2.4):0;
  camera.position.set(x,1.66+rise,z);camera.rotation.set(pitch,game.yaw,0,'YXZ');
  sun.position.set(x-12,24,z+13);sun.target.position.set(x,0,z);
  renderer.render(scene,camera);
 }
 function size(){camera.aspect=host.clientWidth/host.clientHeight;camera.fov=Math.min(104,Math.max(66,Math.atan(.585/camera.aspect)*360/Math.PI));camera.updateProjectionMatrix();renderer.setSize(host.clientWidth,host.clientHeight);previous='';}
 size();addEventListener('resize',size);
 return {draw,canvas:renderer.domElement,stats:()=>({active:cells.size,loaded:loaded.size,requested:requested.size,errors:failed.size,mode:host.dataset.renderer})};
}

