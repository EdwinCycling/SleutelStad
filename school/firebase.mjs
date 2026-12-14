import {randomBytes,randomUUID} from 'node:crypto';
import {initializeApp,getApps,applicationDefault} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';
import {getFirestore} from 'firebase-admin/firestore';
import {firebaseConfig,schoolLookupKey,pupilMail} from './firebase-config.mjs';
import {shardsFor,joinStored,splitStored,changedShards} from './question-storage.mjs';
const roleProvider={lead:'google.com',teacher:'google.com',student:'password'};
const sessionMs=2*60*60*1000;
const reject=(message,status=403)=>{throw Object.assign(Error(message),{status});};
const idIsValid=id=>typeof id==='string'&&/^[a-z][a-z0-9-]{2,43}$/.test(id);
export function createFirebaseSchool(cfg=firebaseConfig()){
 const app=getApps().find(a=>a.name===cfg.projectId)||initializeApp({projectId:cfg.projectId,...(!cfg.emulated?{credential:applicationDefault()}: {})},cfg.projectId);
 const auth=getAuth(app),firestore=getFirestore(app);
 const scope=id=>{
  if(!idIsValid(id))reject('Onbekende school.');
  const ref=firestore.doc(`schools/${id}/app/state`);
  const requireData=s=>{if(!s.exists)reject('Deze school is niet beschikbaar.');return s.data();};
  const shard=(key,i)=>{
   const spec=shardsFor[key];return firestore.doc(`schools/${id}/${spec.collection}/${spec.id(i)}`);
  };
  async function load(tx,bank){
   const core=requireData(await tx.get(ref)),state={...core},keys=bank?['questions','requests']:['requests'],stored={};
   await Promise.all(keys.map(async key=>{
    const spec=shardsFor[key],count=core[spec.count];
    if(count===undefined){stored[key]=[];return;}
    if(!Number.isInteger(count)||count<0||count>spec.max)reject('Ongeldige schoolopslag.');
    const snaps=count?await tx.getAll(...Array.from({length:count},(_,i)=>shard(key,i))):[];
    stored[key]=snaps.map(s=>s.data());state[key]=joinStored(core,key,stored[key]);
   }));
   return {state,stored,keys};
  }
  return {read:async({bank=true}={})=>firestore.runTransaction(async tx=>(await load(tx,bank)).state,{readOnly:true}),
   update:(fn,{bank=true}={})=>firestore.runTransaction(async tx=>{
    const {state,stored,keys}=await load(tx,bank),before=structuredClone(stored),result=fn(state),core={...state};
    for(const key of keys){
     const spec=shardsFor[key],after=splitStored(core,key),indexes=changedShards(before[key],after);
     if(indexes.length||before[key].length!==after.length||!core[spec.rev])core[spec.rev]=randomUUID();
     for(const i of indexes)tx.set(shard(key,i),after[i]);
     for(let i=after.length;i<before[key].length;i++)tx.delete(shard(key,i));
    }
    tx.set(ref,core);return result;
   }),yard: (uid,fn,write)=>firestore.runTransaction(async tx=>{
   if(typeof uid!=='string'||!/^[-a-zA-Z0-9_]{1,48}$/.test(uid))reject('Ongeldige leerling.');
   const plot=firestore.doc(`schools/${id}/yards/${uid}`);
   const [{state},yardSnap]=await Promise.all([load(tx,false),tx.get(plot)]);
   const {value,next}=fn(state,yardSnap.exists?yardSnap.data():null);
   if(write)tx.set(plot,next);
   return value;
  })};
 };
 async function select(code){
  let key;try{key=schoolLookupKey(code);}catch{reject('Controleer de schoolcode.');}
  const join=(await firestore.doc('schoolJoin/'+key).get()).data();
  if(!join?.active||!idIsValid(join.schoolId))reject('Controleer de schoolcode.');
  return join.schoolId;
 }
 async function verifyPupil(school,body){
  let email;try{email=pupilMail(school,body.alias);}catch{reject('Controleer je leerling-ID of toegangscode.');}
  if(typeof body.access!=='string'||!/^[A-Za-z0-9_-]{16,64}$/.test(body.access))reject('Controleer je leerling-ID of toegangscode.');
  const endpoint=cfg.emulated?`http://${cfg.authHost}/identitytoolkit.googleapis.com`:'https://identitytoolkit.googleapis.com';
  const r=await fetch(endpoint+'/v1/accounts:signInWithPassword?key='+encodeURIComponent(cfg.apiKey),{
   method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email,password:body.access,returnSecureToken:true}),signal:AbortSignal.timeout(6000),
  });
  const result=await r.json();
  if(!r.ok||!result.idToken)reject('Controleer je leerling-ID of toegangscode.');
  return result.idToken;
 }
 async function verify(idToken){
  if(typeof idToken!=='string'||idToken.length>12000)reject('Log opnieuw in.',401);
  try{return await auth.verifyIdToken(idToken,true);}catch{reject('Log opnieuw in.',401);}
 }
 function canUse(data,claims){
  return data.people.find(p=>p.active!==false&&p.authUid===claims.uid&&roleProvider[p.role]===claims.firebase?.sign_in_provider);
 }
 return {
  firestore,auth,scope,config:cfg,
  async issuePupil(school){
   if(!idIsValid(school))reject('Onbekende school.');
   const alias=randomBytes(4).toString('hex').replace(/^(....)/,'$1-');
   const access=randomBytes(18).toString('base64url');
   const user=await auth.createUser({uid:randomUUID(),email:pupilMail(school,alias),password:access});
   return {uid:user.uid,alias,access};
  },
  disableUser:uid=>auth.updateUser(uid,{disabled:true}),
  deleteUser:uid=>auth.deleteUser(uid),
  clientInfo:{mode:'firebase',firebase:{apiKey:cfg.apiKey,authDomain:cfg.authDomain,projectId:cfg.projectId},...(cfg.emulated?{authEmulator:'http://'+cfg.authHost}:{})},
  async login(body){
   const school=await select(body.code), db=scope(school);
   const idToken=body.method==='student'?await verifyPupil(school,body):body.idToken;
   const claims=await verify(idToken), core=await db.read({bank:false});
   const user=canUse(core,claims);
   if(!user||!Number.isFinite(claims.auth_time)||Date.now()/1000-claims.auth_time>5*60)reject('Dit account heeft geen toegang tot deze school of je moet opnieuw inloggen.');
   const session=await auth.createSessionCookie(idToken,{expiresIn:sessionMs});
   return {session,school,state:user.role==='student'?core:await db.read(),user,ttl:sessionMs/1000};
  },
  async session(school,cookie){
   if(!idIsValid(school)||typeof cookie!=='string'||cookie.length>12000)return null;
   let claims;try{claims=await auth.verifySessionCookie(cookie,true);}catch{return null;}
   return {db:scope(school),claims,who:data=>canUse(data,claims)};
  }
 };
}
