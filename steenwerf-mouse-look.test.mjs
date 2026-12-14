import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const code=readFileSync(new URL('./dist/steenwerf.js',import.meta.url),'utf8');

test('Rondlopen leest muissleepbeweging en blijft gescheiden van plaatsen',()=>{
 const input=code.slice(code.indexOf('function bindCanvasInput()'),code.indexOf('window.addEventListener(\'keydown\''));
 assert.match(input,/if\s*\(walking\)[\s\S]*walkPlayer\.yaw\s*[-+]=/);
 assert.match(input,/walkPlayer\.pitch\s*=\s*Math\.max/);
 assert.match(input,/if\s*\(!walking\s*&&\s*!moved\)\s*void pickOrPlace/);
 assert.match(code,/camera\.rotation\.set\(walkPlayer\.pitch, walkPlayer\.yaw, 0\)/);
 assert.match(input,/lostpointercapture/);
});
