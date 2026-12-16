import test from 'node:test';
import assert from 'node:assert/strict';
import {createLocalTestProfiles,isLocalTestHost,normalizeTestName,stableProfileId,restoreProfileWallet} from './test-profiles.js';
import {STORAGE_KEY,STARTING_BALANCE,LOCAL_TEST_DUKATEN,restoreState,grantLocalTestDukaten} from '../steenwerf-core.js';
import {ACTIVE_TIME_KEY} from './mijn-stad.js';
class Store { constructor(){this.m=new Map();} get length(){return this.m.size;} key(i){return [...this.m.keys()][i]??null;} getItem(k){return this.m.has(String(k))?this.m.get(String(k)):null;} setItem(k,v){this.m.set(String(k),String(v));} removeItem(k){this.m.delete(String(k));} }
const ctx=(host='localhost',local=new Store(),session=new Store())=>({local,session,p:createLocalTestProfiles({hostname:host,local,session})});
test('local-only host detection excludes lookalike and production hosts',()=>{for(const h of ['localhost','127.0.0.1','::1','[::1]'])assert.equal(isLocalTestHost(h),true);for(const h of ['example.com','localhost.example','192.168.1.1',''] )assert.equal(isLocalTestHost(h),false);});
test('normalized names get stable profile ids and invalid names are rejected',()=>{assert.equal(stableProfileId(' Pim  '),stableProfileId('pim'));assert.notEqual(stableProfileId('Pim'),stableProfileId('Noor'));assert.equal(normalizeTestName('   '),null);assert.equal(normalizeTestName('Pim<script>'),null);});
test('A to B to A preserves separate wallet, route, clock, return state and parcel data',()=>{const {p}=ctx();const keys=[STORAGE_KEY,'sleutelstad:mijn-stad:route:v1:street','sleutelstad:mijn-stad:active-time:v1','sleutelstad:werf-return:v1','sleutelstad:kromme-erf:bookmark:v1'];p.selectName('Pim');for(const [i,k] of keys.entries())p.storage.setItem(k,`Pim-${i}`);p.selectName('Noor');for(const k of keys)assert.equal(p.storage.getItem(k),null);for(const [i,k] of keys.entries())p.storage.setItem(k,`Noor-${i}`);p.selectName('Pim');for(const [i,k] of keys.entries())assert.equal(p.storage.getItem(k),`Pim-${i}`);});
test('old unscoped save remains a separate legacy profile and is never copied',()=>{const {p,local}=ctx();local.setItem(STORAGE_KEY,JSON.stringify({schema:2,balance:23}));p.selectName('Pim');assert.equal(p.storage.getItem(STORAGE_KEY),null);p.storage.setItem(STORAGE_KEY,'pim');assert.notEqual(local.getItem(STORAGE_KEY),'pim');p.selectLegacy();assert.equal(p.storage.getItem(STORAGE_KEY),JSON.stringify({schema:2,balance:23}));assert.equal(p.hasLegacyData(),true);});
test('new named profiles receive the local test wallet once; legacy and production never get them',()=>{const {p}=ctx();p.selectName('Pim');let a=restoreProfileWallet(p,{key:STORAGE_KEY,restore:restoreState,grant:grantLocalTestDukaten,hostname:'localhost'});assert.equal(a.balance,STARTING_BALANCE+LOCAL_TEST_DUKATEN);a=restoreProfileWallet(p,{key:STORAGE_KEY,restore:restoreState,grant:grantLocalTestDukaten,hostname:'localhost'});assert.equal(a.balance,STARTING_BALANCE+LOCAL_TEST_DUKATEN);p.selectName('Noor');const b=restoreProfileWallet(p,{key:STORAGE_KEY,restore:restoreState,grant:grantLocalTestDukaten,hostname:'localhost'});assert.equal(b.balance,STARTING_BALANCE+LOCAL_TEST_DUKATEN);p.selectLegacy();const old=restoreProfileWallet(p,{key:STORAGE_KEY,restore:restoreState,grant:grantLocalTestDukaten,hostname:'localhost'});assert.equal(old.balance,8);const prod=ctx('example.com');prod.p.selectName('Pim');const noGrant=restoreProfileWallet(prod.p,{key:STORAGE_KEY,restore:restoreState,grant:grantLocalTestDukaten,hostname:'example.com'});assert.equal(noGrant.balance,8);});
test('non-local route uses native storage with no test profile selector enabled',()=>{const local=new Store(),session=new Store(),p=createLocalTestProfiles({hostname:'sleutelstad.example',local,session});assert.equal(p.enabled,false);assert.equal(p.storage,local);assert.equal(p.sessionStorage,session);assert.equal(p.current,null);});
test('selection persists per tab and the return key uses the selected profile namespace',()=>{const {p,session}=ctx();p.selectName('Pim');p.sessionStorage.setItem('sleutelstad:werf-return:v1','pim-return');p.selectName('Noor');assert.equal(p.sessionStorage.getItem('sleutelstad:werf-return:v1'),null);const again=createLocalTestProfiles({hostname:'localhost',local:new Store(),session});assert.equal(again.current.name,'Noor');});

test('een verouderde tab kan geen aankoop of reset over de nieuwste kavel schrijven', async () => {
  const {updateLocalSave} = await import('./local-save.js');
  const {buyPart} = await import('../steenwerf-core.js');
  const first = ctx();
  const second = ctx('localhost', first.local);
  first.p.selectName('Test A');
  second.p.selectName('Test A');
  const base = restoreProfileWallet(first.p, {key: STORAGE_KEY, restore: restoreState, grant: grantLocalTestDukaten, hostname: 'localhost'});
  const old = first.p.storage.getItem(STORAGE_KEY);
  assert.equal(second.p.storage.getItem(STORAGE_KEY), old);
  assert.equal(buyPart(base, 'kb-vloer'), true);
  const recent = JSON.stringify(base);
  assert.equal(updateLocalSave(first.p.storage, STORAGE_KEY, old, recent), true);
  assert.equal(updateLocalSave(second.p.storage, STORAGE_KEY, old, JSON.stringify({...JSON.parse(old), parcel: {...base.parcel, name: 'Oud'}})), false);
  assert.equal(updateLocalSave(second.p.storage, STORAGE_KEY, old, null), false);
  assert.equal(second.p.storage.getItem(STORAGE_KEY), recent);
  second.p.selectName('Test B');
  assert.equal(updateLocalSave(second.p.storage, STORAGE_KEY, null, 'andere speler'), true);
  assert.equal(first.p.storage.getItem(STORAGE_KEY), recent);
});
