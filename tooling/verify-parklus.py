"""Walk from the Boekenmarkt backstreets through Parklus to the Sleutelgang in Chromium."""
import math
import sys
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright,expect

root=Path(__file__).resolve().parents[1]/'dist'
out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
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
  const {PARKLUS_LINKS}=await import('/parklus.js');
  const p=createLocalTestProfiles();p.selectName('Parklusproef');const [x,z]=PARKLUS_LINKS[0][0];
  saveRouteGame(p.storage,streetLesson,new Set(streetLesson.questions.map(q=>q.id)),
    {score:40,errors:0,step:streetLesson.questions.length,open:true,done:true,keys:2,hit:true,parklus:['parklus-koper','parklus-werkhek','parklus-postkast','parklus-parkhek']},0,{x,z,yaw:Math.PI,pitch:-.05});
 }""")
 def resume():
  page.reload(wait_until='networkidle')
  page.get_by_role('button',name='Ga verder',exact=True).click()
  expect(page.locator('#panel')).to_be_hidden()
  assert page.locator('#world').get_attribute('data-renderer')=='webgl'
  page.locator('#stage').focus()
  page.evaluate('tick(3)')
 resume()
 data=page.evaluate("""async()=>{const {PARKLUS_LINKS,PARKLUS_ROADS,PARKLUS_PARK_PATHS}=await import('/parklus.js');return {links:PARKLUS_LINKS,roads:PARKLUS_ROADS,parks:PARKLUS_PARK_PATHS};}""")
 def pos():
  return page.evaluate("""async()=>{
    dispatchEvent(new PageTransitionEvent('pagehide'));
    const {createLocalTestProfiles}=await import('/ui/test-profiles.js');
    const {streetLesson}=await import('/lessons.js');
    const {loadRouteSave}=await import('/ui/mijn-stad.js');
    return loadRouteSave(createLocalTestProfiles().storage,streetLesson).position;
  }""")
 def follow(points):
  cur=pos()
  # One press per axis, using fixed test frames, with actual player collisions.
  for u,v in points:
   for axis,goal,positive,negative in [('x',u,'a','d'),('z',v,'w','s')]:
    delta=goal-cur[axis]
    n=round(abs(delta)/.1825)
    if n:
     key=positive if delta>0 else negative
     page.keyboard.down(key);page.evaluate('n=>tick(n)',n);page.keyboard.up(key)
     cur=pos()
   assert math.hypot(cur['x']-u,cur['z']-v)<.46,(u,v,cur)
 def turn(key,frames):
  page.keyboard.down(key);page.evaluate('n=>tick(n)',frames);page.keyboard.up(key)
 def shot(filename):
  page.evaluate('tick(2,true)');page.screenshot(path=str(out/filename))

 if '--quest' in sys.argv:
  things=page.evaluate("""async()=>{const {PARKLUS_QUEST}=await import('/parklus-quest.js');return Object.fromEntries(PARKLUS_QUEST.map(o=>[o.id,o]));}""")
  def move_to(x,z,yaw=math.pi,fresh=False):
   pos()  # flush prior movement before installing a test checkpoint
   page.evaluate("""async ([x,z,yaw,fresh])=>{
    const {createLocalTestProfiles}=await import('/ui/test-profiles.js');
    const {streetLesson}=await import('/lessons.js');
    const {saveRouteGame,loadRouteSave}=await import('/ui/mijn-stad.js');
    const p=createLocalTestProfiles(),run=loadRouteSave(p.storage,streetLesson);
    saveRouteGame(p.storage,streetLesson,run.completed,fresh?{...run.game,parklus:[]}:run.game,run.bonus,{x,z,yaw,pitch:-.19});
   }""",[x,z,yaw,fresh]);resume()
  def steps(key,n):
   page.keyboard.down(key);page.evaluate('n=>tick(n)',n);page.keyboard.up(key)
  def clause(o,s):
   at=pos();return (at['x']-o['x'])*o['dx']+(at['z']-o['z'])*o['dz']>s
  def gate(id,fresh=False):
   o=things[id]
   move_to(o['x']-o['dx']*1.12,o['z']-o['dz']*1.12,math.atan2(-o['dx'],-o['dz']),fresh)
   return o
  def nearby(id,offset=.72):
   o=things[id]
   move_to(o['x']+o['dz']*offset,o['z']-o['dx']*offset)
  def act(label):
   expect(page.locator('#use')).to_contain_text(label)
   page.keyboard.press('e')
  def back():
   page.get_by_role('button',name='Verder in het park').click()
  o=gate('parklus-werkhek',True)
  steps('w',10)
  assert not clause(o,-.20),pos()
  act('Bekijk gestreept hek')
  expect(page.get_by_text('Dit hek zit op slot.',exact=False)).to_be_visible()
  steps('s',8)
  shot('Parklus-gestreept-hek.png')
  nearby('parklus-koper',.78)
  act('koperen sleutel');expect(page.get_by_role('heading',name='Koperen sleutel')).to_be_visible();back()
  o=gate('parklus-werkhek')
  act('Open gestreept hek')
  steps('w',12);assert clause(o,.67),pos()
  nearby('parklus-postkast',.74)
  act('groene postkast')
  q=page.evaluate("""async()=>{const {parkQuestion,parkTarget}=await import('/parklus-quest.js');return parkQuestion(parkTarget('parklus-postkast'),'Parklusproef');}""")
  page.get_by_role('button',name=str(q['answers'][(q['correct']+1)%3]),exact=True).click()
  expect(page.locator('#park-feedback')).to_contain_text('Nog niet')
  page.get_by_role('button',name=str(q['answers'][q['correct']]),exact=True).click()
  expect(page.get_by_role('heading',name='Zilveren sleutel gevonden')).to_be_visible();back()
  o=gate('parklus-parkhek')
  act('Open groen parkhek')
  steps('w',12);assert clause(o,.67),pos()
  resume();assert clause(o,.67)
  assert page.locator('#score').inner_text()=='60'
  assert not errors,errors
  print('WebGL: blokkade zonder sleutel, koperen sleutel, fout en goed antwoord, zilveren sleutel, twee geopende hekken en herladen getest.')
  sys.exit(0)
 links,roads,parks=data['links'],data['roads'],data['parks']
 def nearest(points,target):
  return min(range(len(points)),key=lambda i:math.dist(points[i],target))
 follow(links[0])
 follow(roads[2])
 expect(page.locator('#routeTag')).to_contain_text('PARKLUS')
 start=nearest(roads[0],roads[2][-1]);end=nearest(roads[0],links[1][-1])
 follow(roads[0][start:end+1])
 turn('ArrowRight',14)
 shot('Parklus-verbinding.png')
 turn('ArrowLeft',14)
 check=pos();resume();assert pos()==check
 follow(links[1][::-1])
 save=pos()
 assert math.dist((save['x'],save['z']),links[1][0])<.46,save
 # Position the camera on a checked walkable park path for a separate visual check.
 x,z=parks[0][16]
 page.evaluate("""async ([x,z])=>{
  const {createLocalTestProfiles}=await import('/ui/test-profiles.js');
  const {streetLesson}=await import('/lessons.js');
  const {saveRouteGame,loadRouteSave}=await import('/ui/mijn-stad.js');
  const p=createLocalTestProfiles(),run=loadRouteSave(p.storage,streetLesson);
  saveRouteGame(p.storage,streetLesson,run.completed,run.game,run.bonus,{x,z,yaw:3.85,pitch:-.12});
 }""",[x,z])
 resume()
 expect(page.locator('#routeTag')).to_contain_text('PARKLUS')
 page.wait_for_timeout(500)
 shot('Parklus-in-het-groen.png')
 page.keyboard.press('m')
 expect(page.locator('#city-world-map svg')).to_contain_text('Parklus')
 shot('Parklus-in-de-stad.png')
 assert not errors,errors
 print('Parklus WebGL: doorsteek tussen twee bestaande buurten, herladen, parkpad en kaart geverifieerd.')
