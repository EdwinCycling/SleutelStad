"""Play the normal Stadsatelier route in an isolated Chromium profile.
Run with: python tooling/verify-city-office.py --chromium /path/to/chromium --output /tmp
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
   page.evaluate("""async()=>{const p=(await import('/ui/test-profiles.js')).createLocalTestProfiles(); p.selectName('Ateliertest');}""")
   page.reload(wait_until='networkidle')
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
   def enter():
    key('d',44)
    key('w',99)
    key('a',44)
    caption('Open de deur')
    key('a',8)
    caption('Open de deur')
    press('e')
    caption('Sluit de deur')
    key('a',19)
    if mode=='webgl':
     p.screenshot(path=str(OUT/'Sleutelstad-Stadsatelier-binnen.jpg'),type='jpeg',quality=90)
    key('w',8)
    page.evaluate('advance(2)')
   enter()
   caption('Gebruik de pc')
   press('e')
   p.get_by_role('heading',name='Hoeveel planken moeten we bestellen?').wait_for()
   assert p.evaluate('''() => {
     const get = color => color.match(/[0-9.]+/g).slice(0,3).map(Number);
     const lum = rgb => rgb.map(x => x/255).map(x => x<=.04045 ? x/12.92 : ((x+.055)/1.055)**2.4)
       .reduce((l,v,i) => l+v*[.2126,.7152,.0722][i],0);
     return ['#card .screen-content p','#card .answers button','#card .screen-head .eyebrow'].every(sel=>{
       const el = document.querySelector(sel);
       let bg=el, value;
       do { value=getComputedStyle(bg).backgroundColor; bg=bg.parentElement; } while(value==='rgba(0, 0, 0, 0)'&&bg);
       const a=lum(get(getComputedStyle(el).color)), b=lum(get(value));
       return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=4.5;
     });
   }'''), 'Leescontrast van werkcomputer';
   if mode=='webgl':
    p.screenshot(path=str(OUT/'Sleutelstad-Stadsatelier-opdracht.jpg'),type='jpeg',quality=90)
   if width==700:
    p.get_by_role('button',name='Geef een hint').click()
    assert 'voorraad' in p.locator('#officeHintText').inner_text()
   p.get_by_role('button',name='12 planken',exact=True).click()
   assert 'Bijna' in p.locator('#feedback').inner_text()
   p.get_by_role('button',name='16 planken',exact=True).click()
   assert '+20 B-punten' in p.locator('#feedback').inner_text()
   p.get_by_role('button',name='Terug naar het kantoor').click()
   score=p.locator('#score').inner_text()
   assert score=='20',score
   assert p.locator('#keys').inner_text()=='0'
   assert '508 dukaten' in p.get_by_role('button',name='Mijn stad: spullen, opdrachten en voortgang').inner_text()
   key('s',8)
   key('d',19)
   caption('Sluit de deur')
   key('d',2)
   caption('Sluit de deur')
   press('e')
   caption('Open de deur')
   key('d',10)
   assert not use.is_visible() or 'Stadsatelier' not in use.inner_text()
   p.reload(wait_until='networkidle')
   p.get_by_role('button',name='Ga verder',exact=True).click()
   assert p.locator('#score').inner_text()==score
   if mode=='canvas':
    page.evaluate('advance(3)')
    key('a',10)
    caption('Open de deur')
    press('e')
    key('a',19)
    key('w',8)
    caption('Bestelling al verstuurd')
    press('e')
    assert not p.get_by_role('heading',name='Hoeveel planken moeten we bestellen?').is_visible()
    assert p.locator('#score').inner_text()==score
   assert not logs,logs
   print(mode,width,'gesloten deur, openen, kantoor, opdracht +20, terug, herladen; score 20',flush=True)
   page.close()
  browser.close()
