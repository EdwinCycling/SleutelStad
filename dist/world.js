import {werkplaats} from './werkplaats.js';
import {mountStreetLife,batchStreet} from './stadsstraat.js';
import {woonFinish,woonWindows} from './woonkwaliteit.js';
import {mountBouwdoosKraam} from './bouwdoos-kraam.js';
import {TRAM_BRANCH} from './bouwdoos-wijken.js';
import {CITY_PORTAL,mountErfpoort} from './erfpoort.js';
import {mountComo} from './como-scene.js';
import {mountCityHorizon} from './city-horizon.js';
import {addCityMapRoom} from './city-maproom-scene.js';
import * as T from './vendor/three.module.min.js';
import {chooseCityGraphics} from './city-graphics.js';
import {canvasRenderer} from './fallback.js';
import {screens} from './screen-view.js';
import {LIBRARY_WINDOWS,SHOP_FRONTAGE,WINDOW_FACE,paintLibraryWindow} from './neighborhood-frontage.js';
import {libraryApproach} from './library-approach.js';
import {TRAMREMISE,TRAM_SURFACES,TRAM_REJOIN,tramCenter,ARRIVAL_SURFACES,upFacingSurfaceTriangles} from './neighborhood-transition.js';
import {nativePiece} from './props.js';
import {mountCharacter} from './city-characters.js';
import {arrivalFrontages} from './arrival-frontages.js';
import {addCityOffice} from './city-office-scene.js';
import {addCityHouse} from './city-house-scene.js';
import {mountCanal} from './canal-scene.js';
import {FOUNTAIN,RADAR_POST,STREET_LAMPS} from './neighborhood-fixtures.js';
export function makeWorld(host){
 const scene=new T.Scene();scene.background=new T.Color('#b6d6dc');scene.fog=new T.Fog('#b6d6dc',29,80);
 const camera=new T.PerspectiveCamera(64,1,.08,225);
 const graphics=chooseCityGraphics({
  webgl(){
   const canvas=document.createElement('canvas'), gl=canvas.getContext('webgl2',{antialias:true});
   if(!gl)return null;
   const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true});
   renderer.setPixelRatio(Math.min(1.6,devicePixelRatio));renderer.outputColorSpace=T.SRGBColorSpace;
   renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
   return {renderer,mode:'webgl'};
  },
  canvas:()=>({renderer:canvasRenderer(),mode:'canvas'}),
 });
 const {renderer,mode}=graphics, gl=mode==='webgl';
 host.dataset.renderer=mode;host.appendChild(renderer.domElement);
 scene.add(new T.HemisphereLight('#fff8e9','#839298',2.45));
 const sun=new T.DirectionalLight('#fff0c8',2.32);sun.position.set(-11,20,7);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-22,right:22,top:25,bottom:-29,far:75});sun.shadow.bias=-.00055;scene.add(sun);
 scene.add(sun.target);
 let shadowPatch='',shadowFrame=0;
 function focusShadows(x,z,inComo){
  const u=inComo?Math.round(x/10)*10:0,v=inComo?Math.round(z/10)*10:0;
  if(gl){
   // Static walls need not redraw their shadow atlas every animation tick.
   sun.shadow.autoUpdate=!inComo;
   if(inComo&&(++shadowFrame%3===0||shadowPatch!==u+':'+v))sun.shadow.needsUpdate=true;
  }
  if(shadowPatch===u+':'+v)return;
  shadowPatch=u+':'+v;
  sun.target.position.set(u,0,v);sun.position.set(u-11,20,v+7);
  sun.target.updateMatrixWorld();sun.updateMatrixWorld();
 }
 const sky=mountCityHorizon(T,scene);
 const horizon=(x,hidden)=>{sky(x,hidden);street.tick(x,camera.position.z,performance.now()*.001,hidden);};
 const displayArgs=id=>{const s=screens[id];return [s.x,s.y,s.z,s.w,s.h];};
 const walls=[], roundObstacles=[], materials=new Map(), units=new T.BoxGeometry(1,1,1);
 function mat(color){if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.83}));return materials.get(color);}
 function box(x,y,z,a,b,c,color,solid=false,parent=scene){const o=new T.Mesh(units,typeof color==='string'?mat(color):color);o.position.set(x,y,z);o.scale.set(a,b,c);o.castShadow=b>.12;o.receiveShadow=true;parent.add(o);if(solid)walls.push({x,z,a,c});return o;}
 const cyl=new T.CylinderGeometry(1,1,1,12),sphere=new T.SphereGeometry(1,16,12);
 function shape(geo,x,y,z,a,b,c,color,parent=scene){const o=new T.Mesh(geo,mat(color));o.position.set(x,y,z);o.scale.set(a,b,c);o.castShadow=true;parent.add(o);return o;}
 function sign(text,x,y,z,w,h,bg='#24353a',fg='#fff0d6'){
  const c=document.createElement('canvas');c.width=768;c.height=192;
  const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,768,192);g.strokeStyle='#ffffff45';g.lineWidth=7;g.strokeRect(10,10,748,172);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font='800 61px system-ui';g.fillText(text,384,100,700);
  const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;const p=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture}));p.position.set(x,y,z);scene.add(p);return p;
 }
 const street=mountStreetLife({T,scene,gl,box,shape,cyl,mat,load:nativePiece});
 box(0,-.12,-6,72,.23,87,'#a8a397');
 addGroundSurfaces(ARRIVAL_SURFACES,-99,null,street.paving);
 const aprons=[];
 const apron=(points,y,color,kind='steeg')=>aprons.push({points,y,color,kind,layer:1});
 for(const f of ARRIVAL_SURFACES){
  if(f.kind!=='stoep'||f.y!==.045)continue;
  const [a,b,c,d]=f.points;
  if(a[0]>0){
   if(a[1]>12.26)continue;
   apron([d,c,[17.75,c[1]],[17.75,d[1]]],.002,'#aa9380');
   apron([[14.48,d[1]],[14.48,c[1]],[17.75,c[1]],[17.75,d[1]]],.026,'#968e71','stoep');
  }else if(a[1]>1.01&&b[1]<5.48){
   const knot=z=>[a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]),z];
   const hi=Math.min(5.48,a[1]),lo=Math.max(1.01,b[1]);
   apron([[-12.13,hi],[-12.13,lo],knot(lo),knot(hi)],.056,'#b79c83');
  }
 }
 addGroundSurfaces(aprons,-99.1,null,street.paving);
 box(-8.1,2.93,1.188,1.875,.519,.095,'#886e48');
 for(const {x:lx,z:lz,diameter} of STREET_LAMPS){
  const relocate=lx>0&&lz===3, x=relocate?5.25:lx, z=relocate?7.8:lz;
  street.lamp(x,z,diameter);walls.push({x,z,a:diameter,c:diameter});
 }
 function tree(x,z,n){street.tree(x,z,n);}
 for(const [x,z,n] of [[6.38,7.85,0],[-4.7,8,2],[5,-5,4],[-4.8,-11,6],[4.8,-15,2],[-4.9,-25,0],[4.2,-26,1]])tree(x,z,n);
 const streetWindows=woonWindows(T,scene,[],mat);
 function facade(x,z,w,d,h,color){
  const start=scene.children.length;
  const shell=box(x,h/2,z,w,h,d,color,true);if(gl)woonFinish(T,mat,shell,color,'baksteen');box(x,h+.07,z,w+.22,.19,d+.2,'#d7cabe');
  if(gl){
   const p=(i,j)=>({trim:'#ccbc9f',frame:'#e3d4b6',glass:['#526c6d','#45616a','#796e58','#55726e'][(i*3+j)%4],linen:(i+j)%2?'#9daba0':'#c3ae8f'});
   for(const side of [-1,1])for(let j=0;j<2;j++){
    const y=1.52+j*(h*.48),nx=Math.floor(w/1.32),nz=Math.floor(d/1.47);
    for(let i=0;i<nx;i++)streetWindows.windowAt(x+w*((i+.5)/nx-.5),y,z+side*(d*.5+.017),side===1?0:Math.PI,.87,j?1.21:1.29,p(i,j));
    for(let i=0;i<nz;i++)streetWindows.windowAt(x+side*(w*.5+.016),y,z+d*((i+.5)/nz-.5),side*Math.PI/2,.87,1.20,p(i+1,j));
   }
   box(x,.161,z,w+.11,.31,d+.12,'#827466');box(x,h-.27,z,w+.08,.109,d+.08,'#d0b899');
   for(const s of [-1,1])box(x+s*(w*.5-.124),h*.49,z+d*.5+.074,.067,h*.98,.074,'#52645e');
  }else{
   for(let y=1.65;y<h-.5;y+=1.8)for(let k=-w/2+.63;k<w/2-.2;k+=1.32){box(x+k,y,z+d/2+.02,.86,1.15,.07,'#e1d8c8');box(x+k,y,z+d/2+.065,.72,1.02,.04,'#799798');box(x+k,y,z+d/2+.09,.042,1.02,.025,'#e1d8c8');}
   for(let y=1.65;y<h-.5;y+=1.8)for(let k=-d/2+.8;k<d/2-.16;k+=1.45){const f=x>0?x-w/2:x+w/2;box(f,y,z+k,.08,1.18,.88,'#e1d8c8');box(f+(x>0?-.048:.048),y,z+k,.05,1.02,.71,'#91a7a5');}
  }
  if(gl)batchStreet(T,scene,start);
 }
 facade(-11,9,10,7,6.8,'#a58b73');
 facade(10,-27,9,10,6,'#ca976f');facade(-10,-29,9,8,5.7,'#a59374');
 // Bibliotheek, met een echte opening tussen de twee muren aan voorkant.
 box(-8,.025,-3.5,8,.07,9,'#bb9170');box(-8,1.65,-8,8,3.3,.24,'#ad8674',true);
 box(-12,1.65,-3.5,.25,3.3,9,'#b28872',true);box(-4,1.65,-3.5,.25,3.3,9,'#b28872',true);
 box(-10.5,1.65,1,3,3.3,.28,'#bd8b71',true);box(-5.65,1.65,1,3.3,3.3,.28,'#bd8b71',true);box(-8.1,2.78,1,1.9,1.07,.3,'#bd8b71');box(-8,3.33,-3.5,8.35,.22,9.3,'#e5c4a0');
 sign('BIBLIOTHEEK',-8.1,2.93,1.241,1.78,.44).userData.projectSign='#24353a';
 sign('PC · OPDRACHT',-8.1,1.93,-6.8,2.2,.43,'#304453');
 const shelfStart=scene.children.length;
 const oak='#876043',lightOak='#b48457',ivory='#e1ceaa';
 for(const x of [-11.2,-4.8]){
  const s=x<-8?1:-1;walls.push({x,z:-5,a:.48,c:3});
  box(x-s*.211,1.071,-5,.058,2.05,3,'#503a2b');
  for(const z of [-6.463,-4.988,-3.537])box(x,1.076,z,.473,2.047,.073,oak);
  for(let j=0;j<=4;j++){
   const y=.279+j*.429;
   box(x,y-.029,-5,.487,.058,3,lightOak);
   if(j===4)break;
   for(let k=0;k<18;k++){
    const z=-6.347+k*.150+(k>=9?.128:0),key=k*17+j*41+(s+1)*5;
    const h=.21+(key%11)*.014,d=.221+(key%3)*.029;
    const hue=['#ab5a47','#d6a856','#5f8b80','#395361','#96554a','#d1bd91','#3d7169'][key%7];
    box(x+s*.035,y+h/2,z,d,h,.137,hue);
    if(gl||k%3===0)box(x+s*(.039+d/2),y+.068,z,.013,.034,.098,ivory).castShadow=false;
   }
  }
  box(x,.139,-5,.47,.18,2.945,oak);box(x,2.108,-5,.538,.091,3.064,lightOak);
 }
 // Library wainscot and a framed cut-paper city panorama.
 box(-8,.44,-7.835,7.66,.766,.092,'#486259');box(-8,.851,-7.801,7.70,.082,.122,oak);
 for(let n=0;n<19;n++)box(-11.65+n*.399,.45,-7.78,.031,.706,.04,'#5d7463');
 box(-6.18,1.764,-7.793,1.73,1.329,.118,oak);box(-6.18,1.764,-7.727,1.613,1.218,.027,ivory);
 box(-6.18,1.764,-7.706,1.47,1.064,.022,'#86a5a1');
 for(let i=0;i<7;i++){
  const x=-6.787+i*.202,h=.266+(i*7%5)*.073;
  box(x,1.44+h/2,-7.69,.189,h,.021,['#ae6044','#e5c48b','#3b5751'][i%3]);
  box(x,1.44+h,-7.683,.126,.126,.022,'#684638').rotation.z=.7854;
  for(const side of [-1,1])box(x+side*.045,1.534,-7.672,.032,.085,.017,ivory);
 }
 box(-6.18,1.355,-7.674,1.471,.17,.022,'#466c78');
 for(const side of [-1,1]){
  box(-8+side*1.74,.087,-3.1,.052,.004,4.4,'#bdab78').castShadow=false;
  box(-8,.087,-3.1+side*2.18,3.49,.004,.052,'#bdab78').castShadow=false;
 }
 for(const z of [-4.82,-1.38])for(let i=-4;i<=4;i++)box(-8+.329*i,.087,z,.164,.004,.164,i%2?ivory:'#435d55').rotation.y=Math.PI/4;
 if(gl)batchStreet(T,scene,shelfStart);
 const carpet=box(-8,.072,-3.1,3.8,.025,4.7,'#688985');carpet.castShadow=false;
 box(-8.1,.78,-6.3,2.8,.12,1.02,'#7d5645',true);
 for(const x of [-9.3,-6.9]) for(const z of [-6.65,-5.95]) box(x,.39,z,.075,.78,.075,'#424e4b');
 box(-8.1,.87,-6.52,.51,.06,.33,'#2d3e40');box(-8.1,1.03,-6.55,.09,.28,.09,'#2d3e40');box(-8.1,1.26,-6.57,.96,.58,.08,'#253537');
 sign('MISSIE',...displayArgs('pc'),'#377463','#e1ffae');box(-8.1,.85,-6.13,.53,.025,.17,'#d5e0d1');
 box(-8.1,.45,-5.13,.49,.11,.47,'#34595a');box(-8.1,.69,-4.91,.48,.54,.11,'#34595a');
 shape(cyl,-8.1,.24,-5.13,.055,.42,.055,'#384a49');shape(cyl,-8.1,.06,-5.13,.21,.048,.21,'#384a49');
 function npc(role,x,z,coat,skin,hair,tag=role){
  const n=new T.Group(),proxy=new T.Group();scene.add(n);n.add(proxy);n.position.set(x,0,z);
  shape(sphere,0,1.54,0,.174,.198,.16,skin,proxy);shape(sphere,0,1.66,-.014,.18,.11,.16,hair,proxy);box(0,1.15,0,.39,.51,.24,coat,false,proxy);
  const legs=[-.107,.107].map(v=>box(v,.47,0,.125,.6,.135,'#304047',false,proxy));for(const v of [-1,1]){box(v*.244,1.14,0,.12,.43,.13,coat,false,proxy);box(v*.108,.17,.045,.15,.13,.245,'#3f3647',false,proxy);}
  n.userData.legs=legs;
  n.userData.actor=mountCharacter(n,proxy,role,{webgl:gl,onChange:motion=>{host.dataset[tag+'Motion']=motion;}});
  return n;
 }
 // Refined street corner: brick joints, stone trims, warm windows, bike rack and glazed shelter.
 const brickC=document.createElement('canvas');brickC.width=1024;brickC.height=512;
 const bx=brickC.getContext('2d');bx.fillStyle='#bcaa98';bx.fillRect(0,0,1024,512);
 const brickColors=['#a96351','#ba735a','#b56c55','#a96a5b','#b87562','#975746'];
 for(let row=0;row<16;row++)for(let j=-1;j<16;j++){
  const x=j*70+(row%2)*35,y=row*32;
  bx.fillStyle=brickColors[((j+1)*29+row*13)%brickColors.length];bx.fillRect(x+2,y+2,66,28);
  bx.fillStyle='#fff4d620';bx.fillRect(x+2,y+2,66,2);bx.fillStyle='#31210023';bx.fillRect(x+2,y+27,66,3);
  for(let n=0;n<12;n++){const q=(n*89+j*23+row*31)&63;bx.fillStyle=n%2?'#361e1328':'#eecaaa44';bx.fillRect(x+3+q,y+5+(n*19%19+n*7)%21,1+(n&1),1);}
 }
 const brickTex=new T.CanvasTexture(brickC);brickTex.colorSpace=T.SRGBColorSpace;brickTex.anisotropy=Math.min(8,renderer.capabilities?.getMaxAnisotropy()??1);
 const brickMat=new T.MeshStandardMaterial({color:'#bd8b71',map:brickTex,roughness:.88});brickMat.userData.fallbackTexture=brickC;brickMat.userData.clipFallbackTexture=true;
 for(const o of scene.children)if(o.isMesh&&o.material===mat('#bd8b71'))o.material=brickMat;
 const addressScene={T,scene,box,sign,brickMat,loadModel:nativePiece,gl};
 const addressLeaves={office:addCityOffice(addressScene),home:addCityHouse(addressScene),maproom:addCityMapRoom(addressScene)};
 const canal=mountCanal({...addressScene,mat});
 for(const x of [-10.5,-5.65]){
  const width=x<-8?3:3.3;
  box(x,.18,1.20,width,.33,.15,'#af9f8a');box(x,2.31,1.17,width,.09,.13,'#c7aa91');
 }
 const windowCanvas=document.createElement('canvas');
 windowCanvas.width=320;windowCanvas.height=248;
 paintLibraryWindow(windowCanvas.getContext('2d'));
 const windowTexture=new T.CanvasTexture(windowCanvas);windowTexture.colorSpace=T.SRGBColorSpace;
 const windowMaterial=new T.MeshBasicMaterial({map:windowTexture});
 for(const {x,y,z,width,height} of LIBRARY_WINDOWS){
  const windowMesh=new T.Mesh(new T.PlaneGeometry(width,height),windowMaterial);
  windowMesh.position.set(x,y,z);
  windowMesh.userData.frontageFace=WINDOW_FACE;
  scene.add(windowMesh);
  box(x,y-height/2-.022,z+.027,width+.11,.055,.20,'#d9c8ac');
 }
 box(-8.14,2.29,1.2,1.72,.1,.18,'#d9c2a1');
 for(const x of [-8.99,-7.32]){box(x,1.11,1.22,.10,2.2,.12,'#405e55');box(x,.035,1.19,.18,.06,.34,'#c3ab8d');}
 const pavingGroups = new Map();
 for(const {x0,x1,z0,z1,color,layer,y} of libraryApproach()){
  const key=color+':'+layer;
  if(!pavingGroups.has(key))pavingGroups.set(key,{color,layer,faces:[],vertices:[]});
  const group=pavingGroups.get(key);
  const corners=[[x0,y,z0],[x0,y,z1],[x1,y,z1],[x1,y,z0]];
  group.faces.push(corners);
  for(const id of [0,1,2,0,2,3])group.vertices.push(...corners[id]);
 }
 for(const {color,layer,faces,vertices} of pavingGroups.values()){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.computeVertexNormals();
  const surface=new T.Mesh(geo,mat(color));
  surface.receiveShadow=true;
  surface.userData.groundFaces=faces;
  surface.userData.groundOrder=-98+layer*.1;
  scene.add(surface);
 }
 for(const x of [-9.31,-6.91]){
  box(x,1.945,1.256,.148,.204,.158,'#fcdb9f');box(x,2.075,1.256,.19,.066,.185,'#334943');
  const light=new T.PointLight('#ffd18c',.64,2.1,2);light.position.set(x,1.935,1.40);scene.add(light);
 }
 for(const x of [-8.99,-7.21])box(x,2.58,-6.84,.022,1.28,.022,'#344840');
 const screenFrame='#283e3e',stationGlow='#b9e8ca';
 box(-9.7,1.54,-7.8,1.43,.95,.16,screenFrame);
 sign('WANDSCHERM',...displayArgs('wall'),'#416c61',stationGlow);
 const shelterGlass=new T.MeshStandardMaterial({color:'#a9c4bb',transparent:true,opacity:.27,depthWrite:false,roughness:.3});
 const sx=4.35,sz=-7.55;
 box(sx,.05,sz,3.8,.14,2.4,'#c9bb9e');
 box(sx,2.7,sz,3.26,.15,1.84,'#354e4a');
 box(sx,2.78,sz,3.36,.055,1.92,'#678379');box(sx,2.63,sz+.88,3.2,.042,.08,'#ceb68e');
 for(const x of [sx-1.48,sx+1.48]){box(x,1.32,sz-.76,.09,2.63,.09,'#415953');box(x,1.32,sz+.79,.09,2.63,.09,'#415953');box(x,1.4,sz,.037,2.3,1.59,shelterGlass);}
 box(sx,1.4,sz-.76,2.96,2.3,.04,shelterGlass);
 for(let i=0;i<4;i++){box(sx+.12,.52,sz-.24+i*.095,1.92,.057,.086,'#a8805f');box(sx+.12,.67+i*.092,sz-.58,1.92,.077,.055,'#a8805f');}
 for(const x of [sx-.74,sx+.91])box(x,.275,sz-.11,.065,.49,.28,'#46534a');
 box(3.43,1.38,-6.67,.59,2.72,.19,'#405958');box(3.43,1.55,-6.55,.65,1.07,.15,screenFrame);
 sign('BUS 12  ·  14:18',...displayArgs('bus'),'#285355','#f4e3a9');
 sign('HALTE BIBLIOTHEEK',4.38,2.45,-6.64,2.25,.36,'#405b4f','#fff4d8');
 box(3.02,1.1,-5.66,.08,2.13,.08,'#525e55');
 sign('12',3.02,2.22,-5.58,.44,.49,'#ba6f50','#fff3dc');
 for(let i=0;i<9;i++)box(3.24+i*.25,.072,-5.96,.14,.027,.29,i%2?'#dac398':'#cfbb90');
 const teacher=npc('leraar',-10,-2.75,'#6dada0','#a76e55','#413336');
 const thief=npc('zakkenroller',.68,-9.22,'#363746','#bb8161','#463840');
 teacher.position.y=.060;
 thief.userData.actor.ready.then(ok=>{if(ok)thief.userData.actor.recolor({'zakkenroller.Jas':'#383e50','zakkenroller.Sjaal':'#b9653c','zakkenroller.Broek':'#2e3135'});});
 const residents=[
  {id:'noor',name:'Noor',role:'leraar',path:[[-1.85,7.6],[-1.40,6.1],[-1.17,4.14],[-1.43,2.38]],speed:.95,
   coat:'#b27065',palette:{'leraar.Jas':'#92514c','leraar.Broek':'#68665b'},hint:'De bibliotheek staat aan deze straat. Binnen helpt de leraar je met de eerste opdracht.'},
  {id:'agent',name:'de wijkagent',role:'wijkagent',path:[[1.68,-2.62],[1.45,-4.29],[1.63,-6.34],[1.92,-7.47]],speed:1.04,
   coat:'#3b4e71',hint:'De wijkpoort staat aan het einde van deze straat. Heb je je sleutel al? Achter de poort kun je naar het Wisselplein.'},
  {id:'sam',name:'Sam',role:'zakkenroller',path:[[-11.53,-35.13],[-11.17,-34.72],[-10.15,-35.28],[-9.35,-35.08]],speed:.91,
   coat:'#b56f47',palette:{'zakkenroller.Jas':'#aa7b51','zakkenroller.Sjaal':'#538171'},hint:'Aan deze kant van het Wisselplein loop je richting Lindengracht. Over de brug vind je de stegen naar het Molenhof.'}
 ].map(c=>{
  const [x,z]=c.path[0],node=npc(c.role,x,z,c.coat,'#b78368','#4a4437',c.id);
  node.userData.actor.ready.then(ok=>{if(ok)node.userData.actor.recolor(c.palette);});
  return {...c,node};
 });
 const seat={x:-6.22,z:3.43,y:.056,yaw:0,a:1.78,c:.62};
 const sittingNode=npc('buurtbewoner',seat.x,seat.z,'#7d8970','#a76e55','#413336','mara');
 sittingNode.position.y=seat.y;sittingNode.rotation.y=seat.yaw;sittingNode.visible=false;
 const seated={id:'mara',name:'Mara',role:'buurtbewoner',node:sittingNode,seated:true,
  hint:'Kijk even bij de fontein aan de overkant. Voor het Wisselplein volg je deze straat tot voorbij de wijkpoort.'};
 residents.push(seated);
 const warning=new T.Mesh(new T.RingGeometry(1.66,1.74,64),new T.MeshBasicMaterial({color:'#ff8274',transparent:true,opacity:.8,side:T.DoubleSide,depthWrite:false}));warning.rotation.x=-Math.PI/2;warning.position.y=.045;scene.add(warning);
 const gate=new T.Group();scene.add(gate);
 const glass=new T.MeshStandardMaterial({color:'#5bd9cf',transparent:true,opacity:.32,roughness:.16,depthWrite:false});
 box(0,1.66,-19,8,3.34,.08,glass,false,gate);
 for(let i=-4;i<=4;i++)box(i,1.65,-19, .035,3.32,.1,'#85dbd4',false,gate);
 for(const x of [-4.18,4.18])box(x,1.74,-19,.3,3.5,.32,'#33595a');
 box(0,3.49,-19,8.65,.24,.31,'#33595a');
 sign('WIJK 02  ·  TRAMREMISE',0,2.64,-18.92,4.25,.58,'#294c51');
 sign('VOLGENDE WIJK',0,2.25,-25,3.5,.56,'#425c51');
 // Continue the same street behind the openable gate; no scene or save switch.
 function addGroundSurfaces(surfaces,depth,elevation,groundTexture){
 const groups=new Map();
 for(const s of surfaces){
  const {kind,color,y,layer,points}=s;
  const finish=groundTexture?.(kind);
  const key=color+':'+layer+':'+(finish?.type??'');
  if(!groups.has(key))groups.set(key,{color,layer,finish,faces:[],vertices:[]});
  const height=(x,z)=>elevation?elevation(x,z,s):y;
  const group=groups.get(key), corners=points.map(([x,z])=>[x,height(x,z),z]);
  group.faces.push(corners);
  const tri=upFacingSurfaceTriangles(points,y);
  if(elevation)for(let k=0;k<tri.length;k+=3)tri[k+1]=height(tri[k],tri[k+2]);
  group.vertices.push(...tri);
 }
 for(const {color,layer,finish,faces,vertices} of groups.values()){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.computeVertexNormals();
  let surfaceMaterial=mat(color);
  if(finish){
   const uv=[];for(let i=0;i<vertices.length;i+=3)uv.push(vertices[i]*(finish.scale??.88),vertices[i+2]*(finish.scale??.88));
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   surfaceMaterial=surfaceMaterial.clone();surfaceMaterial.setValues({map:finish.map,bumpMap:finish.bump,bumpScale:finish.bumpScale,roughness:.88});
  }
  const surface=new T.Mesh(geo,surfaceMaterial);
  surface.receiveShadow=true;
  surface.userData.groundFaces=faces;
  surface.userData.groundOrder=depth+layer*.1;
  scene.add(surface);
 }
 }
 addGroundSurfaces(TRAM_SURFACES,-99,null,street.paving);
 const forecourt=[];
 for(let z=-36.30;z>-41.5;){
  const q=Math.max(-41.50,Math.ceil(z*2-1)*.5);
  const edge=v=>tramCenter(Math.max(v,-41))-5.3;
  const quad=(a,b,c,d)=>[[a,z],[b,q],[c,q],[d,z]];
  forecourt.push({kind:'steeg',color:'#b89c7f',y:.060,layer:3,points:quad(-6.29,-6.29,edge(q),edge(z))});
  forecourt.push({kind:'band',color:'#988875',y:.064,layer:4,points:quad(-6.29,-6.29,-6.17,-6.17)});
  z=q;
 }
 addGroundSurfaces(forecourt,-99,null,street.paving);

 for(let z=-28;z>=-40;z-=.72){
  const tie=box(tramCenter(z),.037,z,1.91,.039,.11,'#746354');
  tie.rotation.y=Math.atan((tramCenter(z+.12)-tramCenter(z-.12))/.24);
 }
 facade(-9.05,-39.55,5.5,3.7,5.25,'#ab7260');
 facade(12.1,-37,6.1,7.5,5.5,'#aa8d6e');
 for(const [x,z,n] of [[-4.9,-31,1],[7.35,-32,3],[-12.35,-34.36,5]])tree(x,z,n);
 const px=TRAM_REJOIN.plazaX;
 for(const [z,len] of [[-37.20,1.21],[-33.91,.73]]){
  box(-13.63,.40,z,.32,.80,len,'#928478',true);box(-13.63,.83,z,.42,.12,len+.06,'#b1a393');
 }
 box(-13.42,.045,-35.18,1.18,.08,2.78,'#bca184');
 sign('← LINDENGRACHT',-12.31,1.38,-36.82,1.45,.31,'#405c51');
 box(-12.31,.63,-36.87,.072,1.25,.072,'#476458',true);
 for(const z of [-37.15,-36.70]){
  street.pot(-13.23,.015,z,.415,.46);walls.push({x:-13.23,z,a:.42,c:.47});
 }
 const benchParts=[box(px-1,.43,-36.5,1.32,.13,.48,'#886749',true),
  box(px-1,.68,-36.74,1.32,.32,.09,'#947353')];
 for(const leg of [-.48,.48])benchParts.push(box(px-1+leg,.2,-36.5,.067,.4,.32,'#46534a'));
 nativePiece('bouwdoos/bank-Lite.glb').then(model=>{
  model.position.set(px-1,.075,-36.50);model.scale.set(.744,1,.78);scene.add(model);scene.remove(...benchParts);
 }).catch(()=>{});
 const alleyPost={x:-3.3,z:-34.05};
 box(alleyPost.x,.75,alleyPost.z,.10,1.50,.10,'#4e625b',true);
 sign('← WISSELPLEIN',alleyPost.x,1.6,alleyPost.z+.065,1.36,.27,'#415955');
 const ws=sign('WISSELPLEIN',-9.05,2.56,-37.49,2.38,.37,'#344f49');ws.userData.projectSign='#344f49';
 nativePiece(FOUNTAIN.url).then(model=>{
  const x=px+1.05,z=-36.83;model.position.set(x,.064,z);model.scale.setScalar(.41);
  scene.add(model);roundObstacles.push({x,z,basinRadius:.64});
 }).catch(error=>console.warn('Wisselpleinfontein niet geladen:',error.message));

 // A visible recessed depot wall and physical buffers end this district slice.
 const terminus=tramCenter(TRAMREMISE.roadEndZ);
 werkplaats({T,scene,box,mat,sign,gl,brickMat},terminus);

 box(3.9,.45,-10,1.2,.25,.65,'#84674c');box(3.9,.83,-10.28,1.2,.43,.11,'#84674c');for(const x of [3.45,4.35])box(x,.22,-10,.095,.46,.43,'#3c5151');
 const stash=box(3.85,.94,-10,.33,.2,.26,'#ffb96a');stash.visible=false;
 const post=RADAR_POST;
 sign('RADAR · R',post.x,1.59,post.z+.012,post.boardWidth,post.boardHeight,'#305661');
 box(post.x,.72,post.z,post.diameter,1.43,post.diameter,'#33555d',true);
 // Keep collision and a solid fallback stable while the facade's parts load.
 for(const row of arrivalFrontages){
  const {id,x,z,yaw,plan,parts,collision}=row;
  const proxy=box(x,plan.height/2,z,collision.a-.36,plan.height,collision.c-.16,brickMat);
  walls.push(collision);
  const group=new T.Group();group.name=id;group.position.set(x,0,z);group.rotation.y=yaw;
  Promise.all(parts.map(async piece=>{
   const model=await nativePiece(gl?piece.main:piece.lite);
   model.position.set(piece.x,piece.y,piece.z);model.rotation.y=piece.yaw;
   return model;
  })).then(meshes=>{
   group.add(...meshes);scene.add(group);proxy.visible=false;
  }).catch(error=>console.warn('Gevel niet geladen:',id,error.message));
 }
 // Use the catalogue models already available to the build system.
 const arrivalProps=[
  {id:'fietsenrek',lite:'fietsenrek-light.glb',full:'fietsenrek.glb',x:-10.64,z:3.34,a:2.29,c:1.32,y:.056},
  {id:'bank',lite:'bouwdoos/bank-Lite.glb',full:'bouwdoos/bank.glb',...seat},
  {id:'plantenbak',lite:'bouwdoos/plantenbak-Lite.glb',full:'bouwdoos/plantenbak.glb',x:-10.55,z:1.71,a:1.40,c:.72,y:.056},
  {id:'plantenbak',lite:'bouwdoos/plantenbak-Lite.glb',full:'bouwdoos/plantenbak.glb',x:-5.54,z:1.71,a:1.40,c:.72,y:.056},
 ];
 for(const {id,lite,full,x,z,a,c,y} of arrivalProps){
  if(id==='plantenbak'){street.pot(x,y,z,a,c);walls.push({x,z,a,c});continue;}
  nativePiece(gl?full:lite).then(model=>{
   model.name='bibliotheekstraat:'+id;model.position.set(x,y,z);
   scene.add(model);walls.push({x,z,a,c});
   if(id==='bank'){model.rotation.y=seat.yaw;sittingNode.userData.actor.ready.then(ok=>{sittingNode.visible=ok;});}
  }).catch(error=>console.warn('Straatobject niet geladen:',id,error.message));
 }
 // A little planted edge gives the fountain square a visible back and a clear way in.
 box(12.38,.29,10.06,.32,.58,4.6,'#a58c77',true);
 box(12.38,.615,10.06,.44,.10,4.67,'#cab59c');
 for(let i=0;i<8;i++){
  const z=8.01+i*.57;
  shape(sphere,12.31,.86+(i%3)*.035,z,.26,.35,.37,['#53805c','#648959','#6d905e'][i%3]);
 }
 // The marketplace prototype's real asset joins the playable neighbourhood.
 // No collision is added unless the object visibly loads.
 nativePiece(FOUNTAIN.url).then(model=>{
  model.position.set(FOUNTAIN.x,0,FOUNTAIN.z);
  model.scale.setScalar(FOUNTAIN.scale);
  scene.add(model);
  roundObstacles.push(FOUNTAIN);
 }).catch(error=>console.warn('Pleinfontein niet geladen:',error.message));
 function resize(){camera.aspect=Math.max(1,host.clientWidth)/Math.max(1,host.clientHeight);camera.updateProjectionMatrix();renderer.setSize(host.clientWidth,host.clientHeight);}
 resize();window.addEventListener('resize',resize);
