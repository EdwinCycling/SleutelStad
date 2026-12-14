import bpy as B,bmesh,sys,os,json,random
from math import *
from mathutils import Vector as V,Matrix
B.ops.wm.read_factory_settings(use_empty=True)
B.context.preferences.filepaths.save_version=0
lite='lite' in sys.argv
S=B.context.scene;S.unit_settings.system='METRIC'
def mat(name,c,r=.6,metal=0):
 m=B.data.materials.new(name);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');col=[(v/255)**2.2 for v in bytes.fromhex(c)]+[1]
 m.diffuse_color=col;p.inputs[0].default_value=col;p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=r
 return m
brick=mat('Waalformaat','904632',.87)
nt=brick.node_tree;p=nt.nodes.get('Principled BSDF')
for fn in ['Klein.jpg' if lite else 'Waal.jpg','Voeg.jpg'][:1 if lite else 2]:
 im=B.data.images.load(os.path.abspath(fn));tex=nt.nodes.new('ShaderNodeTexImage');tex.image=im
 if fn!='Voeg.jpg':nt.links.new(tex.outputs[0],p.inputs[0])
 else:
  im.colorspace_settings.name='Non-Color'
  norm=nt.nodes.new('ShaderNodeNormalMap');nt.links.new(tex.outputs[0],norm.inputs[1]);nt.links.new(norm.outputs[0],p.inputs['Normal'])
 im.pack()
iron=mat('Gietijzer','20373a',.35,.5);black=mat('Schaduw','112124')
blue=mat('Petrol','136057',.44);light=mat('Groenlijst','328578',.41);gold=mat('Messing','dbab57',.31,.67)
stone=mat('Hardsteen','56575a',.78);cream=mat('Zandsteen','d7bd98',.79);zinc=mat('Zink','667476',.39,.56)
roof=mat('Felsdak','33454a',.56,.38);amber=mat('Oker','df8e2d');wood=mat('Honing','edaa47')
red=[mat('Vormsteen'+str(i),c,.79) for i,c in enumerate(['a25333','8e412c','b4613f','943e26'])]
glasses=[mat('Getrokken glas'+str(i),c,.15,.34) for i,c in enumerate(['50727c','628594','73939c','466671'])]
for m in glasses:
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Coat Weight'].default_value=.52;p.inputs['Coat Roughness'].default_value=.12
paint=mat('Emaille','103f49',.27,.28);letter=mat('Ivoor','ffedbd')
# helpers take X, height and projection toward the street
def pt(x,y,z):return V((x,-z,y))
def poly(points,fs,m,b=0):
 k=len(vertices);vertices.extend(points);faces.extend([[k+i for i in f] for f in fs]);colors.extend([m]*len(fs));edgesizes.extend([b]*len(points))
def box(m,x,y,z,w,h,d,b=.004,rot=0,axis='Y'):
 R=Matrix.Rotation(rot,3,axis)
 poly([pt(x,y,z)+R@pt(u*w/2,v*h/2,t*d/2) for t in [-1,1] for u,v in [(-1,-1),(1,-1),(1,1),(-1,1)]],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m,b)
