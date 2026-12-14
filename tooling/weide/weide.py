import os;exec(open(os.path.join(os.path.dirname(__file__),'vacht.py')).read())
import bpy as b,sys,os,math,json
from math import *
from mathutils import Vector as V, Quaternion as Q
b.ops.wm.read_factory_settings(use_empty=True)
b.context.preferences.filepaths.save_version=0
s=b.context.scene;s.render.fps=24;s.frame_start=0;s.frame_end=96
lite='lite' in sys.argv
ids=['koe-zwartbont','koe-lakenvelder','koe-jersey','varken-roze','hen-bruin']
if 'cows' in sys.argv:ids=ids[:3]
def smooth(t):
 t=min(1,max(t,0));return t*t*(3-2*t)
def color(c):return [(v/255)**2.2 for v in bytes.fromhex(c)]+[1]
def pt(x,f,z):return V((x*W,-f*D,z*H))
def mix(a,b,t):
 t=smooth(t);return {a:1-t,b:t}
def curve(A,k):
 for i in range(len(A)-1):
  for j in range(k):
   t=j/k
   yield [b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a))) for a,b,c,d in zip(A[max(i-1,0)],A[i],A[i+1],A[min(i+2,len(A)-1)])]
 yield A[-1]
def geo(rows,c,w,gloss=False):
 n=len(rows[0]);base=len(vs)
 for row in rows:
  for p in row:
   vs.append(pt(*p));weights.append(w(*p) if callable(w) else {w:1})
   cols.append(color(c(*p) if callable(c) else c))
 for i in range(len(rows)-1):
  for j in range(n):
   a=base+i*n+j;r=base+i*n+(j+1)%n
   faces.append((a,r,r+n,a+n));indices.append(2 if c==skin else int(gloss))
 for i in [0,len(rows)-1]:
  a=base+n*i;faces.append(tuple(range(a,a+n))[::1 if i else -1]);indices.append(2 if c==skin else int(gloss))