const {x:shopX,z:shopZ,sideWallOffset,postWidth} = SHOP_FRONTAGE;

// Open voorkant naar de straat; de drie muren begrenzen het kraampje.
box(shopX + 1.55, 1.3, shopZ, .22, 2.6, 3.5, brickMat, true);
for (const side of [-1, 1]) {
  box(shopX, 1.3, shopZ + side * sideWallOffset, 3.1, 2.6, .22, brickMat, true);
}
for (const {x,z} of SHOP_FRONTAGE.posts) box(x,1.3,z,postWidth,2.6,postWidth,'#694638',true);
box(shopX - .5, 2.7, shopZ, 2.4, .18, 3.7, '#755b47');
box(shopX - .5, 2.82, shopZ, 2.6, .1, 3.86, '#a65940');
// A working shop rather than an empty stand: shallow counter, sample rack, labelled drawers.
const tillX=shopX-.78;
box(tillX,.46,shopZ,.44,.89,2.52,'#395e50',true);
const woodCanvas=document.createElement('canvas');woodCanvas.width=768;woodCanvas.height=192;
const wc=woodCanvas.getContext('2d');wc.fillStyle='#956b4b';wc.fillRect(0,0,768,192);
for(let i=0;i<115;i++){
 const y=(i*1.637)%192;wc.beginPath();wc.moveTo(0,y);
 for(let x=0;x<=768;x+=9)wc.lineTo(x,y+1.15*Math.sin(x*.021+i*.78)+1.4*Math.cos(x*.004+i));
 wc.strokeStyle=i%4?'#5e422c35':'#f8cb954a';wc.lineWidth=i%5===0?1.6:.62;wc.stroke();
}
const shopWoodMap=new T.CanvasTexture(woodCanvas);shopWoodMap.colorSpace=T.SRGBColorSpace;
const shopWood=new T.MeshStandardMaterial({map:shopWoodMap,roughness:.72});
box(tillX,.93,shopZ,.63,.115,2.76,shopWood);
box(tillX-.32,.91,shopZ,.036,.048,2.65,'#bf9c62');
for(let i=-5;i<=5;i++){
 const z=shopZ+i*.214;
 box(tillX-.228,.49,z,.017,.63,.176,i%2?'#3b5f50':'#416553');
 box(tillX-.249,.69,z,.018,.042,.053,'#be9a59');
}
for(const z of [-1.23,1.23])box(shopX+1.23,1.36,shopZ+z,.27,2.27,.09,'#634931');
for(const [row,y] of [1.01,1.47,1.93,2.35].entries()){
 box(shopX+1.21,y,shopZ,.49,.068,2.55,'#8e6241');
 box(shopX+.96,y,shopZ,.042,.042,2.53,'#bf945d');
 for(let i=0;i<8;i++){
  const z=shopZ-1.10+i*.308,h=.09+(i*3+row)%5*.042,px=shopX+1.13+(i%2)*.083;
  const col=['#cbb98e','#739173','#a86c56','#616e75','#b68f61'][(i+2*row)%5];
  box(px,y+.035+h*.5,z,.215,h,.27,col);
  box(px-.113,y+.064+h*.31,z,.015,.045,.112,'#dfcca0');
 }
}
for(const z of [-.9,.86]){
 box(tillX-.018,1.023,shopZ+z,.29,.085,.29,'#957851');
 box(tillX-.028,1.085,shopZ+z,.245,.039,.253,'#c6a579');
 for(let i=0;i<3;i++)box(tillX-.033,1.106,shopZ+z-.081+i*.078,.229,.016,.009,'#b38960');
}
const shelfNotice=sign('MUREN · RAMEN · DAKEN',shopX+1.01,2.19,shopZ,.96,.16,'#3b5a4d','#ffecbc');
shelfNotice.rotation.y=-Math.PI/2;
box(shopX+.62,2.57,shopZ,1.83,.112,3.38,'#724d34');
for(const z of [-.9,0,.9])box(shopX-.10,2.50,shopZ+z,2.77,.102,.13,'#523c29');
if(gl){
 const bulb=new T.PointLight('#ffdfaa',3.3,4,2);bulb.position.set(shopX-.15,2.40,shopZ);scene.add(bulb);
 // A low, broad-looking fill from the open storefront avoids hard eye-socket stripes.
 const shopFill=new T.PointLight('#fff1dd',1.45,3.8,2);shopFill.position.set(shopX-1.42,1.63,shopZ+.50);scene.add(shopFill);
}


