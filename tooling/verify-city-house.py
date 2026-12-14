"""Play the normal $t route in an isolated Chromium profile.
Run with: python tooling/verify-city-house.py --chromium /path/to/chromium --output /tmp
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
  for width in ((1280,) if mode=='webgl' else (1280,700)):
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
    const p=createLocalTestProfiles(); p.selectName('Lindetest');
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
   key('d',44)
   key('w',119)
   caption('Open de wijkpoort')
   press('e')
   assert p.locator('#keys').inner_text()=='0'
   key('w',27)
   key('a',44)
   caption('Open de deur van het Lindehuis')
   key('a',5)
   caption('Open de deur van het Lindehuis')
   press('e')
   caption('Sluit de deur van het Lindehuis')
   key('a',15)
   key('w',5)
   caption('Gebruik de tablet')
   if mode=='webgl': p.screenshot(path=str(OUT/'Sleutelstad-Lindehuis-binnen.jpg'),type='jpeg',quality=90)
   press('e')
   p.get_by_role('heading',name='Welk bord hoort bij het plein?').wait_for()
   if mode=='webgl': p.screenshot(path=str(OUT/'Sleutelstad-Lindehuis-tablet.jpg'),type='jpeg',quality=90)
   p.get_by_role('button',name='Bankjes bij de fontein',exact=True).click()
   assert '+10 B-punten' in p.locator('#feedback').inner_text()
   p.get_by_role('button',name='Terug naar de woonkamer').click()
   assert p.locator('#score').inner_text()=='71'
   key('s',5)
   key('d',16)
   caption('Sluit de deur van het Lindehuis')
   press('e')
   caption('Open de deur van het Lindehuis')
   key('d',12)
   p.reload(wait_until='networkidle')
   p.get_by_role('button',name='Ga verder',exact=True).click()
   assert p.locator('#score').inner_text()=='71'
   assert p.locator('#keys').inner_text()=='0'
   assert '508 dukaten' in p.get_by_role('button',name='Mijn stad: spullen, opdrachten en voortgang').inner_text()
   assert not logs,logs
   print(mode,width,'sleutel, woning, tablet, terug, herladen met 71 punten',flush=True)
   page.close()
  browser.close()
