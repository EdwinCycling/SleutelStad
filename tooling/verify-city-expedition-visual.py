"""Verify the Boekenmarkt puzzles, kaartsleutel and Kaartenhuis in isolated Chromium."""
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
  for width in (960,):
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
   page.evaluate("""async()=>{
    const p=(await import('/ui/test-profiles.js')).createLocalTestProfiles(); p.selectName('Natuurproef');
    const {streetLesson}=await import('/lessons.js');const {saveRouteGame}=await import('/ui/mijn-stad.js');
    saveRouteGame(p.storage,streetLesson,new Set(streetLesson.questions.map(q=>q.id)),
       {score:40,errors:0,step:streetLesson.questions.length,open:true,done:true,keys:0,hit:true},0,
       {x:-53.9,z:-28.8,yaw:3.1,pitch:-.16});
   }""")
   p=page;p.reload(wait_until='networkidle');p.get_by_role('button',name='Ga verder',exact=True).click()
   p.wait_for_function("""()=>{advance(1);return document.querySelector('#use').textContent.includes('Ravi')}""",polling=100,timeout=20000)
   assert p.locator('#world').get_attribute('data-renderer')==mode
   use=p.locator('#use');assert 'Ravi' in use.inner_text(),use.inner_text()
   p.keyboard.press('e');p.evaluate('advance(4)')
   assert 'boekenkraam' in p.locator('#toast').inner_text()
   p.screenshot(path=str(OUT/('Sleutelstad-Ravi-met-lindes-'+mode+'.jpg')),type='jpeg',quality=92)
   p.evaluate("""async()=>{const p=(await import('/ui/test-profiles.js')).createLocalTestProfiles();const {streetLesson}=await import('/lessons.js');const {saveRouteGame}=await import('/ui/mijn-stad.js');saveRouteGame(p.storage,streetLesson,new Set(streetLesson.questions.map(q=>q.id)),{score:40,errors:0,step:streetLesson.questions.length,open:true,done:true,keys:0,hit:true},0,{x:-77.45,z:-25.47,yaw:0,pitch:0})}""")
   p.reload(wait_until='networkidle');p.get_by_role('button',name='Ga verder',exact=True).click();p.evaluate('advance(4)');p.keyboard.press('e')
   assert 'vraagt een kaartsleutel' in p.locator('#toast').inner_text()
   p.keyboard.down('a');p.evaluate('advance(18)');p.keyboard.up('a')
   assert 'kaarttafel' not in use.inner_text()
   assert not logs,logs
   print(mode,width,'Ravi, natuurscène en geblokkeerde deur zonder kaartsleutel getest',flush=True)
   page.close()
  browser.close()
