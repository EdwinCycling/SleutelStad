import test from 'node:test';
import assert from 'node:assert/strict';
import {generate,loadedIndexes,shortSave,loadSave,walkHeight,normalizeSeed} from './dist/world-code.js';
test('world is repeatable and the two examples differ in topology',()=>{let t=generate('TUIN-01',0),p=generate('PLEIN-02',0);assert.deepEqual(t,generate('tuin-01',0));assert.notEqual(t.variant,p.variant); assert.notDeepEqual(t.path,p.path);});
test('chunk doors line up and every path joins both ends',()=>{for(const seed of ['TUIN-01','PLEIN-02','DE-DEMO'])for(let i=0;i<100;i++){const a=generate(seed,i),b=generate(seed,i+1);assert.equal(a.exit,b.entry);assert.equal(a.path[0][0],a.entry);assert.ok(a.links.every(([x,y])=>x!==y));}});
test('only up to three nearby segments are loaded',()=>{for(const z of [1,-12,-30,-700])assert.ok(loadedIndexes(z,true).length<=3);assert.deepEqual(loadedIndexes(-1,false),[0]);});
test('a compact versioned save contains state, not buildings',()=>{const text=shortSave('TUIN-01',{x:2,z:-25,floor:0,yaw:.25,key:false,gate:true});assert.ok(text.length<110);assert.equal(loadSave(text,'TUIN-01').gate,true);assert.equal(loadSave(text,'PLEIN-02'),null);assert.equal(loadSave(text.replace('"v":1','"v":9'),'TUIN-01'),null);});
test('stairs rise gradually and atrium gallery can return to ground',()=>{assert.equal(walkHeight(-4,-2,0),0);assert.ok(walkHeight(-4,-4,0)>1);assert.equal(walkHeight(-4,-7.2,2.9),3);assert.equal(walkHeight(0,-8.4,3),3);assert.equal(walkHeight(0,-8.4,0),0);});
test('there is no oversized or unsafe seed',()=>{assert.equal(normalizeSeed('  groen-12  '),'GROEN-12');assert.throws(()=>normalizeSeed('X'.repeat(30)));assert.throws(()=>normalizeSeed('<svg>'));});
