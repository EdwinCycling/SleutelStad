import {canPlace,PARTS,CELL,initialState} from './steenwerf-core.js';

export const SPRING_COURSE=Object.freeze([
  Object.freeze({id:'spring-1',number:1,x:3.8,z:-2.9,width:2.4,height:.20}),
  Object.freeze({id:'spring-2',number:2,x:0,z:-2.9,width:2.4,height:.35}),
  Object.freeze({id:'spring-3',number:3,x:-3.8,z:-2.9,width:2.4,height:.50})
]);
export const SPRING_PROPS=Object.freeze([
  Object.freeze({id:'opstapblok',x:3.9,z:3.45,yaw:0}),
  Object.freeze({id:'grondbalk',x:0,z:-5.28,yaw:0})
]);

// A temporary practice yard, not a player save or a separate game.
export function makeHorseTrial(){
 const state=initialState(),parts=new Map(PARTS.map(part=>[part.id,part]));
 state.parcel={...state.parcel,name:'De Paardenweide',entryGateId:'klaswijk.poort.eiken'};
 state.playerName='Paardenweide';
 const add=(partId,ix,iz,turn=0)=>{
  const spec=parts.get(partId);
  const piece={key:'paardenproef-'+state.pieces.length,partId,version:spec.version,ix,iz,turn,x:ix*CELL,z:iz*CELL,rotationY:turn*Math.PI/2};
  if(!canPlace(piece,state.pieces,new Map(),state.parcel))throw Error('Paardenweide: dit onderdeel past niet: '+partId);
  state.pieces.push(piece);
  return piece;
 };
 const fence=(x,z,turn)=>add('erf-lattenhek',x,z,turn);
 for(let x=-6;x<6;x++){
  fence(x,-6,0);
  // Same orientation as the entry path; the gate closes the full edge.
  if(x===0)add('erf-draaipoort',x,4,0);else fence(x,4,0);
 }
 for(let z=-6;z<4;z++){fence(-6,z,3);fence(6,z,3);}
 for(let z=6;z<=8;z+=2)add('erf-klinkers',0,z);
 // Planting sits outside the fence; leave the gate approach and riding lanes clear.
 for(const x of [-8,8])for(const z of [-5,-2,2,5])add('natuur.berm',x,z,z<0?1:3);
 for(const x of [-4,4])add('natuur.lavendel',x,6);
 add('erf-voederbak',-5,-4,1);
 add('erf-voederbak',5,-4,3);
 add('paard-fries',-3,0);
 add('zadel-paard',-3,0);
 add('paard-haflinger',4,0,1);
 add('pony-bont',2,1,1);
 add('zadel-pony',2,1,1);
 add('pony-shetland',-4,2,2);
 for(const id of ['zadel-paard','zadel-pony','dekje-paard','dekje-pony'])state.stock[id]=2;
 state.balance=200;state.testDukatenGranted=true;
 return state;
}
