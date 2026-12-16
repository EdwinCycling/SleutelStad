"""Controleer echte winkelinteractie voor zeven soorten vestigingen en terugkeer."""
from pathlib import Path
import argparse
from playwright.sync_api import sync_playwright,expect
arg=argparse.ArgumentParser()
arg.add_argument('--url',default='http://127.0.0.1:18777')
arg.add_argument('--chromium',default='/tmp/chromium')
arg.add_argument('--output',type=Path,required=True)
a=arg.parse_args();a.output.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=a.chromium,args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage','--no-zygote','--single-process'])
 p=b.new_page(viewport={'width':1000,'height':720},reduced_motion='reduce')
 p.add_init_script('''let frames=[];let tick=performance.now();window.requestAnimationFrame=f=>{frames.push(f);return frames.length}; window.advance=n=>{for(let i=0;i<n;i++){let q=frames;frames=[];tick+=50;q.forEach(f=>f(tick));}};''')
 errors=[];model_urls=set();character_warnings=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.on('console',lambda m: character_warnings.append(m.text) if 'Personage niet geladen' in m.text and 'bouwer' in m.text else None)
 p.on('response',lambda r:model_urls.add(r.url.split('/')[-1]) if r.ok and '/models/personages/bouwer-variant' in r.url else None)
 p.goto(a.url+'/index.html',wait_until='domcontentloaded')
 seed="""async (shop) => {
  const {createLocalTestProfiles}=await import('/ui/test-profiles.js');
  const {saveRouteGame}=await import('/ui/mijn-stad.js');
  const {streetLesson}=await import('/lessons.js');
  const {initialState,STORAGE_KEY}=await import('/steenwerf-core.js');
  const {TRAM_BRANCH,WATERLINT_BRANCH,PARKLUS_BRANCH,quarterBranch}=await import('/bouwdoos-wijken.js');
  const {canalGetChunk}=await import('/canal-layout.js');
  const {PARIS_SHOPS}=await import('/paris-districts.js');
  const map={tram:TRAM_BRANCH,water:WATERLINT_BRANCH,park:PARKLUS_BRANCH,halles:PARIS_SHOPS[0],como:{x:17.65,z:41,yaw:Math.PI/2},wijk:quarterBranch(canalGetChunk(14))};
  const u=createLocalTestProfiles();u.selectName('Filialentest');
  if(!u.storage.getItem(STORAGE_KEY)){
   const s=initialState();s.parcel.entryGateId='klaswijk.poort.eiken';s.cityRewardDone=true;s.balance=24;
   u.storage.setItem(STORAGE_KEY,JSON.stringify(s));
  }
  const {x,z,yaw=0}=map[shop];
  saveRouteGame(u.storage,streetLesson,new Set(streetLesson.questions.map(q=>q.id)),
   {score:40,errors:0,step:streetLesson.questions.length,open:true,done:true,keys:0,hit:true},0,{x,z,yaw:yaw+Math.PI,pitch:0});
  return {x,z};
 }"""
 for key,area,person in [('tram','Tramremise','Bram Bouwer'),('water','Waterlint','Mila Bouwer'),('park','Parklus','Roos Bouwer'),('halles','Les Halles','Lou Bouwer'),('como','Como','Sofia Bouwer'),('wijk',None,None)]:
  p.goto(a.url+'/index.html',wait_until='domcontentloaded')
  xy=p.evaluate(seed,key)
  p.reload(wait_until='domcontentloaded')
  p.get_by_role('button',name='Ga verder',exact=True).click(timeout=50000);p.evaluate('advance(3)')
  try:
   expect(p.locator('#use')).to_contain_text('Open De Bouwdoos',timeout=7000)
   p.keyboard.press('e')
   d=p.locator('#werf-dialog');expect(d).to_be_visible(timeout=5000)
   if area:expect(d.locator('#werf-title')).to_have_text('De Bouwdoos · '+area)
   if person:expect(d.locator('#shopkeeper-name')).to_have_text(person)
   expect(d.locator('#shopkeeper-name')).to_contain_text('Bouwer')
   expect(d.locator('#werf-balance')).to_have_text('24 dukaten')
   d.get_by_role('button',name='Wat kan ik kopen?').click()
   expect(d.locator('#shopkeeper-answer')).to_contain_text('24 dukaten')
   budget=24
   if key=='wijk':
    d.locator('[data-shop-part=plantenbak] button').click()
    budget=20
    expect(d.locator('#werf-balance')).to_have_text('20 dukaten')
    expect(d.locator('[data-shop-part=plantenbak]')).to_contain_text('1 op voorraad')
    d.get_by_role('button',name='Wat kan ik kopen?').click()
    assert 'plantenbak' not in d.locator('#shopkeeper-answer').inner_text().lower()
   if key in ['tram','park','water','halles','como','wijk']:
    d.get_by_role('link',name='Naar mijn erf').click()
    p.wait_for_url('**/steenwerf.html?from=city*',timeout=13000)
    expect(p.locator('#balance')).to_have_text(f'{budget} dukaten')
    assert not p.locator('.portal-trip').is_visible()

    if p.locator('#walk-hud').is_visible():p.keyboard.press('Escape')
    p.locator('#back-link').click()
    p.wait_for_url('**/index.html?return=werf',timeout=13000);p.wait_for_function("Boolean(document.querySelector('.portal-trip'))");p.evaluate('advance(3)')
    expect(p.locator('#use')).to_contain_text('Open De Bouwdoos',timeout=15000)
  except Exception:
   print('onverwacht',key,xy,p.url,p.locator('#use').inner_text() if p.locator('#use').count() else None,flush=True)
   print('details',errors,p.locator('#werf-dialog').get_attribute('open'),p.locator('#werf-title').text_content(),flush=True)
   raise
  print(key,xy,'advies, gelijk saldo en terugkeer',flush=True)
 assert not errors,errors
 assert not character_warnings,character_warnings
 assert all(any(name.startswith(stem) for name in model_urls) for stem in ('bouwer-variant.','bouwer-variant-b.') ) or all(any(name.startswith(stem) for name in model_urls) for stem in ('bouwer-variant-Lite.','bouwer-variant-b-Lite.')),model_urls
 print('Beide familieleden geladen:',sorted(model_urls),flush=True)
 b.close()
