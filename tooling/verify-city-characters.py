"""Play the city character models from the normal start screen in an isolated Chromium profile.
Run with: python tooling/verify-city-characters.py --chromium /path/to/chromium --output /tmp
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
  for width in (1000,):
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
   page.evaluate("""async()=>{const p=(await import('/ui/test-profiles.js')).createLocalTestProfiles(); p.selectName('Personagetest');}""")
   page.reload(wait_until='networkidle')
   page.evaluate('advance(4)')
   page.get_by_role('button',name='Spelen',exact=True).click()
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
   assert p.locator('#world').get_attribute('data-leraar-motion')=='Idle'
   key('w',34)
   key('a',7)
   caption('Groet de leraar')
   key('ArrowLeft',4)
   press('e')
   assert p.locator('#world').get_attribute('data-leraar-motion')=='Greet'
   assert 'Bibliotheek-pc' in p.locator('#toast').inner_text() or 'open opdracht' in p.locator('#toast').inner_text()
   p.evaluate('advance(19)')
   p.screenshot(path=str(OUT/('Sleutelstad-leraar-in-spel-'+mode+'.jpg')),type='jpeg',quality=90)
   p.evaluate('advance(29)')
   assert p.locator('#world').get_attribute('data-leraar-motion')=='Idle'
   assert p.locator('#world').get_attribute('data-zakkenroller-motion')=='Walk'
   assert len({u for u,code in responses if '/personages/' in u and code==200})==2
   assert not logs,logs
   print(mode,width,'GLB rollen geladen; leraar groet en keert terug naar rust; zakkenroller loopt; hint behouden',flush=True)
   page.close()
  browser.close()
