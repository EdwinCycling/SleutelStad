// For GLTFLoader scenes built with sleutelstad-mens-1. Keep donor scene unmodified.
export function wissel(target,donor,slot){
 if(!['Bovenstuk','Kapsel','Broek','Schoenen'].includes(slot))throw Error('Onbekend onderdeel')
 const find=scene=>{
  const parts=[]
  scene.traverse(o=>{if(o.isSkinnedMesh&&(o.parent?.name.startsWith(slot)||o.name.startsWith(slot)))parts.push(o)})
  if(!parts.length)throw Error('Ontbrekend onderdeel '+slot)
  return parts
 }
 const old=find(target),next=find(donor),skel=old[0].skeleton
 const copies=next.map(o=>{
  if(o.skeleton.bones.length!==skel.bones.length||o.skeleton.bones.some((b,i)=>b.name!==skel.bones[i].name||!skel.boneInverses[i].equals(o.skeleton.boneInverses[i])))throw Error('Afwijkend skelet')
  const copy=o.clone(false)
  copy.name=slot+'_'+o.name
  copy.material=o.material.clone()
  copy.bind(skel,o.bindMatrix)
  return copy
 })
 for(const o of old)o.removeFromParent()
 target.add(...copies)
 target.updateMatrixWorld(true)
 return copies
}
