import {spawn} from 'node:child_process';
import {access,mkdir,readFile,writeFile,rename,readdir,rm} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const here=fileURLToPath(new URL('.',import.meta.url)), project='demo-sleutelstad';
const java=process.env.SLEUTELSTAD_JAVA||'java';
const pilotPath=process.env.SLEUTELSTAD_BOUWSTAD_FIXTURE;
const firestorePort=pilotPath?8185:8184,schoolPort=pilotPath?18773:18770;
if(pilotPath&&!process.env.SLEUTELSTAD_BACKUP_DIR)throw Error('Kies een aparte herstelmap voor de Bouwstad-proef.');
const jar=process.env.FIRESTORE_EMULATOR_JAR||resolve(here,'cloud-firestore-emulator-v1.22.0.jar');
const backup=process.env.SLEUTELSTAD_BACKUP_DIR?resolve(process.env.SLEUTELSTAD_BACKUP_DIR):resolve(here,'backups');await mkdir(backup,{recursive:true});
const marker=resolve(backup,'latest.txt');
const path=await readFile(marker,'utf8').then(s=>s.trim(),()=>null);
let pathArgs=[];
if(path&&/^snap-\d+$/.test(path)){
 const metadata=resolve(backup,path,'firestore','firestore.overall_export_metadata');
 await access(metadata);pathArgs=['--import-data',metadata];
}
const em=spawn(java,['-jar',jar,'--host','127.0.0.1','--port',String(firestorePort),'--project_id',project,'--rules',resolve(here,'firestore.rules'),...pathArgs],{windowsHide:true,stdio:['ignore','pipe','pipe']});
try {
 await new Promise((ok,fail)=>{
  let recent='';const timer=setTimeout(()=>fail(Error('Firestore startte niet op tijd.')),30000);
  const out=d=>{recent=(recent+String(d)).slice(-1600);if(recent.includes('Dev App Server is now running.')){clearTimeout(timer);ok();}};
  em.stdout.on('data',out);em.stderr.on('data',out);
  em.once('error',e=>{clearTimeout(timer);fail(e);});
  em.once('exit',c=>{clearTimeout(timer);fail(Error(`Firestore stopte (${c}). ${recent}`));});
 });
 const {schoolServer}=await import('./server.mjs');
 const {schoolStore}=await import('./firestore.mjs');
 const store=schoolStore({port:firestorePort,schoolId:pilotPath?'de-vlieger-bouwstad':'de-vlieger'});
 let exportTail=Promise.resolve();
 async function persist(){
  const name='snap-'+Date.now();
  const dir=resolve(backup,name);await mkdir(dir,{recursive:true});
  const response=await fetch(`http://127.0.0.1:${firestorePort}/emulator/v1/projects/${project}:export`,{
   method:'POST',headers:{'content-type':'application/json'},signal:AbortSignal.timeout(15000),body:JSON.stringify({
    database:`projects/${project}/databases/(default)`,export_directory:dir,export_name:'firestore'
   })});
  if(!response.ok)throw Error('Firestore-export mislukt.');
  await access(resolve(dir,'firestore','firestore.overall_export_metadata'));
  const next=resolve(backup,'latest-new.txt');await writeFile(next,name,'utf8');await rename(next,marker);
  const known=(await readdir(backup,{withFileTypes:true})).filter(entry=>entry.isDirectory()&&/^snap-\d{13}$/.test(entry.name)).map(entry=>entry.name).sort().reverse();
  for(const old of known.slice(2)) await rm(resolve(backup,old),{recursive:true,force:true});
 }
 const schedule=()=>{exportTail=exportTail.then(persist).catch(e=>{console.warn('Geen nieuwe herstelkopie:',e.message);});};
 const db={read:store.read,async update(fn,opts){const value=await store.update(fn,opts);schedule();return value;}};
 let yardPilot=null;
 if(pilotPath){
  const {makeYardPilot}=await import('./yard-pilot.mjs');
  yardPilot=makeYardPilot(JSON.parse(await readFile(pilotPath,'utf8')));
  await db.update(s=>yardPilot.seed(s),{bank:false});
 }
 const server=schoolServer({db,yardPilot});
 await new Promise((ok,fail)=>{server.once('error',fail);server.listen(schoolPort,'127.0.0.1',ok);});
 console.log(`De Vlieger draait op http://127.0.0.1:${schoolPort}/school/`);
 em.once('exit',()=>server.close());
 const close=()=>server.close(()=>void exportTail.finally(()=>em.kill()));
 process.once('SIGINT',close);process.once('SIGTERM',close);
}catch(e){em.kill();throw e;}
