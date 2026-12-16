const branch=(suffix,name,x,z,yaw,y=.06)=>Object.freeze({id:'bouwdoos-'+suffix,name,x,z,yaw,y});
export const TRAM_BRANCH=branch('tramremise','Tramremise',-4.9,-38.5,0,.065);
export const WATERLINT_BRANCH=branch('waterlint','Waterlint',-26.1,18.05,0,.060);
export const PARKLUS_BRANCH=branch('parklus','Parklus',-105.20,50.31,Math.PI,.058);

export const BOUWER_PALETTES=['#3d6874','#536f4b','#97604c','#745576','#9c722e','#4b6668'];
const names=['Marit','Emiel','Yara','Sef','Iris','Jonas','Tess','Noud','Sara','Otis','Lena','Zef','Noor','Bruno','Evi','Jop','Mees','Rosa','Tijn','Liva','Pepijn','Linde','Oscar','Ella','Finn','Juna','Mats','Imke','Bente','Dani','Nora','Daan','Ise','Ari','Tula','Milo','Nienke','Tobi','Ravi','Thea','Olivier','Tara'];
export function quarterKeeper(id){
  const m=/^bouwdoos-wijk-(\d+)$/.exec(id);
  const i=m?Number(m[1]):NaN;
  if(!Number.isSafeInteger(i)||i<0)return null;
  const first=names[i%names.length],second=i>=names.length?names[(Math.floor(i/names.length)-1)%names.length]:'';
  return {name:first+(second&&second!==first?'-'+second:'')+' Bouwer',greeting:'Hoi! Zal ik even met je meekijken voordat je iets kiest?'};
}
export function quarterBranch(area){
  if(!area?.quarter||!Number.isInteger(area.index))return null;
  const q=area.quarter;
  // At the quiet side of the square, opposite the benches, fountain and gate.
  return branch('wijk-'+area.index,q.name,q.x,q.z+q.depth*.50,Math.PI,.065);
}
export function districtBranches(area){
  return [quarterBranch(area),area?.waterlint?WATERLINT_BRANCH:null,
    area?.parklus&&area.index===3?PARKLUS_BRANCH:null]
    .filter(Boolean);
}
export function branchPoint(b,dx,dz){
  return {x:b.x+dx*Math.cos(b.yaw)+dz*Math.sin(b.yaw),z:b.z-dx*Math.sin(b.yaw)+dz*Math.cos(b.yaw)};
}
