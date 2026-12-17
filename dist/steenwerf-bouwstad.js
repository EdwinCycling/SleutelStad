import {restoreState} from './steenwerf-core.js';
import {LARGE_EXPANSION_ID,yardZones} from './steenwerf-zones.js';

export const BOUWSTAD_COUNT=3000;
const SOURCE=new URL('./voorbeeld-bouwstad.json',import.meta.url);
const invalid=()=>new Error('De voorbeeldstad is niet compleet.');

export function restoreBouwstadExample(raw){
 if(raw?.schema!==2||raw.parcel?.name!=='De Bouwstad'||raw.parcel.zones!==LARGE_EXPANSION_ID||
    raw.pieces?.length!==BOUWSTAD_COUNT||!Array.isArray(raw.pieces))throw invalid();
 const state=restoreState({schema:2,parcel:raw.parcel,pieces:raw.pieces,balance:0,stock:{},
   playerName:'De Bouwstad',starterKitGranted:true});
 if(state.parcel.entryGateId!=='klaswijk.poort.eiken'||yardZones(state.parcel).length!==25||
    state.pieces.length!==BOUWSTAD_COUNT||new Set(state.pieces.map(p=>p.key)).size!==BOUWSTAD_COUNT||
    state.pieces.some((p,i)=>['key','partId','version','ix','iz','x','z','turn','rotationY'].some(k=>p[k]!==raw.pieces[i][k])))
  throw invalid();
 return state;
}

export async function loadBouwstadExample(fetchImpl=globalThis.fetch){
 const result=await fetchImpl(SOURCE,{method:'GET',credentials:'omit',redirect:'error'});
 if(!result.ok)throw new Error('De voorbeeldstad kon niet worden opgehaald.');
 return restoreBouwstadExample(await result.json());
}
