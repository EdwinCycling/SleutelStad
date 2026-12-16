import {canPlace,PARTS,CELL,initialState} from './steenwerf-core.js';

export function makeSmallFarmShowcase(){
 const state=initialState(),parts=new Map(PARTS.map(p=>[p.id,p]));
 const add=(id,ix,iz,turn=0)=>{
  const spec=parts.get(id);
  const piece={key:'p-kleine-proef-'+state.pieces.length,partId:id,version:spec.version,ix,iz,turn,x:ix*CELL,z:iz*CELL,rotationY:turn*Math.PI/2};
  if(!canPlace(piece,state.pieces,new Map(),state.parcel))throw Error('Showcase plaatsing: '+id+' / '+ix+' / '+iz);
  state.pieces.push(piece);
 };
 const small=(id,...args)=>add('klein.'+id,...args);
 const pen=(start,end)=>{
  for(let x=start;x<end;x++){
   small(x===start+2?'poort':'ren',x,3);
   small('ren',x,0);
  }
  for(const x of [start,end])for(let z=0;z<3;z++)small('ren',x,z,3);
 };
 for(let x=-8;x<=8;x+=2)add('erf-klinkers',x,5);
 for(let z=7;z<=9;z+=2)add('erf-klinkers',0,z);
 pen(-8,-3);pen(-2,3);pen(4,8);
 small('konijnen-huis',-7,1);small('hangoor',-6,2,2);
 small('dwergkonijn',-5,1,1);small('vlaamse-reus',-4,2);
 small('cavia-huis',-1,1);small('cavia',0,2);
 small('cavia-rozet',1,1,2);small('tunnel',2,2,1);
 small('muis-huis',5,1);small('loopwiel',6,2,3);small('muis',6,2,3);
 state.parcel={...state.parcel,name:'De Kleine Weide',entryGateId:'klaswijk.poort.eiken'};
 state.playerName='De Kleine Weide';
 state.balance=200;state.testDukatenGranted=true;
 return state;
}
