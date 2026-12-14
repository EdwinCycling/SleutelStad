import os,bpy as b
s=b.context.scene
for i,id in enumerate(['leraar','zakkenroller']):
 b.data.collections[id].hide_render=True
 before=set(b.data.objects)
 b.ops.import_scene.gltf(filepath=os.path.abspath('web/'+id+'-Lite.glb'))
 objs=set(b.data.objects)-before
 arm=next(o for o in objs if o.type=='ARMATURE')
 for o in objs:
  if not o.parent:o.location.x+=(i-.5)*.98
 tracks=arm.animation_data.nla_tracks
 print('IMPORTED',id,[t.name for t in tracks],flush=True)
 arm.animation_data.action=None
 for t in tracks:
  t.mute=t.name!=('Greet' if i==0 else 'Walk')
s.frame_set(19)
s.render.resolution_x=720;s.render.resolution_y=640;s.cycles.use_denoising=True;s.cycles.samples=7
s.render.filepath=os.path.abspath('Herimport.jpg');b.ops.render.render(write_still=True)
