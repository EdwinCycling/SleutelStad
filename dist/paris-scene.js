import {plantPatches} from './stadsnatuur.js';
import {parisHeight,atelierPieces} from './paris-layout.js';
import {addFindModel} from './city-find-models.js';

const colors=['#c8af90','#ddc9aa','#bda484','#d8c6b0','#cfb799','#e0cbb0'];
const buildingHeight=b=>b.levels*1.84+.32;
export const PARIS_WEB_KIT=['entree','luik','balkon','etalage','luifel','mansarde'];
// Keep the low-cost city silhouette at a distance. Only instantiate detailed
// street fronts around the player; remove the geometry after a short margin.
export function mountParis(plan,ctx){
 const {T,group,owned,box,mat,sign,gl,obstacles}=ctx;
 // The city terrain spans the whole district, not just its walkable ribbons.
 // Keep it below the original quays and separate from collision and map overlays.
 if(plan.ground){
  const {west,east,north,south}=plan.ground;
  if(east>west)box((west+east)/2,-.18,(north+south)/2,east-west,.28,south-north,'#b1aa94',false,group).castShadow=false;
 }
 const staticPlan={...plan,buildings:plan.buildings.filter(b=>b.kind!=='maison')};
 const standing=mountParisDetails(staticPlan,ctx);
 const homes=plan.buildings.filter(b=>b.kind==='maison').map(item=>{
  const root=new T.Group(),h=buildingHeight(item);
  root.position.set(item.x,0,item.z);root.rotation.y=item.yaw;group.add(root);
  box(0,h*.5,0,item.width,h,item.depth,colors[item.style],false,root);
  box(0,h+.25,0,item.width-.13,.56,item.depth*.84,'#68747b',false,root);
  root.visible=false;
  return {item,root,detail:null};
 });
 const activities=new T.Group();group.add(activities);
 for(const station of plan.stations??[]){
  if(station.atelier)continue;
  const base=new T.Group();base.position.set(station.x,0,station.z);activities.add(base);
  const b=(...args)=>box(...args,false,base);
  if(station.device==='bord'){
   for(const x of [-.35,.35])b(x,.64,-.05,.075,1.28,.085,'#495f57');
   b(0,1.13,-.04,1.07,.42,.09,'#596859');
  }else{
   b(0,.84,0,.92,.085,.57,'#84634d');
   for(const x of [-.30,.30])b(x,.425,0,.076,.85,.39,'#53463a');
   const prop=new T.Group();prop.position.set(.13,.905,0);base.add(prop);
   addFindModel(station.device==='boek'?'book':'phone',{T,parent:prop,box,mat,owned});
   if(station.device==='boek')for(const [i,c] of ['#58665d','#9c6a51'].entries())b(-.24,.90+i*.065,.05,.22,.062,.28,c);
   if(station.device==='tablet')prop.scale.setScalar(1.47);
  }
  const lbl=sign(station.label,0,station.device==='bord'?1.14:.68,.315,1.14,.20,'#35594f');
  base.add(lbl);owned.push(lbl.geometry,lbl.material,lbl.material.map);
  obstacles?.push({x:station.x,z:station.z,radius:station.device==='bord'?.30:.40});
 }
 for(const shop of plan.shops??[]){
  const kiosk=new T.Group();kiosk.position.set(shop.x,0,shop.z-1.13);activities.add(kiosk);
  const wood='#684c36',green='#315b50',cream='#d8c6a5';
  const b=(...args)=>box(...args,false,kiosk);
  b(0,.09,0,1.51,.18,.98,'#a89175');
  b(0,.54,.28,1.36,.88,.39,green);
  for(const x of [-.54,-.27,0,.27,.54])b(x,.53,.49,.024,.72,.034,'#42695a');
  b(0,1.00,.31,1.59,.086,.57,wood);
  b(0,1.12,-.36,1.37,1.96,.09,wood);
  for(const x of [-.665,.665])b(x,1.39,.37,.09,1.51,.09,wood);
  b(0,2.13,-.03,1.65,.14,1.15,green);
  for(let i=0;i<8;i++){
   const awning=b((i-3.5)*.212,1.99,.64,.217,.048,.53,i%2?green:cream);
   awning.rotation.x=.22;
  }
  const marque=sign('DE STEENWERF',0,1.79,.435,1.18,.27,green);
  kiosk.add(marque);owned.push(marque.geometry,marque.material,marque.material.map);
  for(const x of [-.39,.43])b(x,1.08,-.10,.29,.12,.24,'#a78259');
  obstacles?.push({x:shop.x,z:shop.z-1.22,radius:.58});
 }
 let ticks=0;
 function animate(x,z,t){
  const rank=homes.map(b=>[b,Math.hypot(b.item.x-x,b.item.z-z)]).filter(([,d])=>d<22).sort((a,b)=>a[1]-b[1]);
  const close=new Set(rank.slice(0,gl?12:8).filter(([,d])=>d<(gl?15.7:10.1)).map(([h])=>h));
  // Stagger initial mesh creation to avoid a single large frame when arriving.
  let budget=ticks++===0?8:3;
  for(const h of homes){
   const distance=Math.hypot(h.item.x-x,h.item.z-z);
   const detail=close.has(h);
   if(detail&&!h.detail&&budget>0){
    budget--;
    const layer=new T.Group(),resources=[];
    group.add(layer);
    mountParisDetails({buildings:[h.item],stations:[],plants:[]},{...ctx,group:layer,owned:resources});
    h.detail={layer,resources};
   }
   if(h.detail&&!detail&&distance>19){
    group.remove(h.detail.layer);
    for(const a of h.detail.resources)a.dispose?.();
    h.detail=null;
   }
   if(h.detail)h.detail.layer.visible=detail;
   h.root.visible=distance<88&&(!h.detail||!detail);
  }
  standing.animate(t,x,z);
 }
 return {animate,dispose(){for(const h of homes)for(const o of h.detail?.resources??[])o.dispose?.();}};
}

