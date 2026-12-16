// Shared machine geometry: both the streamed city and the player's own workshop use this.
export const printWorkshopMachine=(a,{cast,orb,along,ring,shadowTint,finish})=>{
 const beam='#3e514d',plate='#737d73',brass='#a58c64';
  const {x,z,width:w,depth:d,theme,main,accent}=a;
  const part=(u,y,v,a,b,c,k)=>cast(x+u,y,z+v,a,b,c,k);
  const c0=.382*w,c1=d*.36;
  for(const side of [-1,1]){
   part(side*c0,.22,0,.112,.39,d*.93,beam);
   part(side*c0,.061,0,.215,.081,d*.91,plate);
   for(const t of [-1,1])part(side*c0,.44,t*c1,.139,.064,.148,brass);
  }
  const casework=part(0,.485,0,w,.17,d,main);
  if(['drukinkt','papierrollen','hout','radiokasten','blikken'].includes(theme))finish?.(casework,main,'plaster');
  part(0,.592,0,w*.925,.053,d*.94,accent);
  const hose=(u,y,v,u2,y2,v2,r,c)=>along([x+u,y,z+v],[x+u2,y2,z+v2],r,c);
  if(theme==='garen'){
   for(const k of [-1,1]){
    part(k*w*.408,1.13,0,.046,1.05,.72,beam);
    part(k*w*.408,1.62,0,.12,.046,.74,accent);
   }
   for(const m of [[.83,-.23],[1.04,-.10],[1.32,.15],[1.55,.28]])hose(-w*.418,m[0],m[1],w*.418,m[0],m[1],.035,brass);
   const fabric=['#a17266','#c4a577','#789e9c','#817a9c'];
   for(let j=0;j<16;j++){
    const u=w*((j+.5)/16-.5)*.81;
    hose(u,.84,-.23,u,1.55,.28,.009+(j%3)*.002,fabric[j%4]);
   }
   const cloth=part(0,.99,-.166,w*.77,.023,.34,'#a58468');cloth.rotation.x=.59;
   hose(-w*.39,.82,-.24,w*.39,.82,-.24,.050,accent);
  }else if(theme==='drukinkt'||theme==='papierrollen'||theme==='hout'){
   for(const side of [-1,1]){
    part(side*w*.39,1.00,0,.11,.84,.69,beam);
    orb(x+side*w*.427,1.02,z-.14,.13,.142,.139,brass,ring).rotation.y=Math.PI/2;
   }
   for(const [j,z0] of [-.22,0,.22].entries())hose(-w*.37,.91+(j%2)*.10,z0,w*.37,.91+(j%2)*.10,z0,.092,j%2?accent:'#65645b');
   part(0,.744,-.21,w*.69,.041,.32,theme==='hout'?'#99835d':'#d7c6a5');
   part(0,1.42,.09,w*.91,.15,.57,main);
   for(let i=0;i<5;i++)part((i-2)*w*.157,1.513,.095,.073,.035,.43,i%2?accent:beam);
  }else if(theme==='aardewerk'||theme==='blikken'){
   for(const u of [-.28,.28]){
    const radius=.20;
    hose(u,.605,0,u,.648,0,radius,plate);
    hose(u,.648,0,u,.686,0,radius*.91,accent);
    orb(x+u,.854,z,radius*.68,.18,radius*.68,main);
    hose(u,.961,0,u,1.115,0,radius*.46,main);
    hose(u,1.113,0,u,1.138,0,radius*.53,accent);
   }
   part(0,.669,d*.34,w*.85,.066,.089,brass);
  }else if(theme==='velgen'||theme==='wijzerplaten'){
   for(const [i,u] of [-.34,.34].entries()){
    const m=orb(x+u,1.10,z+(i-.5)*.18,.244,.244,.13,i?accent:plate,ring);
    part(u,.873,0,.071,.51,.077,beam);
    for(let n=0;n<6;n++)hose(u,1.11,0,u+.215*Math.cos(n*Math.PI/3),1.11+.215*Math.sin(n*Math.PI/3),0,.012,brass);
    m.rotation.y=i?.18:-.14;
   }
  }else{
   const body=part(0,.99,.14,w*.78,.64,d*.60,main);finish?.(body,main,'plaster');
   for(let j=0;j<5;j++)part(w*(j-2)*.117,1.326,.13,.05,.034,d*.38,beam);
   for(let j=0;j<3;j++){
    const u=(j-1)*w*.22;
    orb(x+u,1.04,z-.145,.073,.071,.029,j===1?accent:plate);
    if(theme==='lamphuizen')orb(x+u,1.08,z-.22,.048,.057,.058,shadowTint);
   }
   part(0,.843,-.167,w*.62,.034,.027,accent);
  }
};
