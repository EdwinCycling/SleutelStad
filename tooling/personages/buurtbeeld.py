import bpy as b,sys,os
s=b.context.scene
names=['wijkagent','buurtbewoner']
if 'import' in sys.argv:
 for i,k in enumerate(names):
  b.data.collections[k].hide_render=True
  old=set(b.data.objects);b.ops.import_scene.gltf(filepath=os.path.abspath('web/'+k+'-Lite.glb'))
  for o in set(b.data.objects)-old:
   if not o.parent:o.location.x+=[-.91,.55][i]
   if o.type=='ARMATURE':
    print(k,[t.name for t in o.animation_data.nla_tracks])
    o.animation_data.action=None
for name,camera,f in ([('Herimport','Buurt',31)] if 'import' in sys.argv else [('Buurt','Buurt',28),('Zit','Contact',4),('Wijkagent','Agent',2),('Buurtbewoner','Bewoner',23)]):
 for o in s.objects:
  if o.type=='ARMATURE':
   for t in o.animation_data.nla_tracks:t.mute=not t.name.endswith('Greet' if f>15 else 'Idle')
 s.frame_set(f);s.camera=b.data.objects[camera];s.cycles.use_denoising=True
 if camera=="Agent":s.camera.data.lens=57;s.camera.location.z+=.055
 if camera=="Bewoner":s.camera.data.lens=49;s.camera.location.z+=.095;b.data.collections["wijkagent"].hide_render=True
 doek=b.data.objects["Doek"];doek.rotation_euler.z=1.570796 if camera=="Contact" else 0
 scale=2 if 'final' in sys.argv else 1
 s.render.resolution_x=672*scale;s.render.resolution_y=448*scale;s.cycles.samples=scale*5
 s.render.filepath=os.path.abspath(name+'.jpg');b.ops.render.render(write_still=True)
