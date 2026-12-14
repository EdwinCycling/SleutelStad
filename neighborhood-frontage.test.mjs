import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const world = readFileSync(new URL('./dist/world.js',import.meta.url), 'utf8');

test('bibliotheekramen hebben één kozijnprojectie op hun eigen gevelpaneel', async () => {
 const {LIBRARY_WINDOWS: windows} = await import('./dist/neighborhood-frontage.js');
 assert.equal(windows.length,2);
 for (const w of windows) {
  assert.ok(w.x-w.width/2 > w.wallLeft && w.x+w.width/2 < w.wallRight);
  assert.ok(w.z > 1.14 && w.z < 1.21);
  assert.ok(w.y-w.height/2 > .34 && w.y+w.height/2 < 2.26);
 }
 assert.match(world,/of LIBRARY_WINDOWS/);
 assert.match(world,/userData\.frontageFace\s*=/);
 assert.doesNotMatch(world,/\[-10\.45,-5\.7\]/);
});

test('winkelpalen vormen de hoeken, niet een tweede vernauwing vóór de toonbank', async () => {
 const {SHOP_FRONTAGE: s} = await import('./dist/neighborhood-frontage.js');
 for(const p of s.posts) {
  assert.equal(p.x,s.x-1.43);
  assert.ok(Math.abs(Math.abs(p.z-s.z)-s.sideWallOffset) < s.postWidth);
 }
 assert.ok(s.posts[1].z-s.posts[0].z-s.postWidth > 2.7);
 assert.match(world,/of SHOP_FRONTAGE\.posts/);
});
