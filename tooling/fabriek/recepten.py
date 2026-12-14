import json
def building(title,front,side,levels):
 n=len(front);m=len(side);W=round(n*2.4,3);D=round(m*2.4,3);H=levels*3.2
 blocks=[]
 def put(id,x,y,z,yaw=0):
  blocks.append(dict(id=id,position=[round(v,5) for v in (x,y,z)],yaw=yaw))
 for sign in [1,-1]:
  for j in range(n):
   x=(j+.5)*2.4-W/2;z=sign*D/2;yaw=0 if sign==1 else 180
   for k in range(levels):
    key=front[j] if sign==1 and not k else 'wand' if j%4==3 else 'glas'
    put(key,x,k*3.2,z,yaw)
    if key=='entree':put('naamplaat',x,2.991,z+.30)
   put('dakrand',x,H,z,yaw);put('kop-links' if sign==1 else 'kop-rechts',x,H,z,yaw)
  for j in range(m):
   x=sign*W/2;z=D/2-(j+.5)*2.4;yaw=90*sign
   for k in range(levels):
    key=side[j] if not k and sign==-1 else ('glas' if (j+k)%3!=2 else 'wand')
    put(key,x,k*3.2,z,yaw)
   put('dakrand',x,H,z,yaw)
  for q in [1,-1]:
   x=sign*W/2;z=q*D/2;yaw={(1,1):0,(1,-1):90,(-1,-1):180,(-1,1):-90}[sign,q]
   for k in range(levels):put('hoek',x,k*3.2,z,yaw)
   put('dakhoek',x,H,z,yaw)
 for j in range(n):
  for k in range(m):put('zaagtand',(j+.5)*2.4-W/2,H,(k+.5)*2.4-D/2)
 put('schoorsteen',W/2+1.58,0,-D/2+.93)
 return dict(name=title,clear=[W,H,D],levels=levels,blocks=blocks)
data=[building('De werkhal',['glas','entree','glas','laadpoort','glas'],['glas','glas','wand'],1),building('Het atelier',['glas','entree','glas'],['laadpoort','glas','wand','glas'],2)]
json.dump(data,open('recepten.json','w'),indent=1)
