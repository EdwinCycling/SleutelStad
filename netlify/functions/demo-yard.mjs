import {gzipSync, gunzipSync} from 'node:zlib';
import {initialState, restoreState, placementLimit} from '../../dist/steenwerf-core.js';

const PERSONAS = Object.freeze({noor:'Noor', sam:'Sam', yara:'Yara'});
const CLASS=Object.freeze({noor:'wolken',sam:'wolken',yara:'wind'});
const canVisit=(viewer,owner)=>viewer!==owner&&Object.hasOwn(CLASS,viewer)&&CLASS[viewer]===CLASS[owner];
const MAX_COMPRESSED = 750_000;
// Public Firebase web configuration for the isolated Sleutelstad Test project.
// Firebase API keys identify this project; authorization is enforced by
// Identity Toolkit and the deployed Firestore rules, never by this key.
const PUBLIC_TEST_CONFIG=Object.freeze({apiKey:'AIzaSyDQXDNw-Y9e47-qGzw_7bfjKBJx_W4RNns',projectId:'sleutelstad-test',authDomain:'sleutelstad-test.firebaseapp.com',appId:'1:562617375333:web:52ca104bee47cb6157448c'});
const noCache = {'cache-control':'no-store','content-type':'application/json; charset=utf-8','x-content-type-options':'nosniff'};
const reply = (data,status=200)=>new Response(JSON.stringify(data),{status,headers:noCache});
const compressed = value=>gzipSync(Buffer.from(JSON.stringify(value))).toString('base64');
const expanded = value=>JSON.parse(gunzipSync(Buffer.from(value,'base64'),{maxOutputLength:5_000_000}).toString('utf8'));
const names=['FIREBASE_API_KEY','FIREBASE_PROJECT_ID','FIREBASE_AUTH_DOMAIN','FIREBASE_APP_ID','SLEUTELSTAD_DEMO_OWNER_EMAIL'];
const getRuntimeEnv=()=>Object.fromEntries(names.map(name=>[name,globalThis.Netlify?.env?.get?.(name) ?? process.env[name] ?? '']));

function demoConfig(env){
 const publicConfig={apiKey:env.FIREBASE_API_KEY||PUBLIC_TEST_CONFIG.apiKey,projectId:env.FIREBASE_PROJECT_ID||PUBLIC_TEST_CONFIG.projectId,authDomain:env.FIREBASE_AUTH_DOMAIN||PUBLIC_TEST_CONFIG.authDomain,appId:env.FIREBASE_APP_ID||PUBLIC_TEST_CONFIG.appId};
 const configured=Boolean(publicConfig.apiKey&&publicConfig.projectId&&publicConfig.authDomain&&publicConfig.appId);
 return {configured,ownerEmail:(env.SLEUTELSTAD_DEMO_OWNER_EMAIL||'').trim().toLowerCase(),publicConfig};
}
function firestoreUrl(projectId,uid){
 return `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/sleutelstadDemoPilots/${encodeURIComponent(uid)}`;
}
async function verifyToken(token,{apiKey,ownerEmail,fetchImpl}){
 if(!token) throw Object.assign(Error('Log eerst in met het goedgekeurde Google-account.'),{status:401});
 const response=await fetchImpl(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,{
  method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({idToken:token}),signal:AbortSignal.timeout(10000)
 });
 if(!response.ok) throw Object.assign(Error('Je Google-aanmelding kon niet worden gecontroleerd. Meld opnieuw aan.'),{status:401});
 const data=await response.json(),user=data.users?.[0];
 if(!user?.localId||!user.emailVerified||!user.providerUserInfo?.some(p=>p.providerId==='google.com')||(ownerEmail&&String(user.email||'').toLowerCase()!==ownerEmail))
  throw Object.assign(Error('Gebruik het toegestane, geverifieerde Google-account voor deze privé-test.'),{status:403});
 return {uid:user.localId,email:user.email};
}
function freshPayload(uid){
 return {schema:1,ownerUid:uid,students:Object.fromEntries(Object.keys(PERSONAS).map(id=>{const state=initialState();state.playerName=PERSONAS[id];state.firstIntroDone=true;state.parcel={...state.parcel,name:`${PERSONAS[id]}'s Bouwplaats`};return [id,{rev:0,state,published:null}]})),updatedAt:new Date().toISOString()};
}
async function readPayload(url,token,fetchImpl,uid){
 const response=await fetchImpl(url,{headers:{authorization:`Bearer ${token}`},signal:AbortSignal.timeout(10000)});
 if(response.status===404)return {payload:freshPayload(uid),updateTime:null};
 if(response.status===403) throw Object.assign(Error('Dit Google-account heeft geen toegang tot de privé-test. Gebruik het goedgekeurde account.'),{status:403});
 if(!response.ok) throw Object.assign(Error('De privé-opslag is niet bereikbaar. Controleer Firebase Firestore.'),{status:502});
 const doc=await response.json();
 try{
  const payload=expanded(doc.fields?.payload?.stringValue||'');
  if(payload.schema!==1||payload.ownerUid!==uid)throw Error('wrong owner');
  for(const id of Object.keys(PERSONAS))if(!payload.students?.[id])payload.students[id]={rev:0,state:initialState(),published:null};
  return {payload,updateTime:doc.updateTime};
 }catch{throw Object.assign(Error('De opgeslagen testkavel is beschadigd; er is niets overschreven.'),{status:500});}
}
async function writePayload(url,token,fetchImpl,payload,updateTime){
 const body=compressed(payload);
 if(body.length>MAX_COMPRESSED)throw Object.assign(Error('Deze testkavel is te groot voor één veilige Firestore-save.'),{status:413});
 const endpoint=new URL(url);endpoint.searchParams.set('updateMask.fieldPaths','payload');
 if(updateTime)endpoint.searchParams.set('currentDocument.updateTime',updateTime);
 else endpoint.searchParams.set('currentDocument.exists','false');
 const response=await fetchImpl(endpoint,{method:'PATCH',headers:{authorization:`Bearer ${token}`,'content-type':'application/json'},
  body:JSON.stringify({fields:{payload:{stringValue:body}}}),signal:AbortSignal.timeout(15000)});
 if(response.status===409||response.status===412)throw Object.assign(Error('Deze bouwplaats is in een ander venster gewijzigd. Herlaad hem eerst.'),{status:409});
 if(!response.ok)throw Object.assign(Error('Opslaan in Firebase is mislukt. Controleer de Firestore-regels en probeer opnieuw.'),{status:502});
 return response.json();
}
function normalizeState(input){
 if(!input||typeof input!=='object'||!Array.isArray(input.pieces)||input.pieces.length>3000)throw Object.assign(Error('De testkavel moet maximaal 3.000 onderdelen bevatten.'),{status:400});
 const state=restoreState(input);
 if(state.pieces.length!==input.pieces.length)throw Object.assign(Error('De kavel bevat onderdelen die niet bij deze bouwdoos passen.'),{status:400});
 if(!state.playerName)state.playerName='Noor';
 if(!state.parcel?.name)throw Object.assign(Error('Geef je bouwplaats eerst een naam.'),{status:400});
 return state;
}

