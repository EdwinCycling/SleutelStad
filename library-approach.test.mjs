import test from 'node:test';
import assert from 'node:assert/strict';

test('bibliotheekentree sluit zonder sprong aan op bestaande stoep en binnenvloer', async () => {
  const {libraryApproach} = await import('./dist/library-approach.js').catch(() => ({}));
  assert.equal(typeof libraryApproach,'function');
  const route=libraryApproach();
  const surface=(x,z)=>route.find(p=>x>=p.x0&&x<=p.x1&&z>=p.z0&&z<=p.z1);
  assert.ok(surface(-6.2,3.8));
  for (let x=-8.1;x<=-6.2;x+=.05) assert.ok(surface(x,3.8),'stoepaansluiting '+x);
  for (let z=1;z<=4.74;z+=.05) assert.ok(surface(-8.1,z),'drempelaansluiting '+z);
  assert.ok(route.every(p=>p.x1<=-6.2 && p.y>=.055 && p.y<=.061));
  assert.ok(route.filter(p=>p.layer===1).length>65);
});