function mountParisDetails(plan,{T,group,owned,box,mat,sign,loadModel,gl}){

 const roots=[],smoke=[];
 const pal=colors;
 const zinc='#68747b',iron='#3c494b',sand='#e0cdb0',glass='#64818a',dark='#52636a';
 const add=(parent,x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c,false,parent);
 const primitive=(parent,geometry,c,x,y,z)=>{
  owned.push(geometry);const o=new T.Mesh(geometry,mat(c));o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;
 };
 function plate(parent,title,x,y,z,w,h,c){
  const o=sign(title,x,y,z,w,h,c);parent.add(o);owned.push(o.geometry,o.material,o.material.map);
 }
 function arch(parent,x,y,z,r,thick,c,depth=.17){
  const outer=r+thick,shape=new T.Shape();
  for(let i=0;i<=18;i++){const a=i*Math.PI/18;shape[i===0?'moveTo':'lineTo'](Math.cos(a)*outer,Math.sin(a)*outer);}
  for(let i=18;i>=0;i--){const a=i*Math.PI/18;shape.lineTo(Math.cos(a)*r,Math.sin(a)*r);}
  shape.closePath();return primitive(parent,new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,steps:1}),c,x,y,z);
 }
 function baluster(b,x,y,z,w,height){
  b(x,y+height-.022,z,w,.040,.043,iron);
  b(x,y+.045,z,w,.033,.031,iron);
  for(let i=0;i<=Math.ceil(w/.125);i++){
   const k=Math.ceil(w/.125),bar=b(x-w*.5+w*i/k,y+height*.48,z,.021,height,.027,iron);
   if(i%3===1&&height>.35)bar.rotation.z=.13;
  }
 }
 function dome(parent,x,y,z,r,height,c){
  const p=[[.98,0],[1,.09],[.97,.23],[.86,.45],[.70,.69],[.45,.88],[.22,.96],[.08,1],[0,1.006]]
   .map(([a,b])=>new T.Vector2(a*r,b*height));
  return primitive(parent,new T.LatheGeometry(p,32),c,x,y,z);
 }
 for(const item of plan.buildings){
  const root=new T.Group();root.name=item.name;root.position.set(item.x,item.base??0,item.z);root.rotation.y=item.yaw;group.add(root);roots.push(root);
  const b=(...args)=>add(root,...args),{width:w,depth:d}=item,f=d*.5;
  if(item.kind==='basilica'){
   const ivory='#eee4d1',limestone='#f4ecdf',trim='#cfbc9e',riven='#a69682',portal='#7a7567';
   b(0,2.38,0,w,4.76,d,ivory);
   b(0,4.95,-.15,w-.58,.54,d-.37,limestone);
   b(0,.15,0,w+.30,.30,d+.08,trim);
   for(const dx of [-3.28,0,3.28]){
    const r=dx===0?1.18:.82,sy=1.77;
    b(dx,.92,f+.19,r*2.35,1.84,.12,portal);
    primitive(root,new T.CylinderGeometry(r,r,.09,18),portal,dx,sy,f+.23).rotation.x=Math.PI/2;
    arch(root,dx,sy,f+.20,r,.20,limestone,.39);
    for(const s of [-1,1]){
     b(dx+s*(r+.10),.96,f+.29,.20,1.94,.39,limestone);
     primitive(root,new T.CylinderGeometry(.13,.16,1.73,14),ivory,dx+s*(r+.26),.91,f+.52);
    }
    b(dx,.70,f+.25,r*1.50,1.38,.11,'#645f54');
    for(let i=0;i<5;i++)b(dx-r*.60+i*r*.30,.66,f+.34,.031,1.27,.044,'#aa8d64');
   }
   for(const y of [2.91,3.18,4.18])b(0,y,f+.105,w-.35,.10,.27,trim);
   for(const x of [-4.54,4.54])for(const s of [-1,1]){
    b(x,2.46,f-s*.11,.31,4.40,.38,limestone);
    b(x,3.48,f-d*.51,.21,2.25,d+.37,ivory);
   }
   primitive(root,new T.CylinderGeometry(2.08,2.17,1.04,30),ivory,0,5.63,-.50);
   for(let j=0;j<14;j++){
    const a=2*Math.PI*j/14,xx=Math.cos(a)*2.035,zz=-.50+Math.sin(a)*2.035;
    const slit=b(xx,5.52,zz,.12,.43,.075,'#857866');slit.rotation.y=-a+Math.PI/2;
   }
   dome(root,0,6.11,-.50,2.10,3.19,limestone);
   for(const x of [-3.16,3.16])for(const z of [-1.76,1.47]){
    primitive(root,new T.CylinderGeometry(.92,1.0,.73,20),ivory,x,5.12,z);
    dome(root,x,5.42,z,.94,1.38,limestone);
    b(x,6.89,z,.047,.29,.047,trim);
   }
   b(0,9.43,-.50,.17,.35,.17,ivory);
   b(0,9.75,-.50,.047,.39,.048,'#8e8063');b(0,9.79,-.50,.23,.043,.043,'#8e8063');
   b(3.55,3.66,-3.15,1.75,7.36,1.77,ivory);
   b(3.55,7.34,-3.15,1.99,.18,2.01,trim);
   dome(root,3.55,7.41,-3.15,.88,1.55,limestone);
   plate(root,'SACRÉ-CŒUR',0,3.38,f+.25,2.52,.40,'#66726a');
  }else if(item.kind==='pantheon'){
   b(0,1.76,0,w,3.52,d,sand);
   b(0,3.61,f+.02,w+.16,.17,.88,sand);
   for(let i=0;i<6;i++)primitive(root,new T.CylinderGeometry(.109,.13,2.38,12),sand,-w*.44+w*.174*i,1.29,f+.46);
   const triangular=new T.Shape();triangular.moveTo(-w*.50,0);triangular.lineTo(0,.74);triangular.lineTo(w*.50,0);triangular.closePath();
   primitive(root,new T.ExtrudeGeometry(triangular,{depth:.20,bevelEnabled:false}),sand,0,3.7,f+.34);
   primitive(root,new T.CylinderGeometry(1.38,1.42,.97,26),sand,0,4.03,-.40);
   for(let i=0;i<14;i++){
    const a=i/14*Math.PI*2;
    primitive(root,new T.CylinderGeometry(.06,.069,.78,8),sand,Math.cos(a)*1.44,4.03,-.40+Math.sin(a)*1.44);
   }
   dome(root,0,4.53,-.40,1.46,1.75,zinc);
   b(0,6.40,-.40,.18,.36,.19,sand);
   plate(root,'PANTHÉON',0,3.37,f+.51,1.35,.20,'#686d64');
  }else if(item.kind==='atelier'){
   const i=item.style??0;
   const stone=['#ac775c','#986556','#be9471','#a46c4f','#b09b7e','#93634e'][i%6];
   const frame=['#49635d','#5a6e79','#69604e','#8b5a48'][i%4];
   if(item.station){
    const {walls,desk,lintel}=atelierPieces(item);
    for(const r of [...walls,lintel])b(r.u,r.y,r.v,r.w,r.h,r.d,stone);
    b(0,.01,0,w-.30,.15,d-.09,'#928372');
    // Keep the passage open: the two iron doors are folded against the façade.
    for(const side of [-1,1]){
     const x=side*(item.opening/2+.24);
     b(x,1.03,f+.022,.45,2.06,.094,frame);
     b(x,1.83,f+.078,.34,.32,.022,glass);
     for(const y of [.23,.96,1.59])b(x,y,f+.085,.41,.035,.035,'#353f3c');
     b(x-side*.15,.94,f+.114,.06,.12,.038,'#b68b53');
    }
    for(const y of [.24,.49,.79,1.09,2.36]){
     const wing=(w-item.opening)*.5;
     for(const side of [-1,1])b(side*(w-wing)*.5,y,f+.008,wing,.018,.026,'#d0aa8a');
    }
    for(const x of [-item.opening/2-.022,item.opening/2+.022])b(x,1.04,f-.081,.057,2.08,.22,'#bbab8d');
    b(0,2.065,f-.05,item.opening+.12,.088,.32,'#d0b694');
    // A timber bench, tools and readable assignment marker share one collision footprint.
    b(0,.83,desk.v,desk.w,.075,desk.d,'#7f573c');
    for(const x of [-desk.w*.42,desk.w*.42])b(x,.43,desk.v,.15,.86,.37,'#494741');
    b(0,.31,desk.v,desk.w*.92,.046,desk.d*.65,'#64503f');
    for(const x of [-w*.30,0,w*.30])b(x,2.36,0,.07,.07,d-.19,'#66574b');
    for(let row=0;row<8;row++){
     const y=.18+row*.239;
     b(0,y,-f+.224,w-.44,.013,.008,'#bb9a7e');
     for(let j=0;j<7;j++){
      const x=(j-3+(row%2)*.5)*(w-.57)/7;
      b(x,y+.119,-f+.224,.012,.231,.008,'#bb9a7e');
     }
    }
    const pegX=desk.w*.29;
    b(pegX,1.42,-f+.250,.82,.55,.055,'#b8956d');
    for(let r=0;r<4;r++)for(let j=0;j<8;j++)
     b(pegX-.33+j*.094,1.24+r*.12,-f+.282,.018,.018,.010,'#765c49');
    for(let j=0;j<3;j++){
     const x=pegX-.26+j*.24;
     b(x,1.37,-f+.31,.036,.25,.034,'#7c5540').rotation.z=j===1?-.22:.13;
     b(x+.02,1.50,-f+.313,j===1?.15:.085,.048,.042,'#555b54');
    }
    for(const x of [-w*.30,0,w*.30])b(x,2.36,0,.07,.07,d-.19,'#66574b');
    b(0,2.27,-f+.42,.67,.085,.19,'#d9b487');
    b(0,2.222,-f+.42,.54,.016,.115,'#ead2a2');
    const device=item.station.device;
    const prop=new T.Group();prop.position.set(-desk.w*.15,.872,desk.v);root.add(prop);
    if(device==='computer'){
     b(-desk.w*.15,.915,desk.v,.29,.088,.19,'#817765');
     b(-desk.w*.15,1.10,desk.v-.056,.41,.34,.22,'#a39b85');
     b(-desk.w*.15,1.11,desk.v+.068,.33,.23,.027,'#263b3b');
     for(let j=0;j<3;j++)b(-desk.w*.18,1.16-j*.047,desk.v+.086,.155-j*.021,.013,.008,'#92c59c');
     b(-desk.w*.15,.878,desk.v+.15,.29,.025,.089,'#b4a893');
     for(let j=0;j<4;j++)b(.47+j*.089,.886,desk.v-.039,.058,.027,.29,'#c09873');
    }else if(device==='tablet'){
     addFindModel('phone',{T,parent:prop,box,mat,owned});prop.scale.setScalar(1.33);prop.rotation.y=.54;
     for(const [j,l] of [.08,.113,.144].entries()){
      const wheel=primitive(root,new T.TorusGeometry(l,.018,6,16),'#90714e',.42+j*.23,.869,desk.v-.017);
      wheel.rotation.x=-Math.PI/2;
     }
    }else{
     addFindModel('book',{T,parent:prop,box,mat,owned});prop.scale.setScalar(1.28);prop.rotation.y=-.23;
     for(const [j,c] of ['#ccb999','#d9cdb4','#e0d1b3'].entries())b(.55,.885+j*.022,desk.v,.30,.022,.28,c);
    }
    plate(root,item.station.label,0,1.88,-f+.252,Math.min(desk.w-.12,1.48),.23,frame);
   }else{
    b(0,1.24,0,w,2.48,d,stone);
    for(const y of [.22,.49,.79,1.09,2.07,2.36])b(0,y,f+.028,w,.023,.042,'#d0aa8a');
    b(0,1.14,f+.068,w*.62,1.90,.12,frame);
    for(let j=0;j<4;j++){const x=-w*.22+j*w*.146;b(x,1.45,f+.145,.43,.67,.044,glass);}
   }
   b(0,2.48,0,w+.13,.22,d+.13,'#c7ae93');
   for(let j=0,count=i%2+1;j<count;j++)loadModel('fabriek/zaagtand-Lite.glb').then(model=>{
    if(!group.parent)return;model.position.set((j-(count-1)*.5)*w/count,2.58,0);model.scale.set(w/(count*2.4),.65+(i%3)*.10,d/2.4);root.add(model);
   }).catch(()=>{});
   for(let j=0;j<1+i%3;j++){
    const x=w*.36-j*w*.30,z=-d*.29+j*.15,stack=2.16+(i+j)%3*.43;
    const base=item.station?2.54:2.02;
    primitive(root,new T.CylinderGeometry(.191,.269,stack,12),stone,x,base+stack*.5,z);
    b(x,base+stack,z,.46,.085,.47,frame);
    if(i>0&&j===0&&gl){
     const rng=Array.from({length:5},(_,k)=>{
      const m=new T.MeshBasicMaterial({color:'#aaa39d',transparent:true,opacity:.11,depthWrite:false});
      const g=new T.SphereGeometry(.20,8,6);
      const cloud=new T.Mesh(g,m);root.add(cloud);owned.push(g,m);
      return {cloud,phase:k/5};
     });
     smoke.push({x,z,y:base+.06+stack,rng,root});
    }
   }
   plate(root,item.name,0,2.19,f+.13,w*.91,.38,frame);
  }else{
   const h=buildingHeight(item),c=pal[item.style],columns=w>2.42?3:2,shop=item.style%3===1;
   b(0,h*.5,0,w,h,d,c);
   b(0,.167,f+.02,w,.32,.11,'#9b8e7c');
   for(let j=0;j<item.levels;j++)for(const band of [-.045,.090])b(0,(j+1)*1.84+band,f+.056,w,.071,.18,sand);
   b(0,h+.075,0,w+.16,.18,d+.18,sand);
   const cross=new T.Shape();cross.moveTo(-d*.51,0);cross.lineTo(-d*.34,.93);cross.lineTo(d*.34,.93);cross.lineTo(d*.51,0);cross.closePath();
   const roof=primitive(root,new T.ExtrudeGeometry(cross,{depth:w+.10,bevelEnabled:false}),zinc,w*.5+.05,h+.12,0);roof.rotation.y=-Math.PI/2;
   const core=new Set(root.children);
   for(let i=0;i<columns;i++){
    const x=(i-(columns-1)/2)*w/columns;
    b(x,h+.56,f-.12,.33,.51,.28,sand);b(x,h+.59,f+.037,.208,.352,.04,dark);
    for(let level=0;level<item.levels;level++){
     const y=.98+1.84*level,wide=Math.min(.57,w/columns*.74);
     b(x,y,f+.009,wide+.103,1.26,.092,sand);
     b(x,y,f+.065,wide,1.115,.045,dark);
     b(x,y+.037,f+.094,wide*.78,.94,.024,glass);
     b(x,y+.034,f+.114,.022,.96,.022,sand);
     b(x,y-h*.003,f+.113,wide*.82,.025,.023,sand);
     b(x,y-.60,f+.07,wide+.16,.077,.23,sand);
     if(level&&(level+item.style)%3!==0){
      const bw=wide+.17;
      b(x,y-.584,f+.19,bw,.10,.34,c);
      baluster(b,x,y-.535,f+.375,bw,.27);
     }
    }
   }
   if(shop){
    const tones=item.style===1?['#a55d62','#f0cbb7']:['#876142','#e0bf98'];
    b(0,.91,f+.069,w-.27,1.69,.13,item.style===1?'#3f5e62':'#6a5a51');
    for(let i=0;i<columns;i++){const x=(i-(columns-1)/2)*(w-.30)/columns;b(x,.96,f+.151,(w-.30)/columns*.74,1.20,.042,glass);}
    for(let i=0;i<13;i++){
     const width=(w-.08)/13,x=(i-6)*width;
     b(x,1.73,f+.31,width+.005,.044,.53,tones[i%2]).rotation.x=.20;
     b(x,1.635,f+.566,width+.005,.105,.038,tones[i%2]);
    }
   }
   if(item.kit&&gl){
    const replace=root.children.filter(o=>!core.has(o));
    const bays=[{piece:shop?'etalage':'entree',y:.13,height:1.75}];
    for(let i=1;i<item.levels;i++)bays.push({piece:i%2===1?'balkon':'luik',y:i*1.84+.11,height:1.73});
    bays.push({piece:'mansarde',y:h+.11,height:.80});
    if(shop)bays.push({piece:'luifel',y:.49,height:1.80});
    Promise.all(bays.map(async data=>({data,model:await loadModel('paris/paris.'+data.piece+'.glb')}))).then(models=>{
     if(!group.parent)return;
     for(const m of replace)m.visible=false;
     for(const {data:{piece,y,height},model} of models){
      model.position.set(0,y,f+.055);model.scale.set(w/2.4,height/3.2,piece==='luifel'?.29:.48);root.add(model);
     }
    }).catch(()=>{}); // The generated facade remains usable if an asset cannot load.
   }
   for(let i=0;i<(item.style%3)+1;i++)b(w*.37-i*.32,h+1.10,-d*.29,.17,.37,.14,'#916b55');
  }
 }
 if(plan.stairs){
  const t=plan.stairs,stairs=new T.Group();group.add(stairs);
  const pos=[],inds=[],colors=[];
  const terrainWidth=24,rows=28,cols=24;
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const off=i-cols*.5,x=t.x+off,z=-194+j;
   const rise=Math.max(0,Math.min(t.height,(t.start-z)*.277));
   const fall=Math.max(.08,1-(Math.max(0,Math.abs(off)-3.4)/8.5)**1.25);
   const land=rise*fall-.075;
   pos.push(x,land,z);
   const grassy=i<10||i>14,c=new T.Color(grassy?(j%3===0?'#889775':'#8c9c79'):'#b0a694');
   colors.push(c.r,c.g,c.b);
   if(i<cols&&j<rows){
    const v=j*(cols+1)+i;inds.push(v,v+cols+1,v+1,v+cols+1,v+cols+2,v+1);
   }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(inds);geo.computeVertexNormals();
  const grassMaterial=new T.MeshStandardMaterial({roughness:.92,vertexColors:true});
  const landscape=new T.Mesh(geo,grassMaterial);landscape.receiveShadow=true;stairs.add(landscape);owned.push(geo,grassMaterial);
  const hillPlants=[];
  for(const s of [-1,1])for(let n=0;n<12;n++){
   const z=-169.8-n*1.72,x=t.x+s*(3.75+(n%3)*1.13),fall=Math.max(.08,1-(Math.max(0,Math.abs(x-t.x)-3.4)/8.5)**1.25);
   const y=Math.max(0,Math.min(t.height,(t.start-z)*.277))*fall-.06;
   hillPlants.push({id:n%7===1?'linde':n%3===0?'gras':'struik',x,z,y,s:n%7===1?.71:1.04,angle:n*.6,seed:n*691+(s+1)*82});
  }
  plantPatches(group,hillPlants,gl);

  for(let z=t.start;z>t.end;z-=.34){
   const h=parisHeight(t.x,z-.17);
   add(stairs,t.x,h*.5,z-.17,t.half*2,Math.max(.055,h),.34,'#ada79d');
  }
  for(const s of [-1,1])for(let z=t.start-.4;z>t.end;z-=.63){
   const h=parisHeight(t.x,z),x=t.x+s*(t.half-.10);
   add(stairs,x,h+.44,z,.056,.87,.054,iron);
   const rail=add(stairs,x,h+.90,z-.19,.063,.071,.69,iron);
   rail.rotation.x=.27;
  }
  for(let i=0;i<4;i++){
   const x=t.x+(i%2?-1:1)*3.2,z=t.start-1-(i>1?6:0);
   add(stairs,x,1.2,z,.085,2.4,.091,iron);
   add(stairs,x,2.40,z,.24,.31,.25,'#d7c58d');
  }
  add(stairs,t.x,t.height*.5,-187.8,15.10,t.height,10.03,'#bcb2a2');
  add(stairs,t.x,t.height,-187.8,15.24,.088,10.02,'#ded1ba');
 }
 plantPatches(group,plan.plants,gl);
 return {animate(t,x,z){
  for(const p of smoke){
   const near=Math.hypot(p.root.position.x-x,p.root.position.z-z)<48;
   for(const {cloud,phase} of p.rng){
    cloud.visible=near;
    if(!near)continue;
    const age=(t*.22+phase)%1;
    cloud.position.set(p.x+age*1.15,p.y+age*2.9,p.z+age*.64);
    cloud.scale.setScalar(.78+age*2.3);cloud.material.opacity=.13*(1-age)*Math.min(1,age*8);
   }
  }
 }};
}
