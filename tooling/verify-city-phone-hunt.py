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
   page.goto(START+'/index.html',wait_until='networkidle')
   page.evaluate("""async()=>{
    const {createLocalTestProfiles}=await import('/ui/test-profiles.js');
    const {streetLesson}=await import('/lessons.js');
    const {saveRouteGame}=await import('/ui/mijn-stad.js');
    const {fresh}=await import('/rules.js');
    const p=createLocalTestProfiles(); p.selectName('Telefoonproef');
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
   chunk0=p.evaluate("async()=>{const {canalChunk}=await import('/canal-layout.js');return canalChunk(0);}")
   chunk1=p.evaluate("async()=>{const {canalChunk}=await import('/canal-layout.js');return canalChunk(1);}")
   step=.1825
   predicted=[0,0]
   def enter(open_already):
    p.evaluate('advance(4)')
    key('d',44)
    key('w',119)
    if not open_already:
     caption('Open de wijkpoort')
     press('e')
    key('w',100)
    assert 'TRAMREMISE' in p.locator('#routeTag').inner_text()
    key('a',108)
    assert 'LINDENGRACHT' in p.locator('#routeTag').inner_text()
    predicted[:]=[-8.1+(44-108)*step,4.7-(119+100)*step-2*.055*3.65]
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
   enter(False)
   walk(quarter['routes'][0])
   assert 'MOLENHOF' in p.locator('#routeTag').inner_text()
   walk([[-24.32,-49.98]])
   caption('Bekijk de gevonden telefoon')
   p.screenshot(path=str(OUT/('Sleutelstad-Gevonden-telefoon-'+mode+'.jpg')),type='jpeg',quality=90)
   press('e')
   assert 'boekenkraam op de Boekenmarkt' in p.locator('#toast').inner_text()
   assert 'Breng de telefoon naar de Boekenmarkt' in p.locator('#objective').inner_text()
   assert p.locator('#score').inner_text()=='61'
   p.reload(wait_until='networkidle')
   p.get_by_role('button',name='Ga verder',exact=True).click()
   assert 'boekenkraam op de Boekenmarkt' in p.locator('#toast').inner_text()
   assert 'MOLENHOF' in p.locator('#routeTag').inner_text()
   page.evaluate('advance(3)')
   pos=p.evaluate("""async()=>{const p=(await import('/ui/test-profiles.js')).createLocalTestProfiles(); const {loadRouteSave}=await import('/ui/mijn-stad.js');const {streetLesson}=await import('/lessons.js');return loadRouteSave(p.storage,streetLesson).position}""")
   assert abs(pos['x']+24.32)<.4 and abs(pos['z']+49.98)<.4,pos
   predicted[:]=[pos['x'],pos['z']]
   walk(list(reversed(quarter['routes'][0])))
   for c in [chunk0,chunk1]:
    target=chunk1['quarter']['entries'][0][0]
    walk([[x,z-3.1] for x,z in c['spine'] if x<predicted[0]-.1 and x>target])
   walk([chunk1['quarter']['entries'][0]])
   walk(chunk1['quarter']['routes'][0])
   assert 'BOEKENMARKT' in p.locator('#routeTag').inner_text(),(p.locator('#routeTag').inner_text(),predicted)
   q=chunk1['quarter']
   walk([[q['x']+1.35,q['z']-1.10]])
   caption('Geef de telefoon terug')
   press('e')
   assert '+15 B-punten' in p.locator('#toast').inner_text()
   assert p.locator('#score').inner_text()=='76'
   press('e')
   assert p.locator('#score').inner_text()=='76'
   assert p.locator('#keys').inner_text()=='0'
   p.reload(wait_until='networkidle')
   p.get_by_role('button',name='Ga verder',exact=True).click()
   assert p.locator('#score').inner_text()=='76'
   assert p.locator('#keys').inner_text()=='0'
   assert '508 dukaten' in p.get_by_role('button',name='Mijn stad: spullen, opdrachten en voortgang').inner_text()
   assert 'BOEKENMARKT' in p.locator('#routeTag').inner_text()
   page.evaluate('advance(3)')
   p.screenshot(path=str(OUT/('Sleutelstad-Hervat-op-de-Boekenmarkt-'+mode+'.jpg')),type='jpeg',quality=90)
   if mode=='canvas':
    # Switch via the game's actual dashboard; a different profile sees a fresh start.
    p.get_by_role('button',name='Mijn stad: spullen, opdrachten en voortgang').click()
    p.get_by_role('button',name='Wissel testspeler').click()
    p.get_by_role('button',name='Pim',exact=True).click()
    p.get_by_role('button',name='Spelen',exact=True).click()
    assert 'BIBLIOTHEEKSTRAAT' in p.locator('#routeTag').inner_text()
    assert p.locator('#score').inner_text()=='0'
   assert not logs,logs
   print(mode,width,'telefoon → herladen → Boekenmarkt → eenmalig 15 punten; dukaten en sleutel behouden',flush=True)
   page.close()
  browser.close()
