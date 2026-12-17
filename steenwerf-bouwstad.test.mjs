import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {PARTS,placementIssue} from './dist/steenwerf-core.js';
import {yardZones} from './dist/steenwerf-zones.js';
import {BOUWSTAD_COUNT,loadBouwstadExample,restoreBouwstadExample} from './dist/steenwerf-bouwstad.js';

const asset=new URL('./dist/voorbeeld-bouwstad.json',import.meta.url);
const bytes=readFileSync(asset), raw=JSON.parse(bytes);
test('De Bouwstad is de complete 3.000-delige fictieve kavel, niet een gebruikerssave',()=>{
 assert.equal(createHash('sha256').update(bytes).digest('hex'),'db07d3ea5ef6a13d8a9606065a6e6a11d2ee1c6bd0af642f7ae2672950af7395');
 assert.deepEqual(Object.keys(raw),['schema','parcel','pieces']);
 const state=restoreBouwstadExample(raw);
 assert.deepEqual(state.parcel,raw.parcel);
 assert.deepEqual(state.pieces,raw.pieces);
 assert.equal(state.pieces.length,BOUWSTAD_COUNT);
 assert.equal(yardZones(state.parcel).length,25);
 assert.equal(state.balance,0);
 assert.ok(Object.values(state.stock).every(count=>count===0));
 const index=JSON.parse(readFileSync(new URL('./dist/catalogus/index.json',import.meta.url)));
 const catalog=new Map(index.items.map(p=>[p.id,p]));
 for(const part of PARTS)if(part.modelPath||part.builtin)catalog.set(part.id,part);
 for(const p of state.pieces)assert.equal(placementIssue(p,state.pieces,catalog,state.parcel),null,p.key);
});
test('het voorbeeld doet uitsluitend een vaste anonieme GET en faalt gesloten bij een incomplete of corrupte kavel',async()=>{
 const calls=[];
 const example=await loadBouwstadExample(async(url,init)=>{calls.push([String(url),init]);return Response.json(raw);});
 assert.equal(example.pieces.length,BOUWSTAD_COUNT);
 assert.deepEqual(calls,[[asset.href,{method:'GET',credentials:'omit',redirect:'error'}]]);
 await assert.rejects(loadBouwstadExample(async()=>new Response(null,{status:404})),/niet worden opgehaald/);
 assert.throws(()=>restoreBouwstadExample({...raw,pieces:raw.pieces.slice(1)}),/niet compleet/);
 assert.throws(()=>restoreBouwstadExample({...raw,pieces:[raw.pieces[1],...raw.pieces.slice(1)]}),/niet compleet/);
});
