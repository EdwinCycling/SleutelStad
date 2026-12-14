import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceActiveTime, emptyTime, shouldCountTime, loadWallet, routeProgressKey, readRouteProgress, writeRouteProgress, clearRouteProgress, createActiveClock, ACTIVE_TIME_KEY, loadRouteSave, saveRouteGame, hasResumableProgress, mountMyCity } from './mijn-stad.js';

test('active time increments only the active local counters and caps delayed frames', () => {
  const start = emptyTime('2026-12-13');
  const next = advanceActiveTime(start, 1400, '2026-12-13');
  assert.equal(next.todayMs, 1400);
  assert.equal(next.totalMs, 1400);
  const delayed = advanceActiveTime(next, 90_000, '2026-12-13');
  assert.equal(delayed.totalMs, 3400);
});

test('active time resets today on a new local day and never decrements', () => {
  const next = advanceActiveTime({ version: 1, day: '2026-12-12', todayMs: 7000, totalMs: 9000 }, -300, '2026-12-13');
  assert.deepEqual(next, { version: 1, day: '2026-12-13', todayMs: 0, totalMs: 9000 });
});

test('menu, hidden tab, pause and idle time are excluded', () => {
  const active = { playing: true, menuOpen: false, visible: true, now: 50_000, lastActivity: 40_001, idleMs: 60_000 };
  assert.equal(shouldCountTime(active), true);
  assert.equal(shouldCountTime({ ...active, playing: false }), false);
  assert.equal(shouldCountTime({ ...active, menuOpen: true }), false);
  assert.equal(shouldCountTime({ ...active, visible: false }), false);
  assert.equal(shouldCountTime({ ...active, now: 100_001 }), false);
});

test('shared menu reads the existing Steenwerf wallet without a new wallet key', () => {
  const saved = {
    schema: 1, balance: 31, jobDone: true, cityRewardDone: true, starterKitGranted: true,
    stock: { blind: 5, raam: 1 },
    pieces: [{ key: 'kept', partId: 'deur', version: '1.0.0', ix: 0, iz: 2, turn: 0 }]
  };
  const wallet = loadWallet({ getItem: key => key === 'sleutelstad:steenwerf:v1' ? JSON.stringify(saved) : null });
  assert.equal(wallet.balance, 31);
  assert.equal(wallet.stock.blind, 5);
  assert.equal(wallet.pieces[0].key, 'kept');
  assert.equal(wallet.cityRewardDone, true);
});


test('route completion is isolated by lesson identity and explicit restart clears only that route', () => {
  const a={title:'Straat A',group:7,questions:[{id:'same',title:'Rivier?',subject:'Aardrijkskunde',station:'pc',level:1}]};
  const b={...a,title:'Lescode B'};
  const values=new Map();const storage={getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
  assert.notEqual(routeProgressKey(a),routeProgressKey(b));
  assert.equal(writeRouteProgress(storage,a,new Set(['same'])),true);
  assert.deepEqual([...readRouteProgress(storage,a)],['same']);
  assert.equal(readRouteProgress(storage,b).size,0);
  clearRouteProgress(storage,a);
  assert.equal(readRouteProgress(storage,a).size,0);
});

test('two fallback-locked clocks do not double count; stale destroy cannot overwrite the current owner', () => {
  const values=new Map();const storage={getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
  let time=10_000;const callbacks=[];
  const doc={hidden:false,addEventListener(){},removeEventListener(){}};const win={addEventListener(){},removeEventListener(){}};
  const opts={storage,doc,win,nav:{},now:()=>time,setIntervalFn:cb=>(callbacks.push(cb),callbacks.length-1),clearIntervalFn(){}};
  const first=createActiveClock(opts),second=createActiveClock(opts);
  first.activity();second.activity();first.setPlaying(true);second.setPlaying(true);
  time+=1000;callbacks[0]();callbacks[1]();
  assert.equal(JSON.parse(values.get(ACTIVE_TIME_KEY)).totalMs,1000);
  first.setPlaying(false);second.activity();time+=1000;callbacks[1]();
  const owned=JSON.parse(values.get(ACTIVE_TIME_KEY)).totalMs;
  first.destroy();
  assert.equal(JSON.parse(values.get(ACTIVE_TIME_KEY)).totalMs,owned);
  second.destroy();
});


test('legacy ID-only route save migrates as completed with unknown score and no invented bonus', () => {
  const lesson={title:'Legacy',group:7,questions:[{id:'r1',title:'Vraag',subject:'Taal',station:'pc',level:1}]};
  const values=new Map([[routeProgressKey(lesson),JSON.stringify(['r1'])]]);
  const storage={getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v)};
  const old=loadRouteSave(storage,lesson);
  assert.deepEqual([...old.completed],['r1']);
  assert.equal(old.game,null);assert.equal(old.bonus,null);assert.equal(old.legacy,true);
  const migrated={...old.game,score:0,errors:0,step:1,keys:0,open:false,stolen:false,hit:false,done:false,scoreKnown:false};
  saveRouteGame(storage,lesson,old.completed,migrated,0);
  const loaded=loadRouteSave(storage,lesson);assert.equal(loaded.legacy,false);assert.equal(loaded.game.scoreKnown,false);assert.equal(loaded.bonus,0);
});

test('a 13-point route checkpoint survives reload exactly and stays lesson-isolated', () => {
  const a={title:'Molen',group:7,questions:[{id:'mill',title:'Welke molen?',subject:'Rekenen',station:'pc',level:1}]};
  const b={...a,title:'Andere les'};const values=new Map();
  const storage={getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v)};
  const game={score:13,errors:0,step:1,keys:0,open:false,stolen:false,hit:false,done:false};
  saveRouteGame(storage,a,new Set(['mill']),game,3);
  const resumed=loadRouteSave(storage,a);
  assert.equal(resumed.game.score,13);assert.equal(resumed.bonus,3);assert.deepEqual([...resumed.completed],['mill']);
  assert.equal(loadRouteSave(storage,b).completed.size,0);
});

