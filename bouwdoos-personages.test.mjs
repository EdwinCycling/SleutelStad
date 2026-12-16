import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {test} from 'node:test';
import {strict as assert} from 'node:assert';

const bases=['fien-bouwer','bouwer-variant','bouwer-variant-b'];
test('De Bouwdoos gebruikt unieke gezichtstexturen met dezelfde beweegbare WebGL-rig en een Lite-model',()=>{
  const atlases=new Set();
  for(const id of bases){
    const sizes=[];
    for(const lite of ['', '-Lite']){
      const src=readFileSync(new URL(`./dist/models/personages/${id}${lite}.glb`,import.meta.url));
      assert.equal(src.toString('ascii',0,4),'glTF');
      const end=20+src.readUInt32LE(12);
      const g=JSON.parse(src.toString('utf8',20,end));
      const face=g.meshes.find(m=>m.name==='Gelaat.001');
      assert.ok(face,id);
      const pix=g.materials[face.primitives[0].material].pbrMetallicRoughness.baseColorTexture;
      assert.ok(pix,id);
      assert.ok(face.primitives[0].attributes.TEXCOORD_0!==undefined,id);
      const image=g.images[g.textures[pix.index].source];
      const pixels=g.bufferViews[image.bufferView], loc=end+8+(pixels.byteOffset??0);
      if(!lite) atlases.add(createHash('sha256').update(src.subarray(loc,loc+pixels.byteLength)).digest('hex'));
      assert.deepEqual(g.animations.map(a=>a.name),['Idle','Walk','Greet']);
      assert.ok(g.skins.some(s=>s.joints.length>=16),id);
      sizes.push(src.length);
    }
    assert.ok(sizes[1]<sizes[0],id);
    assert.ok(sizes[0]<3_050_000,id);
  }
  assert.equal(atlases.size,bases.length);
});