def rod(m,a,b,r,n=12,r2=None):
 a=pt(*a);b=pt(*b);R=(b-a).to_track_quat('Z','Y').to_matrix();n=max(6,n//2) if lite else n
 poly([p+R@V((cos(tau*j/n)*d,sin(tau*j/n)*d,0)) for p,d in [(a,r),(b,r2 or r)] for j in range(n)],[list(reversed(range(n))),list(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],m)
def bolt(x,y,z):
 if not lite:rod(gold,(x,y,z),(x,y,z+.012),.012,8)
def reset():
 global vertices,faces,colors,edgesizes
 vertices=[];faces=[];colors=[];edgesizes=[]
def flush(label):
 if not vertices:return
 d=B.data.meshes.new(label);d.from_pydata(vertices,[],faces);d.update()
 mats=list(dict.fromkeys(colors))
 for m in mats:d.materials.append(m)
 for f,m in zip(d.polygons,colors):f.material_index=mats.index(m)
 bm=bmesh.new();bm.from_mesh(d);bm.verts.ensure_lookup_table()
 groups={}
 for i,w in enumerate(edgesizes):
  if w and (not lite or w>=.012):groups.setdefault((w,bm.verts[i].link_faces[0].material_index),[]).append(bm.verts[i])
 for (w,mi),verts in groups.items():
  es=list({e for v in verts for e in v.link_edges})
  bmesh.ops.bevel(bm,geom=verts+es,offset=w,segments=1 if lite or w<.007 else 2,affect='EDGES',material=mi,clamp_overlap=True)
 bm.to_mesh(d);bm.free();d.update()
 if brick in mats:
  uv=d.uv_layers.new()
  for f in d.polygons:
   for k in f.loop_indices:
    x,y,z=d.vertices[d.loops[k].vertex_index].co
    uv.data[k].uv=((x if abs(f.normal.y)>.5 else -y)/1.6,(z if abs(f.normal.z)<.5 else -y)/1.6)
 o=B.data.objects.new(label,d);coll.objects.link(o);reset()
def sign():
 box(paint,0,0,.031,2.134,.374,.062,.019)
 for i in [-1,1]:
  box(gold,0,i*.16,.067,2.085,.009,.01,.002)
  box(gold,i*1.043,0,.067,.009,.326,.01,.002)
  for j in [-1,1]:bolt(i*1.015,j*.128,.062)
 font=B.data.curves.new('Letters','FONT');font.body='DE SLEUTELFABRIEK';font.align_x='CENTER';font.align_y='CENTER'
 font.font=B.data.fonts.load('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf');font.extrude=.006;font.resolution_u=1 if lite else 3;font.space_character=1.04
 o=B.data.objects.new('Gegoten letters',font);coll.objects.link(o);font.materials.append(letter)
 B.context.view_layer.update();o.scale=(1.94/o.dimensions.x,.175/o.dimensions.y,1);o.rotation_euler.x=pi/2;o.location=pt(0,0,.068)
 B.context.view_layer.objects.active=o;o.select_set(True);B.ops.object.convert(target='MESH')
def panes(w,a,h,n,r,z):
 box(black,0,a+h/2,z-.044,w,h,.04,0)
 for j in range(r):
  for i in range(n):
   box(glasses[max(0,min(3,2-j*2//r+random.choice([0,0,0,1,-1])))],(i+.5-n/2)*w/n,a+(j+.5)*h/r,z-.009,w/n-.018,h/r-.018,.018,0)
 for i in range(n+1):
  b=.045 if i in (0,n,n//2) else .022
  box(iron,(i-n/2)*w/n,a+h/2,z+.018,b,h+.032,.046,.003)
 for j in range(r+1):
  box(iron,0,a+j*h/r,z+.02,w,.044 if j in (0,r) else .023,.05,.003)
def support(w,a,h):
 # masonry surrounds separated by a lintel
 for i in [-1,1]:
  x=i*(.6+w/4)
  box(brick,x,1.6,.15,1.2-w/2,3.2,.3,0)
  box(stone,x,.13,.322,1.2-w/2,.26,.044,.005)
  box(brick,i*1.135,1.5825,.335,.13,2.645,.07,.003)
  box(cream,i*1.135,2.97,.353,.13,.13,.106,.007)
  box(stone,i*1.135,.13,.366,.13,.26,.044,.007)
 if a:
  box(brick,0,a/2,.15,w,a,.3,0);box(stone,0,.13,.322,w,.26,.044,.005)
 top=a+h
 box(brick,0,(3.2+top)/2,.15,w,3.2-top,.3,0)
 box(cream,0,top+.06,.336,w+.14,.12,.072,.008)
 for i in [-1,1]:box(cream,i*(w/2+.045),top-.041,.327,.081,.082,.054,.006)
 if top<2.6:
  for i in range(25):box(red[i%4],(i-12)*(w+.14)/25,top+.224,.319,(w+.14)/25-.006,.202,.038,.004)
def window():
 support(1.72,.6,1.92);panes(1.67,.63,1.853,6,5,.206)
 box(stone,0,.616,.21,1.72,.032,.42,.009)
 for i in [-1,1]:
  box(iron,.847*i,1.576,.206,.026,1.888,.11)
  box(iron,0,1.571+i*.927,.206,1.668,.044,.11)
 if not lite:
  for i in range(3):
   box(zinc,(i-1)*.557,2.111,.253,.507,.013,.016,.003)
   bolt((i-1)*.557,2.111,.261)
def entry():
 support(1.44,.0,2.60);panes(1.30,2.191,.387,4,1,.215)
 box(stone,0,.025,.204,1.44,.05,.408,.007)
 for i in [-1,1]:
  box(blue,i*.686,1.325,.188,.068,2.55,.176,.007)
  box(light,i*.631,1.105,.256,.042,2.11,.045)
  if i==1:box(gold,i*.37,1.055,.271,.053,.158,.032,.009)
 box(blue,0,1.105,.146,1.304,2.11,.114,.006)
 box(light,0,2.155,.2,1.304,.07,.162,.008)
 for i in [-1,1]:
  x=.302*i
  for y,h in [(.499,.568),(1.473,1.113)]:
   box(light,x,y,.224,.513,h,.042,.008)
   box(blue if y<1 else glasses[1],x,y,.25,.437,h-.08,.01,.003)
  box(iron,x,1.47,.265,.021,1.039,.021)
  for y in [1.30,1.64]:box(iron,x,y,.266,.444,.021,.024)
 rod(gold,(.37,1.064,.28),(.37,1.064,.355),.019);rod(gold,(.193,1.064,.355),(.393,1.064,.355),.022)
 box(gold,0,.126,.219,1.19,.091,.032,.006)
 # shallow zinc hood and triangular stays
 box(iron,0,2.702,.581,1.974,.062,.418,.01)
 box(zinc,0,2.746,.562,2.014,.026,.524,.006)
 for i in [-1,1]:
  rod(iron,(i*.899,2.35,.3),(i*.899,2.68,.719),.017)
  box(iron,i*.899,2.359,.314,.07,.188,.028)
def dock():
 support(2.04,0,2.68)
 box(stone,0,.018,.171,2.04,.036,.342,.004)
 for i in [-1,1]:
  box(iron,i*.982,1.355,.178,.076,2.65,.184)
  box(amber,i*.47,1.327,.142,.94,2.582,.122)
  for j in range(7):
   box(wood if j%3 else amber,i*(.07+.1333*j),1.312,.214,.13,2.54,.022,.004)
  for y in [.147,1.868,2.529]:
   box(amber,i*.47,y,.25,.938,.11,.05,.006)
   for x in [.08,.85]:bolt(x*i,y,.275)
  box(amber,.47*i,1.004,.244,.096,1.784,.038,.004,-.446*i)
  box(iron,.47*i,2.204,.243,.787,.459,.036)
  for j in range(3):box(glasses[j],i*(.224+.247*j),2.204,.267,.221,.377,.012,.002)
  for y in [.3,1.68,2.571]:
   box(iron,i*.78,y,.265,.421,.054,.082,.005)
   for x in [.608,.787,.915]:bolt(i*x,y,.306)
  rod(iron,(i*.092,.95,.285),(i*.092,1.225,.285),.019)
  for y in [.95,1.225]:rod(iron,(i*.092,y,.221),(i*.092,y,.285),.019)
 box(iron,0,1.334,.287,.041,2.59,.024)
 box(iron,0,2.658,.19,1.888,.044,.212,.006)
def blank():
 box(brick,0,1.6,.15,2.4,3.2,.3,0);box(stone,0,.13,.322,2.4,.26,.044,.004)
 for i in [-1,1]:
  box(brick,i*1.135,1.5825,.335,.13,2.645,.07,.003)
  box(cream,i*1.135,2.97,.353,.13,.13,.106,.007)
 for i in range(2):
  box(iron,0,.65+.106*i,.314,.7,.091,.028)
  for j in range(5):box(zinc,0,.617+.106*i+.017*j,.337,.67,.008,.025,.002)
def corner():
 box(brick,.15,1.6,.15,.3,3.2,.3,0)
 for y,h,r,m in [(.13,.26,.344,stone),(1.56,2.6,.35,brick),(2.93,.14,.36,cream),(3.1,.2,.33,brick)]:
  box(m,.15,y,(r+.30)/2,.30,h,r-.30,.003)
  box(m,(r+.30)/2,y,r/2,r-.30,h,r,.003)
def edge():
 box(iron,0,.075,.15,2.4,.15,.30,0)
 box(cream,0,.055,.337,2.4,.11,.074,.006)
 box(zinc,0,.149,.194,2.4,.078,.388,.008)
def cap():
 box(zinc,.194,.094,.194,.388,.188,.388,.006)
def incline(m,a,b,y,t,length,depth):
 dx=b[0]-a[0];dy=b[1]-a[1]
 box(m,(a[0]+b[0])/2,(a[1]+b[1])/2+y,depth,hypot(dx,dy),t,length,.002,-atan2(dy,dx))
def saw():
 # parallel sloping skins with vertical mitres at peak and valley
 for j,(a,b,m) in enumerate([((-1.2,.18),(-.69,1.26),glasses[2]),((-.69,1.26),(1.2,.18),roof)]):
  def skin(z0,z1,lo,hi,m):
   poly([pt(x,y+d,z) for z in [z0,z1] for x,y,d in [(*a,lo),(*b,lo),(*b,hi),(*a,hi)]],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m)
  skin(-1.2,1.2,-.095,0,m)
  for k in range(6):
   z=-1.2+.4*k
   skin(z,z+.033,0,.034,iron if not j else zinc)
  if j==0:
   for x,y in [(-1.18,.23),(-.954,.708),(-.71,1.22)]:box(iron,x,y+.046,0,.031,.058,2.4,.003)
 box(zinc,-.69,1.308,0,.095,.064,2.4,.007)
def gable(i):
 poly([pt(i*x,y,z) for z in [0,.30] for x,y in [(-1.2,.188),(1.2,.188),(-.69,1.26)]],[(2,1,0),(3,4,5),(0,1,4,3),(1,2,5,4),(2,0,3,5)] if i==1 else [(0,1,2),(5,4,3),(3,4,1,0),(4,5,2,1),(5,3,0,2)],brick)
 for a,b in [((-1.2*i,.188),(-.69*i,1.26)),((-.69*i,1.26),(1.2*i,.188))]:
  poly([pt(x,y+d,z) for z in [0,.342] for x,y,d in [(*a,0),(*b,0),(*b,.052),(*a,.052)]],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)] if i==1 else [(0,1,2,3),(7,6,5,4),(4,5,1,0),(5,6,2,1),(6,7,3,2),(7,4,0,3)],zinc)
 for m,r,z in [(cream,.19,.30),(iron,.147,.336),(black,.117,.35)]:
  rod(m,(-.48*i,.615,z),(-.48*i,.615,z+.036 if m==cream else z+.014),r,32)
 for j in [-2,-1,0,1,2]:box(zinc,-.48*i,.615+.035*j,.371,.18,.012,.014,.002)
def stack():
 box(brick,0,.79,0,1.36,1.10,1.36,.015)
 box(stone,0,.12,0,1.42,.24,1.42,.016)
 box(cream,0,1.409,0,1.46,.138,1.46,.012)
 n=24 if lite else 48
 stages=[(1.478,.643),(1.716,.6),(9.31,.39),(9.46,.458),(9.69,.458),(9.75,.515),(9.9,.515)]
 for (h,r),(k,t) in zip(stages,stages[1:]):
  rod(brick if h<9.69 else stone,(0,h,0),(0,k,0),r,n,t)
 for i in range(7):
  h=2.1+i*1.13;r=.6-(h-1.716)*.21/7.594
  rod(iron,(0,h,0),(0,h+.047,0),r+.015,n)
 rod(black,(0,9.9,0),(0,9.902,0),.399,n)
def make(key,fn):
 global coll
 random.seed(417);reset()
 coll=B.data.collections.new(key);S.collection.children.link(coll)
 fn();flush(key)
 for o in coll.objects:
  if key=='schoorsteen':
   uv=o.data.uv_layers.active
   for p in o.data.polygons:
    if p.center.z<1.478:continue
    for k in p.loop_indices:
     x,y,z=o.data.vertices[o.data.loops[k].vertex_index].co
     u=atan2(y,x)/tau
     if u<-.25 and p.center.y>0:u+=1
     uv.data[k].uv=(2*u,z/1.6)
 B.ops.object.select_all(action='DESELECT')
 for o in coll.objects:o.select_set(True)
 B.context.view_layer.objects.active=o
 B.ops.export_scene.gltf(filepath=os.path.abspath('web/'+key+('-Lite' if lite else '')+'.glb'),use_selection=True,export_format='GLB',export_yup=True,export_animations=False)
 return coll
parts={'wand':blank,'glas':window,'entree':entry,'laadpoort':dock,'hoek':corner,'zaagtand':saw,'kop-links':lambda:gable(1),'kop-rechts':lambda:gable(-1),'dakrand':edge,'dakhoek':cap,'schoorsteen':stack,'naamplaat':sign}
for j,(key,fn) in enumerate(parts.items()):
 c=make(key,fn)
 c.instance_offset=V((3.5*(j%4),4*(j//4),0))
 for o in c.objects:o.location+=c.instance_offset
if not lite:B.ops.wm.save_as_mainfile(filepath=os.path.abspath('Sleutelfabriek.blend'),compress=True)
