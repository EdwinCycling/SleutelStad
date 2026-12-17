import {hoftuinen} from './hoftuinen.js';
import {batchStreet} from './stadsstraat.js';
import {mountBouwdoosKraam} from './bouwdoos-kraam.js';
import {districtBranches} from './bouwdoos-wijken.js';
import {isDutchCanalWater} from './kanaal-industrie.js';
import {mountDutchBanks,mountDutchWater} from './kanaal-dress.js';
import {woonSurface,woonMaterial,woonFinish,mountWoonNature,woonWaterMaterial,woonWindows} from './woonkwaliteit.js';
import {parisRiverBoats} from './paris-dress.js';
import {mountReflectiveWater} from './como-water.js';
import {comoSurfaceTexture} from './como-stone.js';
import {finishRelief} from './como-finishes.js';
import {parisFinish,parisWaterSurface,parisBankFaces,parisMoorings} from './paris-quality.js';
import {planParisSlice,PARIS_EXTENT} from './paris-layout.js';
import {mountParis} from './paris-scene.js';
import {parisBlocks} from './paris-layout.js';
import {PARKLUS_QUEST,parkBlocks} from './parklus-quest.js';
import {mountParkQuest} from './parklus-quest-scene.js';
import {homeBlocks} from './waterlint-homes.js';
import {mountModernHouse} from './modern-house-scene.js';
import {mountParklus} from './parklus-scene.js';
import {mountWaterlint} from './waterlint-scene.js';
import {mountFactory} from './factory-scene.js';
import {GARDEN_STYLES,villageGardenPlants} from './village-gardens.js';
import {canalHouseDesign,GABLE_PROFILES} from './canal-house-kit.js';
import {pathDistance} from './city-side-streets.js';
import {addFindModel} from './city-find-models.js';
import {alleyRevisitRemaining,findStage} from './city-find-alleys.js';
import {advanceShortChase,makePatrol,makeShortChase,npcGroundHeight} from './npc-navigation.js';
import {CITY_LANE} from './city-network.js';
import {plant,plantPatches,animate,prune} from './stadsnatuur.js';
import {CANAL,canalActiveIndexes,canalGetChunk,canalCanWalk,canalQuarterAt} from './canal-layout.js';
import {upFacingSurfaceTriangles} from './neighborhood-transition.js';
import {bouwdoos} from './bouwdoos-manifest.js';
import {mountCharacter} from './city-characters.js';
import {fromPhoneHunt} from './city-phone-hunt.js';
export function mountCanal({T,scene,box,sign,mat,loadModel,gl,brickMat}){
 const active=new Map();
 let signature='',phoneAvailable=false,lastNature=-Infinity;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const parisTextures=new Map(),parisSurfaceMaterials=new Map();
 let seine=null,dutchWater=null;
 function mountSeine(){
  const p=planParisSlice(PARIS_EXTENT.west,PARIS_EXTENT.east),pos=[];
  for(const s of p.surfaces.filter(parisWaterSurface)){
   const edges=s.points.map(([x,z])=>new T.Vector2(x,z));
   for(const [a,b,c] of T.ShapeUtils.triangulateShape(edges,[])){
    const A=edges[a],B=edges[b],C=edges[c],cross=(B.x-A.x)*(C.y-A.y)-(B.y-A.y)*(C.x-A.x);
    for(const k of (cross>0?[a,c,b]:[a,b,c]))pos.push(edges[k].x,0,edges[k].y);
   }
  }
  const geo=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.computeVertexNormals();
  const river=mountReflectiveWater(T,scene,{geometry:geo,y:.019,river:true,nearCamera:camera=>camera.position.x<-120&&camera.position.z<-78});
  river.mesh.userData.reflectiveSeine=true;
  const wallPos=[],wallUV=[];
  for(const [a,b,c,d] of parisBankFaces())for(const [x,y,z] of [a,b,c,a,c,d,c,b,a,d,c,a]){
   wallPos.push(x,y,z);wallUV.push((x-z)*.72,(y+z*.13)*2.1);
  }
  const bankGeo=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(wallPos,3))
   .setAttribute('uv',new T.Float32BufferAttribute(wallUV,2));
  bankGeo.computeVertexNormals();
  const banks=new T.Mesh(bankGeo,parisStone('#958c7a','masonry'));banks.receiveShadow=true;banks.castShadow=false;scene.add(banks);
  const barges=parisRiverBoats(T,scene,box,mat,parisMoorings());
  return {...river,update(time){river.update(time);barges.update(time);},
   dispose(){river.dispose();barges.dispose();scene.remove(banks);bankGeo.dispose();}};

 }
 function parisStone(color,type){
  const key=color+':'+type;
  if(!parisSurfaceMaterials.has(key)){
   if(!parisTextures.has(type))parisTextures.set(type,comoSurfaceTexture(T,type,finishRelief));
   const {map,bump}=parisTextures.get(type),m=mat(color).clone();
   m.setValues({map,bumpMap:bump,bumpScale:type==='porfier'?.025:.014,roughness:.89});
   parisSurfaceMaterials.set(key,m);
  }
  return parisSurfaceMaterials.get(key);
 }
 const streets=['LINDENGRACHT','KLINKERKADE','HOFKADE','OUDE SINGEL','WERFGRACHT'];
 function put(index){
  const area=canalGetChunk(index),group=new T.Group(),owned=[];
  const district={area,group,owned,obstacles:[],resident:null,houseLeaves:new Map()};active.set(index,district);scene.add(group);
  const surfaceGroups=new Map();
  for(const s of area.surfaces){
   if(gl&&(parisWaterSurface(s)||isDutchCanalWater(s)))continue;
   const finish=gl?(s.paris?parisFinish(s.kind):woonSurface(s,index)??(s.layer<=5?{kade:'flagstone',klinker:'straatsteen',band:'flagstone',brug:'wood'}[s.kind]:null)):null;
   const water=gl&&((s.waterlint&&s.kind==='gracht')||(s.park&&s.kind==='parkwater'));
   const key=s.color+':'+s.layer+':'+(finish??'')+':'+(water?'water':s.paris?'paris':'local');
   if(!surfaceGroups.has(key))surfaceGroups.set(key,{...s,finish,water,faces:[],pos:[]});
   const batch=surfaceGroups.get(key);
   batch.faces.push(s.points.map(([x,z])=>[x,s.y,z]));
   if(s.park||s.paris){
    const triangles=T.ShapeUtils.triangulateShape(s.points.map(([x,z])=>new T.Vector2(x,z)),[]);
    for(const [a,b,c] of triangles){
     const p=s.points,ax=p[b][0]-p[a][0],az=p[b][1]-p[a][1],bx=p[c][0]-p[a][0],bz=p[c][1]-p[a][1];
     for(const i of (az*bx-ax*bz>0?[a,b,c]:[a,c,b]))batch.pos.push(p[i][0],s.y,p[i][1]);
    }
   }else batch.pos.push(...upFacingSurfaceTriangles(s.points,s.y));
  }
  for(const {color,layer,finish,water,paris,faces,pos} of surfaceGroups.values()){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();
   if(finish){const uv=[];for(let i=0;i<pos.length;i+=3)uv.push(pos[i]*.86,pos[i+2]*.86);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));}
   const m=water?woonWaterMaterial(T,mat,color):finish?(paris?parisStone(color,finish):woonMaterial(T,mat,color,finish)):mat(color);
   const surface=new T.Mesh(g,m);surface.receiveShadow=true;surface.userData.groundFaces=faces;surface.userData.groundOrder=-99+layer*.1;group.add(surface);owned.push(g);
  }
  const b=(x,y,z,a,h,c,color)=>box(x,y,z,a,h,c,color,false,group);
  district.dutch=mountDutchBanks(area,{T,group,owned,mat,box,gl});
  if(area.factory)district.factory=mountFactory(area.factory,{T,group,owned,box,sign,loadModel,gl,brickMat,mat});
  if(area.waterlint)district.waterlint=mountWaterlint(area.waterlint,{T,group,owned,box,sign,loadModel,gl,mat,obstacles:district.obstacles,reduced});
  if(area.parklus){
   district.parklus=mountParklus(area.parklus,{T,group,owned,box,mat,sign,loadModel,gl,obstacles:district.obstacles,reduced});
   district.parkThings=PARKLUS_QUEST.filter(o=>o.x<=area.spine[0][0]&&o.x>area.spine.at(-1)[0]);
   district.parkQuest=mountParkQuest(district.parkThings,{T,group,owned,box,mat,sign,obstacles:district.obstacles});
  }
  if(area.paris)district.paris=mountParis(area.paris,{T,group,owned,box,mat,sign,loadModel,gl,obstacles:district.obstacles});
  const {quarter:q,spine}=area, xLo=spine.at(-1)[0],xHi=spine[0][0];
  const adventure=area.network.find(street=>street.station),alley=area.network.find(street=>street.mission);
  const zLo=q.z-q.depth-6.7,zHi=Math.max(Math.max(...spine.map(p=>p[1]))+10, alley?Math.max(...alley.points.map(p=>p[1]))+5:-Infinity,area.factory?area.factory.back+2:-Infinity,area.waterlint?.extent[3]??-Infinity,...(area.parklus?.surfaces??[]).map(s=>Math.max(...s.points.map(p=>p[1]))+1.5));
  if(area.network.length){
   const laneZ=Math.min(...area.network.flatMap(l=>l.points.map(p=>p[1])))-(index>=3?44:4.5);
   b((xLo+xHi)/2,-.11,(laneZ+zLo+.5)/2,xHi-xLo,.20,zLo+.5-laneZ,'#8e9b75').castShadow=false;
  }
  b((xLo+xHi)/2,-.088,(zLo+zHi)/2,xHi-xLo,.176,zHi-zLo,'#b3a896').castShadow=false;

  for(const bridge of area.bridges){
   const {x,z,half,length}=bridge;
   for(const side of [-1,1]){
    const px=x+side*(half+.024);
    for(const offset of [-2.83,-1.58,-.50,.50,1.58,2.83]){
     b(px,.36,z+offset,.062,.61,.082,'#435c56');
     if(gl){b(px,.707,z+offset,.09,.049,.10,'#667470');b(px,.109,z+offset,.112,.053,.131,'#8c8170');}
    }
    b(px,.76,z,.069,.075,length-.59,'#435c56');b(px,.34,z,.048,.045,length-.59,'#596f64');
   }
   for(let p=-2.84;p<=2.84;p+=.248)b(x,.071,z+p,2*half-.13,.008,.021,'#8e7862').castShadow=false;
  }
  const backWindows=woonWindows(T,group,owned,mat);
  for(const p of area.parcels){
   if(p.architecture==='modern'){
    const home=area.waterlint?.homes.find(h=>h.id===p.id);
    const leaf=mountModernHouse(p,{T,group,owned,box,mat,gl,home});
    if(leaf)district.houseLeaves.set(p.id,leaf);
    continue;
   }
   const design=canalHouseDesign(p,index);
   const facade=design?.brick??['#b4785e','#bfa187','#b18b67','#b1a38b','#a67b71'][p.facade];
   const width=p.parcelWidth??(index===0?2.40:2.40+((p.facade+p.roof)%2)*.38),depth=p.parcelDepth??(2.82+p.roof*.16);
   const floors=Math.min(p.floors,2),height=3.2*floors;
   const facadeRecess=(design?.kind||design?.row) ? .38 : 0;
   // Leave the actual window and door recess visible in front of this solid shell.
   const shell=b(p.x,height/2,p.z-p.facing*(facadeRecess?facadeRecess/2:index===0?.14:0),
    width,height,depth-(facadeRecess|| (index===0?.18:0)),facade);
   const polish=gl&&(p.parkHouse||index<3||design?.row);
   if(polish)woonFinish(T,mat,shell,facade,'baksteen');
   const cap=b(p.x,height+.12,p.z,width+.16,.24,depth+.2,'#888071');
   const front=p.z+p.facing*(depth/2+.065);
   const detailedFacade=index===0||Boolean(design?.kind)||p.street==='woonstraat'||p.street==='zijhof'||(adventure&&p.facing===-1);
   const mainDetail=gl&&!p.parkHouse&&p.street!=='zijhof'&&(!design?.kind||index===0);
   if(design?.kind){
    const points=GABLE_PROFILES[design.kind].map(([x,y])=>[x*width,y*design.rise]);
    const shape=new T.Shape();
    shape.moveTo(points[0][0],-.08);
    for(const [x,y] of points)shape.lineTo(x,y);
    shape.lineTo(points.at(-1)[0],-.08);shape.closePath();
    const geometry=new T.ExtrudeGeometry(shape,{depth:.19,bevelEnabled:false,steps:1});
    const gable=new T.Mesh(geometry,polish?woonMaterial(T,mat,facade,'baksteen'):mat(facade));owned.push(geometry);
    gable.position.set(p.x,height,front-p.facing*.02);
    gable.rotation.y=p.facing===1?0:Math.PI;
    gable.castShadow=true;gable.receiveShadow=true;gable.userData.renderRealGeometry=true;group.add(gable);
    for(let i=1;i<points.length;i++){
     const [a,y]=points[i-1],[c,h]=points[i],tail=Math.hypot(c-a,h-y);
     const stone=b(p.x+(a+c)/2,height+(y+h)/2,front+p.facing*.10,tail+.024,.06,.24,design.trim);
     stone.rotation.z=Math.atan2(h-y,c-a);
    }
    if(polish){
     for(const a of [-1,1]){
      const x=p.x+a*width*.35,z=front+p.facing*.084;
      b(x,height-.38,z,.155,.046,.039,'#58554a');b(x,height-.38,z,.043,.19,.037,'#58554a');
     }
     const plinth=b(p.x,.17,front+p.facing*.034,width*.985,.33,.13,'#796f60');
     woonFinish(T,mat,plinth,'#796f60','flagstone');
    }
    if(design.kind!=='lijstgevel'){
     const at=front+p.facing*.205;
     b(p.x,height+.55,at,.35,.47,.06,design.trim);
     b(p.x,height+.56,at+p.facing*.041,.24,.34,.026,'#476260');
     b(p.x,height+.56,at+p.facing*.062,.025,.34,.022,'#c7b3a0');
     b(p.x,height+design.rise-.20,at,.10,.10,.28,'#4e493e');
    }else b(p.x,height+.08,front+p.facing*.12,width+.06,.12,.27,design.trim);
   }
   if(design?.row){
    b(p.x,.08,front+p.facing*.27,width-.13,.15,.57,design.sill);
    b(p.x-width/2+.032,height/2,front+p.facing*.13,.045,height,.12,design.sill);
    const gutter=b(p.x,height+.06,front+p.facing*.19,width,.075,.09,'#484f4c');
    gutter.castShadow=false;
    const pipe=b(p.x+width*.43,height/2,front+p.facing*.21,.066,height,.066,'#555855');
    pipe.castShadow=false;
   }
   if(polish){
    const side=p.houseSlot%2===0?1:-1;
    const pipeX=p.x+side*width*.448, pipeZ=front+p.facing*.10;
    b(pipeX,height*.47,pipeZ,.048,height*.92,.047,'#62645f').castShadow=false;
    for(let i=1;i<=floors;i++)b(pipeX,i*1.52,pipeZ,.080,.045,.080,'#4e5854').castShadow=false;
    b(p.x,height-.08,front,width+.04,.101,.15,design?.trim??'#b4a08a').castShadow=false;
   }
   if(polish&&(p.parkHouse||design?.kind||design?.row)&&!(adventure&&p.facing===-1)){
    const row=(p.houseSlot??0)+(index%5);
    const palette={trim:design?.trim??'#b4a08b',frame:row%3===0?'#556c5d':'#d6cab2',glass:row%4===0?'#6c827f':'#708b88',linen:row%2?'#bfb39b':'#9eab9a'};
    for(let n=0;n<floors;n++){
     const y=1.64+n*3.2;
     for(const side of [-1,1]){
      backWindows.windowAt(p.x+side*width*.237,y,p.z-p.facing*(depth*.5+.013),p.facing===1?Math.PI:0,width*.259,1.02,palette);
      if(area.parcels.some(other=>other!==p&&Math.sign(other.x-p.x)===side&&Math.abs(other.x-p.x)<width*.5+1.79&&Math.abs(other.z-p.z)<depth*.6+1.08))continue;
      if(row%4!==1||n>0)backWindows.windowAt(p.x+side*(width*.5+.012),y,p.z+(row%2?.32:-.32),side*Math.PI/2,.56,.95,palette);
     }
    }
   }
   if(p.street==='zijhof'){
    const threshold=b(p.x,.075,front+.18,1.58,.15,.39,'#9b8c76');
    threshold.castShadow=false;
    for(const side of [-1,1]){
     const edge=p.x+side*width/2;
     for(let level=0;level<floors;level++){
      const wy=1.79+level*3.2;
      for(const wz of [p.z-.63,p.z+.63]){
       b(edge+side*.012,wy,wz,.055,.83,.57,'#d4c3a9');
       b(edge+side*.046,wy+.025,wz,.025,.66,.42,'#607e7c');
       b(edge+side*.066,wy+.025,wz,.022,.66,.035,'#c7bca9');
      }
     }
    }
   }
   if(detailedFacade||design?.kind){
    const type=design?.roof??(p.roof===1?'mansarde':'dakpannen'), roof=bouwdoos.modules[type];
    loadModel('bouwdoos/'+(mainDetail?roof.glb:roof.lite)).then(child=>{
     if(active.get(index)!==district)return;
     child.position.set(p.x,height,p.z-(design?.kind?p.facing*.09:0));child.scale.x=width/2.4;child.scale.z=(depth+.20)/5.232;
     if(design?.kind)child.scale.y=type==='platdak'?.38:.70;
     group.add(child);cap.visible=false;
    }).catch(()=>{});
   }
   if(adventure&&p.facing===-1){
    const timber=front>p.z?'#846f5c':'#65574c',back=p.z+depth/2+.03;
    b(p.x,.48,back,width*.79,.09,.07,timber);
    for(let n=0;n<floors;n++)for(const dx of [-.50,.50]){
     const y=1.65+n*3.2;
     b(p.x+dx,y,back,.56,.91,.095,'#d4c3a9');
     b(p.x+dx,y+.016,back+.053,.43,.75,.029,'#697e78');
     b(p.x+dx,y+.016,back+.073,.027,.75,.013,'#c7bca9');
     b(p.x+dx,y-.49,back+.04,.62,.06,.19,'#9e8d76');
    }
   }
   for(let n=0;n<floors;n++){
    const type=design?.row?2:p.door%3, id=n?(type===1?'balkon':'boven'):(type===0?'raam':type===1?'pui':'deur'),model=bouwdoos.modules[id];
    const y=n*3.2, fallback=[];
    if(detailedFacade)b(p.x,y+1.60,front-p.facing*(facadeRecess ? .39 : .12),1.52,1.62,.038,'#2e4d4d');
    for(const dx of [-.54,.54]){
     fallback.push(b(p.x+dx,y+1.63,front,.65,1.15,.095,'#d7c8b1'));
     fallback.push(b(p.x+dx,y+1.65,front+p.facing*.06,.53,.98,.061,p.roof%2?'#8a9a91':'#7b8e86'));
    }
    if(detailedFacade)loadModel('bouwdoos/'+(mainDetail?model.glb:model.lite)).then(child=>{
     if(active.get(index)!==district)return;
     child.position.set(p.x,y,front);child.rotation.y=p.facing===1?0:Math.PI;child.scale.x=width/2.4;
     if(design?.row&&n===0)child.traverse(part=>{
      if(part.isMesh&&/^Lak(?:\b|_)/i.test(part.material?.name??'')&&part.material?.color){
       part.material=part.material.clone();part.material.color.set(design.door);owned.push(part.material);
      }
     });
     group.add(child);
     for(const mesh of fallback)mesh.visible=false;
    }).catch(()=>{});
   }
  }
  backWindows.mount();
  if(area.network.length){
   // The lane runs behind the townhouses. Keep signposts outside the walking ribbon.
   const [sx,sz]=area.network[0].points[0];
   const xx=sx+.96,zz=sz-.52;
   const laneSign=sign(CITY_LANE,xx,1.35,zz,1.12,.28,'#36574b');group.add(laneSign);
   owned.push(laneSign.geometry,laneSign.material,laneSign.material.map);
   b(xx,.62,zz-.025,.065,1.25,.065,'#52645a');
   district.obstacles.push({x:xx,z:zz-.025,radius:.085});
  }
  const sideStreet=area.network.find(street=>street.kind==='zijhof');
  if(sideStreet){
   const [x,z]=sideStreet.points[Math.floor(sideStreet.points.length*.42)];
   const zz=z-1.6;
   const laneSign=sign(sideStreet.name,x,1.28,zz,1.32,.25,'#35594c');
   group.add(laneSign);owned.push(laneSign.geometry,laneSign.material,laneSign.material.map);
   b(x,.59,zz,.059,1.17,.059,'#52645a');
   district.obstacles.push({x,z:zz,radius:.075});
  }
  if(adventure){
   const {station,patrol}=adventure,{x,z}=station;
   const palette=['#3c655b','#385571','#946235','#7b4e5e','#526638'],color=palette[index%palette.length];
   // Shorter, differently shaped devices, with their fronts toward the walking ribbon.
   const kind=index%5, nameplate=sign(station.label,x,kind===3?1.50:1.26,z-.18,1.14,.28,color);
   nameplate.rotation.y=Math.PI;group.add(nameplate);owned.push(nameplate.geometry,nameplate.material,nameplate.material.map);
   b(x,.60,z,.15,1.02,.18,'#5b635b');
   b(x,kind===3?.79:1.03,z,kind===3?1.16:.76,kind===3?.73:.29,.27,color);
   if(kind===3)b(x,1.69,z,1.40,.12,.55,'#ac7658');
   if(kind===1||kind===4)b(x-.42,.56,z,.065,1.03,.095,'#77765a');
   const [ex,ez]=adventure.points[0],signX=ex-adventure.width-.26,signZ=ez+.86;
   const plaque=sign(adventure.name,signX,1.58,signZ,1.35,.20,'#32564e');
   plaque.rotation.y=Math.PI;group.add(plaque);owned.push(plaque.geometry,plaque.material,plaque.material.map);
   b(signX,.75,signZ+.02,.05,1.50,.051,'#586759');
   district.obstacles.push({x:signX,z:signZ+.02,radius:.075});
   const leaf=new T.IcosahedronGeometry(1,1);owned.push(leaf);
   for(const [n,dx] of [-7,-2.8,3.8,7.4].entries()){
    const tz=z+2.5+(n%2)*1.12,tx=x+dx;
    if(tx<xLo+1.15||tx>xHi-1.15||(alley&&pathDistance(tx,tz,alley.points)<alley.width+1.0))continue;
    b(tx,.035,tz,1.86,.075,1.38,index%2?'#899467':'#858e64').castShadow=false;
    const trunk=b(tx,.65,tz,.125,1.30,.135,'#715745');trunk.rotation.z=(n-1.5)*.045;
    for(let k=0;k<4;k++){
     const tone=['#6c8c62','#8b9b6b','#526f53','#77956a'][(index+n+k)%4];
     const crown=new T.Mesh(leaf,mat(tone));crown.position.set(tx+Math.sin(k*2.39+n)*.25,1.45+k*.22,tz+Math.cos(k*2.39+n)*.32);
     crown.scale.set(.73+(n%3)*.10,.64,.65);crown.castShadow=true;group.add(crown);
    }
   }
   district.station=station;
   district.obstacles.push({x,z,radius:kind===3?.43:.23});
   // The public-space kit doubles as street dressing; keep props well off the walkable strip.
   for(const [offset,id] of [[-4.9,index%2?'plantenbak':'bank'],[4.9,index%3?'lantaarn':'plantenbak']]){
    if(alley&&pathDistance(x+offset,z+1.9,alley.points)<alley.width+.95)continue;
    const item=bouwdoos.modules[id];
    loadModel('bouwdoos/'+(gl&&index===0?item.glb:item.lite)).then(model=>{
     if(active.get(index)!==district)return;
     model.position.set(x+offset,.01,z+1.9);model.rotation.y=Math.PI;group.add(model);
    }).catch(()=>{});
   }
   if(patrol){
    const node=new T.Group(),proxy=new T.Group();node.name=patrol.id;node.add(proxy);group.add(node);
    const part=(x,y,z,a,h,c,color)=>box(x,y,z,a,h,c,color,false,proxy);
    part(0,1.06,0,.39,.61,.26,'#4d5267');part(0,1.54,0,.29,.30,.30,'#675d6f');
    for(const x of [-.11,.11])part(x,.40,0,.16,.80,.19,'#40505d');
    const [u,v]=patrol.waypoints[0];node.position.set(u,.086,v);
    district.thief={id:patrol.id,node,chase:makeShortChase(),actor:mountCharacter(node,proxy,'zakkenroller',{webgl:gl}),course:makePatrol(patrol.waypoints,patrol.speed)};
   }
  }
  if(alley){
   const {find,drops,mission}=alley,color=['#4f6b70','#7c5666','#606d50','#8b654b','#55677d'][index%5];
   const parent=new T.Group();parent.position.set(find.x,.43,find.z);group.add(parent);
   addFindModel(mission.type,{T,parent,box,mat,owned});district.alley={route:alley,item:parent};
   b(find.x,.222,find.z,.44,.38,.40,'#8e8273');
   b(find.x,.423,find.z,.56,.035,.48,'#d4c09c');
   for(const drop of drops){
    b(drop.x,.42,drop.z,.11,.73,.11,'#645a4d');
    b(drop.x,.79,drop.z,.67,.085,.38,'#aa8c68');
    const board=sign(drop.label,drop.x,1.14,drop.z-.13,1.15,.23,color);
    board.rotation.y=Math.PI;group.add(board);owned.push(board.geometry,board.material,board.material.map);
    district.obstacles.push({x:drop.x,z:drop.z,radius:.20});
   }
   district.obstacles.push({x:find.x,z:find.z,radius:.21});
   const mid=alley.points[Math.floor(alley.points.length*.5)];
   const board=sign(alley.name,mid[0],1.66,mid[1]+alley.width+.54,1.12,.19,'#405961');
   board.rotation.y=Math.PI;group.add(board);owned.push(board.geometry,board.material,board.material.map);
   // Garden walls open onto both existing lanes; set back behind the three action pockets.
   for(const dx of [-3.1,3.1]){
    const z=find.z+1.12,x=find.x+dx;
    if(x>xLo+1.7&&x<xHi-1.7){
     b(x,.38,z,2.4,.76,.19,'#ab8c73');b(x,.79,z,2.48,.105,.27,'#c9b297');
     for(const a of [-1.22,1.22])b(x+a,.49,z,.24,.98,.30,'#a18d76');
    }
   }
  }
  // The sheltered side has a tree-lined backdrop, rather than a gap into bare horizon.
  if(index===0){
   const trees=[];
   const foliage=new T.SphereGeometry(1,12,8);owned.push(foliage);
   for(const i of [4,8,12,17,21,24]){
    const [x,rawZ]=area.spine[i],z=rawZ-10.0;
    if(q.routes.some(line=>line.some(([u,v])=>Math.hypot(u-x,v-z)<2.05))||Math.abs(x-q.x)<q.radius+.65)continue;
    if(gl){
     const at=group.userData.garden?.length??0;
     plantPatches(group,[{id:'linde',x,z,y:.04,s:1.1,angle:i*.7,seed:i*119}],gl);
     trees.push({x,z,scale:i%3===0?.71:.83,angle:i*.7,asset:i%4===0?'plataan-herfst':'plataan',proxy:group.userData.garden?.[at]});
     continue;
    }
    b(x,.91,z,.16,1.83,.16,'#685341');
    for(let n=0;n<5;n++){
     const tree=new T.Mesh(foliage,mat(['#789264','#578067','#84a371'][n%3]));
     tree.position.set(x+Math.sin(n*2.39)*.42,2.1+(n%3)*.31,z+Math.cos(n*2.39)*.43);
     tree.scale.set(.73,.80,.69);tree.castShadow=true;group.add(tree);
    }
   }
   district.lindengracht=mountWoonNature(group,trees,{T,loadModel,gl,reduced});
  }
  const {x,z}=area.plaza,names=streets[index%streets.length];
  const streetSign=sign(names,x,1.76,z-1.42,1.82,.38,'#3e5a56');group.add(streetSign);owned.push(streetSign.geometry,streetSign.material,streetSign.material.map);
  b(x,.82,z-1.49,.075,1.65,.075,'#516963');
  const fixtures=area.quay?.props??(index%2===0?[['bank',.95,.32,.62],['plantenbak',-1.1,.20,.67]].map(([id,dx,dz,radius])=>{
   const a=bouwdoos.modules[id];
   return {id,x:x+dx,y:.053,z:z+dz,radius,yaw:0,main:'bouwdoos/'+a.glb,lite:'bouwdoos/'+a.lite};
  }):[]);
  for(const p of fixtures){
   loadModel(gl&&index===0?p.main:p.lite).then(model=>{
    if(active.get(index)!==district)return;
    model.position.set(p.x,p.y,p.z);model.rotation.y=p.yaw;
    group.add(model);district.obstacles.push(p);
    const resident=area.quay?.resident;
    if(resident?.seat!==p)return;
    const node=new T.Group(),proxy=new T.Group();node.add(proxy);
    node.position.copy(model.position);node.rotation.copy(model.rotation);node.visible=false;group.add(node);
    const actor=mountCharacter(node,proxy,'buurtbewoner',{webgl:gl});
    node.userData.actor=actor;district.resident={...resident,node,seated:true};
    actor.ready.then(ok=>{
     if(ok&&active.get(index)===district){actor.recolor(resident.palette);node.visible=true;}
    });
   }).catch(error=>console.warn('Kadeobject niet geladen:',p.id,error.message));
  }
  if(area.quay){
   for(const dx of [-1.76,1.69]){
    b(x+dx,.012,z+3.1,3.2,.056,1.73,index===0?'#687b55':'#7b7656').castShadow=false;
    b(x+dx,.038,z+2.23,3.2,.07,.07,'#817768').castShadow=false;
   }
   plant(group,{kind:'kaai',n:index,x,z},gl);
  }else if(index>=3){
   const [,zBack]=area.network.find(street=>street.kind==='woonstraat').points[3];
   plant(group,{kind:'woonstraat',n:index,x:(xLo+xHi)/2,z:zBack},gl);
  }
  for(const plot of area.gardens){
   const {x,z,width,depth,kind}=plot,style=GARDEN_STYLES[plot.style],shared=kind==='buurttuin';
   const turf=b(x,.024,z,width,.049,depth,style.ground);turf.castShadow=false;
   if(gl&&index===0)woonFinish(T,mat,turf,style.ground,'ground');
   const bed=b(x+(shared?.18:0),.081,z,shared?width-.52:width-.11,.068,depth-.12,style.soil);bed.castShadow=false;
   const curb=(u,v,a,c)=>{const edge=b(u,.075,v,a,.087,c,style.edge);edge.castShadow=false;};
   for(const side of [-1,1]){
    curb(x+side*(width/2-.039),z,.077,depth);
    curb(x,z+side*(depth/2-.038),width,.075);
   }
   if(shared){
    // Worn stepping stones and a low rural fence, not a barrier on the pavement.
    for(let i=0;i<4;i++){const stone=b(x-width*.28+.034*(i%2),.061,z+(i-1.5)*.37,.37,.034,.26,i%2?'#b8aa93':'#a79a83');stone.rotation.y=(i-1.5)*.06;stone.castShadow=false;}
    const back=z-depth/2+.12,wood='#857159';
    for(const side of [-1,1])b(x+side*(width/2-.12),.32,back,.086,.63,.084,wood);
    for(const y of [.23,.43])b(x,y,back,width-.19,.063,.049,'#a39175');
   }
  }
  plantPatches(group,area.gardens.flatMap(villageGardenPlants),gl);
  const accent=q.kind==='hof'?'#6c5947':q.kind==='markt'?'#754d41':'#506451';
  for(const [k,[a,z0]] of q.entries.entries()){
   const xx=a+(k===0?.94:-.94),zz=z0-.65;
   const way=sign(q.name.toUpperCase(),xx,1.52,zz+.05,1.24,.31,accent);
   group.add(way);owned.push(way.geometry,way.material,way.material.map);
   b(xx,.65,zz,.07,1.30,.07,'#52645a');
  }
  for(const object of q.objects){
   loadModel(gl&&index===0?object.main:object.lite).then(model=>{
    if(active.get(index)!==district)return;
    model.name='wijk:'+index+':'+object.id;
    model.position.set(object.x,.065,object.z);model.rotation.y=object.yaw;
    if(object.scale)model.scale.setScalar(object.scale);
    group.add(model);district.obstacles.push(object);
    if(index===0&&object.id==='bank'){
     const at=fromPhoneHunt().phone;
     const phone=new T.Group();phone.name='gevonden-telefoon';phone.position.set(at.x,at.y,at.z);
     phone.rotation.y=at.yaw+.17;
     box(0,.012,0,.105,.029,.177,'#313b41',false,phone);
     box(0,.028,-.004,.088,.006,.149,'#78c4bf',false,phone);
     box(0,.031,-.052,.064,.003,.021,'#d7f0da',false,phone);
     box(0,.031,.011,.061,.003,.078,'#3e806e',false,phone);
     phone.visible=phoneAvailable;group.add(phone);district.phone=phone;
    }

   }).catch(error=>console.warn('Wijkobject niet geladen:',object.id,error.message));
  }
  // An enclosed, inhabited-looking edge, built from catalogued 2.4 m bays.
  // Choosing a varied street front doesn't change the walkable layout.
  const row=q.kind==='hof'?['raam','deur','raam']:q.kind==='markt'?['pui','raam','pui']:['raam','raam','deur'];
  const roofId=q.kind==='markt'?'mansarde':q.kind==='tuin'?'platdak':'dakpannen';
  const fj=q.z-q.depth-1.18;
  const hofglas=woonWindows(T,group,owned,mat);
  for(let i=0;i<(index<3?row.length:0);i++){
   const fx=q.x+(i-1)*2.4,upper=q.kind!=='tuin'&&(i!==2||q.kind==='markt');
   const h=upper?6.4:3.2;
   const shell=['#af7661','#ae856b','#c39582'][i];
   // No overlapping front plane: Canvas depth-sorts imported faces individually.
   for(const side of [-1,1]){
    if(side<0&&i!==0)continue;
    if(side>0&&i!==row.length-1&&!(q.kind==='hof'&&i===1))continue;
    const xx=fx+side*1.15,sideWall=b(xx,h/2,fj-1.94,.10,h,3.54,shell);
    if(gl)woonFinish(T,mat,sideWall,shell,'baksteen');
    const bottom=i===1?3.2:0;
    for(let y=bottom+1.57;y<h;y+=3.20)for(const dz of [-.79,.79]){
     if(gl)hofglas.windowAt(xx+side*.065,y,fj-1.931+dz,side*Math.PI/2,.787,1.217,{trim:'#cdbea3',frame:'#e5d7bc',glass:'#526c6e',linen:dz>0?'#b4bba7':'#c9b297'});
     else {b(xx+side*.055,y,fj-1.931+dz,.078,1.27,.862,'#d1c4ac');b(xx+side*.106,y,fj-1.931+dz,.043,1.128,.72,'#617774');}
    }
    b(xx+side*.071,h-.12,fj-1.941,.131,.096,3.59,'#988e78');
    b(xx+side*.079,(bottom+h)/2,fj-3.51,.082,h-bottom,.082,'#465957');
   }
   const wall=b(fx,h/2,fj-3.68,2.40,h,.10,shell);
   if(gl)woonFinish(T,mat,wall,shell,'baksteen');
   const rear=fj-3.73,at=group.children.length;
   const frame=['#325549','#46586b','#86513f'][(i+index)%3],trim='#d6c4a4';
   const panel=(dx,y,depth,w,hh,d,col)=>b(fx+dx,y,rear-depth,w,hh,d,col);
   panel(0,.128,.024,2.40,.256,.074,'#726958');
   panel(0,h-.084,.042,2.401,.128,.168,'#54655f');
   panel(-1.11,h*.5,.052,.061,h,.069,'#56615a');
   panel(-.493,1.07,.038,1.025,2.14,.092,trim);
   panel(-.493,1.021,.098,.872,2.042,.051,frame);
   panel(-.493,1.632,.136,.683,.506,.034,'#70898a');
   panel(-.493,1.632,.162,.036,.539,.027,frame);
   panel(-.174,.985,.163,.123,.04,.071,'#c59b5c');
   panel(-.493,.067,.133,1.095,.129,.315,'#928476');
   panel(.524,1.517,.043,.944,1.188,.112,trim);
   panel(.524,1.517,.112,.804,1.039,.042,i===1?'#a68258':'#536e71');
   panel(.524,1.517,.154,.042,1.064,.051,trim);
   panel(.524,1.737,.155,.825,.041,.051,trim);
   panel(.524,.898,.115,1.014,.076,.235,'#94826b');
   if(upper){
    for(const dx of [-.50,.50]){
     panel(dx,4.67,.044,.817,1.32,.103,trim);panel(dx,4.67,.107,.70,1.20,.045,'#49686c');
     panel(dx-.174,4.66,.144,.172,1.126,.036,i%2?'#aab4a3':'#c7ae88');
     panel(dx,4.85,.166,.73,.045,.042,trim);
    }
   }
   panel(.043,2.498,.136,.106,.109,.272,frame);panel(.043,2.399,.242,.157,.18,.158,'#ffda98');panel(.043,2.515,.242,.23,.062,.216,frame);
   if(gl)batchStreet(T,group,at,owned);
   plantPatches(group,[{x:fx+.571,y:.024,z:rear-.234,s:.61,id:['salie','margriet','gras'][(i+index)%3],angle:0,seed:331+index*111+i}],gl);
   if(i===1){
    const path=area.network.find(n=>n.kind==='hofpad');
    if(path){
     const tag=sign(path.name.toUpperCase(),fx-.48,2.33,rear-.091,.91,.205,frame);
     tag.rotation.y=Math.PI;tag.userData.projectSign=frame;group.add(tag);owned.push(tag.geometry,tag.material,tag.material.map);
    }
   }
   const roofProxy=b(fx,h+.07,fj-1.84,2.45,.15,3.84,'#877768');
   const slots=[[row[i],0,fj],[roofId,h,fj-1.80]];
   if(upper)slots.push([i%2?'balkon':'boven',3.2,fj]);
   for(const [id,y,z] of slots){
    const m=bouwdoos.modules[id];
    const proxy=id!==roofId?b(fx,y+1.60,fj-.21,2.39,3.2,.12,shell):roofProxy;
    loadModel('bouwdoos/'+(gl&&index===0?m.glb:m.lite)).then(model=>{
     if(active.get(index)!==district)return;
     model.position.set(fx,y,z);
     if(id===roofId)model.scale.z=.75;
     proxy.visible=false;group.add(model);
    }).catch(error=>console.warn('Hofgevel niet geladen:',id,error.message));
   }
  }
  if(index===0){
   // Modest rear houses close the long sightline without narrowing either steeg.
   for(const [dx,dz,w,h,c] of [[-7.9,-2.7,3.8,5.3,'#9b826f'],[-11.8,-1.7,3.3,4.6,'#ac8a75'],[7.1,-3.3,3.6,4.9,'#b19178']]){
    const rearHouse=b(q.x+dx,h/2,q.z+dz,w,h,4.2,c);
    if(gl)woonFinish(T,mat,rearHouse,c,'baksteen');
    if(gl)for(let j=0;j<2;j++)for(const s of [-1,1]){
     const p={trim:'#d3c3a8',frame:'#d9d0ba',glass:'#566e70',linen:'#bdb39c'};
     hofglas.windowAt(q.x+dx+s*.77,1.39+j*1.84,q.z+dz-2.114,Math.PI,.77,1.04,p);
     hofglas.windowAt(q.x+dx+s*(w/2+.021),1.43+j*1.84,q.z+dz-.185,s*Math.PI/2,.91,1.13,p);
    }
    b(q.x+dx,h+.12,q.z+dz,w+.15,.27,4.36,'#6f756c');
    for(let n=0;n<2;n++)for(const px of [-.79,.79]){
     b(q.x+dx+px,n*1.72+1.47,q.z+dz+2.114,.70,.96,.04,'#c7bba4');
     b(q.x+dx+px,n*1.72+1.47,q.z+dz+2.146,.53,.80,.028,'#78918a');
    }
   }
  }
  if(index<3)district.hofgroen=hoftuinen(area,{T,group,owned,mat,b,gl,loadModel,reduced,hofglas});
  hofglas.mount();
  // Low wall and raised plants at the far edge. The two entries remain open.

  for(const side of [-1,1]){
   b(q.x+side*q.radius*.62,.31,q.z-q.depth-.13,q.radius*.61,.56,.27,'#9b8673');
   b(q.x+side*q.radius*.62,.62,q.z-q.depth-.13,q.radius*.64,.11,.33,'#c4b099');
  }
  const label=sign(q.name.toUpperCase(),q.x,1.42,q.z-q.depth+.11,1.39,.31,accent);
  group.add(label);owned.push(label.geometry,label.material,label.material.map);
  const post=b(q.x,.63,q.z-q.depth+.067,.07,1.25,.072,'#596b60');
  district.obstacles.push({x:post.position.x,z:post.position.z,radius:.075});
  // The travelling catalogue is shared. Only visible chunks hold shop props.
  district.bouwdoos=[];
  if(new URLSearchParams(location.search).get('school')!=='1'){
   const paris=(area.paris?.shops??[]).map(s=>({...s,keepExisting:true,yaw:0,y:.055}));
   for(const shop of [...districtBranches(area),...paris]){
    const object=mountBouwdoosKraam(T,group,shop,{box,sign,webgl:gl,owned});
    district.bouwdoos.push({...shop,object});
   }
  }

 }
 function update(x,gate){
  const wanted=gate?canalActiveIndexes(x):[],next=wanted.join(',');
  if(signature===next)return;
  signature=next;
  for(const [i,d] of active)if(!wanted.includes(i)){
   d.bouwdoos?.forEach(q=>q.object.dispose());d.paris?.dispose();d.dutch?.dispose();d.resident?.node.userData.actor.dispose();d.thief?.actor.dispose();prune(d.group);scene.remove(d.group);for(const node of d.owned)node.dispose?.();active.delete(i);
  }
  for(const index of wanted)if(!active.has(index))put(index);
  if(gl){
   dutchWater?.dispose();dutchWater=mountDutchWater(T,scene,[...active.values()].map(d=>d.area));
   const hasParis=[...active.values()].some(d=>d.area.paris);
   if(hasParis&&!seine)seine=mountSeine();
   else if(!hasParis&&seine){seine.dispose();seine=null;}
  }
  lastNature=-Infinity;
 }
 return {
  update,allows:(x,z,gate,state,openHomes)=>gate&&canalCanWalk(x,z)&&![...active.values()].some(d=>d.factory?.blocks(x,z,state)||parisBlocks(d.area.paris,x,z)||parkBlocks(d.parkThings??[],x,z,state?.parklus)||d.area.waterlint?.homes.some(h=>homeBlocks(h,x,z,openHomes?.has(h.id)))||d.obstacles.some(o=>Math.hypot(x-o.x,z-o.z)<o.radius+.22)),
  animateNature(x,z,seconds,yaw=0){
   const t=reduced.matches?0:seconds;
   if(seconds-lastNature<1/(gl?24:10))return;
   lastNature=seconds;
   for(const d of active.values()){
    if(d.group.userData.garden)animate(d.group,x,z,t,gl);
    for(const shop of d.bouwdoos??[])shop.object.update(1/(gl?24:10),Math.hypot(shop.x-x,shop.z-z));
    d.factory?.animate(t,x,z);d.dutch?.animate(t);d.waterlint?.animate(t,x,z);d.parklus?.animate(x,z,t);d.hofgroen?.animate(x,z,t);d.lindengracht?.animate(x,z,t);d.paris?.animate(x,z,t,yaw);
   }
   if(gl)for(const m of woonWaterMaterial(T,mat))m.value=t;
   seine?.update(t);dutchWater?.update(t);
  },
  alleyTargets(state,enabled=true){
   const targets=[];
   for(const d of active.values()){
    const item=d.alley;if(!item)continue;
    const {route}=item,stage=findStage(state,route.mission);
    const placed=stage===2;
    const mark=placed?route.drops[route.mission.correct]:route.find;
    item.item.position.set(mark.x,placed?.84:.43,mark.z);
    item.item.visible=enabled&&stage!==1;
    if(enabled&&stage===0)targets.push(route.find);
    if(enabled&&stage===1)targets.push(...route.drops);
    if(enabled&&placed){
     const remaining=alleyRevisitRemaining(state,route.mission);
     targets.push({...route.find,revisit:true,remaining},{...route.drops[route.mission.correct],revisit:true,remaining});
    }
   }
   return targets;
  },
  parkThings:()=>[...active.values()].flatMap(d=>d.parkThings??[]),
  syncParkQuest(progress,school){for(const d of active.values())d.parkQuest?.sync(progress,school);},
  waterlintHomes:()=>active.get(0)?.area.waterlint?.homes??[],
  syncHomeDoors(open){for(const [id,leaf] of active.get(0)?.houseLeaves??[])leaf.rotation.y=open.has(id)?1.36:0;},
  waterlintActive:()=>Boolean(active.get(0)?.waterlint),
  syncWaterlint(state,school,play){active.get(0)?.waterlint?.sync(state,school,play);},
  factories:()=>[...active.values()].flatMap(d=>d.area.factory?[d.area.factory]:[]),
  syncFactories(state){for(const d of active.values())d.factory?.sync(state);},
  parisShops:()=>[...active.values()].flatMap(d=>d.area.paris?.shops??[]),
  shops:()=>[...active.values()].flatMap(d=>d.bouwdoos??[]),
  stations:()=>[...active.values()].flatMap(d=>[d.station,...(d.area.paris?.stations??[]),d.area.factory?.station,d.area.factory?.yard?.station,d.area.waterlint?.station,d.area.parklus?.station,...(d.area.waterlint?.homes.map(h=>h.station)??[]),...(d.area.factory?.route?.stations??[])].filter(Boolean)),
  thieves:()=>[...active.values()].flatMap(d=>d.thief?[d.thief]:[]),
  animateThieves(dt,x,z,used=[]){
   for(const d of active.values()){
    const t=d.thief;if(!t)continue;
    const distance=Math.hypot(x-t.node.position.x,z-t.node.position.z);
    if(distance>24&&t.chase.phase==='patrol')continue;
    const step=advanceShortChase(t.chase,t.course,dt,{x,z},(u,v)=>canalCanWalk(u,v)&&Math.hypot(x-u,z-v)>=.5&&
     !d.obstacles.some(o=>Math.hypot(o.x-u,o.z-v)<o.radius+.25),!used.includes(t.id));
    t.node.position.set(step.x,npcGroundHeight(step.x,step.z,d.area.surfaces),step.z);
    if(step.speed>0)t.node.rotation.y=Math.atan2(step.dx,step.dz);
    t.actor.update(dt,{distance,speed:step.speed});
   }
  },
  residents:()=>[...active.values()].map(d=>d.resident).filter(r=>r?.node.visible),
  quarterAt:canalQuarterAt,loaded:()=>[...active.keys()].sort((a,b)=>a-b),
  setPhoneAvailable(available){
   phoneAvailable=available;const phone=active.get(0)?.phone;if(phone)phone.visible=available;
  },
  phoneReady:()=>Boolean(active.get(0)?.phone),

  surfaces:()=>[...active.values()].flatMap(d=>d.area.surfaces),entryX:CANAL.entryX
 };
}
