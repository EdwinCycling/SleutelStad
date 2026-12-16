import test from 'node:test';
import assert from 'node:assert/strict';
import {createDemoYardHandler} from './netlify/functions/demo-yard.mjs';
import {initialState,PARTS} from './dist/steenwerf-core.js';
import {expandLargeYard,yardZones} from './dist/steenwerf-zones.js';

const env={FIREBASE_API_KEY:'public-test-key',FIREBASE_PROJECT_ID:'sleutelstad-test',FIREBASE_AUTH_DOMAIN:'sleutelstad-test.firebaseapp.com',FIREBASE_APP_ID:'web-test',SLEUTELSTAD_DEMO_OWNER_EMAIL:'edwin@editsolutions.nl'};
function fixture(){
 let document=null,version=0;
 const calls=[];
 const fetchImpl=async(input,init={})=>{
  const url=String(input);calls.push({url,init});
  if(url.includes('accounts:lookup'))return Response.json({users:[{localId:'owner-uid',email:'edwin@editsolutions.nl',emailVerified:true,providerUserInfo:[{providerId:'google.com'}]}]});
  if(init.method==='PATCH'){
   const parsed=new URL(url),expected=parsed.searchParams.get('currentDocument.updateTime');
   if(document&&expected!==document.updateTime)return new Response('',{status:409});
   if(!document&&parsed.searchParams.get('currentDocument.exists')!=='false')return new Response('',{status:409});
   const fields=JSON.parse(init.body).fields;
   document={name:'projects/sleutelstad-test/databases/(default)/documents/sleutelstadDemoPilots/owner-uid',fields,updateTime:`2026-12-16T00:00:${String(++version).padStart(2,'0')}Z`};
   return Response.json(document);
  }
  if(!document)return new Response('',{status:404});
  return Response.json(document);
 };
 return {handler:createDemoYardHandler({env,fetchImpl}),calls,read:()=>document};
}
const request=(method='GET',path='/',body=null,token='test-token')=>new Request('https://sleutelstad.netlify.app/.netlify/functions/demo-yard'+path,{method,headers:{...(token?{authorization:`Bearer ${token}`}:{}) ,...(body?{'content-type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});

test('public status exposes only the configured public web app data',async()=>{
 const {handler}=fixture();
 const ok=await handler(request('GET','/?config=1',null,null));assert.equal(ok.status,200);assert.equal((await ok.json()).publicConfig.projectId,'sleutelstad-test');
 const off=await createDemoYardHandler({env:{},fetchImpl:fetch})(request('GET','/?config=1',null,null));assert.equal((await off.json()).configured,true);
});
test('rejects unauthenticated and any non-allowlisted identity before touching Firestore',async()=>{
 const {handler,calls}=fixture();
 assert.equal((await handler(request('GET','/',null,null))).status,401);
 const invalid=createDemoYardHandler({env,fetchImpl:async(url,init)=>String(url).includes('accounts:lookup')?Response.json({users:[{localId:'x',email:'other@example.com',emailVerified:true,providerUserInfo:[{providerId:'google.com'}]}]}):assert.fail('Must not contact Firestore')});
 assert.equal((await invalid(request())).status,403);assert.equal(calls.filter(c=>c.url.includes('firestore.googleapis')).length,0);
});
test('Firestore owner rule remains the final gate when a different verified Google account signs in',async()=>{
 const foreign=createDemoYardHandler({env:{...env,SLEUTELSTAD_DEMO_OWNER_EMAIL:''},fetchImpl:async(url)=>{
  if(String(url).includes('accounts:lookup'))return Response.json({users:[{localId:'other-uid',email:'other@example.com',emailVerified:true,providerUserInfo:[{providerId:'google.com'}]}]});
  return Response.json({error:{status:'PERMISSION_DENIED'}},{status:403});
 }});
 const response=await foreign(request());assert.equal(response.status,403);assert.match((await response.json()).error,/geen toegang/);
});
test('stores one owner-only Firestore payload and supports three fictitious student profiles with CAS',async()=>{
 const {handler,calls,read}=fixture();
 const first=await handler(request());assert.equal(first.status,200);const initial=await first.json();assert.equal(initial.state.pieces.length,0);assert.equal(initial.pilot,true);
 const state={...initialState(),playerName:'Noor',parcel:{...initialState().parcel,name:'Noors Bouwstad'},balance:750};
 const saved=await handler(request('POST','/?student=noor',{student:'noor',rev:0,state,operation:{type:'save'}}));assert.equal(saved.status,200);const data=await saved.json();assert.equal(data.rev,1);
 const doc=read();assert.deepEqual(Object.keys(doc.fields),['payload']);
 const other=await handler(request('GET','/?student=sam'));assert.equal((await other.json()).state.pieces.length,0);
 const clash=await handler(request('POST','/?student=noor',{student:'noor',rev:0,state,operation:{type:'save'}}));assert.equal(clash.status,409);
 const publish=await handler(request('POST','/?student=noor',{student:'noor',rev:1,state,operation:{type:'publish'}}));assert.equal(publish.status,200);
 assert.ok(calls.some(c=>new URL(c.url).searchParams.has('currentDocument.updateTime')));
 const gallery=await handler(request('GET','/?gallery=1&student=sam'));assert.equal((await gallery.json()).plots[0].name,'Noors Bouwstad');
 const visit=await handler(request('GET','/?student=sam&visit=noor'));const visiting=await visit.json();assert.equal(visiting.visitor,true);assert.equal(visiting.state.balance,0);
 assert.equal((await handler(request('GET','/?student=yara&visit=noor'))).status,404);
 assert.deepEqual((await (await handler(request('GET','/?gallery=1&student=yara'))).json()).plots,[]);
 assert.equal((await handler(request('POST','/?student=sam&visit=noor',{student:'sam',rev:0,state,operation:{type:'save'}}))).status,403);
 const invalid=await handler(request('POST','/?student=sam',{student:'sam',rev:0,state:{...state,pieces:Array(3001).fill({})},operation:{type:'save'}}));assert.equal(invalid.status,400);
});
test('accepts and persists a validated 3000-piece large-yard save',async()=>{
 const {handler}=fixture(),part=PARTS.find(p=>p.id==='erf-klinkers'),raw=initialState();
 raw.playerName='Noor';raw.parcel={...expandLargeYard(raw.parcel),name:'De Bouwstad'};
 for(const zone of yardZones(raw.parcel))for(let i=0;i<120;i++)raw.pieces.push({key:`p-test-${raw.pieces.length}`,partId:part.id,version:part.version,ix:zone.ix-8+i%17,iz:zone.iz-8+Math.floor(i/17),turn:0});
 const input=await handler(request());const version=await input.json();
 const saved=await handler(request('POST','/?student=noor',{student:'noor',rev:version.rev,state:raw,operation:{type:'import'}}));
 assert.equal(saved.status,200);assert.equal((await saved.json()).state.pieces.length,3000);
});
