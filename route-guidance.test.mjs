import test from 'node:test';
import assert from 'node:assert/strict';
import {shouldNudgeCityShop, streetShopNudge} from './dist/route-guidance.js';

test('first city task plus reward points players to the shop', () => {
  assert.equal(shouldNudgeCityShop({streetRoute: true, rewardDone: true, completedCount: 1}), true);
  assert.match(streetShopNudge(12), /12 dukaten.*radar.*De Steenwerf/i);
  assert.match(streetShopNudge(12), /verder met de opdrachten/i);
});

test('the hint stays out of custom lessons and later checkpoints', () => {
  assert.equal(shouldNudgeCityShop({streetRoute: false, rewardDone: true, completedCount: 1}), false);
  assert.equal(shouldNudgeCityShop({streetRoute: true, rewardDone: false, completedCount: 1}), false);
  assert.equal(shouldNudgeCityShop({streetRoute: true, rewardDone: true, completedCount: 2}), false);
});
