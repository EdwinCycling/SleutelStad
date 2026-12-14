import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/vendor/three.module.min.js';
import {canvasRenderer} from './dist/fallback.js';

test('scheef geprojecteerde bibliotheekbaksteen wordt binnen het gevelvlak getekend',()=>{
  let trace=[];
  const context = new Proxy({}, {get:(_,key)=>key==='createLinearGradient'?()=>({addColorStop(){}}):
    (...a)=>trace.push([key,...a]),set:()=>true});
  const canvas = {getContext:()=>context};
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(64,1,.08,140);
  camera.position.set(1.3,1.67,4);
  camera.lookAt(0,1.1,0);
  const texture={width:512,height:256};
  const mat=new T.MeshStandardMaterial({color:'#bd8b71'});
  mat.userData.fallbackTexture=texture;
  mat.userData.clipFallbackTexture=true;
  const mesh=new T.Mesh(new T.BoxGeometry(),mat);
  mesh.scale.set(2,2,.2);
  scene.add(mesh);
  const renderer=canvasRenderer(canvas);
  renderer.setSize(520,520);
  renderer.render(scene,camera);
  const draws=trace.map((op,i)=>[op,i]).filter(([op])=>op[0]==='drawImage');
  assert.equal(draws.length,2,'teken de twee driehoeken van het vlak');
  for(const [,index] of draws){
    const ops=trace.slice(trace.map(op=>op[0]).lastIndexOf('save',index),index);
    assert.ok(ops.find(op=>op[0]==='clip'),'elk beelddeel wordt afgeknipt op de driehoek');
  }
});
