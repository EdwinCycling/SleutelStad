import bpy as b,os
from mathutils import Vector
s=b.context.scene;s.render.resolution_x=348;s.render.resolution_y=450;s.cycles.samples=3;s.cycles.use_denoising=True
for k in ['leraar','zakkenroller']:
 for ob in b.data.collections[k].objects:ob.hide_render=k=='leraar'
s.camera=b.data.objects['Ooghoogte']
for idx,(kind,f) in enumerate([('Greet',5),('Greet',8),('Greet',10),('Greet',13),('Greet',8),('Greet',16),('Greet',26),('Greet',40)]):
 for a in [o for o in s.objects if o.type=='ARMATURE']:
  for tr in a.animation_data.nla_tracks:tr.mute=tr.name!=kind
 s.frame_set(f);o=s.camera;o.location=(4.75,-.48,1.13) if idx<4 else (-1.5,-3.8,1.33)
 o.rotation_euler=(Vector((.49,0,.927))-o.location).to_track_quat('-Z','Y').to_euler()
 o.data.lens=71;s.render.filepath=os.path.abspath('check%d.jpg'%idx);b.ops.render.render(write_still=True)
