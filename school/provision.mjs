import {createFirebaseSchool} from './firebase.mjs';
import {schoolLookupKey} from './firebase-config.mjs';
import {initialSchool,clean,upgradeQuestionBank} from './model.mjs';
import {randomUUID} from 'node:crypto';
import {shardsFor,splitStored} from './question-storage.mjs';
const [mode,...args]=process.argv.slice(2);
const safe=v=>typeof v==='string'&&/^[a-z][a-z0-9-]{2,43}$/.test(v);
function requireThat(condition,message){if(!condition)throw Error(message);}
const f=createFirebaseSchool(),db=f.firestore;
if(mode==='new-school'){
 const [id,code,title,leadUid]=args;
 requireThat(safe(id)&&leadUid,'Gebruik: new-school SCHOOL_ID SCHOOLCODE "Schoolnaam" FIREBASE_UID_HOOFDDOCENT');
 const uid=(await f.auth.getUser(leadUid));
 requireThat(!uid.disabled&&uid.providerData.some(p=>p.providerId==='google.com'),'De hoofddocent moet al met Google bij Firebase bekend zijn.');
 const state=initialSchool();upgradeQuestionBank(state);
 const questionShards=splitStored(state,'questions');state.questionBankRevision=randomUUID();
 state.school={id,name:clean(title,100)};
 state.groups=[];state.people=[{id:'hoofddocent',name:'Hoofddocent',role:'lead',groupIds:[],authUid:uid.uid,active:true}];
 const join=db.doc('schoolJoin/'+schoolLookupKey(code));const school=db.doc(`schools/${id}/app/state`);
 await db.runTransaction(async tx=>{const [a,b]=await Promise.all([tx.get(join),tx.get(school)]);
  requireThat(!a.exists&&!b.exists,'Die school of code bestaat al.');
  tx.create(join,{schoolId:id,active:true});tx.create(school,state);
  const spec=shardsFor.questions;
  questionShards.forEach((value,i)=>tx.create(db.doc(`schools/${id}/${spec.collection}/${spec.id(i)}`),value));
 });
 console.log('School gemaakt. Alleen de aangewezen hoofddocent heeft toegang.');
}else if(mode==='link-teacher'){
 const [school,person,uid]=args;
 requireThat(safe(school)&&person&&uid,'Gebruik: link-teacher SCHOOL_ID DOCENTPROFIEL_ID FIREBASE_UID');
 const u=await f.auth.getUser(uid);
 requireThat(!u.disabled&&u.providerData.some(p=>p.providerId==='google.com'),'Dit Firebase-account heeft geen Google-aanmelding.');
 await f.scope(school).update(s=>{
  const target=s.people.find(x=>x.id===person&&x.role==='teacher');
  requireThat(target&&!s.people.some(x=>x.id!==person&&x.authUid===uid),'Geen geldig docentprofiel of UID is al gekoppeld.');
  target.authUid=uid;
 });
 console.log('Google-identiteit gekoppeld aan het bestaande docentprofiel.');
}else throw Error('Kies new-school of link-teacher. De testschool mag alleen in de emulator worden gevuld.');
