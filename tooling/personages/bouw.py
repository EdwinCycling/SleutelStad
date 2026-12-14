"""Sleutelstad • people. Run from the output folder, Blender 4.3."""
import bpy as b,math,os,sys,json,random
from math import *
from mathutils import Vector as V, Matrix as M, Quaternion as Q
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene;s.render.fps=30;s.unit_settings.system='METRIC';s.frame_start=0;s.frame_end=90
b.context.preferences.filepaths.save_version=0
here=os.path.dirname(os.path.abspath(__file__))
def mat(key,hex,rough=.56,metal=0):
 m=b.data.materials.new(key);m.use_nodes=True
 c=[(v/255)**2.2 for v in bytes.fromhex(hex)]+[1]
 m.diffuse_color=c;p=m.node_tree.nodes.get('Principled BSDF')
 p.inputs[0].default_value=c;p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
 m['sRGB']=hex
 return m
cream=mat('Linnen','f7e7cc');gold=mat('Messing','f6b44c',.29,.51);dark=mat('Montuur','342738',.33)
pupil=mat('Pupil','22151a',.14);white=mat('Oogwit','fff1df',.25);glint=mat('Reflectie','ffffff',.06)
sole=mat('Zool','d5ae84');thread=mat('Garen','eed4ad')
Z=V((0,0,1))
def mix(a,b,t):
 t=max(0,min(1,t));t=t*t*(3-2*t)
 return {a:1-t,b:t}
def slot(k):
 global verts,faces,weights,materials,indices,part
 part=k;verts=[];faces=[];weights=[];materials=[];indices=[]
def finish():
 d=b.data.meshes.new(part);d.from_pydata(verts,[],faces);d.update()
 o=b.data.objects.new(part+'.'+id,d);c.objects.link(o);o.parent=arm;o['slot']=part
 for m in materials:d.materials.append(m)
 for f,i in zip(d.polygons,indices):f.material_index=i;f.use_smooth=True
 groups={k:o.vertex_groups.new(name=k) for k in bones}
 for i,w in enumerate(weights):
  for k,v in w.items():
   if v>0:groups[k].add([i],v,'REPLACE')
 mod=o.modifiers.new('Skin','ARMATURE');mod.object=arm
 return o
def mesh(m,rows,w,cap=True):
 if m not in materials:materials.append(m)
 j=materials.index(m);start=len(verts);n=len(rows[0])
 for row in rows:
  for p in row:
   verts.append(tuple(p));f=w(p) if callable(w) else w;weights.append({f:1} if isinstance(f,str) else f)
 for i in range(len(rows)-1):
  for k in range(n):
   a=start+i*n+k;h=start+i*n+(k+1)%n;faces.append((a,h,h+n,a+n));indices.append(j)
 if cap:faces.extend([list(range(start+n-1,start-1,-1)),list(range(len(verts)-n,len(verts)))]);indices.extend([j,j])
