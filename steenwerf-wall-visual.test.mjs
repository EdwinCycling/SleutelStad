import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/vendor/three.module.min.js';
import {decorateInteriorWall} from './dist/steenwerf-wall-visual.js';

test('verf vervangt alleen de naar binnen gerichte wandvlakken, niet trim of gevel', () => {
  const group = new T.Group();
  const base = new T.Mesh(new T.BoxGeometry(2.4,3.2,.04),new T.MeshStandardMaterial({name:'Vuren'}));
  const trim = new T.Mesh(new T.BoxGeometry(.04,3.2,.04),new T.MeshStandardMaterial({name:'Eik'}));
  const outside = new T.Mesh(new T.BoxGeometry(2.4,3.2,.04),new T.MeshStandardMaterial({name:'Zweeds rood'}));
  const source = base.geometry, original = base.material, trimMaterial = trim.material, exterior = outside.material;
  group.add(base,trim,outside);
  decorateInteriorWall(group,'saliegroen');
  assert.equal(base.children.length,1);
  assert.equal(base.children[0].material.color.getHexString(),'849a82');
  assert.equal(base.children[0].geometry.index.count,6);
  assert.equal(base.geometry.index.count,30);
  assert.equal(base.material,original);
  assert.equal(trim.material,trimMaterial);
  assert.equal(outside.material,exterior);
  group.rotation.y=Math.PI/2;
  decorateInteriorWall(group,'hout');
  assert.equal(base.children.length,0);
  assert.equal(base.geometry,source);
});
