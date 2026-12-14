def axis(a,t):return Q((1,0,0) if a=='X' else (0,1,0) if a=='Y' else (0,0,1),t)
def X(t):return axis('X',t)
def Y(t):return axis('Y',t)
def Zr(t):return axis('Z',t)
def ease(t):
 t=max(0,min(1,t));return t*t*(3-2*t)
def animate():
 anim=arm.animation_data_create()
 soleverts=[v.co.copy()-V((.104,0,.085)) for v in b.data.objects['Schoenen.'+id].data.vertices if v.co.x>0 and v.co.z<.037]
 seated=id=='buurtbewoner'
 for clip,N in ([('SitIdle',90),('SitGreet',66)] if seated else [('Idle',90),('Walk',26 if prof2 else 34),('Greet',66)]):
  act=b.data.actions.new(id+'.'+clip);anim.action=act;last={}
  for j in range(N+1):
   t=j/N;w=t*tau;walk=clip=='Walk';hello=clip.endswith('Greet');g=ease(t/.28)*ease((1-t)/.3) if hello else 0
   world={};P={}
   def pose(k,r=None,p=None,scale=None):
    a,parent=bones[k];o=arm.pose.bones[k];pr=world.get(parent,Q())
    r=r if r is not None else pr
    pos=(P[parent]+pr@(a-bones[parent][0])) if parent else a
    if p is None:p=pos
    o.location=pr.inverted()@(p-pos);o.rotation_mode='QUATERNION';q=pr.inverted()@r
    if k in last and last[k].dot(q)<0:q.negate()
    last[k]=q.copy();o.rotation_quaternion=q;o.scale=scale or (1,1,1)
    for prop in ['location','rotation_quaternion','scale']:o.keyframe_insert(data_path=prop,frame=j,group=k)
    world[k]=r;P[k]=p
   pose('Root')
   dx=.028*sin(w) if walk else .018*cos(w)-.008
   level=.91-.001*(prof2)+.035*sin(w)**2 if walk else .949+.004*sin(w)-.009*g
   if seated:dx=0;level=.612
   pose('Heup',p=V((dx,-.055 if seated else 0,level)))
   lean=(.135 if prof2 else .036) if walk else (.06 if prof2 else .003)+.013*sin(w)+.062*g
   if seated:lean=.054+.016*sin(w)+.036*g
   chest=Zr((.092 if prof2 else .067)*cos(w) if walk else -.048*g+.024*sin(w))@X(lean)@Y(-dx*.7)
   pose('Borst',chest)
   pose('Hoofd',Zr((.04*cos(w) if walk else .122*sin(w))+.064*prof2)@X((.055 if prof2 else .004)+.098*g*sin(2*w)+.016*cos(w))@Y(.045*sin(w)+.064*g))
   blink=1-.97*max(0,1-abs(t-.734)*36)**.6 if not walk else 1
   for i,q in [(1,'L'),(-1,'R')]:
    pose('Oog'+q,scale=(1,1,blink))
    u=(t+(.5 if i<0 else 0))%1
    a=0;dist=0;lift=0
    if walk:
     # One half-cycle of support. The in-place root is translated by the game.
     length=.554 if prof2 else .548
     if u<.5:
      dist=length*(2*u-.5);a=-.13*(1-ease(u/.105))+.23*ease((u-.4)/.10)
     else:
      h=(u-.5)*2;dist=length*(.5+h-2*ease(h));lift=(.084 if prof2 else .066)*sin(pi*h)**2
      a=.23+.26*sin(tau*h)*(1-h)-.36*ease(h)
    if seated:dist=-.508 if i>0 else -.451
    footrot=X(a)
    az=-min(y*sin(a)+z*cos(a) for x,y,z in soleverts)+lift
    ankle=V((i*.104,dist,az));hip=P['Heup']+V((i*.104,0,0));line=ankle-hip
    if line.length>.88003:raise ValueError(('stride',u,line.length))
    fwd=V((0,-1,0));unit=line.normalized()
    knee=(hip+ankle)*.5+(fwd-unit*fwd.dot(unit)).normalized()*sqrt(max(0,.44**2-line.length_squared*.25))
    pose('Dij'+q,(-Z).rotation_difference(knee-hip))
    pose('Knie'+q,(-Z).rotation_difference(ankle-knee))
    pose('Voet'+q,footrot)
    swing=(.39 if prof2 else .33)*cos(tau*u) if walk else .042*sin(w+i*.6)
    upper=Y(-i*(.179+.023*cos(w)))@X(swing+.11+(.15 if prof2 else 0))
    lower=Y(-i*.006)@X(swing-(.47 if prof2 else .165))
    if seated:
     upper=Y(-i*.106)@X(-.19+.02*sin(w))
     lower=Zr(-i*.41)@X(-1.225+.014*cos(w))
    palm=lower@Zr(i*.09)
    if i==-1 and hello:
     upper=upper.slerp(Y(1.24)@X(-.54),g)
     wave=.21*sin(3*w-.55)
     if seated:lower=lower.slerp(Y(3.06)@X(-.27),g)
     else:lower=Y(.006*(1-g)+(3.09+wave)*g)@X((swing-(.47 if prof2 else .165))*(1-g)-.17*g-.88*sin(pi*g))
     palm=lower@Y((.07+.54*wave)*g)@X(.07*g)@Zr(-.09-1.30*g)
    pose('Arm'+q,upper);pose('Elleboog'+q,lower);pose('Hand'+q,palm)
  for f in act.fcurves:
   for key in f.keyframe_points:key.interpolation='LINEAR'
  anim.action=None;track=anim.nla_tracks.new();track.name=clip;strip=track.strips.new(act.name,0,act);strip.extrapolation='HOLD';track.mute=not clip.endswith('Idle')
