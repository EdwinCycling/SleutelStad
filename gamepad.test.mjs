import test from 'node:test';
import assert from 'node:assert/strict';
import { createGamepadInput, radialStick, menuStep } from './dist/ui/gamepad.js';

function fakePad(options={}) {
  const pad={index:0,connected:true,mapping:'standard',axes:[0,0,0,0],
    buttons:Array.from({length:17},()=>({pressed:false})), ...options};
  pad.press=(i,on=true)=>{pad.buttons[i]={pressed:on};return pad;};
  return pad;
}

test('standard gamepad connection and stick drift leave keyboard hints active',()=>{
  const pad=fakePad({axes:[.1,-.13,0,0]});
  const input=createGamepadInput(()=>[null,pad]);
  const frame=input.poll();
  assert.equal(input.mode,'keyboard');
  assert.equal(frame.moveY,0);
  assert.equal(frame.pressed.size,0);
});

test('both sticks keep analog strength and diagonal movement has unit length',()=>{
  const pad=fakePad({axes:[1,-1,.42,.3]});
  const input=createGamepadInput(()=>[pad]);
  const frame=input.poll();
  assert.equal(input.mode,'gamepad');
  assert.ok(Math.abs(Math.hypot(frame.moveX,frame.moveY)-1)<1e-10);
  assert.ok(frame.moveY<0&&frame.lookX>0&&frame.lookY>0);
  assert.ok(Math.hypot(frame.lookX,frame.lookY)<.51);
  assert.deepEqual(radialStick(NaN,Infinity),[0,0]);
});

test('face buttons, View and Menu fire once per new press; user can go back to keyboard',()=>{
  let pad=fakePad().press(0).press(2).press(3).press(8).press(9);
  const input=createGamepadInput(()=>[pad]);
  assert.deepEqual([...input.poll().pressed],['confirm','radar','city','map','menu']);
  assert.equal(input.poll().pressed.size,0);
  input.useKeyboard();
  assert.equal(input.poll().pressed.size,0);
  assert.equal(input.mode,'keyboard');
  pad.press(0,false);
  input.poll();
  pad.press(0);
  assert.equal(input.poll().pressed.has('confirm'),true);
  assert.equal(input.mode,'gamepad');
  pad=null;
  assert.equal(input.poll().moveX,0);
  assert.equal(input.mode,'keyboard');
});

test('holding a stick does not retake input from the keyboard; a new movement does',()=>{
  const pad=fakePad({axes:[0,-.8,0,0]});
  const input=createGamepadInput(()=>[pad]);
  assert.ok(input.poll().moveY<0);
  input.useKeyboard();
  for(let i=0;i<80;i++){pad.axes[1]=-.80+.002*(i%3);assert.equal(input.poll().moveY,0);}
  pad.axes[1]=0;input.poll();
  pad.axes[1]=.9;
  assert.ok(input.poll().moveY>0);
  assert.equal(input.mode,'gamepad');
});

test('a held button across blur cannot confirm until released and pressed again',()=>{
  const pad=fakePad().press(0);
  const input=createGamepadInput(()=>[pad]);
  assert.equal(input.poll(false).pressed.size,0);
  assert.equal(input.poll(true).pressed.size,0);
  pad.press(0,false);input.poll();
  pad.press(0);
  assert.equal(input.poll().pressed.has('confirm'),true);
});

test('unmapped and disallowed Gamepad API never open a menu or interrupt keyboard mode',()=>{
  const legacy=fakePad({mapping:''}).press(0);
  assert.equal(createGamepadInput(()=>[legacy]).poll().pressed.size,0);
  const blocked=createGamepadInput(()=>{throw Error('Permission policy');});
  assert.equal(blocked.poll().moveY,0);
  assert.equal(blocked.mode,'keyboard');
});

test('menus traverse forward/backward and wrap on real directions only',()=>{
  assert.equal(menuStep(new Set(['down'])) ,1);
  assert.equal(menuStep(new Set(['left'])),-1);
  assert.equal(menuStep(new Set(['up','down'])),0);
  assert.equal(menuStep(new Set(['confirm'])),0);
});
