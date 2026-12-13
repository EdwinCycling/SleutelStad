import * as T from './vendor/three.module.min.js';
import {canvasRenderer} from './fallback.js';
import {screens} from './screen-view.js';
export function makeWorld(host){
 const scene=new T.Scene();scene.background=new T.Color('#b6d6dc');scene.fog=new T.Fog('#b6d6dc',29,80);
 const camera=new T.PerspectiveCamera(64,1,.08,140);
 const canvas=document.createElement('canvas'), gl=canvas.getContext('webgl2',{antialias:true});
 let renderer;
 if(gl){renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true});renderer.setPixelRatio(Math.min(1.6,devicePixelRatio));renderer.outputColorSpace=T.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;}
 else renderer=canvasRenderer();
 host.dataset.renderer=gl?'webgl':'canvas';host.appendChild(renderer.domElement);
 scene.add(new T.HemisphereLight('#fff8e9','#839298',2.45));
 const sun=new T.DirectionalLight('#fff0c8',2.32);sun.position.set(-11,20,7);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-22,right:22,top:25,bottom:-29,far:75});sun.shadow.bias=-.00055;scene.add(sun);
 const displayArgs=id=>{const s=screens[id];return [s.x,s.y,s.z,s.w,s.h];};
 const walls=[], materials=new Map(), units=new T.BoxGeometry(1,1,1);
 function mat(color){if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.83}));return materials.get(color);}
 function box(x,y,z,a,b,c,color,solid=false,parent=scene){const o=new T.Mesh(units,typeof color==='string'?mat(color):color);o.position.set(x,y,z);o.scale.set(a,b,c);o.castShadow=b>.12;o.receiveShadow=true;parent.add(o);if(solid)walls.push({x,z,a,c});return o;}
 const cyl=new T.CylinderGeometry(1,1,1,12),sphere=new T.SphereGeometry(1,16,12);
 function shape(geo,x,y,z,a,b,c,color,parent=scene){const o=new T.Mesh(geo,mat(color));o.position.set(x,y,z);o.scale.set(a,b,c);o.castShadow=true;parent.add(o);return o;}
 function sign(text,x,y,z,w,h,bg='#24353a',fg='#fff0d6'){
  const c=document.createElement('canvas');c.width=768;c.height=192;
  const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,768,192);g.strokeStyle='#ffffff45';g.lineWidth=7;g.strokeRect(10,10,748,172);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font='800 61px system-ui';g.fillText(text,384,100,700);
  const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;const p=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture}));p.position.set(x,y,z);scene.add(p);return p;
 }
 box(0,-.12,-6,72,.23,87,'#a8a397');box(0,-.01,-7,7,.035,50,'#677f82');
 for(let z=12;z>-35;z-=2){box(0,.01,z,.085,.014,.77,'#ede2c9');for(const x of [-5,5])box(x,.025,z,2.4,.065,1.96,z%4===0?'#d2bfaa':'#decbb2');}
 for(let z=9;z>-27;z-=6)for(const x of [3.8,-3.8]){
  shape(cyl,x,1.57,z,.065,3.15,.065,'#33474a');box(x,3.14,z,.37,.11,.32,'#f9d99d');box(x,3.24,z,.48,.1,.39,'#34474b');
 }
 function tree(x,z,n){shape(cyl,x,.8,z,.105,1.6,.105,'#735d4d');for(let i=0;i<5;i++){const a=i*2.39+n;shape(sphere,x+Math.cos(a)*.37,1.7+(i%3)*.33,z+Math.sin(a)*.4,.52,.52,.56,['#769159','#84a569','#60875f'][i%3]);}box(x,.12,z,.95,.25,.95,'#8a6e57',true);}
 for(const [x,z,n] of [[4.8,5,0],[-4.7,8,2],[5,-5,4],[-4.8,-11,6],[4.8,-15,2],[-4.9,-25,0],[4.2,-26,1]])tree(x,z,n);
 function facade(x,z,w,d,h,color){
  box(x,h/2,z,w,h,d,color,true);box(x,h+.07,z,w+.22,.19,d+.2,'#d7cabe');
  for(let y=1.65;y<h-.5;y+=1.8)for(let k=-w/2+.63;k<w/2-.2;k+=1.32){box(x+k,y,z+d/2+.02,.86,1.15,.07,'#e1d8c8');box(x+k,y,z+d/2+.065,.72,1.02,.04,'#799798');box(x+k,y,z+d/2+.09,.042,1.02,.025,'#e1d8c8');}
  for(let y=1.65;y<h-.5;y+=1.8)for(let k=-d/2+.8;k<d/2-.16;k+=1.45){const f=x>0?x-w/2:x+w/2;box(f,y,z+k,.08,1.18,.88,'#e1d8c8');box(f+(x>0?-.048:.048),y,z+k,.05,1.02,.71,'#91a7a5');}
 }
 facade(9,3,7,8,6.1,'#b67b67');facade(9,-9,7,10,7.8,'#a38c75');facade(-8,-14,7,8,5.6,'#a67563');facade(-11,9,10,7,6.8,'#a58b73');
 facade(10,-27,9,10,6,'#ca976f');facade(-10,-29,9,8,5.7,'#a59374');
 // Bibliotheek, met een echte opening tussen de twee muren aan voorkant.
 box(-8,.025,-3.5,8,.07,9,'#bb9170');box(-8,1.65,-8,8,3.3,.24,'#ad8674',true);
 box(-12,1.65,-3.5,.25,3.3,9,'#b28872',true);box(-4,1.65,-3.5,.25,3.3,9,'#b28872',true);
 box(-10.5,1.65,1,3,3.3,.28,'#bd8b71',true);box(-5.65,1.65,1,3.3,3.3,.28,'#bd8b71',true);box(-8.1,2.78,1,1.9,1.07,.3,'#bd8b71');box(-8,3.33,-3.5,8.35,.22,9.3,'#e5c4a0');
 sign('BIBLIOTHEEK',-8,2.82,1.18,3.15,.65);sign('PC · OPDRACHT',-8.1,1.93,-6.8,2.2,.43,'#304453');
 for(const x of [-10.45,-5.7]){box(x,1.48,1.16,1.8,1.25,.04,'#e9d8bd');box(x,1.48,1.19,1.65,1.1,.04,'#779da5');box(x,1.48,1.22,.04,1.1,.03,'#e9d8bd');}
 for(const x of [-11.2,-4.8]){
  box(x,1.07,-5,.48,2.05,3,'#7b5946',true);
  for(let y=.4;y<2;y+=.42)for(let j=0;j<13;j++){const h=.16+(j*17%8)*.023;box(x+(x<-8?.27:-.27),y+h/2,-6.3+j*.19,.14,h,.143,['#e7b279','#8ab69b','#a45a55','#f0d7b6','#577b86'][j%5]);}
 }
 const carpet=box(-8,.072,-3.1,3.8,.025,4.7,'#688985');carpet.castShadow=false;
 box(-8.1,.78,-6.3,2.8,.12,1.02,'#7d5645',true);
 for(const x of [-9.3,-6.9]) for(const z of [-6.65,-5.95]) box(x,.39,z,.075,.78,.075,'#424e4b');
 box(-8.1,.87,-6.52,.51,.06,.33,'#2d3e40');box(-8.1,1.03,-6.55,.09,.28,.09,'#2d3e40');box(-8.1,1.26,-6.57,.96,.58,.08,'#253537');
 sign('MISSIE',...displayArgs('pc'),'#377463','#e1ffae');box(-8.1,.85,-6.13,.53,.025,.17,'#d5e0d1');
 box(-8.1,.45,-5.13,.49,.11,.47,'#34595a');box(-8.1,.69,-4.91,.48,.54,.11,'#34595a');
 shape(cyl,-8.1,.24,-5.13,.055,.42,.055,'#384a49');shape(cyl,-8.1,.06,-5.13,.21,.048,.21,'#384a49');
 function npc(x,z,coat,skin,hair){
  const n=new T.Group();scene.add(n);n.position.set(x,0,z);
  shape(sphere,0,1.54,0,.174,.198,.16,skin,n);shape(sphere,0,1.66,-.014,.18,.11,.16,hair,n);box(0,1.15,0,.39,.51,.24,coat,false,n);
  const legs=[-.107,.107].map(v=>box(v,.47,0,.125,.6,.135,'#304047',false,n));for(const v of [-1,1]){box(v*.244,1.14,0,.12,.43,.13,coat,false,n);box(v*.108,.17,.045,.15,.13,.245,'#3f3647',false,n);}
  n.userData.legs=legs;return n;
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
 const brickMat=new T.MeshStandardMaterial({color:'#bd8b71',map:brickTex,roughness:.88});brickMat.userData.fallbackTexture=brickC;
 for(const o of scene.children)if(o.isMesh&&o.material===mat('#bd8b71'))o.material=brickMat;
 for(const x of [-10.5,-5.65]){
  const width=x<-8?3:3.3;
  box(x,.18,1.20,width,.33,.15,'#af9f8a');box(x,2.31,1.17,width,.09,.13,'#c7aa91');
 }
 for(const x of [-10.45,-5.7]){
  box(x,.87,1.27,1.9,.095,.24,'#d9c8ac');box(x,2.12,1.23,1.9,.14,.15,'#d4b28e');
  box(x,1.48,1.233,1.51,.91,.01,'#8ea69f');
  for(const d of [-.47,.45])box(x+d,1.43,1.25,.06,.93,.018,'#d9dcba');
  box(x,1.74,1.254,1.5,.04,.016,'#d9dcba');
  box(x+.23,1.62,1.267,.64,.20,.012,'#b4c4a9');box(x-.22,1.16,1.267,.78,.08,.015,'#c1aa82');
 }
 box(-8.14,2.29,1.2,1.72,.1,.18,'#d9c2a1');
 for(const x of [-8.99,-7.32]){box(x,1.11,1.22,.10,2.2,.12,'#405e55');box(x,.035,1.19,.18,.06,.34,'#c3ab8d');}
 for(let i=0;i<13;i++)for(let j=0;j<4;j++)box(-9.85+j*1.12+(i%2)*.10,.046,1.53+i*.24,1.09,.025,.228,['#c3ad92','#d1b99d','#d5c1a8','#ccb396'][(i*3+j)%4]);
 for(const x of [-10.55,-6.2]){box(x,.28,1.65,.62,.56,.52,'#534f42');for(let i=0;i<6;i++)shape(sphere,x+Math.cos(i*2.39)*.17,.54+i*.035,1.65+Math.sin(i*2.39)*.17,.19,.23,.17,['#6e905e','#849954','#9bad6e'][i%3]);}
 for(const x of [-9.7,-6.6]){box(x,2.20,1.28,.21,.23,.18,'#fcdb9f');box(x,2.34,1.28,.25,.07,.23,'#334943');const light=new T.PointLight('#ffd18c',6,5,2);light.position.set(x,2.13,1.5);scene.add(light);}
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
 const teacher=npc(-10,-2.75,'#6dada0','#a76e55','#413336');
 const thief=npc(1.9,-8,'#c46565','#bb8161','#463840');
 const warning=new T.Mesh(new T.RingGeometry(1.66,1.74,64),new T.MeshBasicMaterial({color:'#ff8274',transparent:true,opacity:.8,side:T.DoubleSide,depthWrite:false}));warning.rotation.x=-Math.PI/2;warning.position.y=.045;scene.add(warning);
 const gate=new T.Group();scene.add(gate);
 const glass=new T.MeshStandardMaterial({color:'#5bd9cf',transparent:true,opacity:.32,roughness:.16,depthWrite:false});
 box(0,1.66,-19,8,3.34,.08,glass,false,gate);
 for(let i=-4;i<=4;i++)box(i,1.65,-19, .035,3.32,.1,'#85dbd4',false,gate);
 for(const x of [-4.18,4.18])box(x,1.74,-19,.3,3.5,.32,'#33595a');
 box(0,3.49,-19,8.65,.24,.31,'#33595a');
 sign('WIJK 02  ·  TRAMREMISE',0,2.64,-18.92,4.25,.58,'#294c51');
 sign('VOLGENDE WIJK',0,2.25,-25,3.5,.56,'#425c51');
 box(0,.12,-27,5,.23,2.5,'#c9a477');for(const x of [-1.6,1.6])box(x,.025,-26,.085,.025,25,'#4e6467');
 box(3.9,.45,-10,1.2,.25,.65,'#84674c');box(3.9,.83,-10.28,1.2,.43,.11,'#84674c');for(const x of [3.45,4.35])box(x,.22,-10,.095,.46,.43,'#3c5151');
 const stash=box(3.85,.94,-10,.33,.2,.26,'#ffb96a');stash.visible=false;
 sign('RADAR  ·  R',3.6,1.6,-4,1.5,.42,'#305661');box(3.6,.72,-4,.15,1.43,.14,'#33555d',true);
 function resize(){camera.aspect=Math.max(1,host.clientWidth)/Math.max(1,host.clientHeight);camera.updateProjectionMatrix();renderer.setSize(host.clientWidth,host.clientHeight);}
 resize();window.addEventListener('resize',resize);
const shopX = 10, shopZ = -16.5;

// Open voorkant naar de straat; de drie muren begrenzen het kraampje.
box(shopX + 1.55, 1.3, shopZ, .22, 2.6, 3.5, brickMat, true);
for (const side of [-1, 1]) {
  box(shopX, 1.3, shopZ + side * 1.55, 3.1, 2.6, .22, brickMat, true);
  box(shopX - 1.43, 1.3, shopZ + side * .82, .18, 2.6, .18, '#694638', true);
}
box(shopX - .5, 2.7, shopZ, 2.4, .18, 3.7, '#755b47');
box(shopX - .5, 2.82, shopZ, 2.6, .1, 3.86, '#a65940');
box(shopX - .55, .95, shopZ, 1.78, .18, 2.4, '#694936');

const shopSign = sign('DE STEENWERF', shopX - 1.78, 2.34, shopZ, 2.9, .54, '#843f2e', '#fff1d7');
shopSign.rotation.y = -Math.PI / 2;
const gateSign = sign('POORT  ·  MIJN BOUWPLAATS', shopX - 1.78, 1.78, shopZ, 2.9, .36, '#3e574b', '#dfffbd');
gateSign.rotation.y = -Math.PI / 2;
 return {walls,teacher,thief,warning,gate,stash,camera,renderer,scene};
}
