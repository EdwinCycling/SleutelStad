"""Play the normal $t route in an isolated Chromium profile.
Run with: python tooling/verify-city-canal.py --chromium /path/to/chromium --output /tmp
Requires Playwright for Python. No live server, account, or user profile is used.
"""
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
  for width in (1100,):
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
   page.goto(START+'/index.html',wait_until='networkidle')
   page.evaluate("""async()=>{
    const {createLocalTestProfiles}=await import('/ui/test-profiles.js');
    const {streetLesson}=await import('/lessons.js');
    const {saveRouteGame}=await import('/ui/mijn-stad.js');
    const {fresh}=await import('/rules.js');
    const p=createLocalTestProfiles(); p.selectName('Hofjestest');
    saveRouteGame(p.storage,streetLesson,new Set(streetLesson.questions.map(q=>q.id)),
       {...fresh(),step:streetLesson.questions.length,score:61,open:false,done:true,keys:1,hit:true,officeSolved:true},0);
   }""")
   page.reload(wait_until='networkidle')
   page.get_by_role('button',name='Ga verder',exact=True).click()
   observed=page.locator('#world').get_attribute('data-renderer')
   assert observed==mode,observed
   def key(k,n):
    page.keyboard.down(k);page.evaluate('(n)=>advance(n)',n);page.keyboard.up(k)
   assert observed==mode,observed
   p=page
   use=p.locator('#use')
   def caption(text):
    got=use.inner_text()
    assert use.is_visible() and text in got, (text,got,p.locator('#objective').inner_text())
   def press(k):
    page.keyboard.press(k);page.evaluate('advance(2)')
   p.evaluate('advance(4)')
   key('d',44)
   key('w',119)
   caption('Open de wijkpoort')
   press('e')
   key('w',100)
   assert 'TRAMREMISE' in p.locator('#routeTag').inner_text()
   key('a',108)
   assert 'LINDENGRACHT' in p.locator('#routeTag').inner_text()
   chunk0=p.evaluate("async()=>{const {canalChunk}=await import('/canal-layout.js');return canalChunk(0);}")
   step=.1825
   predicted=[-8.1+(44-108)*step,4.7-(119+100)*step-2*.055*3.65]
   # Real key input down the shared center lines, always in the regular city.
   def walk(points):
    keys=[]
    for x,z in points:
     for dim,target,neg,pos in [(0,x,'a','d'),(1,z,'w','s')]:
      n=round((target-predicted[dim])/step)
      if n:
       keys.append([pos if n>0 else neg,abs(n)])
       predicted[dim]+=n*step
    p.evaluate("""keys=>{
     for(const [key,n] of keys) {
      dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true,repeat:true}));
      advance(n);
      dispatchEvent(new KeyboardEvent('keyup',{key,bubbles:true,repeat:true}));
     }
    }""",keys)
   quarter=chunk0['quarter']
   walk(quarter['routes'][0])
   assert 'MOLENHOF' in p.locator('#routeTag').inner_text(),(p.locator('#routeTag').inner_text(),predicted)
   key('ArrowLeft',7)
   p.screenshot(path=str(OUT/('Sleutelstad-Molenhof-'+mode+'.jpg')),type='jpeg',quality=90)
   key('ArrowRight',7)
   walk([quarter['routes'][1][-1]])
   walk(quarter['routes'][1][::-1])
   walk([[quarter['entries'][1][0],quarter['entries'][1][1]+.67]])
   loaded=p.locator('#world')
   assert 'LINDENGRACHT' in p.locator('#routeTag').inner_text(),(p.locator('#routeTag').inner_text(),predicted)
   assert loaded.get_attribute('data-wijkstroken')=='0,1'
   if mode=='canvas':
    chunks=p.evaluate("async()=>{const {canalChunk}=await import('/canal-layout.js');return [0,1,2].map(canalChunk);}")
    for i,c in enumerate(chunks):
     walk([[x,z-3.1] for x,z in c['spine'] if x<predicted[0]-.1])
     if i==0:walk([[-41.0,c['spine'][-1][1]-3.1]])
     if i==1:walk([[-68.0,c['spine'][-1][1]-3.1]])
     if i<2:assert loaded.get_attribute('data-wijkstroken') in ('0,1,2','1,2,3'),(i,loaded.get_attribute('data-wijkstroken'),predicted)
    assert loaded.get_attribute('data-wijkstroken')=='1,2,3'
    for c in chunks[::-1]:
     walk([[x,z-3.1] for x,z in reversed(c['spine']) if x>predicted[0]+.1 and x<-32.6])
    walk([quarter['entries'][1]])
    assert loaded.get_attribute('data-wijkstroken')=='0,1'
   bridge=chunk0['bridges'][1]
   walk([[bridge['x'],bridge['z']+3.1]])
   assert p.locator('#keys').inner_text()=='0'
   assert p.locator('#score').inner_text()=='61'
   assert not logs,logs
   print(mode,width,'Molenhof in en uit via twee stegen; brug terug; voorraad/61 punten behouden',flush=True)
   page.close()
  browser.close()
