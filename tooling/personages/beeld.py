import bpy as b,os,sys
s=b.context.scene
def pose(a,k):
 for tr in a.animation_data.nla_tracks:tr.mute=tr.name!=k
def photo(name,camera,clip,f,w,h,n):
 for a in [o for o in s.objects if o.type=='ARMATURE']:pose(a,clip)
 s.camera=b.data.objects[camera];s.frame_set(f)
 s.render.resolution_x=w;s.render.resolution_y=h;s.cycles.use_denoising=True;s.cycles.samples=n
 s.render.filepath=os.path.abspath(name+'.jpg');b.ops.render.render(write_still=True)
if 'film' in sys.argv:
 b.data.objects['Ooghoogte'].data.lens=66
 os.makedirs('proefbeeld',exist_ok=True)
 for j in range(98):
  k,f=('Idle',2*j+1) if j<17 else ('Greet',2*(j-17)+1) if j<51 else ('Walk',2*(j-51)+1)
  for a in [o for o in s.objects if o.type=='ARMATURE']:
   pose(a,k)
   for tr in a.animation_data.nla_tracks:
    if tr.name==k:tr.strips[0].repeat=5
  photo('proefbeeld/%03d'%j,'Stap' if k=='Walk' else 'Ooghoogte',k,f,608,544,3)
else:
 h=2 if 'final' in sys.argv else 1;n=20 if h==2 else 4
 for a,c,k,f,w,z in [('Groet','Ooghoogte','Greet',28,680,600),('Duo','Dichtbij','Idle',4,800,372),('Pas','Stap','Walk',5,680,600),('Leraar','Links','Idle',7,490,540),('Zakkenroller','Rechts','Idle',7,490,540)]:
  photo(a,c,k,f,w*h,z*h,n)