# Stations: height, fore-aft centre, half width, half depth or dorsal centreline
def loft(A,c,w,x=0,along=False,n=18,k=3,power=1):
 n=max(6,n//2) if lite else n;k=max(1,k//2) if lite else k
 def signed(v):return copysign(abs(v)**power,v)
 rows=[]
 for a,f,r,h in curve(A,k):
  row=[]
  for j in range(n):
   t=tau*j/n;u=x+r*signed(cos(t));v=f+h*signed(sin(t))
   if pig and along and c=='e79c91':
    fold=sum(.011*exp(-((a-r+.11*(v-.45))/.011)**2) for r in [.456,.504,.544,.767,.79,.815])
    u*=1-fold*6;v-=fold*sin(t)
   row.append((u,a,v) if along else (u,2*f-v,a))
  rows.append(row)
 geo(rows,c,w)
def oval(p,r,c,w,n=14,shine=False):
 n=max(6,n//2) if lite else n
 x,f,z=p;a,d,h=r
 geo([[(x+a*cos(t)*cos(j*tau/n),f-d*cos(t)*sin(j*tau/n),z+h*sin(t)) for j in range(n)] for t in [-1.54+3.08*i/(n//2) for i in range(n//2+1)]],c,w,shine)
def tube(A,c,w,n=9,k=2,flat=1):
 points=list(curve(A,1 if lite else k));rows=[];n=max(5,n//2) if lite else n
 prev=V((0,1,0))
 for i,(x,f,z,r) in enumerate(points):
  tangent=(V(points[min(i+1,len(points)-1)][:3])-V(points[max(0,i-1)][:3])).normalized()
  if abs(prev.dot(tangent))>.95:prev=V((1,0,0))
  u=tangent.cross(prev).normalized();prev=u.cross(tangent)
  rows.append([V((x,f,z))+r*(u*cos(tau*j/n)+prev*flat*sin(tau*j/n)) for j in range(n)])
 geo(rows,c,w)
def skin(x,f,z):
 noise=.053*sin(15*f+7*z+12*x)+.032*cos(22*z-17*x)+.015*sin(51*f+37*z)
 if lake:return ivory if abs(f-.015+.012*sin(9*z+5*x))<.259 else black
 if jersey:return 'e7c895' if z<.62 or (f>1.39 and z<1.18) else ('995531' if z>1.32 or f>1 else 'ba7743')
 if f>1.12:return ivory if abs(x+.012*sin(21*z))<.038+.03*cos(19*z) and f>1.33 else black
 a=min(((f-u+.15*x)/r)**2+((z-v)/h)**2 for u,v,r,h in [(-.72,1.11,.37,.51),(-.22,1.32,.26,.4),(.46,1.23,.31,.5),(.96,1.24,.37,.5),(.03,.83,.12,.14)])
 return black if a+noise*5<1 and z>.58+noise else ivory
def bone(name,p):bones[name]=pt(*p);return name
def eye(i,x,f,z,r,rim,hen=False):
 a=bone('Eye'+str(i),(i*x,f,z))
 oval((i*x,f,z),(r*.72,r*1.26,r),rim,'Head',18)
 oval((i*(x+r*.32),f+.12*r,z),(r*.62,r,r*.81),'c08335' if hen else '42271b',a,18,True)
 oval((i*(x+r*.59),f+.24*r,z),(.41*r,.69*r,.65*r if hen else .47*r),'100e12',a,16,True)
 oval((i*(x+.984*r),f+.39*r,z+.23*r),(.08*r,.15*r,.14*r),'fffdf0',a,8,True)
 for g in [-1,1]:
  tube([(i*(x+r*(.22+.48*sin(t))),f+r*1.07*cos(t),z+g*.76*r*sin(t),r*(.08+.085*sin(t))) for t in [0,.7,1.57,2.4,pi]],rim,'Head',7)
 if not lite and not hen:
  for j in range(6):
   u=(j-3)/4;t=sqrt(1-u*u)
   tube([(i*(x+.64*r),f+r*u,z+.69*t*r,.048*r),(i*(x+1.14*r),f+r*(u-.12),z+.99*t*r,.012*r)],'251b19','Head',5)
def ear(i,x,f,z,l,h,c,inside,angle):
 a=bone('Ear'+str(i),(x*i,f,z))
 for inner in [0,1]:
  rows=[]
  for t,r in [(0,.17),(.10,.39),(.23,.77),(.39,.98),(.52,1),(.67,.91),(.82,.69),(.94,.37),(.99,.03)]:
   t=t if not inner else .15+t*.77
   row=[]
   for j in range(10 if lite else 20):
    u=j*tau/(10 if lite else 20);v=cos(u)*(1-.25*inner)
    row.append((i*(x+t*l),f+.052*sin(t*pi)+h*r*(.35*v*v+.24*sin(u)*(1-.65*inner)+.27*inner),z+t*angle+h*r*v))
   rows.append(row[::i])
  geo(rows,inside if inner else c,a)
def torso(x,f,z):return mix('Body','Neck',(f-neck[1]+.19)/.53)
exec(open(os.path.join(os.path.dirname(__file__),'detail.py')).read())
def cow():
 loft([(-1,1.1,.02,.06),(-.952,1.044,.201,.258),(-.809,1.045,.297,.355),(-.61,1.04,.306,.38),(-.415,.995,.315,.391),(-.16,.964,.365,.418),(.12,.961,.376,.421),(.39,.98,.326,.422),(.59,1.022,.288,.404),(.735,1.029,.236,.344),(.884,1.121,.182,.251),(1.04,1.232,.143,.20),(1.24,1.327,.131,.156),(1.32,1.34,.112,.118)],skin,torso,along=True,n=36,k=5,power=.89)
 # continuous jaw, bridge and poll
 loft([(1.004,1.583,.049,.057),(1.042,1.58,.106,.112),(1.104,1.554,.105,.134),(1.185,1.47,.103,.158),(1.256,1.386,.152,.184),(1.35,1.334,.157,.188),(1.446,1.31,.155,.155),(1.525,1.285,.122,.116),(1.575,1.27,.073,.068),(1.589,1.28,.018,.022)],skin,'Head',n=30,k=3,power=.9)
 pad()
 for i in [-1,1]:
  bovine_eye(i)
  ear(i,.127,1.246,1.451,.235,.067,'80502d' if jersey else black,'ad7563' if jersey else '634544',.035)
  tube([(i*.122,1.548,1.066,.002),(i*.119,1.623,1.041,.005),(i*.083,1.694,1.034,.005),(0,1.714,1.031,.004)],'311e20','Head')
  if lake:
   tube([(i*.094,1.267,1.517,.043),(i*.155,1.265,1.562,.031),(i*.208,1.287,1.602,.021),(i*.23,1.315,1.649,.014)],'cfb892','Head',14)
   tube([(i*.23,1.315,1.647,.014),(i*.23,1.34,1.68,.006),(i*.22,1.35,1.697,.001)],'372c29','Head')
  for j in range(3 if lite else 9):
   tube([(i*.008*j,1.312,1.545,.014),(i*.009*j,1.385,1.548-.004*j,.012),(i*(.009*j-.012),1.436,1.497-.003*j,.001)],'7a4428' if jersey else ivory if fries and j<5 else black,'Head',6)
 ud='392f32' if lake else 'da9a88'
 loft([(.368,-.547,.072,.135),(.392,-.551,.15,.214),(.46,-.583,.187,.239),(.582,-.615,.197,.282),(.758,-.64,.174,.239),(.83,-.633,.11,.14)],ud,'Body',n=24)
 for i in [-1,1]:
  for j in [-1,1]:
   f=-.535+j*.103
   loft([(.297,f,.011,.011),(.306,f,.022,.022),(.388,f,.026,.025),(.432,f,.047,.042)],'544042' if lake else 'c58272','Body',x=i*.085,n=10,k=2)
 tail=lambda x,f,z:mix('Tail','Switch',(.99-z)/.36)
 tube([(0,-.799,1.381,.049),(0,-.947,1.334,.043),(0,-1.006,1.21,.032),(.025,-1.017,.91,.019),(.06,-1.038,.63,.018),(.073,-1.04,.475,.018)],'97572e' if jersey else black,tail,12,4)
 for j in range(5 if lite else 13):
  x=.073+.026*cos(2.4*j);f=-1.04+.022*sin(2.4*j)
  tube([(x,f,.594,.009),(x+.022,f,.444,.023),(x+.01,f-.028,.292+.037*sin(j),.002)],ivory if fries else '362722' if jersey else black,'Switch',6)

def legs():
 for i in [-1,1]:
  for front in ([True] if hen else [True,False]):
   key=('F' if front else 'R')+('L' if i>0 else 'R')
   f=.0 if hen else (.406 if front else -.416) if pig else (.563 if front else -.734)
   x=i*(.054 if hen else .111 if pig else .192)
   z=.098 if hen else .232 if pig else .477
   b1=bone('Knee'+key,(x,f,z));b2=bone('Foot'+key,(x,f,0))
   def wt(x,f,h):
    return mix(b2,b1,(h/z-.3)/.65) if h<z else mix(b1,'Body',(h/z-1)/1.1)
   if hen:
    tube([(x,-.042,.245,.038),(x,.015,.183,.033),(x,-.029,.123,.015)],'8c4226',wt,14)
    tube([(x,-.03,.137,.012),(x,0,.027,.008),(x,.008,.011,.011)],'d38a30',wt,12)
    for j in [-1,0,1,2]:
     a=.084 if j==0 else -.039 if j==2 else .058;d=0 if j==2 else j*.037
     tube([(x,.006,.011,.008),(x+d*.45,a*.56,.0065,.0065),(x+d,a,.005,.004)],'e29633',b2,8)
     tube([(x+d,a,.005,.004),(x+d*1.18,a*1.16,.001,.001)],'774224',b2,8)
    continue
   c='e29688' if pig else skin
   A=[(.071,0,.057,.062),(.143,-.031,.058,.066),(.196,-.03,.05,.055),(.33,-.006,.042,.049),(.44,.009,.055,.068),(.50,.005,.064,.074),(.596,-.036,.076,.099),(.732,-.058,.105,.164),(.953,-.014,.115,.186),(1.129,.016,.072,.119),(1.25,0,.025,.064)] if front else [(.071,0,.057,.067),(.156,-.037,.061,.069),(.236,-.052,.048,.056),(.387,-.073,.047,.059),(.484,-.095,.066,.083),(.539,-.076,.075,.097),(.624,-.029,.085,.119),(.743,.03,.124,.203),(.917,.007,.151,.239),(1.112,.003,.116,.204),(1.289,.03,.078,.151),(1.34,.034,.048,.082)]
   k=.53 if pig else 1;d=.77 if pig else .83 if jersey else 1
   loft([(a*k,f+t*k,r*d,h*d) for a,t,r,h in A if not pig or a<1.19],c,wt,x,n=22,k=4)
   for j in [-1,1]:
    loft([(0,f+.026*k,.031,.085),(.016*k,f+.028*k,.035,.088),(.068*k,f+.012*k,.032,.069),(.097*k,f-.002,.025,.05)],'664235' if pig else '433933' if not lake else '29262a',b2,x+j*.034*d,n=12,k=2,power=.72) if d==1 else loft([(0,f+.02*k,.03*d,.085*d),(.018*k,f+.02*k,.034*d,.085*d),(.094*k,f,.029*d,.049*d)],'624636',b2,x+j*.033*d,n=12,k=2)
    oval((x+j*.034*d,f-.089*d,.132*k),(.013*d,.021*d,.024*k),'504139',b2,8)
def create():
 global vs,faces,weights,cols,indices,bones,neck,head,pig,hen,fries,jersey,lake,W,D,H,arm,mesh
 vs=[];faces=[];weights=[];cols=[];indices=[];bones={}
 fries,lake,jersey,pig,hen=[index==j for j in range(5)]
 W,D,H=[(1,1,1),(.99,.954,.945),(.758,.895,.874),(1,1,1),(1,1,1)][index]
 neck=(0,.072,.285) if hen else (0,.415,.471) if pig else (0,.54,1.118)
 head=(0,.175,.482) if hen else (0,.604,.435) if pig else (0,1.265,1.366)
 bone('Root',(0,0,0));bone('Body',(0,0,neck[2]));bone('Neck',neck);bone('Head',head)
 bone('Tail',(0,-.13,.302) if hen else (0,-.567,.577) if pig else (0,-.904,1.316));bone('Switch',(0,-1,.815))
 if pig:swine()
 elif hen:chicken()
 else:cow()
 legs()
 coll=b.data.collections.new(name);s.collection.children.link(coll)
 data=b.data.armatures.new(name);arm=b.data.objects.new('Rig.'+name,data);coll.objects.link(arm)
 b.context.view_layer.objects.active=arm;arm.select_set(True);b.ops.object.mode_set(mode='EDIT')
 for k,p in bones.items():
  e=data.edit_bones.new(k);e.head=p;e.tail=p+V((0,.07,0))
  if k!='Root':e.parent=data.edit_bones['Root']
 b.ops.object.mode_set(mode='OBJECT');data.display_type='STICK'
 d=b.data.meshes.new(name);d.from_pydata(vs,[],faces);d.update()
 mesh=b.data.objects.new(name,d);coll.objects.link(mesh);mesh.parent=arm
 attr=d.color_attributes.new(name='Vacht',type='BYTE_COLOR',domain='POINT')
 for v,c in zip(attr.data,cols):v.color=c
 dermis=mats[0].copy();dermis.name='Dekveren' if hen else 'Huid' if pig else 'Haar'
 relief(dermis,'feather' if hen else 'skin' if pig else 'hair')
 d.materials.append(dermis);d.materials.append(mats[1])
 if not (pig or hen):
  coat=coatmap();relief(coat,'hair');d.materials.append(coat);uv=d.uv_layers.new(name='Kleur')
  for l in d.loops:
   j=l.vertex_index;x,y,z=vs[j]
   uv.data[l.index].uv=(.825+x/W/1.46 if 'Head' in weights[j] and not lake else (1.1-y/D)/4,z/H/1.85)
 if pig:d.materials.append(mats[1])
 if not hen:
  wet=mats[0].copy();wet.name='Neus.'+name
  wet.node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value=.36
  relief(wet,'nose');d.materials.append(wet)
 uv2=d.uv_layers.new(name='Relief',do_init=False)
 for p,j in zip(d.polygons,indices):
  p.material_index=j;p.use_smooth=True
  for li in p.loop_indices:
   q=d.loops[li].vertex_index;x,y,z=vs[q]
   scale=8 if j==3 or hen else 5 if pig else 3.8
   uv2.data[li].uv=(scale*(x if j==3 else -y+.42*x),scale*(z+.32*x-.16*y))
 if not (pig or hen):
  d.uv_layers.active_index=0;d.uv_layers[0].active_render=True
 if pig or hen:
  for j,v in enumerate(attr.data):
   x,y,z=vs[j];tone=.93+.047*sin(77*x+64*z)+.052*sin(46*y+81*z)+.035*cos(154*y-38*x)
   v.color=[min(1,a*tone) for a in cols[j][:3]]+[1]
 groups={k:mesh.vertex_groups.new(name=k) for k in bones}
 for i,w in enumerate(weights):
  for k,a in w.items():
   if a>0:groups[k].add([i],a,'REPLACE')
 mesh.modifiers.new('Huid','ARMATURE').object=arm
 animate()
 return arm,mesh
black='242328';ivory='f4ecdb'
mats=[]
for label,r in [('Vacht',.72),('Ogen',.23)]:
 m=b.data.materials.new(label);m.use_nodes=True;tree=m.node_tree
 p=tree.nodes.get('Principled BSDF');p.inputs['Roughness'].default_value=r
 v=tree.nodes.new('ShaderNodeVertexColor');v.layer_name='Vacht';tree.links.new(v.outputs[0],p.inputs[0]);mats.append(m)
def animate():
 anim=arm.animation_data_create()
 def rx(t):return Q((1,0,0),t)
 def ry(t):return Q((0,1,0),t)
 def rz(t):return Q((0,0,1),t)
 # Resolve pitch once against the actual lower lip or beak vertices.
 samples=[p-bones['Head'] for p,w in zip(vs,weights) if 'Head' in w]
 def tip(a):
  return bones['Neck'].z+(rx(a)@(bones['Head']-bones['Neck'])).z+min((rx(pitch)@p).z for p in samples)
 pitch=1.09 if hen else .98 if pig else .56
 lo=0;hi=2.7 if hen else 2.1
 for _ in range(15):
  mid=(lo+hi)/2
  if tip(mid)>(.004 if hen else .016):lo=mid
  else:hi=mid
 print(name,'pitch',lo,tip(lo))
 for clip,N in [('Idle',96),('Walk',[36,36,32,28,20][index]),(['Graze','Graze','Graze','Root','Peck'][index],96)]:
  action=b.data.actions.new(name+'.'+clip);anim.action=action
  for j in range(N+1):
   t=j/N;w=t*tau;walk=clip=='Walk';feed=clip not in ['Idle','Walk']
   g=(smooth(t/.29)*smooth((1-t)/.28) if not hen else sin(w)**4) if feed else 0
   r=sin(w*2) if walk else sin(w)
   bob=(.013 if walk else .005)*H*(.45 if hen else 1)*r*(1-g)
   shift=V((.012*H*sin(w) if walk else 0,0,bob))
   def pose(k,q=Q(),offset=V(),scale=(1,1,1)):
    o=arm.pose.bones[k];o.rotation_mode='QUATERNION';o.rotation_quaternion=q;o.location=offset;o.scale=scale
    for prop in ['location','rotation_quaternion','scale']:o.keyframe_insert(data_path=prop,frame=j,group=k)
   pose('Body',ry(.015*sin(w)),shift,(1+.013*r,1,1+.006*r))
   reach=lo*g-.035*r*(1-g)-g*(.03 if hen else .058)*sin(3*w)**2
   turn=(.083*sin(w) if not walk else .037*sin(w))*(1-g)+g*.055*sin(3*w)
   qn=rz(turn)@rx(reach)
   qh=rz(turn*1.45)@rx(pitch*g+(.066*r if walk else .057*sin(w))*(1-g))@ry(.029*sin(w)*(1-g))
   move=shift+(qn@(bones['Head']-bones['Neck']))-(bones['Head']-bones['Neck'])
   if hen and walk:move.y+=.034*sin(2*w)+.009*sin(4*w)
   neckshift=V((0,-.056*g,0)) if hen else V()
   move+=neckshift
   pose('Neck',qn,shift+neckshift);pose('Head',qh,move)
   for i in [-1,1]:
    for prefix in ['Ear','Eye']:
     k=prefix+str(i)
     if k not in bones:continue
     d=bones[k]-bones['Head'];flick=sin(w+i*.7)**18
     pose(k,qh@ry(i*.29*flick) if prefix=='Ear' else qh,move+qh@d-d,(1,1,1-.94*max(0,1-abs(t-.707)*30)) if prefix=='Eye' else (1,1,1))
   qa=ry(.23*sin(w)+.18*sin(w*3)*sin(w)**4) if not hen else rx(.091*r)
   pose('Tail',qa,shift)
   a=bones['Switch']-bones['Tail'];pose('Switch',qa@ry(.24*cos(w)),shift+qa@a-a)
   for k in bones:
    if not k.startswith('Foot'):continue
    u=(t+(.5 if k.endswith('L') else 0)+(.25 if k[-2]=='R' else 0))%1
    stride=[1.14,1.07,.98,.65,.25][index]
    stance=.6 if hen else .625
    p=max(0,(u-stance)/(1-stance))
    f=stride*(stance/2-u+smooth(p)) if walk else 0
    h=(.041 if hen else .073 if pig else .117)*sin(p*pi)**2 if walk else 0
    pose(k,Q(),V((0,-f,h)))
    pose('Knee'+k[-2:],rx(.24*f),V((shift.x*.5,-f*.56+h*(.74 if k[-2]=='R' else -.68),h*.56+bob*.5)))
  anim.action=None;track=anim.nla_tracks.new();track.name=clip;track.strips.new(clip,0,action);track.mute=clip!='Idle'

def swine():
 pink='e79c91';shadow='ab5953'
 def wt(x,f,z):return mix('Body','Neck',(f-.31)/.27)
 start=len(vs)
 loft([(-.65,.46,.032,.072),(-.613,.447,.139,.163),(-.523,.44,.206,.229),(-.369,.435,.234,.258),(-.16,.415,.248,.269),(.108,.417,.239,.263),(.297,.432,.227,.241),(.451,.45,.208,.22),(.571,.462,.18,.172),(.668,.442,.136,.142)],pink,wt,along=True,n=40,k=9)
 if not lite:bristles(start,len(vs),wt)
 loft([(.489,.445,.143,.145),(.591,.444,.183,.191),(.675,.431,.165,.173),(.744,.391,.128,.133),(.81,.359,.102,.096),(.894,.356,.089,.067)],pink,'Head',along=True,n=28,k=10)
 pad()
 for i in [-1,1]:
  eye(i,.144,.709,.461,.023,shadow)

  ear(i,.092,.588,.549,.136,.081,'e99a8e','bd655b',.144)
  tube([(i*.124,.751,.344,.002),(i*.092,.805,.297,.004),(0,.88,.29,.004)],'763e3e','Head')
  for j in range(6):
   oval((i*.076,-.315+.117*j,.164+.025*abs(j-3)/3),(.013,.014,.026),'ce766b','Body',8)
 tube([(0,-.565,.579,.023),(0,-.672,.607,.014)]+[(.049*sin(t),-.677-t*.009,.653-.049*cos(t),.014-.00089*t) for t in [i*.38 for i in range(29)]],pink,'Tail',10)
def chicken():
 base='904322';rust='ac5426';sun='ca7734';dark='402b28';comb='b52422'
 loft([(-.242,.317,.025,.036),(-.156,.268,.095,.09),(-.068,.249,.115,.124),(.023,.253,.132,.14),(.107,.273,.101,.109),(.157,.286,.044,.061)],base,'Body',along=True,n=24,k=4)
 def wt(x,f,z):return mix('Neck','Head',(z-.378)/.069) if z>.377 else mix('Body','Neck',(z-.255)/.09)
 loft([(.237,.09,.064,.052),(.293,.088,.088,.094),(.348,.102,.077,.084),(.417,.136,.058,.069),(.477,.168,.042,.049),(.502,.166,.035,.031)],sun,wt,n=22)
 oval((0,.175,.481),(.057,.063,.054),'b95928','Head',24)
 for i in [-1,1]:
  oval((i*.044,.195,.483),(.014,.035,.032),'bf3522','Head')
  eye(i,.053,.203,.489,.011,'cf4827',True)
  oval((i*.022,.21,.438),(.016,.025,.038),comb,'Head')
  oval((i*.055,.159,.463),(.007,.011,.014),'db8771','Head')
  mantle(i)
  # folded wing with overlapping primaries and a row of coverts
  oval((i*.101,-.026,.282),(.048,.142,.086),rust,'Body',18)
  for j in range(7):
   tube([(i*.126,.012,.262+j*.011,.009),(i*(.137-.001*j),-.081,.238+j*.016,.023),(i*.079,-.224+j*.008,.209+j*.022,.002)],['71331f',rust,base][j%3],'Body',10,3,.77)
   tube([(i*.111,.059,.307+j*.007,.01),(i*.144,.021,.251+j*.015,.021),(i*.145,-.046,.238+j*.015,.003)],sun if j%2 else rust,'Body',9)
  for j in range(5):
   tube([(i*.057,-.121,.29,.021),(i*(.058-j*.008),-.218,.319+j*.026,.033),(i*(.081-j*.014),-.316+j*.019,.35+j*.03,.004)],dark if j<3 else base,'Tail',10,3,.59)
  for j in range(7):
   tube([(i*.048,.18-j*.012,.427,.006),(i*.074,.149-j*.015,.38,.012),(i*.092,.136-j*.017,.323+.012*cos(j),.001)],rust if j%2 else 'e49846',wt,8)
 for j in range(6):
  f=.118+j*.02
  loft([(.489,f,.008,.02),(.542,f,.009,.016),(.567+.011*sin(j*.8),f-.013,.002,.002)],comb,'Head',n=10)
 loft([(.205,.475,.028,.019),(.237,.476,.023,.015),(.273,.462,.002,.002)],'e69428','Head',along=True,n=14)
 tube([(-.022,.231,.469,.001), (0,.27,.462,.001),(.022,.231,.469,.001)],dark,'Head',6)


animals=[]
for index,name in enumerate(ids):
 b.ops.object.select_all(action='DESELECT')
 arm,mesh=create();animals.append((arm,mesh))
 if 'renderonly' not in sys.argv:
  for track in arm.animation_data.nla_tracks:track.mute=False
  mesh.select_set(True);arm.select_set(True);s.frame_set(0)
  b.ops.export_scene.gltf(filepath=os.path.abspath('web/'+name+('-Lite' if lite else '')+'.glb'),use_selection=True,export_format='GLB',export_animation_mode='NLA_TRACKS',export_frame_range=False,export_yup=True,export_image_format='JPEG',export_jpeg_quality=89)
  for track in arm.animation_data.nla_tracks:track.mute=track.name!='Idle'
if not lite:
 for j,(a,m) in enumerate(animals):a.location.x=(j-2)*1.4
 s.frame_set(0);b.ops.wm.save_as_mainfile(filepath=os.path.abspath('Weide.blend'),compress=True)
