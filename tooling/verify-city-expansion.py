"""Verify the linked late-city route and real workshop handoff in Chromium."""
from argparse import ArgumentParser
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]/'dist'
START='http://localhost:4132'
cli=ArgumentParser()
cli.add_argument('--chromium',required=True)
cli.add_argument('--output',type=Path,required=True)
cli.add_argument('--only',choices=('webgl','canvas'),default=None)
options=cli.parse_args()
OUT=options.output.resolve()
OUT.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 for mode in ((options.only,) if options.only else ('canvas','webgl')):
  args=['--no-sandbox','--disable-dev-shm-usage']+(['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] if mode=='webgl' else ['--disable-webgl'])
  browser=pw.chromium.launch(executable_path=options.chromium, args=args)
  for width in ((700,) if mode=='canvas' else (1100,)):
   page=browser.new_page(viewport={'width':width,'height':785})
   page.add_init_script('''let frames=[];let tick=performance.now();window.requestAnimationFrame=f=>{frames.push(f);return frames.length}; window.advance=n=>{for(let i=0;i<n;i++){let q=frames;frames=[];tick+=50;q.forEach(f=>f(tick));}};''')
   logs=[]
   page.on('pageerror',lambda e:logs.append(str(e)))
   page.on('console', lambda m:logs.append(m.text) if m.type in ('warning','error') and 'niet geladen' in m.text else None)
   responses=[]
   page.on('response', lambda r:responses.append((r.url,r.status)) if r.url.endswith('.glb') else None)
   def intercept(route):
    path=(ROOT/urlparse(route.request.url).path.lstrip('/')).resolve()
    if not path.is_relative_to(ROOT) or not path.is_file():
     return route.fulfill(status=404,body='not found')
    route.fulfill(path=path)
   page.route(START+'/**',intercept)
   page.goto(START+'/index.html?testpersonen=1',wait_until='networkidle')
   p=page
   p.evaluate("""async()=>{
    const p=(await import('/ui/test-profiles.js')).createLocalTestProfiles(); p.selectName('Stadstest');
    const {streetLesson}=await import('/lessons.js');const {saveRouteGame}=await import('/ui/mijn-stad.js');
    saveRouteGame(p.storage,streetLesson,new Set(streetLesson.questions.map(q=>q.id)),
       {score:40,errors:0,step:streetLesson.questions.length,open:true,done:true,keys:0,hit:true},0,
       {x:7,z:-16.5,yaw:0,pitch:0});
   }""")
   def resume():
    p.reload(wait_until='networkidle');p.get_by_role('button',name='Ga verder',exact=True).click();p.evaluate('advance(4)')
    assert p.locator('#world').get_attribute('data-renderer')==mode
   paths=p.evaluate("""async()=>{
    const {canalGetChunk}=await import('/canal-layout.js');
    const before=canalGetChunk(2).network[1].points;
    const roads=canalGetChunk(3).network;
    const [,lane,,connector,side,other]=roads.map(r=>r.points);
    return [before.slice(-2),lane.slice(0,2),connector,side.slice(1,6),[...other].reverse(),lane.slice(5)];
   }""")
   p.evaluate("""async([x,z])=>{
    const p=(await import('/ui/test-profiles.js')).createLocalTestProfiles();p.selectName('Stadstest');
    const {streetLesson}=await import('/lessons.js');const {saveRouteGame}=await import('/ui/mijn-stad.js');
    saveRouteGame(p.storage,streetLesson,new Set(streetLesson.questions.map(q=>q.id)),
       {score:40,errors:0,step:streetLesson.questions.length,open:true,done:true,keys:0,hit:true},0,{x,z,yaw:0,pitch:0});
   }""",paths[0][0])
   resume()
   start=list(paths[0][0]); step=.1825
   def read_position():
    return p.evaluate("""async()=>{dispatchEvent(new PageTransitionEvent('pagehide'));const found=[]; for (let i=0;i<localStorage.length;i++){const k=localStorage.key(i);try {const v=JSON.parse(localStorage.getItem(k));if(v.position&&Number.isFinite(v.position.x))found.push(v.position);}catch{}}
     return found.at(-1);
    }""")
   def walk(points):
    for x,z in points:
     keys=[]
     for dim,target,neg,pos in [(0,x,'a','d'),(1,z,'w','s')]:
      n=round((target-start[dim])/step)
      if n:keys.append([pos if n>0 else neg,abs(n)]);start[dim]+=n*step
     if keys:
      p.evaluate("""keys=>{for(const [key,n] of keys){dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true,repeat:true}));advance(n);dispatchEvent(new KeyboardEvent('keyup',{key,bubbles:true,repeat:true}));}}""",keys)
   for i,points in enumerate(paths):
    walk(points)
    at=read_position()
    if i==3:
     p.evaluate("dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft',repeat:true}));advance(29);dispatchEvent(new KeyboardEvent('keyup',{key:'ArrowLeft'}))")
     p.screenshot(path=str(OUT/('Sleutelstad-Woonstraat-'+mode+'.jpg')),type='jpeg',quality=93)
     p.evaluate("dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',repeat:true}));advance(29);dispatchEvent(new KeyboardEvent('keyup',{key:'ArrowRight'}))")
     p.keyboard.press('m')
     worldmap=p.locator('#city-world-map')
     assert worldmap.evaluate('d=>d.open')
     assert 'Doorsteken' in worldmap.inner_text()
     p.screenshot(path=str(OUT/('Sleutelstad-Woonstraat-kaart-'+mode+'.jpg')),type='jpeg',quality=93)
     worldmap.get_by_role('button',name='Sluit kaart').click()
    if at and (abs(at['x']-start[0])>=.28 or abs(at['z']-start[1])>=.28):
     # Correct missed key-steps at a bend using the actually saved player position.
     start[:]=[at['x'],at['z']]
     walk([points[-1]])
     at=read_position()
    assert at and abs(at['x']-start[0])<.28 and abs(at['z']-start[1])<.28,(i,at,start)
   resume()
   at=read_position()
   assert abs(at['x']-start[0])<.28 and abs(at['z']-start[1])<.28,(at,start)
   assert not logs,logs
   print(mode,width,'nieuwe wijk bereikt, woonstraatlus gelopen, kaart geopend en herladen',flush=True)
   page.close()
  browser.close()
