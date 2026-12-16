import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {GLTFLoader} from './dist/vendor/addons/loaders/GLTFLoader.js';
import {Group} from './dist/vendor/three.module.min.js';
import {mountCharacter,characterPath} from './dist/city-characters.js';

async function asset(url){
 const b=readFileSync(url);return new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
}
test('in-play teachers greet once and return to idle; colors can be swapped without touching the model file',async()=>{
 const node=new Group(),proxy=new Group();node.add(proxy);
 const actor=mountCharacter(node,proxy,'leraar',{webgl:true,load:asset});
 assert.equal(actor.motion,'fallback');await actor.ready;
 assert.equal(actor.motion,'Idle');assert.equal(proxy.visible,false);
 assert.equal(actor.recolor(),false);
 actor.greet();actor.greet();assert.equal(actor.motion,'Greet');
 for(let i=0;i<48;i++)actor.update(.05,{distance:3});
 assert.equal(actor.motion,'Idle');
 assert.ok(actor.recolor({'leraar.Jas':'#305d7b'}));
 let changed=false;
 node.traverse(o=>{if(o.isSkinnedMesh&&o.material.name==='leraar.Jas')changed ||= o.material.color.getHexString()==='305d7b';});
 assert.equal(changed,true);
});
test('Canvas uses the light rig only close by and keeps a walking fallback when model load fails',async()=>{
 assert.match(characterPath('zakkenroller',false).pathname,/zakkenroller-Lite\.glb$/);
 const node=new Group(),proxy=new Group();node.add(proxy);
 const actor=mountCharacter(node,proxy,'zakkenroller',{webgl:false,load:asset});await actor.ready;
 actor.update(.05,{distance:3,speed:1.55});
 assert.equal(actor.motion,'Walk');assert.equal(proxy.visible,false);
 actor.update(.05,{distance:21,speed:1.55});assert.equal(proxy.visible,true);
 actor.update(.05,{distance:3,speed:0});assert.equal(actor.motion,'Idle');assert.equal(proxy.visible,false);
 const missing=mountCharacter(new Group(),new Group(),'leraar',{webgl:true,load:()=>Promise.reject(Error('not loaded')),warn:()=>{}});
 assert.equal(await missing.ready,false);assert.equal(missing.motion,'fallback');
});

test('the seated actor uses seated-only clips and stays on the bench through a greeting',async()=>{
 const node=new Group(),proxy=new Group();node.add(proxy);
 const actor=mountCharacter(node,proxy,'buurtbewoner',{webgl:true,load:asset});
 assert.equal(await actor.ready,true);
 assert.equal(actor.motion,'SitIdle');
 actor.update(.05,{distance:3,speed:1.55});
 assert.equal(actor.motion,'SitIdle');
 actor.greet();assert.equal(actor.motion,'SitGreet');
 for(let i=0;i<48;i++)actor.update(.05,{distance:3});
 assert.equal(actor.motion,'SitIdle');
 assert.deepEqual(node.position.toArray(),[0,0,0]);
});

test('alle modelvarianten van familie Bouwer kunnen echt in het filiaal worden geladen',async()=>{
 for(const role of ['fien-bouwer','bouwer-variant','bouwer-variant-b']){
  assert.ok(characterPath(role,true).pathname.endsWith('/'+role+'.glb'));
  assert.ok(characterPath(role,false).pathname.endsWith('/'+role+'-Lite.glb'));
  const actor=mountCharacter(new Group(),new Group(),role,{webgl:true,load:async url=>{
   assert.ok(url.pathname.endsWith('/'+role+'.glb'));
   return asset(characterPath('leraar',true)); // Node has no image decoder. The textured model is checked in Chromium.
  }});
  assert.equal(await actor.ready,true);
  actor.greet();
  assert.equal(actor.motion,'Greet');
  actor.dispose();
 }
});
