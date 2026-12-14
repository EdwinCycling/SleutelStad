import bpy as b,os,glob
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene;s.render.fps=24
for f in sorted(glob.glob('web/*.glb')):
 before=set(s.objects);b.ops.import_scene.gltf(filepath=os.path.abspath(f))
 new=set(s.objects)-before
 print([(o.name,o.type,len(o.modifiers)) for o in new])
 a,=[o for o in new if o.type=='ARMATURE']
 a.animation_data.action=None
 tracks=a.animation_data.nla_tracks
 assert sorted(t.name for t in tracks)==sorted(['Idle','Walk','Peck' if 'hen-' in f else 'Root' if 'varken' in f else 'Graze'])
 for t in tracks:
  for u in tracks:u.mute=u!=t
  for frame in [0,6,12,24]:
   s.frame_set(frame)
   graph=b.context.evaluated_depsgraph_get()
   low=min((o.matrix_world@v.co).z for o in new if o.type=='MESH' and any(m.type=='ARMATURE' for m in o.modifiers) for v in o.evaluated_get(graph).data.vertices)
   assert abs(low)<.00011,(f,t.name,frame,low)
 print('PASS',f,[t.name for t in tracks])
 for o in new:b.data.objects.remove(o,do_unlink=True)