def loft(m,profile,w,n=24,power=1):
 rows=[];n=n if not lite else max(8,n//2)
 def f(t):return copysign(abs(t)**power,t)
 for z,x,y,a,h in profile:
  rows.append([(x+a*f(cos(i*tau/n)),y+h*f(sin(i*tau/n)),z) for i in range(n)])
 mesh(m,rows,w)
def ball(m,pos,d,w,rot=(0,0,0),n=12):
 from mathutils import Euler
 R=Euler(rot).to_matrix();n=max(6,n//2) if lite else n
 rows=[]
 for j in range(n//2+1):
  t=pi*(j/(n//2)-.5)*.985
  rows.append([V(pos)+R@V((d[0]*cos(t)*cos(i*tau/n),d[1]*cos(t)*sin(i*tau/n),d[2]*sin(t))) for i in range(n)])
 mesh(m,rows,w)
def cord(m,path,r,w,n=8):
 rows=[];n=5 if lite else n
 for i,p in enumerate(path):
  v=(V(path[min(i+1,len(path)-1)])-V(path[max(i-1,0)])).normalized()
  if i==0:u=v.orthogonal().normalized()
  u=(u-v*u.dot(v)).normalized();h=v.cross(u);a=r[i] if type(r)==list else r
  rows.append([V(p)+a*(u*cos(k*tau/n)+h*sin(k*tau/n)) for k in range(n)])
 mesh(m,rows,w)
def arc(m,path,r,w,n=8):
 pts=[]
 for i in range(13 if not lite else 7):
  t=i/(12 if not lite else 6);a,b,c=map(V,path);pts.append(a*(1-t)**2+2*b*t*(1-t)+c*t*t)
 cord(m,pts,r,w,n)
def setup():
 global arm,bones
 data=b.data.armatures.new('Sleutelstad.1');arm=b.data.objects.new('Rig.'+id,data);c.objects.link(arm)
 b.context.view_layer.objects.active=arm;arm.select_set(True);b.ops.object.mode_set(mode='EDIT')
 bones={}
 def bone(k,parent,x,y,z):
  h=data.edit_bones.new(k);h.head=(x,y,z);h.tail=(x,y+.072,z)
  if parent:h.parent=data.edit_bones[parent]
  bones[k]=(V((x,y,z)),parent)
 bone('Root',None,0,0,0);bone('Heup','Root',0,0,.965);bone('Borst','Heup',0,0,1.08);bone('Hoofd','Borst',0,0,1.505)
 for i,q in [(-1,'R'),(1,'L')]:
  bone('Oog'+q,'Hoofd',i*.043,-.095,1.633)
  bone('Dij'+q,'Heup',i*.104,0,.965);bone('Knie'+q,'Dij'+q,i*.104,0,.525);bone('Voet'+q,'Knie'+q,i*.104,0,.085)
  bone('Arm'+q,'Borst',i*.205,0,1.39);bone('Elleboog'+q,'Arm'+q,i*.205,0,1.098);bone('Hand'+q,'Elleboog'+q,i*.205,0,.842)
 b.ops.object.mode_set(mode='OBJECT');arm.show_in_front=False;data.display_type='STICK'
def body():
 def core(p):return mix('Heup','Borst',(p[2]-.986)/.195)
 slot('Broek')
 loft(pants,[(.84 if id=='buurtbewoner' else .867,0,.004,.134,.088),(.868 if id=='buurtbewoner' else .902,0,.008,.174,.117),(.955,0,.009,.184,.127),(1.04,0,0,.159,.11)],'Heup')
 for i,q in [(-1,'R'),(1,'L')]:
  x=i*.104
  def leg(p):
   if p[2]>.8:return mix('Dij'+q,'Heup',(p[2]-.81)/.17)
   return mix('Knie'+q,'Dij'+q,(p[2]-.455)/.143)
  prof=[(.128,0,.060,.061),(.142,0,.064,.065),(.159,.001,.061,.062),(.19,.004,.061,.062),(.234,.008,.057,.058),(.32,.013,.066,.07),(.385,.013,.073,.08),(.44,.007,.067,.073),(.479,.002,.065,.068),(.503,-.003,.067,.072),(.526,-.005,.069,.075),(.552,-.003,.069,.074),(.58,0,.069,.077),(.676,0,.079,.09),(.79,0,.092,.099),(.879,.003,.097,.11),(.94,.007,.09,.115),(.984,.01,.073,.093)]
  loft(pants,[(z,x-i*max(0,z-.78)*.145,y,r*(1 if prof2 else 1.035),h) for z,y,r,h in prof],leg,20)
  loft(seam,[(z,x,0,.062+t,.064+t) for z,t in [(.126,0),(.13,.003),(.153,.003),(.156,.003)]],leg,20)
  if not lite:cord(seam,[(x+i*(r-.001)-i*max(0,z-.78)*.145,y,z) for z,y,r,h in prof],.0018,leg,5)
 finish()
 slot('Schoenen')
 for i,q in [(-1,'R'),(1,'L')]:
  x=i*.104;f='Voet'+q
  for m,rows in [(sole,[(0,.056,.126),(.007,.061,.131),(.029,.062,.131),(.036,.06,.128)]),(shoe,[(.029,.06,.129),(.058,.061,.127),(.071,.059,.12),(.081,.057,.104),(.107,.054,.082),(.126,.052,.065),(.154,.051,.059)])]:
   loft(m,[(z,x,-.052+max(0,min(.055,(z-.068)*.9)),w,l) for z,w,l in rows],f,24,.71)
  for j in range(4):
   y=-.149+.014*j;z=.089+.009*j
   arc(thread,[(x-.034,y,z-.006),(x,y-.004,z+.009),(x+.034,y,z-.006)],.003,f,6)
  if prof2:
   for sign in [-1,1]:
    for k in range(2):
     cord(cream,[(x+sign*.06,-.018+k*.022,.041),(x+sign*.057,-.044+k*.022,.081),(x+sign*.049,-.055+k*.022,.106)],.004,f)
  arc(sole,[(x-.054,-.12,.045),(x,-.196,.062),(x+.054,-.12,.045)],.002,f,5)
 finish()
 slot('Bovenstuk')
 rows=[(.917,.18,.127),(.933,.196,.142),(.965,.196,.143),(1,.19,.138),(1.047,.177,.132),(1.12,.169,.125),(1.206,.177,.128),(1.29,.196,.14),(1.355,.207,.135),(1.391,.204,.121),(1.42,.168,.104),(1.45,.085,.078),(1.458,.062,.061)]
 loft(coat,[(z,0,0,a,h) for z,a,h in rows],core,32,.87)
 loft(trim,[(.913,0,0,.182,.13),(.919,0,0,.191,.139),(.948,0,0,.197,.144),(.951,0,0,.197,.144)],core,32,.87)
 cord(trim,[(0,-h-.001,z) for z,a,h in rows[1:11 if prof2 else 7]],.008,core)
 for j in range(5 if prof2 else 4):
  z,a,h=rows[2+j];ball(gold,(0,-h-.01,z),(.007,.004,.007),core,n=8)
 for i,q in [(-1,'R'),(1,'L')]:
  arc(trim,[(i*.071,-.134,1.008),(i*.119,-.111,1.043),(i*.152,-.081,1.077)],.009,core)
  def sleeve(p):
   z=p[2]
   if z>1.32:return mix('Borst','Arm'+q,(abs(p[0])-.142)/.08)
   return mix('Elleboog'+q,'Arm'+q,(z-1.026)/.15)
  x=.205*i
  loft(coat,[(z,x+i*a,0,r,r*1.12) for z,r,a in [(.844,.043,0),(.881,.047,0),(.915,.054,0),(.936,.05,0),(.997,.061,0),(1.046,.063,0),(1.073,.059,0),(1.098,.065,0),(1.128,.062,0),(1.152,.061,0),(1.24,.067,0),(1.324,.074,0),(1.367,.079,-.005),(1.397,.069,-.013),(1.416,.052,-.023),(1.427,.043,-.04),(1.431,.021,-.058)]],sleeve,20)
  loft(trim,[(z,x,0,r,r*1.14) for z,r in [(.843,.043),(.849,.049),(.89,.052),(.895,.052)]],sleeve,20)
  if not lite:
   for k in range(24):
    a=tau*k/24
    cord(trim,[(x+.049*cos(a),.056*sin(a),.85),(x+.052*cos(a),.059*sin(a),.89)],.0013,sleeve,5)
  if prof2:
   loft(cream,[(z,x,0,.053,.061) for z in [.86,.869]],sleeve,20)
 if id=='wijkagent':uniform(core)
 elif not prof2:
  loft(cream,[(1.223,0,-.13,.006,.009),(1.31,0,-.133,.05,.015),(1.39,0,-.112,.079,.024),(1.434,0,-.047,.084,.068),(1.463,0,0,.07,.066)],'Borst',22)
  for i in [-1,1]:
   cord(trim,[(0,-.136,1.215),(i*.05,-.145,1.305),(i*.081,-.116,1.398),(i*.073,-.066,1.445)],.012,'Borst')
   ball(cream,(i*.042,-.11,1.407),(.027,.015,.056),'Borst',(0,-i*.35,0))
  ball(gold,(.113,-.119,1.324),(.016,.009,.016),'Borst')
  ball(trim,(.113,-.128,1.324),(.009,.005,.009),'Borst')
 else:
  loft(scarf,[(1.374,0,-.006,.105,.123),(1.397,0,-.014,.131,.129),(1.436,0,-.01,.117,.117),(1.482,0,-.007,.104,.101),(1.496,0,0,.082,.09)],'Borst')
  arc(trim,[(-.086,-.076,1.46),(0,-.185,1.40),(.092,-.094,1.405)],.009,'Borst')
  ball(scarf,(-.098,-.147,1.336),(.036,.025,.118),'Borst',(-.14,.23,-.1))
  for j in [0,1]:
   arc(trim,[(-.15,-.167,1.254+.013*j),(-.12,-.196,1.246+.013*j),(-.092,-.17,1.239+.013*j)],.0035,'Borst')
  cord(scarf,[(.178,-.055,1.409),(.122,-.128,1.348),(0,-.151,1.223),(-.13,-.105,1.088),(-.166,-.088,1.024)],.016,core)
  ball(shoe,(-.15,-.082,1.007),(.071,.068,.085),core)
  arc(trim,[(-.209,-.112,1.032),(-.154,-.188,.994),(-.093,-.116,1.032)],.005,core)
  ball(gold,(-.151,-.15,1.018),(.012,.004,.012),core)
 finish()
def face():
 slot('Huid');head='Hoofd'
 loft(skin,[(1.381,0,0,.068,.06),(1.46,0,0,.058,.056),(1.515,0,0,.055,.056),(1.56,0,0,.072,.073)],lambda p:mix('Borst',head,(p[2]-1.445)/.09),20)
 for i,q in [(-1,'R'),(1,'L')]:
  x=i*.205;w='Hand'+q
  loft(skin,[(z,x+i*a,y,r,h) for z,a,y,r,h in [(.748,0,-.003,.016,.031),(.761,0,-.004,.019,.041),(.787,0,-.003,.021,.044),(.81,0,-.003,.019,.037),(.84,0,0,.023,.03),(.888,0,0,.031,.034)]],lambda p:mix(w,'Elleboog'+q,(p[2]-.824)/.042),16)
  for j in range(4):
   y=(j-1.5)*.019-.004;z=.766-(.075,.082,.075,.061)[j];u=(j-1.5)*.004
   cord(skin,[(x,y,.774),(x,y,.749),(x-i*.003,y+u*.5,z+.032),(x-i*.009,y+u,z+.012),(x-i*.015,y+u,z+.004),(x-i*.017,y+u,z)],[.011,.01,.009,.008,.006,.003],w)
   if not lite:ball(nail,(x-i*.001,y+u,z+.011),(.0016,.005,.007),w,(0,i*.46,0),8)
  cord(skin,[(x,-.022,.807),(x-i*.01,-.039,.782),(x-i*.019,-.051,.764),(x-i*.026,-.054,.749),(x-i*.029,-.054,.746)],[.017,.016,.013,.011,.006],w)
 # Cheek, temple, jaw and chin loops; broader lower face on the teacher.
 rows=[(1.493,-.047,.026,.033),(1.5,-.042,.05,.054),(1.516,-.028,.069,.075),(1.54,-.015,.083,.09),(1.567,-.009,.094,.098),(1.596,-.004,.102,.103),(1.614,-.001,.104,.103),(1.634,.001,.104,.1),(1.653,.001,.105,.105),(1.675,.003,.106,.108),(1.706,.006,.106,.106),(1.736,.01,.093,.092),(1.762,.01,.067,.066),(1.777,.012,.029,.035),(1.78,.012,.009,.01)]
 loft(skin,[(z,0,y,a*(.93 if prof2 and z<1.57 else 1),h) for z,y,a,h in rows],head,40,.85)
 loft(skin,[(1.578,0,-.105,.01,.005),(1.584,0,-.11,.019,.015),(1.593,0,-.117,.019,.018),(1.602,0,-.112,.015,.017),(1.625,0,-.101,.011,.013),(1.651,0,-.092,.012,.011)],head,16)
 for i,q in [(-1,'R'),(1,'L')]:
  ball(skin,(i*.015,-.111,1.588),(.011,.012,.008),head)
  for j in range(3):
   if not lite:ball(blush,(i*(.042+j*.008),-.101+.003*j,1.599+.004*(j%2)),(.0015,.0016,.0016),head,n=6)
  ball(lip,(i*.013,-.121,1.583),(.004,.003,.0026),head,n=8)
  ball(skin,(i*.104,.001,1.601),(.018,.023,.036),head,(.16,i*.08,0),16)
  ball(blush,(i*.114,-.012,1.605),(.009,.012,.022),head)
  arc(skin,[(i*.112,-.019,1.592),(i*.123,-.023,1.606),(i*.107,-.012,1.62)],.003,head)
  w='Oog'+q;x=i*.043
  ball(white,(x,-.093,1.632),(.025,.012,.014),w,(0,0,.29*i),20)
  ball(iris,(x-i*.003,-.103,1.633),(.011,.005,.012),w,(0,0,.25*i),16)
  ball(pupil,(x-i*.003,-.107,1.633),(.007,.0035,.009),w,n=12)
  ball(glint,(x-.004,-.1108,1.638),(.0031,.0015,.0031),w,n=8)
  arc(hair,[(x-i*.024,-.102,1.631),(x,-.115,1.659),(x+i*.025,-.088,1.633)],.0025,w)
  arc(blush,[(x-i*.021,-.101,1.625),(x,-.109,1.61),(x+i*.023,-.089,1.628)],.0022,w)
  a=.009 if prof2 and i==1 else 0
  arc(hair,[(x-i*.023,-.105,1.656+a),(x,-.108,1.674+a),(x+i*.028,-.087,1.657)],.0047,head)
  if not prof2 and id!='wijkagent':
   path=[(x+.036*cos(t),-.12+.005*i*cos(t),1.633+.029*sin(t)) for t in [tau*j/28 for j in range(29)]]
   cord(dark,path,.0035,head,7)
   cord(dark,[(i*.078,-.115,1.643),(i*.1,-.089,1.642),(i*.109,.006,1.633),(i*.111,.022,1.612)],.0033,head)
   ball(gold,(i*.079,-.116,1.643),(.004,.004,.004),head,n=8)
 if not prof2 and id!='wijkagent':arc(dark,[(-.009,-.121,1.637),(0,-.129,1.644),(.009,-.121,1.637)],.003,head)
 arc(lip,[(-.031,-.102,1.552),(0,-.115,1.535),(.032,-.103,1.554+(.007 if prof2 else 0))],.0044,head)
 arc(blush,[(-.018,-.104,1.54),(0,-.11,1.533),(.02,-.104,1.542)],.0037,head)
 finish()
 slot('Kapsel')
 loft(hair,[(1.54,0,.07,.063,.044),(1.586,0,.061,.088,.066),(1.637,0,.045,.107,.084),(1.674,0,.024,.113,.097),(1.701,0,.005,.117,.116),(1.743,0,.007,.109,.119),(1.781,0,.013,.081,.084),(1.8,0,.015,.034,.043)],head,30)
 for i in [-1,1]:
  ball(hair,(i*.096,-.031,1.668),(.018,.035,.05),head,(.12,-.08*i,0))
 if id=='wijkagent':pet(head)
 elif id=='buurtbewoner':golven(head)
 elif prof2:
  ball(trim,(0,.099,1.772),(.064,.06,.052),head)
  ball(hair,(0,.139,1.803),(.082,.086,.084),head,n=22)
  for j in range(9):
   a=j*tau/9
   ball(hair if j%3 else sheen,(.06*cos(a),.139+.061*sin(a),1.81),(.032,.036,.069),head,(.33,.12,a))
  for j in range(7):
   ball(hair if j%3 else sheen,(-.067+j*.021,-.087+.016*abs(j-3),1.723+.006*j),(.029,.033,.064),head,(-.33,.86,.19),16)
  for i in [-1,1]:
   cord(hair,[(i*.091,-.071,1.706),(i*.098,-.063,1.67),(i*.094,-.065,1.63),(i*.099,-.063,1.607)],[.012,.013,.008,.001],head)
 else:
  for j in range(9):
   x=-.087+.021*j
   ball(hair if j%4 else sheen,(x,-.072+.38*abs(x),1.75-.05*(x/.105)**2),(.034,.047,.058),head,(-.35,-.91,.13),16)
  for j in range(9):
   x=.07-j*.011
   cord(hair if j%3 else sheen,[(x+.03,-.053,1.74),(x,-.082,1.766),(x-.026,-.104,1.776),(x-.056,-.093,1.756),(x-.072,-.073,1.72)],[.004,.016,.015,.013,.0015],head,9)
  for i in [-1,1]:
   ball(sheen,(i*.105,-.02,1.66),(.011,.034,.037),head)
   for j in range(4):
    arc(sheen,[(i*.096,-.063,1.675+j*.007),(i*.125,-.015,1.673+j*.007),(i*.107,.033,1.66+j*.007)],.002,head,5)
 finish()
def make(k):
 global prof2,arm,c,id,skin,hair,blush,lip,nail,iris,sheen,coat,trim,scarf,pants,seam,shoe
 id=k;prof2=k=='zakkenroller';c=b.data.collections.new(k);s.collection.children.link(c)
 def color(name,a,b,rough=.57):return mat(id+'.'+name,b if prof2 else a,rough)
 skin=color('Huid','c78562','da926b');blush=color('Wang','b36150','bf6550');lip=color('Mond','753836','883d3b');nail=color('Nagel','da9982','eba38d')
 iris=color('Iris','644128','476457',.22);hair=color('Haar','423033','512e27');sheen=color('Lok','635054','753e2e')
 coat=color('Jas','26796e','df8a27');trim=color('Boord','154747','9e4927');scarf=color('Sjaal','dd7041','2b656c')
 pants=color('Broek','2e4059','39485e');seam=color('Zoom','495d73','53617a');shoe=color('Schoen','6c3929','873e35',.42)
 if buurt:kleuren()
 setup();body();face();animate()
 return arm
exec(compile(open(here+'/beweeg.py').read(),'beweeg.py','exec'))
lite='lite' in sys.argv
buurt='buurt' in sys.argv
if buurt:exec(compile(open(here+'/buurt.py').read(),'buurt.py','exec'))
figuren=['wijkagent','buurtbewoner'] if buurt else ['leraar','zakkenroller']
for i,k in enumerate(figuren):
 a=make(k)
 if k=='buurtbewoner':zitvlak(a)
 a.location.x=([-.91,.55][i] if buurt else (i-.5)*.98)
s.frame_set(0)
if not lite:
 exec(compile(open(here+'/studio.py').read(),'studio.py','exec'))
 if buurt:bank()
 b.ops.wm.save_as_mainfile(filepath=os.path.abspath('Buurt.blend' if buurt else 'Personages.blend'),compress=True)
exec(compile(open(here+'/export.py').read(),'export.py','exec'))
