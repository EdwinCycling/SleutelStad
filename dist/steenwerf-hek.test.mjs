import test from 'node:test';
import assert from 'node:assert/strict';
import {canPlace, fenceJoints} from './steenwerf-core.js';

const segment=(key,ix,iz,turn=0,partId='erf-gaashek-laag')=>({key,ix,iz,turn,partId,version:'1.0.0'});

test('hekken vormen rechte naden en hoeken, zonder een opgeslagen extra onderdeel',()=>{
  const a=segment('a',0,0),b=segment('b',1,0),c=segment('c',1,0,1,'erf-lattenhek');
  assert.equal(fenceJoints([a]).length,0);
  assert.deepEqual(fenceJoints([a,b]),[{ix:1,iz:0,height:.5335}]);
  assert.deepEqual(fenceJoints([a,b,c]),[{ix:1,iz:0,height:.9715}]);
  assert.deepEqual(fenceJoints([a,b,segment('paal',1,0,0,'erf-paal')]),[]);
  assert.deepEqual(fenceJoints([a,segment('verder',2,0)]),[]);
});

test('een hek past aan een vrij uiteinde maar niet precies over een ander hek',()=>{
  const a=segment('a',0,0);
  assert.equal(canPlace(segment('zelfde-naad',1,0,2),[a],new Map()),false);
  assert.equal(canPlace(segment('naar-links',0,0,2),[a],new Map()),true);
  assert.equal(canPlace(segment('hoek',1,0,1),[a],new Map()),true);
});