export function createDemoYardHandler({env,fetchImpl=fetch}={}){
 return async function handler(request){
  const runtimeEnv=typeof env==='function'?env():env||getRuntimeEnv();
  const cfg=demoConfig(runtimeEnv);
  const url=new URL(request.url);
  if(request.method==='GET'&&url.searchParams.get('config')==='1')return reply({configured:cfg.configured,publicConfig:cfg.publicConfig,privacy:'Alleen Edwin kan inloggen; Noor, Sam en Yara zijn fictieve testprofielen.'});
  if(!cfg.configured)return reply({error:'De privé-demo is nog niet geconfigureerd. Firebase-webconfig en de toegestane eigenaar ontbreken.'},503);
  try{
   const token=(request.headers.get('authorization')||'').match(/^Bearer (.+)$/i)?.[1];
   const owner=await verifyToken(token,{apiKey:cfg.publicConfig.apiKey,ownerEmail:cfg.ownerEmail,fetchImpl});
   const base=firestoreUrl(cfg.publicConfig.projectId,owner.uid),student=url.searchParams.get('student')||'noor';
   if(!Object.hasOwn(PERSONAS,student))return reply({error:'Kies Noor, Sam of Yara.'},400);
   if(request.method==='GET'&&url.searchParams.get('gallery')==='1'){
    const {payload}=await readPayload(base,token,fetchImpl,owner.uid);
    return reply({plots:Object.entries(payload.students).filter(([id,p])=>p.published&&canVisit(student,id)).map(([id,p])=>({id,player:PERSONAS[id],name:p.published.parcel.name}))});
   }
   const {payload,updateTime}=await readPayload(base,token,fetchImpl,owner.uid), profile=payload.students[student];
   const visit=url.searchParams.get('visit');
   if(visit!==null){
    if(request.method!=='GET')return reply({error:'Je bent op bezoek. Je kunt niets aanpassen.'},403);
    const target=canVisit(student,visit)?payload.students[visit]:null;
    if(!target?.published)return reply({error:'Dit erf is niet gedeeld met jouw klas.'},404);
    return reply({state:{...initialState(),...target.published,balance:0,stock:{},starterKitGranted:true,playerName:PERSONAS[visit]},rev:target.rev,canUndo:false,published:true,visitor:true,pilot:true});
   }
   if(request.method==='GET')return reply({state:profile.state,rev:profile.rev,canUndo:profile.rev>0,published:!!profile.published,pilot:true,visitor:false});
   if(request.method!=='POST')return reply({error:'Gebruik GET of POST.'},405);
   const bodyText=await request.text();
   if(bodyText.length>2_500_000)return reply({error:'De invoer is te groot.'},413);
   let body;try{body=JSON.parse(bodyText);}catch{return reply({error:'Gebruik geldige JSON.'},400);}
   if(body.student!==student||!Number.isSafeInteger(body.rev)||body.rev!==profile.rev)return reply({error:'Je erf is elders gewijzigd. Herlaad eerst.'},409);
   if(body.operation?.type==='publish')profile.published={schema:profile.state.schema,parcel:profile.state.parcel,pieces:profile.state.pieces};
   else if(body.operation?.type==='unpublish')profile.published=null;
   else profile.state=normalizeState(body.state);
   profile.rev++;payload.updatedAt=new Date().toISOString();
   await writePayload(base,token,fetchImpl,payload,updateTime);
   return reply({state:profile.state,rev:profile.rev,canUndo:profile.rev>0,published:!!profile.published,pilot:true,visitor:false});
  }catch(error){return reply({error:error.message||'De testdienst is niet beschikbaar.'},error.status||500);}
 };
}

export default createDemoYardHandler();
