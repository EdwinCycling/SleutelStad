"""Verify the street quest, walkable route and pickpocket in Chromium."""
import os
from argparse import ArgumentParser
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
ROOT=Path(os.environ.get('SLEUTELSTAD_DIST',Path(__file__).resolve().parents[1]/'dist')).resolve()
START='http://localhost:4132'
cli=ArgumentParser()
cli.add_argument('--chromium',required=True)
cli.add_argument('--output',type=Path,required=True)
cli.add_argument('--only',choices=('webgl','canvas'),default=None)
options=cli.parse_args()
OUT=options.output.resolve()
OUT.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 for mode in ((options.only,) if options.only else ('webgl',)):
  args=['--no-sandbox','--disable-dev-shm-usage']+(['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] if mode=='webgl' else ['--disable-webgl'])
  browser=pw.chromium.launch(executable_path=options.chromium, args=args)
  for width in ((700,) if mode=='canvas' else (1100,)):
   page=browser.new_page(viewport={'width':width,'height':785})
   page.add_init_script('''let frames=[];let tick=performance.now();window.requestAnimationFrame=f=>{frames.push(f);return frames.length};
    // Step real game movement quickly on software GPUs; screenshots always use a complete frame.
    for(const ctor of [window.WebGLRenderingContext,window.WebGL2RenderingContext].filter(Boolean)){
     for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced','clear']){
      if(!Object.hasOwn(ctor.prototype,name))continue;
      const call=ctor.prototype[name];
      ctor.prototype[name]=function(...args){if(!window.fastWalk)return call.apply(this,args);};
     }
    }
    window.advance=n=>{for(let i=0;i<n;i++){let q=frames;frames=[];tick+=50;q.forEach(f=>f(tick));}};
    window.advanceWalk=n=>{window.fastWalk=true;try{advance(n);}finally{window.fastWalk=false;}};
    ''')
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
   p=page


   road=p.evaluate("""async()=>{const {canalChunk}=await import('/canal-layout.js');
    return canalChunk(0).network.find(r=>r.kind==='avontuurstraat');}""")
   def save_at(x,z,yaw=0,keys=2,continue_progress=False):
    p.evaluate("""async ([x,z,yaw,keys,keep])=>{
     const p=(await import('/ui/test-profiles.js')).createLocalTestProfiles(); p.selectName('Stadstest');
     const {streetLesson}=await import('/lessons.js');const {saveRouteGame,loadRouteSave}=await import('/ui/mijn-stad.js');
     const prev=loadRouteSave(p.storage,streetLesson);
     saveRouteGame(p.storage,streetLesson,new Set(streetLesson.questions.map(q=>q.id)),
       keep?prev.game:{score:40,errors:0,step:streetLesson.questions.length,open:true,done:true,keys,hit:true},0,{x,z,yaw,pitch:-.03});
    }""",[x,z,yaw,keys,continue_progress])
   def state():
    return p.evaluate("""async()=>{
     const p=(await import('/ui/test-profiles.js')).createLocalTestProfiles();
     const {streetLesson}=await import('/lessons.js');const {loadRouteSave}=await import('/ui/mijn-stad.js');
     return loadRouteSave(p.storage,streetLesson); }""")
   def resume():
    p.reload(wait_until='networkidle');p.get_by_role('button',name='Ga verder',exact=True).click();p.evaluate('advance(3)')
    assert p.locator('#world').get_attribute('data-renderer')==mode
   def save_image(suffix):
    p.evaluate('advance(1)')
    p.screenshot(path=str(OUT/('Sleutelstad-'+suffix+'.jpg')),type='jpeg',quality=92)
   save_at(*road['joins'][1],yaw=3.141592653589793)
   resume()
   p.keyboard.press('m')
   worldmap=p.get_by_role('dialog',name='Wereldkaart')
   assert road['name'] in worldmap.inner_text()
   save_image('Straatkaart')
   worldmap.get_by_role('button',name='Sluit kaart').click()
   p.keyboard.down('w');p.evaluate('advanceWalk(30)');p.keyboard.up('w')
   p.evaluate("dispatchEvent(new PageTransitionEvent('pagehide'))")
   assert state()['position']['z']>road['joins'][1][1]+4,state()
   x,z=road['station']['approach']
   save_at(x+.78,z-.15,yaw=2.56)
   resume()
   save_image('Fietsenmakersstraat')
   assert 'werkbord' in p.locator('#use').inner_text().lower()
   p.keyboard.press('e')
   q=road['station']['case']
   assert q['brief'] in p.locator('#card').inner_text()
   p.locator('[data-answer="'+str((q['correct']+1)%3)+'"]').click()
   assert 'maximaal 5' in p.locator('#feedback').inner_text()
   p.locator('[data-answer="'+str(q['correct'])+'"]').click()
   assert 'B-punten' in p.locator('#feedback').inner_text()
   assert state()['game']['score']==40-5+q['reward'],state()
   save_image('Straatopdracht')
   p.locator('#officeBack').click()
   resume()
   assert 'al opgelost' in p.locator('#use').inner_text().lower()
   before=state()['game']['score']
   save_at(*road['patrol']['waypoints'][0],continue_progress=True)
   resume()
   assert state()['game']['score']==before-5 and state()['game']['keys']==2,state()
   assert road['patrol']['id'] in state()['game']['streetThefts'],state()
   p.evaluate('advanceWalk(40)')
   assert state()['game']['score']==before-5
   resume()
   assert state()['game']['score']==before-5
   assert not logs,logs
   assert not [item for item in responses if item[1]!=200],responses
   print(mode,width,'route, kaart, antwoord, opslaan en eenmalige zakkenroller geverifieerd',flush=True)
