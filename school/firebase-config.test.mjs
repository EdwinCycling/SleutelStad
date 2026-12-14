import test from 'node:test';
import assert from 'node:assert/strict';
import {firebaseConfig, normalizeSchoolCode, normalizePupilAlias, schoolLookupKey} from './firebase-config.mjs';

const project={SLEUTELSTAD_FIREBASE_PROJECT:'demo-sleutelstad',SLEUTELSTAD_FIREBASE_ORIGIN:'http://127.0.0.1:18770',FIREBASE_AUTH_EMULATOR_HOST:'127.0.0.1:9099',FIRESTORE_EMULATOR_HOST:'127.0.0.1:8184'};
test('emulatorconfiguratie blijft localhost en cloud accepteert alleen https zonder emulators',()=>{
 assert.equal(firebaseConfig(project).emulated,true);
 assert.throws(()=>firebaseConfig({...project,FIRESTORE_EMULATOR_HOST:''}));
 assert.throws(()=>firebaseConfig({...project,FIREBASE_AUTH_EMULATOR_HOST:'example.org:9099'}));
 assert.throws(()=>firebaseConfig({...project,SLEUTELSTAD_FIREBASE_PROJECT:'sleutelstad-live'}));
 assert.throws(()=>firebaseConfig({SLEUTELSTAD_FIREBASE_PROJECT:'sleutelstad-live',SLEUTELSTAD_FIREBASE_ORIGIN:'http://game.example.org'}));
 assert.equal(firebaseConfig({SLEUTELSTAD_FIREBASE_PROJECT:'sleutelstad-live',SLEUTELSTAD_FIREBASE_ORIGIN:'https://game.example.org',SLEUTELSTAD_WEB_API_KEY:'fake-but-configured',SLEUTELSTAD_FIREBASE_AUTH_DOMAIN:'sleutelstad-live.firebaseapp.com'}).emulated,false);
});
test('schoolcode en leerlingeigen alias hebben begrensde, verschillende sleutels',()=>{
 assert.equal(normalizeSchoolCode(' Vlieger '),'VLIEGER');
 assert.equal(normalizePupilAlias(' XJ48-7KQ2 '),'xj48-7kq2');
 assert.throws(()=>normalizeSchoolCode('../andere-school'));
 assert.throws(()=>normalizePupilAlias('Noor@example.org'));
 assert.notEqual(schoolLookupKey('NOORD'),schoolLookupKey('ZUID'));
});
