// Small street fauna in metres. Upright profiles describe the continuous haunch, chest and neck.
export function straatdieren({T,park,mat,box,gl}){
 const group=(p,x,y,z)=>{const o=new T.Group();o.position.set(x,y,z);p.add(o);return o;};
 const brown='#a05e34',ash='#554d43',black='#282927',cream='#e5d6b8',pink='#b7786a';
 const ball=new T.SphereGeometry(1,gl?12:8,gl?8:5),actors=[];
 function mesh(p,geo,c,x=0,y=0,z=0){const o=new T.Mesh(geo,mat(c));o.position.set(x,y,z);o.userData.renderRealGeometry=true;o.castShadow=gl;o.receiveShadow=true;p.add(o);return o;}
 function oval(p,c,x,y,z,a,h,d){const o=mesh(p,ball,c,x,y,z);o.scale.set(a,h,d);return o;}
 function rings(p,c,rows){
  const g=new T.LatheGeometry(rows.map(([y,r])=>new T.Vector2(r,y)),gl?16:9),v=g.attributes.position;
  for(let i=0;i<v.count;i++){
   const [,r,d=r,z=0,x=0]=rows[i%rows.length];v.setXYZ(i,v.getX(i)+x,v.getY(i),v.getZ(i)*d/r+z);
  }
  g.computeVertexNormals();return mesh(p,g,c);
 }
 function cord(p,c,r,points){const line=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)));return mesh(p,new T.TubeGeometry(line,gl?16:10,r,6,false),c);}
 const shade=gl?(()=>{
  const c=document.createElement('canvas');c.width=c.height=64;
  const g=c.getContext('2d'),a=g.createRadialGradient(32,32,1,32,32,32);
  a.addColorStop(0,'#19150894');a.addColorStop(.63,'#19150851');a.addColorStop(1,'#19150800');g.fillStyle=a;g.fillRect(0,0,64,64);
  const m=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
  const geo=new T.PlaneGeometry(1,1);
  return (p,w,d)=>{const o=new T.Mesh(geo,m);o.rotation.x=-Math.PI/2;o.position.y=.0025;o.scale.set(w,d,1);p.add(o);};
 })():()=>{};
 function pet(dog,x,y,z,yaw){
  const p=group(park,x,y,z),fur=dog?brown:'#6c716f',dark=dog?'#694329':'#41484a';
  p.name=dog?'Hofhond · bij Mara':'Huiskat · kademuur';p.rotation.y=yaw;p.scale.setScalar(dog?1.17:.84);
  rings(p,fur,[[.006,.043,.052,-.043],[.036,.116,.136,-.044],[.109,.119,.137,-.046],[.184,.091,.121,-.021],[.267,.096,.099,.028],[.333,.087,.088,.062],[.382,.063,.064,.078],[.40,.015,.03,.086]]);
  oval(p,cream,0,.25,.103,.063,.108,.043).rotation.x=.28;
  const h=group(p,0,.366,.078),tail=group(p,0,.044,-.151);
  shade(p,.414,.441);
  if(!dog){
   for(const j of [-1,0,1])cord(h,'#383f3d',.005,[[j*.018,.091,.095],[j*.027,.118,.067],[j*.031,.14,.029]]);
   for(const s of [-1,1]){
    oval(h,'#e2dac6',s*.018,.002,.087,.03,.015,.025);
    cord(h,'#373d39',.005,[[s*.083,.073,.068],[s*.094,.069,.029],[s*.092,.077,-.007]]);
   }
  }
  rings(h,fur,[[-.028,.032,.06,.025],[.009,.084,.086,.023],[.068,.099,.092,.018],[.107,.088,.078,.008],[.138,.053,.052,.001],[.148,.008,.012]]);
  for(const s of [-1,1]){
   oval(p,fur,s*.086,.091,-.039,.054,.086,.086);
   oval(p,fur,s*.068,.139,.093,.033,.123,.036).rotation.x=-.08;
   oval(p,cream,s*.069,.026,.117,.037,.026,.054);
   oval(h,cream,s*.024,.024,dog?.113:.092,.037,.034,dog?.064:.033);
   oval(h,dark,s*.041,.072,.094,.018,.018,.011);
   oval(h,dog?'#745338':'#a4a15a',s*.041,.073,.102,.012,.014,.006);
   oval(h,black,s*.041,.073,.107,dog?.008:.004,.011,.004);
   oval(h,'#fff5ce',s*.041-.003,.079,.111,.003,.003,.002);
   if(dog)oval(h,dark,s*.093,.061,-.009,.036,.087,.044).rotation.z=s*.191;
   else{
    rings(h,dark,[[.087,.036,.028,0,s*.060],[.121,.041,.021,.009,s*.065],[.203,.002,.004,.002,s*.086]]);
    rings(h,pink,[[.122,.022,.004,.029,s*.064],[.177,.001,.002,.016,s*.082]]);
    for(let i=0;i<2;i++)cord(h,cream,.001,[[s*.041,.026+i*.009,.113],[s*.084,.021+i*.012,.123],[s*.122,.013+i*.015,.119]]);
   }
  }
  oval(h,dog?black:pink,0,.044,dog?.169:.124,dog?.026:.014,dog?.018:.009,.011);
  if(dog){rings(p,'#356c65',[[.335,.089,.091,.06],[.36,.082,.082,.071]]);oval(p,'#d6ae5f',0,.328,.158,.016,.022,.005);}
  cord(tail,fur,dog?.025:.021,[[0,.03,0],[-.089,.009,-.053],[-.173,-.005,.023],[-.167,-.012,.159],[-.128,-.005,.24]]);
  actors.push({p,h,tail,dog});
 }
 pet(true,-5.62,.057,3.853,-1.16);pet(false,-13.61,.89,-33.949,1.96);
 const basket=group(park,-7.05,.015,-10.285);basket.name='Gietijzeren afvalbak';
 rings(basket,'#3a5351',[[0,.174],[.055,.187],[.078,.16],[.60,.192],[.627,.207],[.64,.201],[.75,.188],[.79,.217],[.839,.171],[.861,.061],[.862,.002]]);
 box(-7.05,.713,-10.084,.24,.092,.018,'#25302c',false,park);
 box(-7.05,.786,-10.076,.268,.025,.071,'#967c51',false,park);
 for(let k=0;k<12;k++){const a=k*Math.PI/6;cord(basket,'#506961',.009,[[.16*Math.cos(a),.10,.16*Math.sin(a)],[.192*Math.cos(a),.602,.192*Math.sin(a)]]);}
 const rat=group(park,-7.399,.021,-10.217);rat.name='Steegrat';rat.rotation.y=-1.21;shade(rat,.152,.298);
 oval(rat,ash,0,.061,0,.049,.053,.102);oval(rat,ash,0,.059,.083,.038,.036,.055).rotation.x=.213;
 for(const s of [-1,1]){oval(rat,pink,s*.031,.095,.065,.015,.02,.009);oval(rat,black,s*.026,.074,.112,.006,.006,.006);for(const z of [-.055,.061])oval(rat,pink,s*.03,.01,z,.014,.01,.024);}
 oval(rat,pink,0,.05,.14,.009,.007,.007);cord(rat,'#a37b6b',.004,[[0,.04,-.078],[.034,.008,-.152],[.062,.004,-.196],[.048,.009,-.243]]);
 const ants=gl?new T.InstancedMesh(new T.SphereGeometry(1,6,4),mat('#3e291b'),36):null, o=new T.Object3D();
 if(ants){park.add(ants);ants.name='Mieren op de rand van de plantenbak';ants.frustumCulled=false;}
 return (x,z,t)=>{
  if(ants&&(ants.visible=Math.hypot(x+5.54,z-2.04)<4.5)){
   for(let i=0;i<12;i++){
    const a=(i*.319+t*.038)%1, u=-6.166+1.246*a, v=2.039+.009*Math.sin(a*27+i);
    for(let j=0;j<3;j++){
     const r=[.0038,.0025,.0031][j];o.position.set(u+(j-1)*.0078,.475+r,v);o.scale.set(r*1.48,r,r);o.updateMatrix();ants.setMatrixAt(3*i+j,o.matrix);
    }
   }
   ants.instanceMatrix.needsUpdate=true;
  }
  for(const {p,h,tail,dog} of actors){p.visible=Math.hypot(x-p.position.x,z-p.position.z)<(gl?17:9);if(!p.visible)continue;h.rotation.y=.25*Math.sin(t*.93+(dog?2:4));h.rotation.z=.077*Math.sin(t*.66+1);tail.rotation.y=(dog?.22:.086)*Math.sin(t*(dog?5:1.3));}
  rat.visible=Math.hypot(x+7.4,z+10.22)<8;rat.position.x=-7.46-.267*(.5+.5*Math.sin(t*.95))**4;
 };
}
