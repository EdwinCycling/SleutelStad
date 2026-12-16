"""End-to-end school route against an isolated, synthetic demo server."""
import math
import re
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[1]/'dist'
origin=sys.argv[2]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=sys.argv[1],args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 teacher=b.new_context()
 pupil=b.new_context(viewport={'width':1220,'height':815})
 def post(context,action,data):
  res=context.request.post(origin+'/school/api/'+action,data=data,headers={'Origin':origin})
  assert res.ok,res.text()
  return res.json()
 post(teacher,'sign-in',dict(name='Juf Mara',code='VLIEGER'))
 post(pupil,'sign-in',dict(name='Noor',code='VLIEGER'))
 course=post(teacher,'lesson-start',dict(groupId='g7',title='Rekenen in Como',math=[dict(type='add',level=2,min=10,max=75,terms=3)],count=7,minutes=12,free=False))['lessons'][-1]
 post(pupil,'request',dict(lessonId=course['id']))
 req=teacher.request.get(origin+'/school/api/view').json()['requests'][-1]
 approval=post(teacher,'approve',dict(id=req['id'],minutes=12))['requests'][-1]
 post(pupil,'unlock',dict(pin=approval['pin']))
 page=pupil.new_page()
 errors=[]
 page.on('pageerror',lambda error:errors.append(str(error)))
 # Observe actual moving coordinates without mutating game state or publishing a test API.
 page.route(origin+'/game.js',lambda route:route.fulfill(content_type='application/javascript',body=(root/'game.js').read_text()+"\nwindow.testReadPosition=()=>({x:player.x,z:player.z});"))
 page.add_init_script('''let jobs=[],t=performance.now();Object.defineProperty(performance,'now',{value:()=>t});
 requestAnimationFrame=f=>jobs.push(f);
 for(const C of [window.WebGLRenderingContext,window.WebGL2RenderingContext].filter(Boolean)){
  for(const n of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced','clear']){
   if(!Object.hasOwn(C.prototype,n))continue;const f=C.prototype[n];
   C.prototype[n]=function(...args){if(!window.skipDraw)return f.apply(this,args);};
  }
 }
 window.tick=(n,draw=false)=>{window.skipDraw=!draw;try{for(let i=0;i<n;i++){let q=jobs;jobs=[];t+=50;q.forEach(f=>f(t));}}finally{window.skipDraw=false;}};''')
 page.goto(origin+'/index.html?school=1',wait_until='networkidle')
 page.get_by_role('button',name='Loop de stad in').click()
 expect(page.locator('#panel')).to_be_hidden()
 page.evaluate('tick(3)')
 assert page.locator('#world').get_attribute('data-renderer')=='webgl'
 def pos():
  return page.evaluate('testReadPosition()')
 def view():
  return pupil.request.get(origin+'/school/api/view').json()['play']
 def move_axis(axis,goal,cur):
  delta=goal-cur[axis]
  n=round(abs(delta)/.1825)
  if n:
   key={'x':('a','d'),'z':('w','s')}[axis][delta>0]
   page.keyboard.down(key);page.evaluate('n=>tick(n)',n);page.keyboard.up(key)
 def follow(points):
  cur=pos()
  for u,v in points:
   x,z=cur['x'],cur['z']
   N=max(1,math.ceil(math.hypot(u-x,v-z)/.76))
   for i in range(1,N+1):
    move_axis('x',x+(u-x)*i/N,cur)
    move_axis('z',z+(v-z)*i/N,cur)
    cur=pos()
   assert math.hypot(cur['x']-u,cur['z']-v)<.48,(u,v,cur)
 roads,hill,gates=page.evaluate("async()=>{const l=await import('/como-layout.js');return [l.COMO_CITY_PATHS.map(v=>v.points),l.COMO_HILL,l.COMO_GATES]}")
 def quiz(place,wrong=False):
  expect(page.locator('#use')).to_be_visible()
  page.keyboard.press('e')
  frame=page.frame_locator('#school-task-frame')
  q=view()['questions'][0];assert q['subject']=='Rekenen',q
  expect(frame.get_by_role('heading',name=q['title'])).to_be_visible()
  field=frame.get_by_label('Jouw antwoord')
  if wrong:
   field.fill('9999')
   frame.get_by_role('button',name='Controleer antwoord').click()
   expect(frame.locator('#answer-feedback')).to_contain_text('Nog niet')
   assert not view()['como'].get(place)
  field.fill(str(sum(map(int,re.findall(r'\d+',q['title'])))))
  frame.get_by_role('button',name='Controleer antwoord').click()
  frame.get_by_role('button',name='Verder →',exact=True).click()
  frame.get_by_role('button',name='Verder in de stad').click()
  expect(page.locator('#panel')).to_be_hidden()
  assert view()['como'][place]
 def puzzle(correct,wrong=False):
  expect(page.locator('#use')).to_be_visible()
  page.keyboard.press('e')
  if wrong:
   page.locator('[data-como]').filter(has_not_text=correct).first.click()
   expect(page.locator('#como-feedback')).to_contain_text('Nog niet')
  page.get_by_role('button',name=correct,exact=True).click()
  expect(page.locator('#toast')).to_contain_text('Puzzel opgelost')
 follow([[0,4.7],[0,10.5]]+roads[0][1:3]+roads[2][1:4]+roads[4][1:])
 print('school: arrived at Como mountain',flush=True)
 a=0
 for n,(g,i) in enumerate(zip(gates,[1,4,7,10])):
  x,z=hill[i-1];d=math.hypot(g['x']-x,g['z']-z)
  near=[x+(g['x']-x)*(1-1.10/d),z+(g['z']-z)*(1-1.10/d)]
  follow(hill[a:i]+[near]);a=i
  quiz(g['id'],wrong=n==0)
  print('school: opened gate',n+1,flush=True)
 follow(hill[a:]);puzzle('Golf → pad → klok',wrong=True)
 follow(list(reversed(hill[:-1]))+list(reversed(roads[4][:-1]))+roads[2][-2:]+[[0,60],[-8,61.7],[-11.35,61.92]])
 quiz('boothuis')
 follow([[-12.5,62.2],[-12.5,66.55]])
 puzzle('Rechts · bij het rode vlot en het vissenbord',wrong=True)
 page.reload(wait_until='domcontentloaded')
 assert len(view()['como'])==7,view()
 assert view()['points']==100
 assert not errors,errors
 print('school: both puzzles solved; completion retained after browser reload, points intact',flush=True)
 b.close()
