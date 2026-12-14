import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

test('route buigt van de oude weg naar de remise en verbindt een echte zijsteeg en plein',async()=>{
 const {tramCenter,tramSurfaceAt,TRAM_REJOIN,TRAMREMISE}=await import('./dist/neighborhood-transition.js');
 assert.equal(tramCenter(-27),0);
 assert.ok(tramCenter(-40)>3);
 for(let z=-27.05;z>-41;z-=.12){
   const x=tramCenter(z);
   assert.equal(tramSurfaceAt(x,z),'road');
   assert.ok(tramSurfaceAt(x+4.4,z));
 }
 const {x,z,plazaX}=TRAM_REJOIN;
 for(let p=plazaX;p<=x;p+=.08)assert.ok(tramSurfaceAt(p,z),'gat bij '+p);
 assert.equal(tramSurfaceAt(plazaX,z),'plaza');
 assert.ok(Math.abs(tramCenter(TRAMREMISE.summaryZ)-TRAMREMISE.summaryX)<.3);
 const world=readFileSync(new URL('./dist/world.js',import.meta.url),'utf8');
 const game=readFileSync(new URL('./dist/game.js',import.meta.url),'utf8');
 assert.match(world,/addGroundSurfaces\(TRAM_SURFACES/);
 assert.match(game,/CITY_MAP_SURFACES=\[\.\.\.ARRIVAL_SURFACES,\.\.\.TRAM_SURFACES\]/);
});
