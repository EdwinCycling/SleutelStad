# Extensions of the original 18-bone base. No runtime dependencies.
def kleuren():
 global hair,sheen,coat,trim,pants,seam,shoe,signal,skin,blush,lip,iris,nail
 officer=id=='wijkagent'
 def mk(k,a,b):return mat(id+'.'+k,a if officer else b)
 hair=mk('Haar','432c26','928582');sheen=mk('Lok','513b36','c7bcb0')
 coat=mk('Jas','152846','a74158');trim=mk('Boord','0b1c36','692942')
 pants=mk('Broek','1d304c','455563');seam=mk('Zoom','30455f','647580');shoe=mk('Schoen','202130','77412d')
 if officer:
  signal=mat('wijkagent.Signaal','f8fa45')
  skin=mk('Huid','995d40','');blush=mk('Wang','883f30','');lip=mk('Mond','532324','');nail=mk('Nagel','ba8162','')
def uniform(core):
 loft(trim,[(1.414,0,0,.086,.09),(1.448,0,0,.083,.076),(1.473,0,0,.075,.071)],'Borst')
 for z,h,a,r in [(1.267,.028,.196,.143),(1.31,.012,.202,.143)]:
  loft(signal,[(z,0,0,a,r),(z+h,0,0,a+.005,r-.001)],core,32,.87)
 cord(trim,[(0,-.147,1.24),(0,-.148,1.315),(0,-.122,1.395),(0,-.082,1.452)],.006,'Borst')
 for i,q in [(-1,'R'),(1,'L')]:
  for z,h,r in [(1.266,.029,.077),(1.312,.013,.08),(.93,.012,.059)]:
   loft(signal,[(t,.205*i,0,r,r*1.115) for t in [z,z+h]],'Arm'+q if z>1 else 'Elleboog'+q,20)
  ball(trim,(i*.132,0,1.426),(.062,.036,.011),'Borst',(0,i*.18,0))
  ball(signal,(i*.118,-.012,1.438),(.013,.022,.004),'Borst')
 ball(signal,(-.09,-.128,1.351),(.036,.005,.01),'Borst')
 ball(gold,(.092,-.128,1.355),(.018,.006,.022),'Borst')
 ball(trim,(.092,-.134,1.355),(.009,.003,.013),'Borst')
def pet(head):
 loft(coat,[(1.684,0,.002,.117,.117),(1.705,0,.002,.123,.124),(1.757,0,.002,.121,.128),(1.791,0,.002,.099,.11),(1.807,0,.002,.06,.073),(1.814,0,.002,.01,.012)],head,32)
 loft(signal,[(1.697,0,0,.124,.127),(1.708,0,0,.124,.127)],head,32)
 ball(trim,(0,-.102,1.685),(.114,.082,.012),head,(.105,0,0),28)
 ball(signal,(0,-.126,1.744),(.023,.005,.024),head)
 ball(coat,(0,-.131,1.744),(.013,.003,.013),head)
def golven(head):
 for j in range(17):
  a=tau*j/17
  ball(hair if j%4 else sheen,(.092*cos(a),.009+.086*sin(a),1.721+.027*cos(a)),(.034,.039,.061),head,(-.24,-.61,a),14)
 for j in range(6):
  ball(sheen if j%2 else hair,(-.066+.023*j,-.08,1.738+j*.006),(.022,.035,.059),head,(-.24,.92,.2),14)
 ball(hair,(0,.108,1.61),(.092,.064,.079),head,n=20)
def zitvlak(a):
 # Fit trouser undersides to the measured oak surface by inverting LBS once.
 s.frame_set(0);b.context.view_layer.update()
 o=b.data.objects['Broek.buurtbewoner']
 transforms=[a.pose.bones[g.name].matrix@a.data.bones[g.name].matrix_local.inverted() for g in o.vertex_groups]
 for v in o.data.vertices:
  m=sum((transforms[g.group]*g.weight for g in v.groups),M.Identity(4)*0)
  p=m@v.co
  if -.27<p.y<.17 and p.z<.507:
   p.z=.487+max(0,p.z-.494)*.54
   v.co=m.inverted()@p
 o.data.update()
def bank():
 before=set(b.data.objects)
 b.ops.import_scene.gltf(filepath=os.path.abspath('bank.glb'))
 for o in set(b.data.objects)-before:
  if not o.parent:o.location.x+=.55
  for coll in list(o.users_collection):coll.objects.unlink(o)
  studio.objects.link(o)
 s.camera=cam('Buurt',(1.52,-4.62,1.46),(.09,0,.84),48)
 cam('Agent',(-.68,-2.13,1.55),(-.91,0,1.37),65)
 cam('Bewoner',(1.68,-2.15,1.2),(.55,-.19,.89),54)
 cam('Contact',(3.13,-.24,.65),(.55,-.2,.72),37)
 s.render.resolution_x=1080;s.render.resolution_y=720
