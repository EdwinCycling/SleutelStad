"""Walk into Como, shop, climb four question gates, solve both puzzles and return via the west lane."""
import math
import sys
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright,expect

root=Path(__file__).resolve().parents[1]/'dist'
origin='http://localhost:4132'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=sys.argv[1],args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':1220,'height':815})
 errors=[]
 page.on('pageerror',lambda e: errors.append(str(e)))
 def static(route):
  f=(root/urlparse(route.request.url).path.lstrip('/')).resolve()
  if not f.is_file() or not f.is_relative_to(root):return route.fulfill(status=404,body='not found')
  route.fulfill(path=f)
 page.route(origin+'/**',static)
 page.add_init_script('''let jobs=[],t=performance.now();Object.defineProperty(performance,'now',{value:()=>t});
 requestAnimationFrame=f=>jobs.push(f);
 for(const C of [window.WebGLRenderingContext,window.WebGL2RenderingContext].filter(Boolean)){
  for(const n of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced','clear']){
   if(!Object.hasOwn(C.prototype,n))continue;const f=C.prototype[n];
   C.prototype[n]=function(...args){if(!window.skipDraw)return f.apply(this,args);};
  }
 }
 window.tick=(n,draw=false)=>{window.skipDraw=!draw;try{for(let i=0;i<n;i++){let q=jobs;jobs=[];t+=50;q.forEach(f=>f(t));}}finally{window.skipDraw=false;}};''')
 url=origin+'/index.html?testpersonen=1'
 page.goto(url,wait_until='networkidle')
 page.evaluate("""async()=>{
  const {createLocalTestProfiles}=await import('/ui/test-profiles.js');
  const {streetLesson}=await import('/lessons.js');
  const {saveRouteGame}=await import('/ui/mijn-stad.js');
  const p=createLocalTestProfiles();p.selectName('Comoroute');const [x,z]=[0,10.5];
  saveRouteGame(p.storage,streetLesson,new Set(streetLesson.questions.map(q=>q.id)),
    {score:40,errors:0,step:streetLesson.questions.length,open:true,done:true,keys:2,hit:true},0,{x,z,yaw:0,pitch:-.05});
 }""")
 def resume():
  page.reload(wait_until='networkidle')
  page.get_by_role('button',name='Ga verder',exact=True).click()
  expect(page.locator('#panel')).to_be_hidden()
  assert page.locator('#world').get_attribute('data-renderer')=='webgl'
  page.locator('#stage').focus()
  page.evaluate('tick(3)')
 resume()
 def pos():
  return page.evaluate("""async()=>{
    dispatchEvent(new PageTransitionEvent('pagehide'));
    const {createLocalTestProfiles}=await import('/ui/test-profiles.js');
    const {streetLesson}=await import('/lessons.js');
    const {loadRouteSave}=await import('/ui/mijn-stad.js');
    return loadRouteSave(createLocalTestProfiles().storage,streetLesson).position;
  }""")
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
 print('renderer',page.locator('#world').get_attribute('data-renderer'),flush=True)
 follow(roads[0][1:3]+roads[2][1:3]+[[12.85,35],[16.65,35]])
 page.keyboard.press('e');expect(page.locator('#card h2')).to_have_text('Alimentari')
 page.keyboard.press('Escape');expect(page.locator('#panel')).to_be_hidden()
 follow([[12.85,35],roads[2][2],[12.96,41],[17.8,41]])
 page.keyboard.press('e');expect(page.locator('#werf-dialog')).to_be_visible()
 page.locator('#werf-close').click();expect(page.locator('#werf-dialog')).to_be_hidden()
 follow([[12.96,41],[13,43]]+roads[4][1:])
 print('city to mountain',pos(),flush=True)
 a=0
 for n,(g,i,good) in enumerate(zip(gates,[1,4,7,10],['Oost','De helft','Daarom','5 meter'])):
  x,z=hill[i-1]; d=math.hypot(g['x']-x,g['z']-z)
  near=[x+(g['x']-x)*(1-1.10/d),z+(g['z']-z)*(1-1.10/d)]
  follow(hill[a:i]+[near]); a=i
  # The real browser interaction must be reachable before the closed gate.
  page.keyboard.press('e')
  expect(page.locator('#card h2')).to_be_visible(timeout=2000)
  first=page.locator('[data-como]').filter(has_not_text=good).first
  first.click()
  expect(page.locator('#como-feedback')).to_contain_text('blijft dicht')
  page.get_by_role('button',name=good,exact=True).click()
  expect(page.locator('#toast')).to_contain_text('Ruïnesleutel' if n==3 else 'berghek')
  print('gate',n+1,'correct and incorrect',pos(),flush=True)
 follow(hill[a:]);page.keyboard.press('e')
 page.get_by_role('button',name='Golf → pad → klok',exact=True).click()
 expect(page.locator('#toast')).to_contain_text('Puzzel opgelost')
 print('ruin',pos(),flush=True)
 follow(list(reversed(hill[:-1]))+list(reversed(roads[4][:-1]))+roads[2][-2:]+[[0,60],[-8,61.7],[-11.35,61.92]])
 page.keyboard.press('e');page.get_by_role('button',name='7',exact=True).click()
 expect(page.locator('#toast')).to_contain_text('Boothuissleutel')
 follow([[-12.5,62.2],[-12.5,66.55]])
 page.keyboard.press('e');page.get_by_role('button',name='Rechts · bij het rode vlot en het vissenbord',exact=True).click()
 expect(page.locator('#toast')).to_contain_text('Puzzel opgelost')
 follow([[-12.5,62.2],[-8,61.7],[0,60],[0,54.2],[-6.65,54.2],[-9.9,54.2]])
 page.keyboard.press('e');expect(page.locator('#card h2')).to_have_text('Libreria')
 page.keyboard.press('Escape');expect(page.locator('#panel')).to_be_hidden()
 follow([[-6.65,54.2],[0,55]]+list(reversed(roads[1]))+list(reversed(roads[0][:2])))
 assert pos()['z']<=12
 print('return',pos(),'errors',errors,flush=True)
 assert not errors
 b.close()
