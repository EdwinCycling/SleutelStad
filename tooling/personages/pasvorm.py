"""Open Personages.blend in a disposable process. Exchange clothing, retain faces and gait."""
import bpy as b,os
s=b.context.scene
for part in ['Bovenstuk','Kapsel','Broek','Schoenen']:
 a,c=[b.data.objects[part+'.'+k] for k in ['leraar','zakkenroller']]
 assert [g.name for g in a.vertex_groups]==[g.name for g in c.vertex_groups]
 a.data,c.data=c.data,a.data
for o in s.objects:
 if o.type=='ARMATURE':
  for t in o.animation_data.nla_tracks:t.mute=t.name!='Walk'
s.frame_set(12)
s.camera=b.data.objects['Ooghoogte'];s.camera.data.lens=68;s.render.resolution_x=840;s.render.resolution_y=728;s.cycles.samples=8;s.cycles.use_denoising=True
s.render.filepath=os.path.abspath('Pasvorm.jpg');b.ops.render.render(write_still=True)
