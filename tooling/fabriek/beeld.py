import bpy as B,os,sys,json,math,random
from mathutils import Vector as V
B.ops.wm.read_factory_settings(use_empty=True)
S=B.context.scene
S.render.engine='CYCLES';S.cycles.samples=14 if 'final' in sys.argv else 3;S.cycles.use_denoising=True
S.render.image_settings.file_format='JPEG';S.render.image_settings.quality=95
S.render.resolution_x=1680 if 'final' in sys.argv else 820;S.render.resolution_y=S.render.resolution_x*2//3
S.view_settings.look='AgX - Medium High Contrast'
S.world=B.data.worlds.new('Ochtend');S.world.use_nodes=True
nt=S.world.node_tree;back=nt.nodes.get('Background')
tex=nt.nodes.new('ShaderNodeTexCoord');sep=nt.nodes.new('ShaderNodeSeparateXYZ');nt.links.new(tex.outputs['Normal'],sep.inputs[0])
r=nt.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=(.95,1.05,1.10,1);r.color_ramp.elements[1].position=.42;r.color_ramp.elements[1].color=(.24,.5,.84,1)
nt.links.new(sep.outputs[2],r.inputs[0]);nt.links.new(r.outputs[0],back.inputs[0])
noise=nt.nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=6
nt.links.new(tex.outputs['Normal'],noise.inputs[0]);cloud=nt.nodes.new('ShaderNodeMixRGB')
nt.links.new(r.outputs[0],cloud.inputs[1]);cloud.inputs[2].default_value=(1.35,1.4,1.45,1)
ramp=nt.nodes.new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].position=.5;ramp.color_ramp.elements[1].position=.73
nt.links.new(noise.outputs[0],ramp.inputs[0]);nt.links.new(ramp.outputs[0],cloud.inputs[0]);nt.links.new(cloud.outputs[0],back.inputs[0])
B.ops.object.light_add(type='SUN');sun=B.context.object;sun.data.energy=3.55;sun.data.angle=.075;sun.data.color=(1,.813,.62)
sun.rotation_euler=V((.68,1,-1.34)).to_track_quat('-Z','Y').to_euler()
B.ops.mesh.primitive_plane_add(size=180)
ground=B.context.object
m=B.data.materials.new('Straatklinker');m.use_nodes=True;ground.data.materials.append(m);nt=m.node_tree
bt=nt.nodes.new('ShaderNodeTexBrick');bt.inputs[1].default_value=(.25,.20,.17,1);bt.inputs[2].default_value=(.39,.31,.255,1);bt.inputs[3].default_value=(.102,.098,.089,1)
bt.inputs['Scale'].default_value=1;bt.inputs['Brick Width'].default_value=.275;bt.inputs['Row Height'].default_value=.115;bt.inputs['Mortar Size'].default_value=.003;bt.inputs['Mortar Smooth'].default_value=.8
nt.links.new(nt.nodes.new('ShaderNodeTexCoord').outputs['Object'],bt.inputs[0])
p=nt.nodes.get('Principled BSDF');nt.links.new(bt.outputs[0],p.inputs[0]);p.inputs['Roughness'].default_value=.85
b=nt.nodes.new('ShaderNodeBump');b.inputs['Distance'].default_value=.006;b.invert=True;nt.links.new(bt.outputs['Fac'],b.inputs['Height']);nt.links.new(b.outputs[0],p.inputs['Normal'])
B.ops.object.camera_add();S.camera=cam=B.context.object
def shoot(name,pos,target,lens):
 cam.location=pos;cam.rotation_euler=(V(target)-V(pos)).to_track_quat('-Z','Y').to_euler();cam.data.lens=lens
 S.render.filepath=os.path.abspath(name+'.jpg');B.ops.render.render(write_still=True)
cache={}
lite='lite' in sys.argv
for index,rec in enumerate(json.load(open('recepten.json'))):
 coll=B.data.collections.new(rec['name']);S.collection.children.link(coll)
 for item in rec['blocks']:
  key=item['id']
  if key not in cache:
   before=set(S.objects)
   B.ops.import_scene.gltf(filepath=os.path.abspath('web/'+key+('-Lite' if lite else '')+'.glb'))
   cache[key]=[o for o in set(S.objects)-before if o.type=='MESH']
   for o in cache[key]:
    for c in list(o.users_collection):c.objects.unlink(o)
  for orig in cache[key]:
   o=orig.copy();coll.objects.link(o)
   x,y,z=item['position'];theta=math.radians(item['yaw'])
   from mathutils import Matrix
   o.matrix_world=Matrix.Translation((x,-z,y))@Matrix.Rotation(theta,4,'Z')@orig.matrix_world
 if not index:
  shoot('Werkhal'+('-Lite' if lite else ''),(-9.6,-21,1.62),(0,-.91,3.32),34)
  if not lite:shoot('Ingang',(-4.35,-9.65,1.57),(-2.10,-3.74,1.65),37)
 else:shoot('Atelier'+('-Lite' if lite else ''),(-13.9,-19,1.62),(0,0,3.56),41)
 coll.hide_render=True
