import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ENTRY_GATES} from './steenwerf-poort-data.js';
import {gateChoice,entryGateWalkShapes} from './steenwerf-poort.js';
import {initialState,restoreState,isWalkBlocked,PARCEL} from './steenwerf-core.js';

const [first,second]=ENTRY_GATES.map(g=>g.id);
test('all 14 selectable gate styles have valid GLBs and preview files',()=>{
  assert.equal(new Set(ENTRY_GATES.map(x=>x.id)).size,14);
  for(const g of ENTRY_GATES){
    assert.equal(readFileSync(new URL('./models/'+g.path,import.meta.url)).subarray(0,4).toString(),'glTF');
    assert.equal(readFileSync(new URL('./'+g.preview,import.meta.url)).subarray(0,2).toString('hex'),'ffd8');
  }
});
test('first choice is free and each later distinct choice is explicitly priced',()=>{
  assert.deepEqual(gateChoice(null,first,0),{kind:'free',cost:0});
  assert.deepEqual(gateChoice(first,first,0),{kind:'same',cost:0});
  assert.deepEqual(gateChoice(first,second,24),{kind:'insufficient',cost:25});
  assert.deepEqual(gateChoice(first,second,25),{kind:'paid',cost:25});
  assert.equal(gateChoice(first,'bad-id',99).kind,'invalid');
});
test('old saves keep their balance and stock; chosen gate survives restore',()=>{
  const legacy=initialState(); legacy.balance=53;
  assert.equal(restoreState(legacy).parcel.entryGateId,undefined);
  legacy.parcel.entryGateId=second;
  const restored=restoreState(JSON.parse(JSON.stringify(legacy)));
  assert.equal(restored.parcel.entryGateId,second);assert.equal(restored.balance,53);
  assert.deepEqual(restored.stock,legacy.stock);
});
test('pedestrian can pass down the middle but not through either column',()=>{
  const c=entryGateWalkShapes(PARCEL.gate);
  for(let z=PARCEL.gate.z-2;z<PARCEL.gate.z+2;z+=.1)assert.equal(isWalkBlocked(0,z,.3,c),false);
  for(const x of [-1.85,1.85])assert.equal(isWalkBlocked(x,PARCEL.gate.z,.3,c),true);
});

test('picker hides later pricing on first visit, handles a failed load and ignores a double click',async()=>{
  const {mountEntryGatePicker}=await import('./steenwerf-poort.js');
  const el=()=>({children:[],attrs:{},append(...a){this.children.push(...a)},setAttribute(k,v){this.attrs[k]=v},focus(){}});
  const cards={...el(),querySelector(){return null},get firstElementChild(){return this.children[0]}};
  const title=el(),status=el(),cancel=el(),submit=el(),changeButton=el();
  const selectors={'h2':title,'.gate-cards':cards,'[role=status]':status,'[data-gate-cancel]':cancel,'[data-gate-submit]':submit};
  const dialog={open:false,querySelector:k=>selectors[k],addEventListener(){},showModal(){this.open=true},close(){this.open=false}};
  const previous=globalThis.document; globalThis.document={createElement:el,activeElement:el()};
  try{
    let id,balance=27,calls=0,fail=true,finish;
    const picker=mountEntryGatePicker({dialog,changeButton,read:()=>({id,balance}),
      commit:async(next,cost)=>{calls++;if(fail)throw Error('Modelfout');await new Promise(r=>{finish=r});id=next;balance-=cost;}});
    picker.open(true);cards.children[0].onclick();
    assert.equal(cards.children.length,14);
    assert.equal(title.textContent,'Kies je poort');
    assert.equal(submit.textContent,'Kies deze poort');assert.equal(cancel.hidden,true);
    await submit.onclick();assert.equal(dialog.open,true);assert.equal(balance,27);assert.equal(status.textContent,'Modelfout');
    fail=false;const firstCommit=submit.onclick();await submit.onclick();assert.equal(calls,2);finish();await firstCommit;
    assert.equal(balance,27);assert.equal(dialog.open,false);
    changeButton.onclick();cards.children[1].onclick();assert.equal(submit.textContent,'Wissel voor 25 dukaten');
    cancel.onclick();assert.equal(balance,27);assert.equal(id,first);
    changeButton.onclick();cards.children[1].onclick();const paid=submit.onclick();await submit.onclick();
    assert.equal(calls,3);finish();await paid;assert.equal(balance,2);assert.equal(id,second);
    changeButton.onclick();cards.children[0].onclick();assert.equal(submit.disabled,true);
  }finally{globalThis.document=previous;}
});