test('real mount opens/closes with optional callbacks and restores focus', async () => {
  class Fake {
    constructor(tab=''){this.dataset={tab};this.attrs={};this.listeners={};this.classList={add(){}};this.open=false;this.value='';this.parts={};}
    set innerHTML(value){this.html=value;}
    setAttribute(k,v){this.attrs[k]=v;}
    addEventListener(k,fn){this.listeners[k]=fn;}
    querySelector(sel){return this.parts[sel]||(this.parts[sel]=new Fake());}
    querySelectorAll(sel){return sel==='[role=tab]'?this.tabs:[];}
    replaceChildren(){}
    append(){}
    focus(){globalThis.document.activeElement=this;}
    showModal(){this.open=true;}
    close(){this.open=false;this.listeners.close?.();}
  }
  const oldDocument=globalThis.document,oldFetch=globalThis.fetch;
  const focusTarget=new Fake(),tabs=['stuff','quests','progress'].map(x=>new Fake(x));
  const dialog=new Fake();dialog.tabs=tabs;const root=new Fake();
  globalThis.document={body:root,activeElement:focusTarget,createElement:tag=>tag==='dialog'?dialog:new Fake()};
  globalThis.fetch=()=>Promise.reject(Error('offline'));
  try {
    for(const callbacks of [true,false]){
      let opened=0,closed=0;
      const panel=mountMyCity({root,getSnapshot:()=>({wallet:{balance:0,stock:{},pieces:[]},assignments:[],time:{}}),...(callbacks?{onOpen:()=>opened++,onClose:()=>closed++}:{})});
      panel.open();assert.equal(panel.isOpen,true);panel.close();assert.equal(panel.isOpen,false);assert.equal(globalThis.document.activeElement,focusTarget);
      if(callbacks){assert.equal(opened,1);assert.equal(closed,1);}
    }
  } finally {globalThis.document=oldDocument;globalThis.fetch=oldFetch;}
});


test('start action says Ga verder only for progress the route loader can resume', () => {
  assert.equal(hasResumableProgress({completed:new Set(),game:null}),false);
  assert.equal(hasResumableProgress({completed:new Set(),game:{score:0,errors:0,step:0,keys:0,open:false,stolen:false,hit:false,done:false},bonus:0}),false);
  assert.equal(hasResumableProgress({completed:new Set(['river']),game:null}),true);
  assert.equal(hasResumableProgress({completed:new Set(),game:{score:0,errors:1,step:0,keys:0},bonus:0}),true);
  assert.equal(hasResumableProgress({completed:new Set(),game:{score:13,step:1},bonus:3}),true);
});
