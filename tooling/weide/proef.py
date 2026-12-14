# Render the actual five GLB Lite files after reimport.
import bpy as b,os,json
b.ops.wm.read_factory_settings(use_empty=True)
exec(open(os.path.join(os.path.dirname(__file__),'beeld.py')).read().split('animals=')[0])
s.render.fps=24;s.render.resolution_x=704;s.render.resolution_y=422
s.cycles.samples=2;s.render.use_persistent_data=True
actors=[]
for i,(id,rec) in enumerate(json.load(open('manifest.json'))['assets'].items()):
 before=set(s.objects);b.ops.import_scene.gltf(filepath=os.path.abspath(rec['variants']['lite']['path']))
 a,=[o for o in set(s.objects)-before if o.type=='ARMATURE']
 a.animation_data.action=None
 clip=['Walk','Graze','Idle','Root','Peck'][i]
 for t in a.animation_data.nla_tracks:
  t.mute=t.name!=clip
  if not t.mute:
   strip=t.strips[0];strip.repeat=4
   strip.frame_start_ui=-[0,2,51,10,35][i]
 a.location=[(-2.18,.53,0),(.01,1.49,0),(2.23,.56,0),(.61,-1.36,0),(1.86,-1.96,0)][i]
 a.rotation_mode='XYZ';a.rotation_euler.z=[.51,-.53,-.71,-.99,-.85][i]
 actors.append(a)
point(cam,(.31,-7.35,1.51),(0,-.05,.67));cam.data.lens=36
for i in range(0,60,2):
 a=actors[0];a.location.x=-2.18+1.14*i/36*.488177;a.location.y=.53-1.14*i/36*.872745
 s.frame_set(i);s.render.filepath=os.path.abspath('beweging/%03d.jpg'%(i//2));b.ops.render.render(write_still=True)
