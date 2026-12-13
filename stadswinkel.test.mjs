import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState,restoreState,awardCityQuest,buyPart,CITY_QUEST_REWARD} from './dist/steenwerf-core.js';

test('een stadsbeloning blijft eenmalig na opslaan en aankoop',()=>{
  const wallet=initialState();
  const start=wallet.balance;
  assert.equal(awardCityQuest(wallet),true);
  assert.equal(wallet.balance,start+CITY_QUEST_REWARD);
  assert.equal(buyPart(wallet,'blind'),true);
  const reopened=restoreState(JSON.parse(JSON.stringify(wallet)));
  assert.equal(awardCityQuest(reopened),false);
  assert.equal(reopened.balance,start+CITY_QUEST_REWARD-4);
  assert.equal(reopened.stock.blind,initialState().stock.blind+1);
});

test('de stadswinkel biedt plaatsbare Korenbloemdelen en straatmeubels uit dezelfde voorraad', async () => {
  const { cityShopParts } = await import('./dist/steenwerf-core.js');
  const wallet = initialState();
  awardCityQuest(wallet);
  const items = cityShopParts(wallet);
  for (const id of ['blind', 'kb-vloer', 'kb-wand', 'kb-raam', 'kb-deur', 'kb-dakvlak', 'kb-nok', 'bank', 'plantenbak']) {
    assert.ok(items.some(item => item.part.id === id), id);
  }
  assert.equal(buyPart(wallet, 'kb-vloer'), true);
  assert.equal(cityShopParts(restoreState(wallet)).find(item => item.part.id === 'kb-vloer').stock, 1);
});

test('lokaal testtegoed is eenmalig, opent de winkel zonder opdracht en bewaart de oude voortgang', async () => {
  const { grantLocalTestDukaten, cityShopUnlocked, PARTS, LOCAL_TEST_DUKATEN } = await import('./dist/steenwerf-core.js');
  const state = initialState();
  assert.equal(grantLocalTestDukaten(state, 'sleutelstad.example'), false);
  assert.equal(cityShopUnlocked(state, 'sleutelstad.example'), false);
  assert.equal(grantLocalTestDukaten(state, 'localhost'), true);
  assert.ok(state.balance >= PARTS.reduce((n,p)=>n+p.price,0));
  assert.equal(state.cityRewardDone, false);
  assert.equal(cityShopUnlocked(state, 'localhost'), true);
  assert.equal(cityShopUnlocked(state, 'sleutelstad.example'), false);
  assert.equal(buyPart(state, 'kb-vloer'), true);
  const reopened = restoreState(JSON.parse(JSON.stringify(state)));
  assert.equal(grantLocalTestDukaten(reopened, 'localhost'), false);
  assert.equal(reopened.balance, LOCAL_TEST_DUKATEN + initialState().balance - 3);
  assert.equal(reopened.stock['kb-vloer'], 1);
});
