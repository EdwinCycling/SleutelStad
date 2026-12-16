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
