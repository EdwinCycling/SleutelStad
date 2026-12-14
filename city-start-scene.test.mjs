import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

test('startstraat buigt naar dezelfde poort en gebruikt één oppervlak voor wereld en kaart',async()=>{
 const {arrivalCenter,ARRIVAL_SURFACES}=await import('./dist/neighborhood-transition.js');
 assert.equal(arrivalCenter(-27),0);
 assert.ok(arrivalCenter(-2)-arrivalCenter(10)>.65);
 assert.ok(arrivalCenter(-2)-arrivalCenter(-17)>1.65);
 assert.ok(ARRIVAL_SURFACES.some(p=>p.kind==='klinker'));
 assert.ok(ARRIVAL_SURFACES.some(p=>p.kind==='band'));
 for(const f of ['world','game'])
  assert.match(readFileSync(new URL('./dist/'+f+'.js',import.meta.url),'utf8'),/ARRIVAL_SURFACES/);
});

test('WebGL is eerste keus, maar een mislukte initialisatie houdt Spelen niet tegen',async()=>{
 const {chooseCityGraphics}=await import('./dist/city-graphics.js');
 const format=(mode)=>({mode});
 assert.deepEqual(chooseCityGraphics({webgl:()=>format('WebGL'),canvas:()=>format('Canvas')}),{mode:'WebGL'});
 assert.deepEqual(chooseCityGraphics({webgl:()=>{throw Error('GPU geweigerd');},canvas:()=>format('Canvas')}),{mode:'Canvas'});
 assert.deepEqual(chooseCityGraphics({webgl:()=>null,canvas:()=>format('Canvas')}),{mode:'Canvas'});
});

test('alle weg- en stoepvlakken zijn van boven zichtbaar in WebGL',async()=>{
 const {upFacingSurfaceTriangles,ARRIVAL_SURFACES,TRAM_SURFACES}=await import('./dist/neighborhood-transition.js');
 for(const {points,y} of [...ARRIVAL_SURFACES,...TRAM_SURFACES]){
  const v=upFacingSurfaceTriangles(points,y);
  for(const i of [0,9]){
   const [ax,,az,bx,,bz,cx,,cz]=v.slice(i,i+9);
   assert.ok((bz-az)*(cx-ax)-(bx-ax)*(cz-az)>0);
  }
 }
});

test('de gevel aan de Bibliotheekstraat gebruikt aansluitende bestaande Blender-bouwdelen',async()=>{
 const {arrivalFrontages}=await import('./dist/arrival-frontages.js');
 const {bouwdoos}=await import('./dist/bouwdoos-manifest.js');
 const {arrivalCenter}=await import('./dist/neighborhood-transition.js');
 assert.equal(arrivalFrontages.length,2);
 const [row]=arrivalFrontages;
 assert.ok(row.parts.length>=17);
 assert.equal(row.parts.filter(p=>p.id==='dakpannen').length,3);
 assert.equal(row.plan.width,3*bouwdoos.grid.width);
 for(const {id,main,lite} of arrivalFrontages.flatMap(r=>r.parts)){
  assert.equal(main,'bouwdoos/'+bouwdoos.modules[id].glb);
  assert.equal(lite,'bouwdoos/'+bouwdoos.modules[id].lite);
  for(const path of [main,lite]) assert.ok(readFileSync(new URL('./dist/models/'+path,import.meta.url)).byteLength>8000);
 }
 for(const {collision:{x,z,a,c}} of arrivalFrontages)
 for(let q=z-c/2;q<=z+c/2;q+=.1)assert.ok(x-a/2>arrivalCenter(q)+3.6,'vrije rijbaan');
 assert.match(readFileSync(new URL('./dist/world.js',import.meta.url),'utf8'),/arrivalFrontages/);
});

test('het fonteinpleintje sluit met een uitloper direct aan op de stoep van de startstraat',async()=>{
 const {arrivalCenter,ARRIVAL_SURFACES}=await import('./dist/neighborhood-transition.js');
 const {FOUNTAIN}=await import('./dist/neighborhood-fixtures.js');
 const plaza=ARRIVAL_SURFACES.filter(p=>p.kind==='fonteinplein');
 assert.ok(plaza.length>=5);
 assert.ok(plaza.some(p=>p.points.some(([x,z])=>Math.abs(x-(arrivalCenter(z)+5.42))<.001)));
 assert.ok(plaza.some(p=>{
  const xs=p.points.map(([x])=>x),zs=p.points.map(([,z])=>z);
  return FOUNTAIN.x>=Math.min(...xs)&&FOUNTAIN.x<=Math.max(...xs)&&FOUNTAIN.z>=Math.min(...zs)&&FOUNTAIN.z<=Math.max(...zs);
 }));
});