const shopSign = sign('DE BOUWDOOS', shopX - 1.78, 2.34, shopZ, 2.55, .46, '#345549', '#fff0bd');
shopSign.rotation.y = -Math.PI / 2;
const gateSign = sign('MIJN ERF', CITY_PORTAL.x-.48, 2.67, CITY_PORTAL.z, .98, .27, '#3e574b', '#f9e2a2');
gateSign.rotation.y = -Math.PI / 2;
 let vendor=null,erfpoort=null,tramBranch=null;
 if(new URLSearchParams(location.search).get('school')!=='1'){
  tramBranch={...TRAM_BRANCH,object:mountBouwdoosKraam(T,scene,TRAM_BRANCH,{box,sign,webgl:gl})};
  erfpoort=mountErfpoort(T,scene,{...CITY_PORTAL,webgl:gl});
  erfpoort.userData.ready.then(ok=>{host.dataset.erfpoortReady=String(ok);});
  const positionX=shopX-.05;
  vendor=new T.Group();vendor.position.set(positionX,0,shopZ+.06);vendor.rotation.y=-Math.PI/2;scene.add(vendor);
  vendor.userData.actor=mountCharacter(vendor,new T.Group(),'fien-bouwer',{webgl:gl,
   onChange:motion=>{host.dataset.fienMotion=motion;}});
  vendor.userData.actor.ready.then(ok=>{host.dataset.fienReady=String(ok);});
 }
 if(gl)streetWindows.mount();
 street.finish();
 roundObstacles.push({x:-7.05,z:-10.285,basinRadius:.20});
 const como=mountComo(T,scene,box,shape,sign,addGroundSurfaces,npc,gl);
 como.assetsReady.then(a=>{host.dataset.comoModels=a.filter(Boolean).length+'/'+a.length;});
 return {walls,roundObstacles,addressLeaves,canal,como,teacher,thief,vendor,erfpoort,tramBranch,residents,warning,gate,stash,camera,renderer,scene,horizon,focusShadows};
}
