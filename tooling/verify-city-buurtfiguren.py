"""Play the city character models from the normal start screen in an isolated Chromium profile.
Run with: python tooling/verify-city-buurtfiguren.py --chromium /path/to/chromium --output /tmp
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
   page.on('pageerror',lambda e:logs.append(e.stack))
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
   page.evaluate("""async()=>{const p=(await import('/ui/test-profiles.js')).createLocalTestProfiles(); p.selectName('Wijkproef');}""")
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
   import json
   stage=p.locator('#world')
   def positions():
    return {f['id']:f for f in json.loads(stage.get_attribute('data-npc-proef'))}
   p.evaluate('advance(2)')
   initial=positions()
   assert len(initial)==4
   for i in range(10):
    p.evaluate('advance(7)')
    people=positions()
    assert all(abs(n['y']-n['ground'])<.00001 and not n['overlap'] for n in people.values()),people
   assert abs(people['dief']['x']-initial['dief']['x'])>.15 or abs(people['dief']['z']-initial['dief']['z'])>.5
   p.reload(wait_until='networkidle')
   p.evaluate('advance(4)')
   p.get_by_role('button',name='Spelen',exact=True).click()
   p.evaluate('advance(2)')
   seat=json.loads(stage.get_attribute('data-zit-proef'))
   assert seat['visibility'] and abs(seat['y']-.056)<.00001
   key('d',7)
   caption('Vraag Mara de weg')
   press('e')
   assert 'Mara:' in p.locator('#toast').inner_text()
   assert stage.get_attribute('data-mara-motion')=='SitGreet'
   p.evaluate('advance(18)')
   assert json.loads(stage.get_attribute('data-zit-proef'))==seat
   p.screenshot(path=str(OUT/('Sleutelstad-bankbewoner-'+mode+'.jpg')),type='jpeg',quality=90)
   p.evaluate('advance(30)')
   assert stage.get_attribute('data-mara-motion')=='SitIdle'
   key('d',42)
   key('w',47)
   for i in range(8):
    if 'wijkagent' in use.inner_text():break
    key('w' if i<4 else 's',4 if i<4 else 8)
   caption('Vraag de wijkagent de weg')
   press('e')
   assert 'Wijkagent:' in p.locator('#toast').inner_text()
   assert stage.get_attribute('data-agent-motion')=='Greet'
   assert not logs,logs
   print(mode,width,'agent geeft aanwijzing; Mara groet zittend; vier looproutes vrij',flush=True)
   page.close()
  browser.close()
