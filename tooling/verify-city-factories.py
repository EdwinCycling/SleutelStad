"""Verify all factory approaches and selected factory tasks in Chromium."""
import os
from argparse import ArgumentParser
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
ROOT=Path(os.environ.get('SLEUTELSTAD_DIST',Path(__file__).resolve().parents[1]/'dist')).resolve()
START='http://localhost:4132'
cli=ArgumentParser()
cli.add_argument('--chromium',required=True)
cli.add_argument('--output',type=Path,required=True)
cli.add_argument('--width',type=int,default=1100)
cli.add_argument('--maze-only',action='store_true')
cli.add_argument('--quick',action='store_true',help='Test only the first and fourth factories')
cli.add_argument('--only',choices=('webgl','canvas'),default=None)
options=cli.parse_args()
OUT=options.output.resolve()
OUT.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 for mode in ((options.only,) if options.only else ('webgl',)):
  args=['--no-sandbox','--disable-dev-shm-usage']+(['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] if mode=='webgl' else ['--disable-webgl'])
  browser=pw.chromium.launch(executable_path=options.chromium, args=args)
  for width in ((700,) if mode=='canvas' else (options.width,)):
   page=browser.new_page(viewport={'width':width,'height':785})
   page.add_init_script('''let frames=[];let tick=performance.now();window.requestAnimationFrame=f=>{frames.push(f);return frames.length};
    // Step real game movement quickly on software GPUs; screenshots always use a complete frame.
    for(const ctor of [window.WebGLRenderingContext,window.WebGL2RenderingContext].filter(Boolean)){
     for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced','clear']){
      if(!Object.hasOwn(ctor.prototype,name))continue;
      const call=ctor.prototype[name];
      ctor.prototype[name]=function(...args){if(!window.fastWalk)return call.apply(this,args);};
     }
    }
    window.advance=n=>{for(let i=0;i<n;i++){let q=frames;frames=[];tick+=50;q.forEach(f=>f(tick));}};
    window.advanceWalk=n=>{window.fastWalk=true;try{advance(n);}finally{window.fastWalk=false;}};
    ''')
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


   def save_at(x,z,yaw=0,keys=2,continue_progress=False,hit=True,pitch=-.03):
    p.evaluate("""async ([x,z,yaw,keys,keep,hit,pitch])=>{
     const p=(await import('/ui/test-profiles.js')).createLocalTestProfiles(); p.selectName('Stadstest');
     const {streetLesson}=await import('/lessons.js');const {saveRouteGame,loadRouteSave}=await import('/ui/mijn-stad.js');
     const prev=loadRouteSave(p.storage,streetLesson);
     saveRouteGame(p.storage,streetLesson,new Set(streetLesson.questions.map(q=>q.id)),
       keep?prev.game:{score:40,errors:0,step:streetLesson.questions.length,open:true,done:true,keys,hit},0,{x,z,yaw,pitch});
    }""",[x,z,yaw,keys,continue_progress,hit,pitch])
   def state():
    return p.evaluate("""async()=>{
     const p=(await import('/ui/test-profiles.js')).createLocalTestProfiles();
     const {streetLesson}=await import('/lessons.js');const {loadRouteSave}=await import('/ui/mijn-stad.js');
     return loadRouteSave(p.storage,streetLesson); }""")
   def resume():
    p.reload(wait_until='networkidle');p.get_by_role('button',name='Ga verder',exact=True).click();p.evaluate('advance(3)')
    assert p.locator('#world').get_attribute('data-renderer')==mode
   def save_image(suffix):
    p.evaluate('advance(1)')
    p.screenshot(path=str(OUT/('Sleutelstad-'+suffix+'.jpg')),type='jpeg',quality=92)
   def position():
    p.evaluate("dispatchEvent(new PageTransitionEvent('pagehide'))")
    return state()['position']
   sites=p.evaluate("""async()=>{
    const {canalChunk}=await import('/canal-layout.js');
    return [3,7,11,15,19,23,27,31,35,39].map(i=>canalChunk(i).factory);
   }""")
   if mode=='webgl':
    f=sites[0];front=f['front'];route=f['route'];door=route['door'];key=route['key'];pc,archive=route['stations']
    save_at(f['doorX'],f['waterZ']+3.55,3.141592653589793)
    resume()
    def move(goal,axis):
     start=position()[axis]
     char=('w' if goal>start else 's') if axis=='z' else ('a' if goal>start else 'd')
     p.keyboard.down(char);p.evaluate('n=>advanceWalk(n)',round(abs(goal-start)/.1825));p.keyboard.up(char)
    def reach(x,z):
     result=position()
     assert abs(result['x']-x)<.27 and abs(result['z']-z)<.27,result
    def task(station):
     question=station['case']
     p.keyboard.press('e')
     p.get_by_role('heading',name=question['title']).wait_for(timeout=5000)
     p.get_by_role('button',name=question['answers'][question['correct']],exact=True).click()
     p.get_by_text(question['explanation'],exact=False).wait_for(timeout=5000)
     p.get_by_role('button',name=station['back'],exact=True).click()
     assert question['id'] in state()['game']['cityCases']
    move(front+1.00,'z')
    move(f['right']-.93,'x')
    move(front+3.03,'z')
    reach(f['right']-.93,front+3.03)
    move(door['x'],'x')
    move(door['z']+.70,'z')
    assert position()['z']<door['z']-.20
    p.keyboard.press('e')
    p.get_by_text('Archief op slot.',exact=False).wait_for(timeout=5000)
    move(door['z']-1.42,'z')
    save_image('letterpers-archief-op-slot')
    move(front+2.91,'z')
    move(pc['x'],'x')
    task(pc)
    move(key['x'],'x')
    p.keyboard.press('e')
    p.get_by_text('Archiefsleutel gevonden!',exact=False).wait_for(timeout=5000)
    assert state()['game']['letterpers']=='key'
    resume()
    move(door['x'],'x')
    move(door['z']-.70,'z')
    p.keyboard.press('e')
    p.get_by_text('Het archief is open.',exact=False).wait_for(timeout=5000)
    move(archive['z']-.17,'z')
    reach(door['x'],archive['z']-.17)
    assert state()['game']['letterpers']=='open'
    task(archive)
    move(door['z']+.59,'z')
    p.keyboard.down('ArrowRight');p.evaluate('advanceWalk(8)');p.keyboard.up('ArrowRight')
    save_image('letterpers-in-het-archief')
    p.keyboard.down('ArrowLeft');p.evaluate('advanceWalk(8)');p.keyboard.up('ArrowLeft')
    resume()
    move(front+2.87,'z')
    move(f['left']+.90,'x')
    move(front+.98,'z')
    move(f['doorX'],'x')
    move(front-1.0,'z')
    reach(f['doorX'],front-1)
    print('Letterpers: deur geblokkeerd, pc-opdracht, sleutel, herladen, archiefopdracht en via andere gang terug naar buiten',flush=True)
    if options.maze_only:
     assert not logs,logs
     assert any('/fabriek/' in u for u,_ in responses),responses
     print(f'Letterpers WebGL op {width}px',flush=True)
     continue
   # Load all variants for missing assets, then walk from the quay all the way to a device.
   for i,site in enumerate(sites):
    if options.quick and i not in (0,3):continue
    if i: p.goto(START+'/index.html?testpersonen=1',wait_until='networkidle')
    x,z=site['doorX'],site['front']
    save_at(x,site['waterZ']+3.55,3.141592653589793)
    resume()
    p.wait_for_timeout(450)
    if i in (0,1,3):save_image(site['id']+'-buiten')
    if i==3:
     save_at(x,site['waterZ']+3.55,3.141592653589793,pitch=.33);resume();p.wait_for_timeout(450);p.evaluate('advance(23)');save_image('rook');
     save_at(x,site['waterZ']+3.55,3.141592653589793);resume()
    p.keyboard.down('w');p.evaluate('advanceWalk(179)');p.keyboard.up('w')
    pos=position()
    assert pos and pos['z']>z+.05,(site['id'],pos,z)
    if i not in (0,3,9):continue
    s=site['station']
    save_at(s['x'],s['z'],3.141592653589793)
    resume()
    p.wait_for_timeout(350)
    if i==0:
     save_at(s['x']-.55,s['z']-1.10,3.47,pitch=-.22);resume();p.wait_for_timeout(350);save_image(site['id']+'-binnen');save_at(s['x'],s['z'],3.141592653589793);resume()
    p.keyboard.press('e');p.evaluate('advance(1)')
    p.get_by_role('heading',name=site['case']['title']).wait_for(timeout=5000)
    p.get_by_role('button',name=site['case']['answers'][site['case']['correct']],exact=True).click()
    p.get_by_text(site['case']['explanation'],exact=False).wait_for(timeout=5000)
    assert site['case']['id'] in state()['game']['cityCases']
   assert not logs,logs
   assert not [item for item in responses if item[1]!=200],responses
   assert any('/fabriek/' in u for u,_ in responses),responses
   print(mode,width,('2 keer van kade tot binnen; 2 opdrachten' if options.quick else '10 keer van kade tot binnen; 3 opdrachten')+' voltooid en opgeslagen',flush=True)
