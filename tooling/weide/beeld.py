import bpy as b,sys,os
from mathutils import Vector as V
s=b.context.scene
s.world=b.data.worlds.new('Dag');s.world.use_nodes=True;s.world.node_tree.nodes.get('Background').inputs[0].default_value=(.49,.62,.72,1)
s.render.engine='CYCLES';s.cycles.samples=10 if 'final' in sys.argv else 3;s.cycles.use_denoising=True
s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=94
s.render.resolution_x=1440 if 'final' in sys.argv else 630;s.render.resolution_y=s.render.resolution_x*2//3
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
def point(o,p,t):
 o.location=p;o.rotation_euler=(V(t)-V(p)).to_track_quat('-Z','Y').to_euler()
b.ops.object.light_add(type='SUN');sun=b.context.object
sun.data.energy=3.2;sun.data.angle=.18;sun.data.color=(1,.856,.69);point(sun,(4,-3,5),(0,0,0))
b.ops.mesh.primitive_plane_add(size=200)
o=b.context.object;m=b.data.materials.new('Kruiden');o.data.materials.append(m);m.use_nodes=True;m.node_tree.nodes.get('Principled BSDF').inputs[0].default_value=(.17,.245,.105,1)
tree=m.node_tree;noise=tree.nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=530;noise.inputs['Detail'].default_value=5
ramp=tree.nodes.new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].color=(.041,.072,.013,1);ramp.color_ramp.elements[1].color=(.31,.42,.145,1)
tree.links.new(noise.outputs[0],ramp.inputs[0]);tree.links.new(ramp.outputs[0],tree.nodes.get('Principled BSDF').inputs[0])
b.ops.object.camera_add();s.camera=cam=b.context.object
animals=[o for o in s.objects if o.type=='ARMATURE']
animals.sort(key=lambda a:a.location.x)
def render(name,p,t,lens,items):
 for a in animals:b.data.collections[a.name[4:]].hide_render=True
 for j,x,y,yaw,clip,frame in items:
  a=animals[j];b.data.collections[a.name[4:]].hide_render=False;a.location=(x,y,0);a.rotation_euler.z=yaw
  for tr in a.animation_data.nla_tracks:
   tr.mute=tr.name!=clip;strip=tr.strips[0];strip.frame_start=-frame;strip.frame_end=strip.action.frame_range.y-frame
 s.frame_set(0);point(cam,p,t);cam.data.lens=lens*.725
 s.render.filepath=os.path.abspath(name+'.jpg');b.ops.render.render(write_still=True)
if 'focus' in sys.argv:
 render('Kop',(1.15,-3.14,1.47),(0,-1.36,1.304),74,[(0,0,0,0,'Idle',2)])
for i,a in enumerate(animals):
 if 'group' in sys.argv or 'focus' in sys.argv and i<3:continue
 if 'small' in sys.argv and i<3:continue
 p,t,l=[((4.1,-2.35,1.31),(0,-.34,.81),69),((4.4,-1.09,1.18),(0,-.31,.8),68),((3.71,-2.52,1.35),(0,-.3,.71),70),((2.14,-1.56,.79),(0,-.12,.37),63),((1.04,-.71,.57),(0,0,.282),50)][i]
 render(a.name[4:],p,t,l,[(i,0,0,0,'Idle',4+i*9)])
 render('eten'+str(i),p,t,l,[(i,0,0,0,['Graze','Graze','Graze','Root','Peck'][i],24 if i==4 else 44)])
if 'focus' not in sys.argv and 'small' not in sys.argv and 'group' not in sys.argv:
 render('Kop',(1.15,-3.14,1.47),(0,-1.36,1.304),74,[(0,0,0,0,'Idle',2)])
 render('Kudde',(1,-6.45,1.48),(0,0,.79),53,[(0,-1.66,.24,.72,'Idle',5),(1,0,.68,-.43,'Graze',36),(2,1.99,.12,-.74,'Idle',54)])
if len(animals)==5 and 'focus' not in sys.argv:
 render('Weide',(1.1,-7.94,1.52),(0,0,.66),65,[(0,-1.92,.45,.67,'Idle',6),(1,0,1.14,-.67,'Graze',12),(2,2.14,.27,-.54,'Idle',62),(3,-.43,-1.25,1.38,'Walk',6),(4,1.03,-1.93,-1.21,'Idle',11)])
 if 'group' not in sys.argv:render('Stap', (4.72,-.28,1.19),(0,-.26,.81),70,[(0,0,0,0,'Walk',4)])
