const choice=(s,n)=>{
 let h=2166136261;
 for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);
 h=Math.imul(h^(h>>>16),0x7feb352d);return ((h^(h>>>15))>>>0)%n;
};
const fronts=[['door','window'],['window','door'],['shop','door'],['door','shop'],['shop','door','shop'],['window','door','window']];
export function streetRecipes(seed,plan){
 const {index,z}=plan;
 return [-1,1].map((side,i)=>{
  const key=seed+'|'+index+'|'+side;
  const pick=(k,n)=>choice(key+'|'+k,n);
  const a=pick('ground',fronts.length);
  const roof=a===4?'flat':['slate','tiles','flat'][pick('roof',3)];
  const upper=(a===4&&pick('low',2)===0)?[]:fronts[a].map((_,j)=>pick('up'+j,4)===0?'balcony':(pick('blinde-muur'+j,9)===0?'blind':'upper'));
  const sideStyle=['corner','closed'][pick('side',2)];
  return {id:'bouwdoos:'+index+':'+side,side,x:side*6.92,z:z-15.78,yaw:-side*Math.PI/2,
   base:[...fronts[a]],upper,roof,sideStyle,name:a>1?'Winkelpand':'Woonhuis'};
 });
}
export function composeBays(ids,width,y){
 return ids.map((id,i)=>({id,x:(i-(ids.length-1)/2)*width,y,z:0}));
}

const groundIds={door:'deur',window:'raam',shop:'pui'};
const upperIds={upper:'boven',balcony:'balkon',blind:'blind'};
const roofIds={flat:'platdak',tiles:'dakpannen',slate:'mansarde'};
export function modulePlacements(recipe,grid){
 const {width:w,height:h,depth:d}=grid, W=recipe.base.length*w;
 const pieces=[];
 const put=(id,x,y,z,yaw=0)=>pieces.push({id,x,y,z,yaw});
 const levels=recipe.upper.length?[recipe.base,recipe.upper]:[recipe.base];
 for(const [j,row] of levels.entries()){
  const y=j*h;
  for(const p of composeBays(row,w,y)){
   put((j?upperIds:groundIds)[p.id],p.x,y,d/2);
   put(j?'boven':'raam',p.x,y,-d/2,Math.PI);
   if(j===levels.length-1)put(roofIds[recipe.roof],p.x,y+h,0);
  }
  put(recipe.sideStyle==='corner'?'hoek':'zijmuur',W/2,y,0,Math.PI/2);
  put('zijmuur',-W/2,y,0,-Math.PI/2);
 }
 return pieces;
}
