import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('proeven staan achter een expliciete lokale keuze, niet op de normale route', async()=>{
  const {canOpenDevPrototypes}=await import('./dist/route-guidance.js');
  assert.equal(typeof canOpenDevPrototypes,'function');
  assert.equal(canOpenDevPrototypes(new URL('http://localhost:4173/')),false);
  assert.equal(canOpenDevPrototypes(new URL('http://localhost:4173/?proeven=1')),true);
  assert.equal(canOpenDevPrototypes(new URL('https://sleutelstad.netlify.app/?proeven=1')),false);
  const html=await readFile(new URL('./dist/steenwerf.html',import.meta.url),'utf8');
  assert.match(html,/id="walk-erf" hidden/);
});

test('hergebruikte fontein ligt buiten essentiële looproute en heeft een kleine herkenbare schaal',async()=>{
  const {FOUNTAIN, STREET_LAMPS, RADAR_POST}=await import('./dist/neighborhood-fixtures.js').catch(()=>({}));
  assert.ok(FOUNTAIN?.id);
  assert.equal(FOUNTAIN.id,'fontein');
  assert.ok(FOUNTAIN.x-FOUNTAIN.basinRadius>6.2 && FOUNTAIN.z+FOUNTAIN.basinRadius<12);
  assert.ok(FOUNTAIN.basinRadius>0.72&&FOUNTAIN.basinRadius<1.6);
  const {arrivalCenter}=await import('./dist/neighborhood-transition.js');
  assert.ok(STREET_LAMPS.every(p=>Math.abs(p.x-arrivalCenter(p.z))-p.diameter/2-.24>=3.49));
  assert.ok(RADAR_POST.boardWidth<1 && RADAR_POST.diameter<.18);
});

test('de fontein blokkeert de ronde rand, niet de denkbeeldige hoeken', async()=>{
  const {FOUNTAIN:f,isRoundObstacle}=await import('./dist/neighborhood-fixtures.js');
  assert.equal(isRoundObstacle(f.x+1.24,f.z,f),true);
  assert.equal(isRoundObstacle(f.x+1.15,f.z+1.15,f),false);
  assert.equal(isRoundObstacle(7,-16.5,f),false);
});
