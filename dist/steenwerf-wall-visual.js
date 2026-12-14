import * as T from './vendor/three.module.min.js';
import { WALL_FINISHES } from './steenwerf-finish.js';

const originals = new WeakMap(), projected = new WeakMap(), variants = new WeakMap();
let linen;

function linenTexture() {
  if (linen) return linen;
  const surface = document.createElement('canvas');
  surface.width = 256; surface.height = 256;
  const ctx = surface.getContext('2d');
  ctx.fillStyle = '#ded1b5';
  ctx.fillRect(0,0,256,256);
  for (let x=0;x<256;x+=32) {
    ctx.fillStyle = '#eee3cb'; ctx.fillRect(x+12,0,9,256);
    ctx.fillStyle = '#c9ba9c'; ctx.fillRect(x+10,0,1,256);
  }
  ctx.fillStyle = '#6f543414';
  for (let y=0;y<256;y+=4) ctx.fillRect(0,y,256,1);
  linen = new T.CanvasTexture(surface);
  linen.flipY = false;
  linen.wrapS = linen.wrapT = T.RepeatWrapping;
  linen.colorSpace = T.SRGBColorSpace;
  return linen;
}

function linenUV(source) {
  if (!projected.has(source)) {
    const geometry = source.clone(), position = geometry.getAttribute('position');
    const uv = new Float32Array(position.count * 2);
    for (let i=0;i<position.count;i++) {
      uv[i*2] = position.getX(i) * 1.15;
      uv[i*2+1] = -position.getY(i) * 1.15;
    }
    geometry.setAttribute('uv',new T.BufferAttribute(uv,2));
    projected.set(source,geometry);
  }
  return projected.get(source);
}

function variant(source, finish) {
  let choices = variants.get(source);
  if (!choices) { choices = new Map(); variants.set(source, choices); }
  if (!choices.has(finish)) {
    const material = source.clone();
    material.name = finish;
    material.color.set(finish === 'linnen' ? '#ffffff' : WALL_FINISHES[finish].swatch);
    material.map = finish === 'linnen' ? linenTexture() : null;
    if (finish === 'linnen') {
      material.normalMap = null;
      material.roughnessMap = null;
      material.metalnessMap = null;
      material.aoMap = null;
    }
    material.roughness = .92;
    material.needsUpdate = true;
    material.userData.canvasBaseHex = WALL_FINISHES[finish].swatch.slice(1);
    choices.set(finish,material);
  }
  return choices.get(finish);
}

const splitCache = new WeakMap();
function splitWallFaces(source) {
  if (splitCache.has(source)) return splitCache.get(source);
  const position = source.getAttribute('position'), index = source.getIndex();
  const inside = [], rest = [];
  const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  for (let i=0;i+2<(index?.count ?? position.count);i+=3) {
    const ids = index ? [index.getX(i),index.getX(i+1),index.getX(i+2)] : [i,i+1,i+2];
    a.fromBufferAttribute(position, ids[0]);
    b.fromBufferAttribute(position, ids[1]).sub(a);
    c.fromBufferAttribute(position, ids[2]).sub(a);
    b.cross(c);
    // Keep side faces, all outward triangles, and the oak trim in their source material.
    (b.z < -.5 * b.length() ? inside : rest).push(...ids);
  }
  const pick = indices => {
    const geometry = source.clone();
    geometry.clearGroups();
    geometry.setIndex(indices);
    return geometry;
  };
  const split = {inside:pick(inside), rest:pick(rest)};
  splitCache.set(source,split);
  return split;
}

export function decorateInteriorWall(root, finish = 'hout') {
  root.traverse(mesh => {
    if (!mesh.isMesh || mesh.material?.name !== 'Vuren') return;
    if (!originals.has(mesh)) originals.set(mesh, {material:mesh.material,geometry:mesh.geometry});
    const base = originals.get(mesh);
    if (base.finish === finish) return;
    base.finish = finish;
    if (base.detail) {
      mesh.remove(base.detail);
      base.detail = null;
    }
    mesh.geometry = base.geometry;
    if (finish === 'hout') return;
    const {inside,rest} = splitWallFaces(base.geometry);
    if (!inside.index.count) return;
    mesh.geometry = rest;
    const detail = new T.Mesh(finish === 'linnen' ? linenUV(inside) : inside, variant(base.material,finish));
    detail.userData.renderRealGeometry = true;
    detail.castShadow = mesh.castShadow;
    detail.receiveShadow = mesh.receiveShadow;
    mesh.add(detail);
    base.detail = detail;
  });
}
