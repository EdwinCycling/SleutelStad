import {Box3,Group,Vector3} from './vendor/three.module.min.js';
import {GLTFLoader} from './vendor/addons/loaders/GLTFLoader.js';
import {models} from './props-manifest.js';
export const hasModel=id=>Object.hasOwn(models,id);
const loader=new GLTFLoader(), cache=new Map();
export function findModel(id,useLite){
 const m=models[id];return m&&(useLite?m.lite??m.main:m.main);
}
function get(url){
 if(!cache.has(url))cache.set(url,loader.loadAsync(new URL('./models/'+url,import.meta.url).href).then(data=>{
  const bounds=new Box3().setFromObject(data.scene), extent=bounds.getSize(new Vector3());
  if(bounds.isEmpty()||![extent.x,extent.y,extent.z].every(Number.isFinite)||extent.x<.02||extent.y<.02||extent.z<.02)throw Error('Ongeldige afmetingen van het model.');
  return data.scene;
 }).catch(e=>{cache.delete(url);throw e;}));
 return cache.get(url);
}
export function attachModel({id,container,proxy,webgl,width,onReady,onFail}){
 const url=findModel(id,!webgl);
 if(!url)return Promise.resolve(false);
 return get(url).then(source=>{
  const child=source.clone(true), bounds=new Box3().setFromObject(child), c=bounds.getCenter(new Vector3());
  const outer=new Group(), scale=width/(bounds.max.x-bounds.min.x);
  child.position.x-=c.x;child.position.y-=bounds.min.y;child.position.z-=c.z;
  outer.scale.setScalar(scale);outer.add(child);
  child.traverse(o=>{if(o.isMesh){o.castShadow=!o.material?.transparent;o.receiveShadow=true;o.userData.renderRealGeometry=true;}});
  container.add(outer);proxy.visible=false;container.userData.source=id;onReady?.(id,{width,depth:(bounds.max.z-bounds.min.z)*scale,height:(bounds.max.y-bounds.min.y)*scale});
  return true;
 }).catch(()=>{onFail?.(id);return false;});
}

// For snap-together pieces the native origin is part of the asset contract.
export async function nativePiece(url){
 const source=await get(url), group=source.clone(true);
 group.traverse(o=>{if(o.isMesh){o.castShadow=!o.material?.transparent;o.receiveShadow=true;o.userData.renderRealGeometry=true;}});
 return group;
}
