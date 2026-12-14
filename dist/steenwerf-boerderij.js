import {canPlace,PARTS,CELL,initialState,STORAGE_KEY} from './steenwerf-core.js';
import {stableProfileId} from './ui/test-profiles.js';

export const FARM_PLAYER='Boerderijproef';
export const isFarmProfile=profiles=>profiles.enabled&&profiles.current?.id===stableProfileId(FARM_PLAYER);
export const FARM_NAME='De Kromme Weide';
export const FARM_START={x:0,z:10.45,yaw:0,pitch:0};

export function makeFarmSave(catalog){
 const state=initialState(), pieces=state.pieces;
 const put=(partId,ix,iz,turn=0)=>{
  const spec=PARTS.find(p=>p.id===partId);
  if(!spec)throw Error('Onbekend erfdeel '+partId);
  const piece={key:'erf-'+String(pieces.length+1),partId,version:spec.version,ix,iz,x:ix*CELL,z:iz*CELL,turn,rotationY:turn*Math.PI/2};
  if(!canPlace(piece,pieces,catalog))throw Error('Dubbel of geblokkeerd erfdeel '+[partId,ix,iz,turn].join(' / '));
  pieces.push(piece);
 };
 function room(i,j,home){
  for(const x of [-1,1])for(const z of [-1,1])put(home?'parket':'kb-vloer',i+x,j+z);
  for(const dx of [-1,1]){
   put(dx===(home?1:-1)?'kb-deur':'kb-raam',i+dx,j+2);
   put(dx===1?'kb-wand':'kb-raam',i+dx,j-2,2);
  }
  for(const dz of [-1,1])for(const d of [-1,1])put(home&&dz===-1?'kb-raam':'kb-wand',i+2*d,j+dz,d<0?3:1);
  put('kb-zadeldak-48',i,j);
 }
 room(-5,-5,true); room(5,-5,false);
 put('kast',-6,-6,2);put('leestafel',-6,-4,1);
 put('kast',6,-6,2);put('leestafel',6,-5,1);
 // Connected T-shaped path. Gates, building entrances and the side passage face this path.
 for(let x=-8;x<=8;x+=2)put('erf-klinkers',x,-2);
 for(let z=0;z<=8;z+=2)put('erf-klinkers',0,z);
 for(const x of [-8,-4,4,8])put('plantenbak',x,0);
 for(const x of [-7,7])put('bank',x,-1);
 put('fontein',-2,1); put('lantaarn',2,1);put('wegwijzer',-1,8);
 // Each pasture has a central gate oriented toward the path.
 for(const side of [-1,1]){
  const lo=side===1?2:-8, hi=side===1?8:-2;
  for(let x=lo;x<hi;x++){
   put('erf-lattenhek',x,9);
   if(x!==lo+2)put(side<0?'erf-gaashek-laag':'erf-lattenhek',x,3);
  }
  put('erf-draaipoort',lo+2,3);
  for(const x of [lo,hi])for(const z of [3,9])put('erf-paal',x,z);
  for(let z=3;z<9;z++){
   put(side<0?'erf-gaashek-laag':'erf-lattenhek',lo,z,3);
   put(side<0?'erf-gaashek-laag':'erf-lattenhek',hi,z,3);
  }
 }
 for(const [id,x,z,r] of [
  ['erf.koe-zwartbont',3,5,0],['erf.koe-lakenvelder',5,6,1],['erf.koe-jersey',7,7,2],
  ['erf.varken-roze',-6,5,0],['erf.hen-bruin',-3,6,3],['erf-dwerggeit',-6,7,0],
  ['erf-konijn-bont',-3,8,2],['erf-konijn-wildkleur',-4,8,1],
  ['erf-schuilstal',6,8,0],['erf-schuilhuis',-7,8,0],
  ['erf-voederbak',5,4,0],['erf-voederbak',-4,5,0],['erf-voederbak',-4,7,0],
 ])put(id,x,z,r);
 state.parcel.name=FARM_NAME;
 // The pre-built kavel belongs to the test player; leave ordinary starter stock unchanged.
 state.balance=508;state.testDukatenGranted=true;
 return state;
}
export function seedFarmProfile(profiles,catalog){
 if(!isFarmProfile(profiles)||profiles.storage.getItem(STORAGE_KEY)!==null)return false;
 const save=makeFarmSave(catalog);
 profiles.storage.setItem(STORAGE_KEY,JSON.stringify(save));
 return true;
}
