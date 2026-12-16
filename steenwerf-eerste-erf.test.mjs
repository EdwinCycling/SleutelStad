import test from 'node:test';
import assert from 'node:assert/strict';
import * as guide from './dist/route-guidance.js';
import {initialState,restoreState,PARTS,SHED_LAYOUT,STARTING_BALANCE,awardCityQuest,CITY_QUEST_REWARD} from './dist/steenwerf-core.js';
import {gateChoice} from './dist/steenwerf-poort.js';

test('een nieuwe vrije speler begint op het erf, bestaande spelers en proefroutes niet',()=>{
  assert.equal(guide.shouldStartAtYard?.({wallet:initialState()}),true);
  assert.equal(guide.shouldStartAtYard({wallet:initialState(),resume:true}),false);
  assert.equal(guide.shouldStartAtYard({wallet:initialState(),skip:true}),false);
  for (const wallet of [{parcel:{entryGateId:'hout'}},{pieces:[{}]},{cityRewardDone:true},{jobDone:true}]) {
    assert.equal(guide.shouldStartAtYard({wallet}),false);
  }
});

test('gratis pad en compleet schuurtje in de startvoorraad zonder herhaaltoekenning',()=>{
  const state=initialState();
  assert.equal(state.stock['erf-klinkers'],2);
  assert.ok(PARTS.some(part=>part.id==='erf-klinkers'));
  const need={};
  for(const {partId} of SHED_LAYOUT)need[partId]=(need[partId]||0)+1;
  for(const [id,count] of Object.entries(need))assert.ok(state.stock[id]>=count,id);
  assert.deepEqual(gateChoice(null,'klaswijk.poort.eiken',STARTING_BALANCE),{kind:'free',cost:0});
  state.stock['erf-klinkers']--;
  assert.equal(restoreState(state).stock['erf-klinkers'],1);
  assert.equal(awardCityQuest(state),true);
  assert.equal(state.balance,STARTING_BALANCE+CITY_QUEST_REWARD);
});

test('speelnaam blijft lokaal bewaard, zonder sleutelkeuze of erfnaam te overschrijven',async()=>{
 const {normalizePlayName}=await import('./dist/steenwerf-core.js');
 assert.equal(normalizePlayName('  Zoë  Vos '),'Zoë Vos');
 for (const n of [' ','<naam>', 'a'.repeat(25),null,5,'A\tB']) assert.equal(normalizePlayName(n),null);
 const wallet=initialState();
 wallet.playerName='Zoë Vos'; wallet.parcel.name='Het Vossenhol';
 wallet.parcel.entryGateId='klaswijk.poort.eiken';
 const restored=restoreState(JSON.parse(JSON.stringify(wallet)));
 assert.equal(restored.playerName,'Zoë Vos');
 assert.equal(restored.parcel.name,'Het Vossenhol');
 assert.equal(guide.shouldStartAtYard({wallet:restored}),true);
 assert.equal(guide.shouldStartAtYard({wallet:restored,resume:true}),false);
 restored.firstIntroDone=true;
 assert.equal(guide.shouldStartAtYard({wallet:restoreState(restored)}),false);
 assert.equal(guide.shouldStartAtYard({wallet:{parcel:restored.parcel}}),false);
});

test('erfcapsule naast de doorloop, bereikbaar binnen het eerste bouwvak',async()=>{
 const {YARD_PORTAL}=await import('./dist/erfpoort.js');
 const {yardContains}=await import('./dist/steenwerf-zones.js');
 const p=initialState().parcel;
 assert.ok(Math.abs(YARD_PORTAL.x-p.gate.x)>=3.4);
 assert.ok(yardContains(p,YARD_PORTAL.x,YARD_PORTAL.z,.55));
 assert.ok(yardContains(p,YARD_PORTAL.x,YARD_PORTAL.z+1.6,.35));
});
