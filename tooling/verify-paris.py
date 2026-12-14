"""Check the Paris stairs, basilica landmark, map and one playable industrial courtyard in Chromium."""
import math
import sys
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright,expect

root=Path(__file__).resolve().parents[1]/'dist'
out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
origin='http://localhost:4132'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=sys.argv[1],args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':1220,'height':815})
 errors=[]
 assets=set();failed_assets=[]
 page.on('response', lambda r: (assets.add(r.url) if r.ok else failed_assets.append(r.url)) if '/models/paris/' in r.url else None)
 page.on('pageerror',lambda e: errors.append(str(e)))
 def static(route):
  f=(root/urlparse(route.request.url).path.lstrip('/')).resolve()
  if not f.is_file() or not f.is_relative_to(root):return route.fulfill(status=404,body='not found')
  route.fulfill(path=f)
 page.route(origin+'/**',static)
 page.add_init_script('''let jobs=[],t=performance.now();Object.defineProperty(performance,'now',{value:()=>t});
 requestAnimationFrame=f=>jobs.push(f);
 for(const C of [window.WebGLRenderingContext,window.WebGL2RenderingContext].filter(Boolean)){
  for(const n of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced','clear']){
   if(!Object.hasOwn(C.prototype,n))continue;const f=C.prototype[n];
   C.prototype[n]=function(...args){if(!window.skipDraw)return f.apply(this,args);};
  }
 }
 window.tick=(n,draw=false)=>{window.skipDraw=!draw;try{for(let i=0;i<n;i++){let q=jobs;jobs=[];t+=50;q.forEach(f=>f(t));}}finally{window.skipDraw=false;}};''')
 url=origin+'/index.html?testpersonen=1'
 page.goto(url,wait_until='networkidle')

 def checkpoint(x,z,yaw=0,pitch=.17):
  # Leave the old game first: pagehide persists its position. Stage the
  # checkpoint on a same-origin page without a running game.
  page.goto(origin+'/verification-checkpoint',wait_until='domcontentloaded')
  page.evaluate("""async ([x,z,yaw,pitch])=>{
   const {createLocalTestProfiles}=await import('/ui/test-profiles.js');
   const {streetLesson}=await import('/lessons.js');
   const {saveRouteGame}=await import('/ui/mijn-stad.js');
   const p=createLocalTestProfiles();p.selectName('Parijsproef');
   saveRouteGame(p.storage,streetLesson,new Set(streetLesson.questions.map(q=>q.id)),
    {score:40,errors:0,step:streetLesson.questions.length,open:true,done:true,keys:2,hit:true},0,{x,z,yaw,pitch});
  }""",[x,z,yaw,pitch])
  page.goto(url,wait_until='networkidle')
  page.get_by_role('button',name='Ga verder',exact=True).click()
  expect(page.locator('#panel')).to_be_hidden()
  assert page.locator('#world').get_attribute('data-renderer')=='webgl'
  page.locator('#stage').focus()
  page.evaluate('tick(3)')
  actual=pos()
  assert math.hypot(actual['x']-x,actual['z']-z)<.05,(x,z,actual)
 def pos():
  return page.evaluate("""async()=>{
    dispatchEvent(new PageTransitionEvent('pagehide'));
    const {createLocalTestProfiles}=await import('/ui/test-profiles.js');
    const {streetLesson}=await import('/lessons.js');
    const {loadRouteSave}=await import('/ui/mijn-stad.js');
    return loadRouteSave(createLocalTestProfiles().storage,streetLesson).position;
  }""")
 def move(k,n):
  page.keyboard.down(k);page.evaluate('n=>tick(n)',n);page.keyboard.up(k)
 def shot(filename):
  page.wait_for_timeout(250);page.evaluate('tick(2,true)');page.screenshot(path=str(out/filename))
 if '--ateliers-only' not in sys.argv:
  t=page.evaluate("async()=>{const {PARIS_STAIRS}=await import('/paris-layout.js');return PARIS_STAIRS;}")
  checkpoint(t['x'],t['start']+2.3)
  expect(page.locator('#routeTag')).to_contain_text('MONTMARTRE')
  shot('Parijs-witte-basiliek.png')
  v=pos();move('w',86)
  after=pos()
  assert after['z']<t['end']-.2,(v,after)
  assert (after['z']-v['z'])<-13
  page.keyboard.press('m')
  expect(page.locator('#city-world-map svg')).to_contain_text('Sacré-Cœur')
  expect(page.locator('#city-world-map svg')).to_contain_text('Panthéon')
  shot('Parijs-op-de-wereldkaart.png')
  page.keyboard.press('Escape')
  view=page.evaluate("async()=>{const {PARIS_ROADS}=await import('/paris-layout.js');return PARIS_ROADS[0].slice(20,25);}")
  [x,z]=view[0];[u,v]=view[-1]
  checkpoint(x,z,math.atan2(x-u,z-v),.04)
  shot('Parijs-Rue-de-Rivoli.png')
  district=page.evaluate("async()=>{const {PARIS_DISTRICTS,PARIS_STATIONS}=await import('/paris-districts.js');return [PARIS_DISTRICTS[0],PARIS_STATIONS[0],PARIS_DISTRICTS[4]];}")
  halles,station,industry=district
  x,z=halles['center'].values()
  checkpoint(x,z,math.atan2(x+135,z+167),.04)
  expect(page.locator('#routeTag')).to_contain_text('LES HALLES')
  before=pos();move('w',45);after=pos()
  assert after['x']>before['x']+6,(before,after)
  shot('Groot-Parijs-Les-Halles.png')
  checkpoint(station['x'],station['z']+.80,0,.07)
  expect(page.locator('#use')).to_contain_text(station['label'].lower())
  page.keyboard.press('e')
  expect(page.get_by_role('heading',name=station['case']['title'])).to_be_visible(timeout=5000)
  page.get_by_role('button',name=station['case']['answers'][station['case']['correct']],exact=True).click()
  expect(page.get_by_text(station['case']['explanation'],exact=False)).to_be_visible()
  page.get_by_role('button',name=station['back'],exact=True).click()
  page.keyboard.press('m')
  expect(page.locator('#city-world-map svg')).to_contain_text('Les Halles')
  page.keyboard.press('Escape')
  x,z=industry['center'].values()
  checkpoint(x,z,math.atan2(x+261,z+151),.05)
  expect(page.locator('#routeTag')).to_contain_text('FAUBOURG DES ATELIERS')
  shot('Groot-Parijs-Faubourg-des-Ateliers.png')
  assert assets and not failed_assets,(assets,failed_assets)
  # Verify the entrance and new extra task on a separate industrial lot.
  f=page.evaluate("async()=>{const {canalChunk}=await import('/canal-layout.js');return canalChunk(15).factory;}")
  yard=f['yard'];s=yard['station']
  checkpoint(s['x'],s['z']-.55,math.pi,.035)
  expect(page.locator('#use')).to_contain_text('erfopdracht')
  page.keyboard.press('e')
  expect(page.get_by_role('heading',name=s['case']['title'])).to_be_visible(timeout=5000)
  page.get_by_role('button',name=str(s['case']['answers'][s['case']['correct']]),exact=True).click()
  expect(page.get_by_text(s['case']['explanation'],exact=False)).to_be_visible()
  page.get_by_role('button',name=s['back'],exact=True).click()
  checkpoint(f['doorX'],f['waterZ']+3.64,math.pi,.12)
  shot('Industriewijk-voorerf.png')
  # Open every branch, and verify a purchase stays in the same wallet at the next.
  shops=page.evaluate("async()=>{const {PARIS_SHOPS}=await import('/paris-districts.js');return PARIS_SHOPS;}")
  bought=None
  for i,shop in enumerate(shops):
   checkpoint(shop['x'],shop['z'],0,.02)
   expect(page.locator('#use')).to_contain_text('Open De Steenwerf')
   if i==0:
    shot('Parijs-Steenwerf-filiaal.png')
   page.keyboard.press('e')
   dialog=page.get_by_role('dialog',name='De Steenwerf · '+shop['name'])
   expect(dialog).to_be_visible()
   balance=dialog.locator('#werf-balance')
   if i==0:
    card=dialog.locator('[data-shop-part=blind]')
    buy=card.get_by_role('button',name='Koop',exact=False)
    before=int(balance.inner_text().split()[0])
    price=int(buy.inner_text().split()[2])
    buy.click()
    expect(dialog.get_by_role('status')).to_contain_text('gekocht')
    expect(balance).to_have_text(f'{before-price} dukaten')
    bought=(balance.inner_text(),card.inner_text())
   else:
    assert balance.inner_text()==bought[0]
    assert dialog.locator('[data-shop-part=blind]').inner_text()==bought[1]
   dialog.get_by_role('button',name='Terug naar de stad').click()
   expect(dialog).to_be_hidden()
  print('Steenwerf: zes filialen geopend, aankoop bleef bewaard bij wisselen.')
 ateliers=page.evaluate("""async()=>{const {PARIS_ATELIERS,atelierPoint}=await import('/paris-layout.js');return PARIS_ATELIERS.map(b=>({...b,out:atelierPoint(b,0,b.depth/2+1.23)}));}""")
 for i,a in enumerate(ateliers):
  s=a['station'];outside=a['out']
  checkpoint(outside['x'],outside['z'],a['yaw'],-.12)
  # Face the open entrance and walk across the threshold. No activation through the wall.
  assert not page.locator('#use').is_visible() or s['label'].lower() not in page.locator('#use').inner_text().lower()
  if i==0:
   move('s',6)
   shot('Parijs-atelier-buitenkant.png')
   move('w',17)
   shot('Parijs-atelier-binnen.png')
   move('w',16)
  else:move('w',27)
  expect(page.locator('#use')).to_contain_text(s['label'].lower())
  inside=pos()
  assert math.hypot(inside['x']-s['x'],inside['z']-s['z'])<1.4,(a['name'],inside)
  page.keyboard.press('e')
  expect(page.get_by_role('heading',name=s['case']['title'])).to_be_visible(timeout=5000)
  page.get_by_role('button',name=s['case']['answers'][s['case']['correct']],exact=True).click()
  expect(page.get_by_text(s['case']['explanation'],exact=False)).to_be_visible()
  page.get_by_role('button',name=s['back'],exact=True).click()
  page.evaluate('tick(3)')
  expect(page.locator('#use')).to_contain_text('al opgelost')
  expect(page.locator('#use')).to_be_visible()
  move('s',30)
  after=pos()
  forward=(after['x']-a['x'])*math.sin(a['yaw'])+(after['z']-a['z'])*math.cos(a['yaw'])
  assert forward>a['depth']/2,(a['name'],after)
  assert not page.locator('#use').is_visible() or 'al opgelost' not in page.locator('#use').inner_text()
 print('Drie ateliers: via de straat naar binnen, opdracht opgelost, daarna weer naar buiten.')
 assert not errors,errors
 if '--ateliers-only' not in sys.argv:
  print('WebGL: trap beklommen, Les Halles doorgelopen, vraag beantwoord, Faubourg bezocht. Gevelbestanden geladen:',len(assets))
