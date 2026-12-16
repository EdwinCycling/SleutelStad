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
   page.evaluate("""async()=>{
    const p=(await import('/ui/test-profiles.js')).createLocalTestProfiles(); p.selectName('Kaartenproef');
    const {streetLesson}=await import('/lessons.js');const {saveRouteGame}=await import('/ui/mijn-stad.js');
    saveRouteGame(p.storage,streetLesson,new Set(streetLesson.questions.map(q=>q.id)),
       {score:40,errors:0,step:streetLesson.questions.length,open:true,done:true,keys:0,hit:true},0,
       {x:-51.91,z:-45.61,yaw:0,pitch:0});
   }""")
   p=page
   def refresh():
    p.reload(wait_until='networkidle');p.get_by_role('button',name='Ga verder',exact=True).click();p.evaluate('advance(3)')
   refresh()
   assert p.locator('#world').get_attribute('data-renderer')==mode
   use=p.locator('#use')
   assert 'puzzels' in use.inner_text()
   p.keyboard.press('e')
   p.get_by_role('heading',name='Vul de boekenkist').wait_for()
   p.get_by_role('button',name='12 boeken',exact=True).click()
   p.get_by_role('button',name='Volgende puzzel').click()
   p.get_by_role('button',name='Brug B',exact=True).click()
   assert 'Bijna' in p.locator('#feedback').inner_text()
   p.get_by_role('button',name='Brug C',exact=True).click()
   assert 'kaartsleutel verdiend' in p.locator('#feedback').inner_text()
   p.get_by_role('button',name='Terug naar de Boekenmarkt').click()
   assert p.locator('#keys').inner_text()=='1' and p.locator('#score').inner_text()=='65'
   p.keyboard.press('m')
   wm=p.get_by_role('dialog', name='Wereldkaart');assert wm.is_visible()
   assert 'De Bouwdoos / Mijn erf' in wm.inner_text() and 'Kaartenhuis' in wm.inner_text()
   p.screenshot(path=str(OUT/('Sleutelstad-Wereldkaart-'+mode+'.jpg')),type='jpeg',quality=92)
   wm.get_by_role('button',name='Sluit kaart').click()
   refresh()
   assert p.locator('#keys').inner_text()=='1'
   start=[-51.91,-45.61]; step=.1825
   def walk(points):
    keys=[]
    for x,z in points:
     for dim,target,neg,pos in [(0,x,'a','d'),(1,z,'w','s')]:
      n=round((target-start[dim])/step)
      if n:keys.append([pos if n>0 else neg,abs(n)]);start[dim]+=n*step
    p.evaluate("""keys=>{for(const [key,n] of keys){dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true,repeat:true}));advance(n);dispatchEvent(new KeyboardEvent('keyup',{key,bubbles:true,repeat:true}));}}""",keys)
   c1,c2=p.evaluate("async()=>{const {canalChunk}=await import('/canal-layout.js');return [canalChunk(1),canalChunk(2)];}")
   route=c1['quarter']['routes'][0]
   walk(route[::-1])
   b=c1['bridges'][0]
   walk([[b['x'],b['z']+3.1]])
   for c in [c1,c2]:
    walk([[x,z+3.3] for x,z in c['spine'] if -77.4<x<start[0]-.06])
   walk([[-77.45,-32.2],[-77.45,-25.47]])
   assert 'Open de deur van het Kaartenhuis' in use.inner_text(),(use.inner_text(),start)
   p.keyboard.press('e')
   walk([[-81.05,-25.47]])
   assert 'kaarttafel' in use.inner_text(),(use.inner_text(),start)
   p.keyboard.press('e')
   p.get_by_role('heading',name='Wonen aan het water').wait_for()
   p.screenshot(path=str(OUT/('Sleutelstad-Kaartenhuis-opdracht-'+mode+'.jpg')),type='jpeg',quality=90)
   p.get_by_role('button',name='Bij huis A',exact=True).click()
   assert '+20 B-punten' in p.locator('#feedback').inner_text()
   p.get_by_role('button',name='Terug naar het Kaartenhuis').click()
   refresh()
   assert 'Kaartopdracht is klaar' in use.inner_text()
   assert p.locator('#keys').inner_text()=='1' and p.locator('#score').inner_text()=='85'
   p.screenshot(path=str(OUT/('Sleutelstad-Kaartenhuis-binnen-'+mode+'.jpg')),type='jpeg',quality=92)
   assert not logs,logs
   print(mode,width,'boeken, kaartbrug, kaartsleutel, entree, binnenopdracht en herladen getest',flush=True)
   page.close()
  browser.close()
