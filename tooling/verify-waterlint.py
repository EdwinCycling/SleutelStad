"""Walk through both connections, both bridges, and the Waterlint woonstraat in Chromium."""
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
  const {canalChunk}=await import('/canal-layout.js');
  const p=createLocalTestProfiles();p.selectName('Waterlintproef');const [x,z]=canalChunk(0).waterlint.joins[0];
  saveRouteGame(p.storage,streetLesson,new Set(streetLesson.questions.map(q=>q.id)),
    {score:40,errors:0,step:streetLesson.questions.length,open:true,done:true,keys:2,hit:true},0,{x,z,yaw:Math.PI,pitch:-.05});
 }""")
 def resume():
  page.reload(wait_until='networkidle')
  page.get_by_role('button',name='Ga verder',exact=True).click()
  expect(page.locator('#panel')).to_be_hidden()
  assert page.locator('#world').get_attribute('data-renderer')=='webgl'
  page.locator('#stage').focus()
  page.evaluate('tick(3)')
 resume()
 w=page.evaluate("""async()=>{const {canalChunk}=await import('/canal-layout.js');return canalChunk(0).waterlint;}""")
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
 if '--homes' in sys.argv:
  for h in w['homes']:
   door=h['door'];direction='w';move_back='s'
   p=[door['x'],door['z']+h['face']*.79,0 if h['face']==1 else math.pi]
   pan='ArrowRight' if h['face']==1 else 'ArrowLeft'
   reset='ArrowLeft' if h['face']==1 else 'ArrowRight'
   page.evaluate("""async ([x,z,yaw])=>{
    const {createLocalTestProfiles}=await import('/ui/test-profiles.js');
    const {streetLesson}=await import('/lessons.js');
    const {saveRouteGame,loadRouteSave}=await import('/ui/mijn-stad.js');
    const p=createLocalTestProfiles(),run=loadRouteSave(p.storage,streetLesson);
    saveRouteGame(p.storage,streetLesson,run.completed,run.game,run.bonus,{x,z,yaw,pitch:-.19});
   }""",p)
   resume()
   def step(key,n):
    page.keyboard.down(key);page.evaluate('n=>tick(n)',n);page.keyboard.up(key)
   step(direction,12)
   assert (pos()['z']-door['z'])*h['face']>.17,(h['name'],pos(),door)
   expect(page.locator('#use')).to_contain_text('Open '+h['name'])
   page.keyboard.press('e')
   step(direction,7)
   assert (pos()['z']-door['z'])*h['face']<-.45,(h['name'],pos(),door)
   turn(pan,10)
   shot(h['name'].replace(' ','-')+'-binnen.png')
   turn(reset,10)
   check=pos();resume();assert pos()==check,(h['name'],pos(),check)
   # After a reload the door is shut, but the player can always reopen it from inside.
   step(move_back,8)
   assert (pos()['z']-door['z'])*h['face']<-.18,(h['name'],pos(),door)
   expect(page.locator('#use')).to_contain_text('Open '+h['name'])
   page.keyboard.press('e')
   step(move_back,9)
   assert (pos()['z']-door['z'])*h['face']>.46,(h['name'],pos(),door)
   shot(h['name'].replace(' ','-')+'-buiten.png')
  assert not errors,errors
  print('WebGL: beide moderne huizen geopend, binnengelopen, herladen en van binnen weer geopend.')
  sys.exit(0)
 hunt='--hunt' in sys.argv
 def interact(caption,title):
  expect(page.locator('#use')).to_contain_text(caption)
  page.keyboard.press('e')
  expect(page.get_by_role('heading',name=title)).to_be_visible()
  page.get_by_role('button',name='Terug naar de wijk').click()
  page.locator('#stage').focus()
 follow(w['roads'][0]['points'])
 if hunt:
  follow([(-19.38,4.62)])
  interact('schetsboek','Schetsboek')
  follow([(-20.4,4.35)])
 bridge=w['bridges'][1]
 follow([(bridge['x'],bridge['z']-1.6),(bridge['x'],bridge['z']+.36)])
 turn('ArrowRight',14)
 shot('Waterlint-vanaf-de-brug.png')
 turn('ArrowLeft',14)
 follow([(bridge['x'],10.8)])
 expect(page.locator('#routeTag')).to_contain_text('WATERLINT')
 if hunt:
  follow([(-19.16,10.81)])
  expect(page.locator('#use')).to_contain_text('brugwachterskist')
  page.keyboard.press('e')
  expect(page.get_by_text('De brugwachterskist zit op slot.',exact=False)).to_be_visible()
  follow([(-20.4,10.8)])
 lane=w['roads'][-1]['points'][::-1]
 follow(lane[:len(lane)//2+1])
 turn('ArrowRight',12)
 shot('Waterlint-woonstraat.png')
 turn('ArrowLeft',12)
 follow(lane[len(lane)//2+1:])
 if hunt:
  # Use the distinct waterside loop to reach the houses again after testing the lock.
  follow([(-34.9,11.02),(-32.8,11.22),(-30.8,11.55),(-29.35,11.77),(-27.6,11.83),(-24.4,11.33),(-22,11.01),(-20.4,10.8)])
  follow(lane[:len(lane)//2+3])
  # Read the object from the road, not by walking through its plinth.
  follow([(-28.66,18.22)])
  interact('koperen sleutel','Koperen sleutel')
  resume()
  follow(lane[:len(lane)//2+3][::-1][1:])
  follow([(-19.16,10.81)])
  expect(page.locator('#use')).to_contain_text('brugwachterskist')
  page.keyboard.press('e')
  expect(page.get_by_role('heading',name='De brugwachterskist')).to_be_visible()
  q=page.evaluate("async()=>{const {waterlintChestQuestion}=await import('/waterlint-hunt.js');return waterlintChestQuestion('Waterlintproef');}")
  page.get_by_role('button',name=str(q['answers'][(q['correct']+1)%3]),exact=True).click()
  expect(page.locator('#waterlint-feedback')).to_contain_text('Nog niet')
  page.get_by_role('button',name=str(q['answers'][q['correct']]),exact=True).click()
  expect(page.get_by_role('heading',name='De penning van de brugwachter')).to_be_visible()
  page.get_by_role('button',name='Terug naar de wijk').click()
  page.locator('#stage').focus()
  assert page.locator('#score').inner_text()=='60'
  resume()
  assert page.locator('#score').inner_text()=='60'
  follow([(-21.0,10.91),(-24.4,11.33),(-27.6,11.83),(-29.35,11.77),(-30.8,11.55),(-32.8,11.22),(-34.9,11.02),(-35.8,10.9)])
 # Verify the world map is wired to the same scene.
 page.keyboard.press('m')
 expect(page.locator('#city-world-map')).to_be_visible()
 expect(page.locator('#city-world-map svg')).to_contain_text('Waterlint')
 shot('Waterlint-stadskaart.png')
 page.keyboard.press('Escape')
 check=pos()
 resume()
 assert pos()==check,(pos(),check)
 other=w['bridges'][0]
 follow([(other['x'],10.9),(other['x'],7.5),(other['x'],4.35)])
 follow(w['roads'][1]['points'][::-1])
 assert not errors,errors
 print('WebGL: beide aansluitingen en bruggen gelopen, woonstraat bekeken en terug, kaart en herladen geverifieerd.')
