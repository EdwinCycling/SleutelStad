import {createHash} from 'node:crypto';
const isLoopbackEndpoint=v=>/^127\.0\.0\.1:[1-9]\d{0,4}$/.test(v)&&Number(v.split(':')[1])<=65535;
export function normalizeSchoolCode(value){
 const code=typeof value==='string'?value.trim().toUpperCase():'';
 if(!/^[A-Z0-9-]{4,24}$/.test(code))throw Error('Controleer de schoolcode.');
 return code;
}
export function normalizePupilAlias(value){
 const alias=typeof value==='string'?value.trim().toLowerCase():'';
 if(!/^[a-z0-9]{4}-[a-z0-9]{4}$/.test(alias))throw Error('Controleer de leerling-ID.');
 return alias;
}
export const schoolLookupKey=code=>createHash('sha256').update('sleutelstad:school:'+normalizeSchoolCode(code)).digest('hex');
export const pupilMail=(school,alias)=>`${school}.${normalizePupilAlias(alias)}@leerling.sleutelstad.invalid`;
export function firebaseConfig(env=process.env){
 const projectId=env.SLEUTELSTAD_FIREBASE_PROJECT||'';
 if(!/^[a-z][a-z0-9-]{5,29}$/.test(projectId))throw Error('Stel het Firebase-project expliciet in.');
 const origin=new URL(env.SLEUTELSTAD_FIREBASE_ORIGIN||'http://127.0.0.1:18770');
 if(origin.username||origin.password||origin.pathname!=='/'||origin.search||origin.hash)throw Error('Verwacht één toegestane oorsprong, geen pad.');
 const authHost=env.FIREBASE_AUTH_EMULATOR_HOST,fireHost=env.FIRESTORE_EMULATOR_HOST,emulated=projectId.startsWith('demo-');
 if(emulated){
  if(!isLoopbackEndpoint(authHost)||!isLoopbackEndpoint(fireHost)||origin.hostname!=='127.0.0.1'||origin.protocol!=='http:')throw Error('Firebase-testmodus vereist beide emulators op loopback.');
 }else{
  if(authHost||fireHost||origin.protocol!=='https:'||['127.0.0.1','localhost','[::1]'].includes(origin.hostname))throw Error('Cloudmodus vereist HTTPS en mag geen emulators gebruiken.');
 }
 const apiKey=env.SLEUTELSTAD_WEB_API_KEY||(emulated?'demo-api-key':'');
 const authDomain=env.SLEUTELSTAD_FIREBASE_AUTH_DOMAIN||(emulated?'localhost':null);
 if(!apiKey||!authDomain||!/^[a-zA-Z0-9.-]+$/.test(authDomain))throw Error('Firebase-webconfiguratie ontbreekt.');
 return {projectId,origin:origin.origin,emulated,apiKey,authDomain,authHost};
}
