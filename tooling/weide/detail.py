# Sculpted snout. One continuous surface from the back of the pad to its centre.
def pad():
 n,k=(32,10) if lite else (80,23)
 width,height,centre,tip=(.11,.081,.368,.944) if pig else (.137,.071,1.088,1.726)
 rows=[];start=len(faces);shade=[]
 for radius,back in [( .58,.087),(.86,.057),(.988,.031)]+[(1-.996*j/k,0) for j in range(k+1)]:
  row=[]
  for j in range(n):
   t=tau*j/n
   u=radius*cos(t);v=radius*sin(t)
   x=width*u*(1-.115*v)
   z=centre+height*(v-.052*cos(2*t)*radius**2)
   q=(abs(x)-(.041 if pig else .074))/(.017 if pig else .031)
   h=(z-centre-.006-q*(.002 if pig else .008))/(.028 if pig else .0165)
   r=h*h+q*q
   indent=(.028 if pig else .027)*exp(-1.6*r*r)
   f=tip-back-(.015 if pig else .036)*radius**3+.004*v-indent+.0035*exp(-((r-1.32)/.57)**2)
   f-=.004*exp(-(x/.012)**2)*max(0,-v)
   row.append((x,f,z))
   tone=smooth((r-.21)/1.04)
   base=color('c87369' if pig else 'd69688' if fries else '3b3433')
   shade.append([(.008+tone*(a-.008))*(.87+.13*v+.055*sin(97*x+76*z)*cos(63*z)) for a in base[:3]]+[1])
  rows.append(row)
 geo(rows,'ffffff','Head')
 cols[-len(shade):]=shade
 indices[start:]=[3]*(len(faces)-start)
def bovine_eye(i):
 x,f,z=.148,1.405,1.382
 key=bone('Eye'+str(i),(x*i,f,z))
 rim='603d26' if jersey else '282526'
 # rotated shallow orbit and cornea, anchored in the temple
 first=len(vs)
 oval((i*(x-.009),f,z),(.017,.050,.034),rim,'Head',20)
 oval((i*(x+.001),f,z),(.012,.034,.020),'271b17',key,20,True)
 oval((i*(x+.009),f+.003,z),(.005,.021,.017),'613719',key,18,True)
 oval((i*(x+.012),f+.004,z),(.003,.019,.009),'110f0e',key,16,True)
 oval((i*(x+.0143),f+.011,z+.007),(.001,.003,.002),'d9e6e3',key,8,True)
 for side in [-1,1]:
  tube([(i*(x-.009+.021*sin(a)),f+.039*cos(a),z+side*.018*sin(a)+.003*cos(a),.002+.004*sin(a)) for a in [j*pi/10 for j in range(11)]],rim,'Head',8)
  if side==1:
   tube([(i*(x-.013+.019*sin(a)),f+.048*cos(a),z+.03*sin(a)+.002,.002+.008*sin(a)) for a in [j*pi/9 for j in range(10)]],rim,'Head',9)
 if not lite:
  for j in range(12):
   a=.48+j*.19
   tube([(i*(x-.009+.021*sin(a)),f+.038*cos(a),z+.019*sin(a)+.003*cos(a),.0011),(i*(x+.004+.024*sin(a)),f+.04*cos(a)-.004,z+.027*sin(a)+.002*cos(a),.00018)],'281c17','Head',4)
 for p in vs[first:]:
  p.x-=i*.365*(-p.y-f*D)*W/D
def bristles(start,end,w):
 import random
 rng=random.Random(302)
 for p in list(vs[start:end]):
  if p.z<.52 or rng.random()>.56:continue
  out=V((p.x,0,p.z-.428)).normalized()
  a=p-out*.003
  c=p+out*rng.uniform(.004,.014)+V((.002,.016,.002))
  tube([(*[a.x,-a.y,a.z],.00072),(c.x,-c.y,c.z,.00008)],rng.choice(['e6b38e','a77659','f5d5a9']),w,4)
def mantle(i):
 # overlapping scalloped wing coverts, fine shafts
 for row in range(3):
  for j in range(6-row):
   f=.055-.032*j+.005*row
   z=.261+.024*row+.008*sin(j*1.25)
   x=.101+.049*sqrt(max(.06,1-((f+.026)/.15)**2-((z-.282)/.096)**2))
   tint=['9a4822','bc642d','8a381c','ba5622','ac4b20','c57132'][(j+row*4)%6]
   tube([(i*(x-.01),f+.018,z+.024,.004),(i*x,f,z,.016),(i*(x+.003),f-.018,z-.013,.012),(i*(x+.002),f-.027,z-.016,.002)],tint,'Body',9,2,.65)
   if not lite:
    tube([(i*(x+.011),f+.006,z+.011,.0009),(i*(x+.014),f-.009,z-.006,.00064),(i*(x+.005),f-.025,z-.015,.00015)],'db9850','Body',4)
def relief(mat,mode):
 import numpy as np
 size=96 if lite else 256
 rng=np.random.default_rng(725)
 a=rng.normal(size=(size,size))
 if mode=='hair':
  a=sum(np.roll(a,(0,j),(0,1)) for j in range(9))/3
 if mode=='feather':
  a=sum(np.roll(a,(j,j),(0,1)) for j in range(7))/2.65
 if mode=='nose':
  a=sum(np.roll(a,(j,k),(0,1)) for j in range(3) for k in range(3))/3
 strength={'hair':.145,'skin':.075,'nose':.17,'feather':.135}[mode]
 x,y=[(np.roll(a,1,j)-np.roll(a,-1,j))*strength for j in [1,0]]
 length=np.sqrt(1+x*x+y*y)
 data=np.dstack([.5+.5*x/length,.5+.5*y/length,.5+.5/length,np.ones_like(x)])
 im=b.data.images.new(name+'-'+mode,size,size);im.colorspace_settings.name='Non-Color'
 im.pixels.foreach_set(data.astype('f').ravel());im.pack()
 tree=mat.node_tree;nodes=tree.nodes;p=nodes.get('Principled BSDF')
 tex=nodes.new('ShaderNodeTexImage');tex.image=im;tex.location=(-820,-350)
 normal=nodes.new('ShaderNodeNormalMap');normal.location=(-350,-350);normal.uv_map='Relief'
 uv=nodes.new('ShaderNodeUVMap');uv.uv_map='Relief';uv.location=(-1100,-350)
 tree.links.new(uv.outputs[0],tex.inputs[0]);tree.links.new(tex.outputs[0],normal.inputs['Color']);tree.links.new(normal.outputs[0],p.inputs['Normal'])
