import {test} from 'node:test';
import assert from 'node:assert/strict';
import {makeHorseTrial} from './dist/steenwerf-paarden-proef.js';
import {horseEnclosureStatus} from './dist/steenwerf-rijden.js';

test('Paardenweide: dezelfde erfregels, vier verschillende dieren en een passend ponyzadel',()=>{
 const a=makeHorseTrial(),b=makeHorseTrial();
 const gate=a.pieces.find(p=>p.partId==='erf-draaipoort');
 const animals=a.pieces.filter(p=>p.partId.startsWith('paard-')||p.partId.startsWith('pony-'));
 assert.equal(new Set(animals.map(x=>x.partId)).size,4);
 for(const animal of animals){
  assert.equal(horseEnclosureStatus(a.pieces,animal).allowed,true);
  assert.equal(horseEnclosureStatus(a.pieces,animal,new Set([gate.key])).allowed,false);
 }
 const [pony]=animals.filter(p=>p.partId==='pony-bont');
 const fitted=a.pieces.find(p=>p.partId==='zadel-pony');
 assert.deepEqual([fitted.ix,fitted.iz,fitted.turn],[pony.ix,pony.iz,pony.turn]);
 a.pieces.pop();a.stock['zadel-pony']=0;
 assert.equal(b.pieces.length,a.pieces.length+1);
 assert.equal(b.stock['zadel-pony'],2);
});
