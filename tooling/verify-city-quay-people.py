"""Walk from Spelen to both seated residents and back in isolated Chromium."""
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
   page.goto(START+'/index.html?testpersonen=1',wait_until='networkidle')
   page.evaluate("""async()=>{
    const {createLocalTestProfiles}=await import('/ui/test-profiles.js');
    const {streetLesson}=await import('/lessons.js');
    const {saveRouteGame}=await import('/ui/mijn-stad.js');
    const {fresh}=await import('/rules.js');
    const p=createLocalTestProfiles(); p.selectName('Kadeproef');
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
   chunks=p.evaluate("async()=>{const {canalChunk}=await import('/canal-layout.js');return [0,1].map(canalChunk);}")
   def turn(k,n):
    p.evaluate("""([k,n])=>{dispatchEvent(new KeyboardEvent('keydown',{key:k,repeat:true}));advance(n);
       dispatchEvent(new KeyboardEvent('keyup',{key:k}));}""",[k,n])
   for c in chunks:
    resident=c['quay']['resident']
    bench=resident['seat']
    points=[[x,z+3.3] for x,z in c['spine'] if bench['x']<x<predicted[0]-.06]
    walk(points)
    walk([[bench['x'],bench['z']-1.21]])
    caption('Vraag '+resident['name']+' de weg')
    turn('ArrowLeft',32)
    play=p.locator('#world')
    def poses():
     return p.evaluate("JSON.parse(document.querySelector('#world').dataset.kadeProef || '[]')")
    seat=next(r for r in poses() if r['id']==resident['id'])
    assert all(abs(seat[k]-bench[k])<1e-8 for k in ('x','y','z','yaw')),seat
    assert seat['motion']=='SitIdle',seat
    press('e')
    assert resident['hint'] in p.locator('#toast').inner_text()
    during=next(r for r in poses() if r['id']==resident['id'])
    assert during['motion']=='SitGreet' and all(during[k]==seat[k] for k in ('x','y','z','yaw')),during
    p.screenshot(path=str(OUT/(f"Sleutelstad-{resident['name']}-{mode}.jpg")),type='jpeg',quality=90)
    turn('ArrowRight',32)
    walk([[bench['x'],c['plaza']['z']-2.85]])
    if c['index']==0:walk([[x,z+3.3] for x,z in c['spine'] if x<predicted[0]-.06])
   for c in chunks[::-1]:
    walk([[x,z+3.3] for x,z in reversed(c['spine']) if predicted[0]+.06<x<-13.68])
   walk([[-12.6,-35.2]])
   assert 'TRAMREMISE' in p.locator('#routeTag').inner_text(),predicted
   assert p.locator('#keys').inner_text()=='0'
   assert p.locator('#score').inner_text()=='61'
   assert not logs,logs
   print(mode,width,'Wisselplein → Imre → Ravi → terug; beide hints, exacte zithouding en score gecontroleerd',flush=True)
   page.close()
  browser.close()
