s.render.engine='CYCLES';s.cycles.samples=10;s.cycles.max_bounces=4;s.render.resolution_percentage=100;s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=97
s.view_settings.look='AgX - Medium High Contrast';s.view_settings.exposure=-.26
s.world=b.data.worlds.new('Studio');s.world.use_nodes=True;s.world.node_tree.nodes.get('Background').inputs[0].default_value=(.58,.7,.88,1)
studio=b.data.collections.new('Studio');s.collection.children.link(studio)
def target(o,xyz,tgt):
 o.location=xyz;o.rotation_euler=(V(tgt)-V(xyz)).to_track_quat('-Z','Y').to_euler()
def light(name,xyz,power,color,size):
 d=b.data.lights.new(name,'AREA');d.energy=power;d.shape='DISK';d.size=size;d.color=color
 o=b.data.objects.new(name,d);studio.objects.link(o);target(o,xyz,(0,0,1.14))
light('Raam',(-2.45,-3.2,3.6),315,(1,.84,.68),2.6)
light('Lucht',(2.7,-1.6,2.4),146,(.78,.89,1),2.8)
light('Zon',(1.5,1.32,3.3),410,(1,.79,.58),1.9)
def cam(name,a,t,l):
 d=b.data.cameras.new(name);o=b.data.objects.new(name,d);studio.objects.link(o);target(o,a,t);d.lens=l;return o
s.camera=cam('Ooghoogte',(.24,-4.8,1.56),(0,0,.926),74)
cam('Dichtbij',(-.05,-2.58,1.58),(0,0,1.535),60)
cam('Stap',(2.62,-4.5,1.4),(0,0,.93),76)
cam('Links',(-.19,-1.13,1.62),(-.49,0,1.59),72)
cam('Rechts',(.24,-1.1,1.62),(.49,0,1.59),72)
d=b.data.meshes.new('Doek')
profile=[(-12,0),(1,0)]+[(1+2*sin(i*pi/40),2-2*cos(i*pi/40)) for i in range(1,21)]+[(3,12)]
d.from_pydata([(x,y,z) for y,z in profile for x in (-12,12)],[],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(profile)-1)])
d.materials.append(mat('Zeegroen','8ba8a4'));studio.objects.link(b.data.objects.new('Doek',d))
# Non-destructive studio fibres. The web materials retain tintable base colours.
for m in b.data.materials:
 if m.name.split('.')[-1] not in ('Jas','Boord','Broek','Sjaal','Schoen','Linnen'):continue
 nt=m.node_tree;n=nt.nodes
 t=n.new('ShaderNodeTexCoord');a=n.new('ShaderNodeTexNoise');a.inputs['Scale'].default_value=365;a.inputs['Detail'].default_value=2
 bump=n.new('ShaderNodeBump');bump.inputs['Distance'].default_value=.00095;bump.inputs['Strength'].default_value=.47
 t.location=(-870,-40);a.location=(-640,-20);bump.location=(-340,0)
 nt.links.new(t.outputs['Object'],a.inputs[0]);nt.links.new(a.outputs[0],bump.inputs['Height']);nt.links.new(bump.outputs[0],n.get('Principled BSDF').inputs['Normal'])
