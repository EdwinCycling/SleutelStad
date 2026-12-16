import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState,restoreState,grantYardStressBudget} from './dist/steenwerf-core.js';

test('Bouwproefbudget werkt één keer, uitsluitend met expliciete lokale testbediening',()=>{
 const s=initialState(),pieces=structuredClone(s.pieces),stock=structuredClone(s.stock);
 assert.equal(grantYardStressBudget(s,'sleutelstad.netlify.app',true),false);
 assert.equal(grantYardStressBudget(s,'localhost',false),false);
 assert.equal(grantYardStressBudget(s,'localhost',true),true);
 assert.equal(s.balance,2008);
 assert.deepEqual(s.stock,stock);
 assert.deepEqual(s.pieces,pieces);
 assert.equal(grantYardStressBudget(restoreState(s),'localhost',true),false);
});
