"""Verify the alley route, clue, delivery and save in Chromium."""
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


   alley=p.evaluate("""async()=>{const {canalChunk}=await import('/canal-layout.js');
    return canalChunk(0).network.find(r=>r.mission);}""")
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

   m=alley['mission']
   save_at(*alley['joins'][0])
   resume()
   p.keyboard.press('m')
   worldmap=p.get_by_role('dialog',name='Wereldkaart')
   assert 'Appelpoortje' in worldmap.locator('svg').text_content()
   worldmap.get_by_role('button',name='Sluit kaart').click()
   p.evaluate("""()=>{dispatchEvent(new KeyboardEvent('keydown',{key:'s',bubbles:true,repeat:true}));advanceWalk(23);dispatchEvent(new KeyboardEvent('keyup',{key:'s',bubbles:true}));}""")
   p.evaluate("dispatchEvent(new PageTransitionEvent('pagehide'))")
   assert state()['position']['z']>alley['joins'][0][1]+3,state()
   save_at(*alley['find']['approach'],yaw=3.141592653589793)
   resume()
   assert 'iPhone' in p.locator('#use').inner_text()
   save_image('Appelpoortje')
   p.keyboard.press('e')
   assert m['clue'] in p.locator('#card').inner_text()
   assert state()['game']['alleyFinds'][m['id']]==1
   save_image('Gevonden-iPhone')
   p.locator('#alley-back').click()
   bad=alley['drops'][1-m['correct']]
   save_at(*bad['approach'],yaw=3.141592653589793,continue_progress=True)
   resume()
   p.keyboard.press('e')
   assert 'Je houdt het voorwerp' in p.locator('#card').inner_text()
   assert state()['game']['score']==40
   assert state()['game']['alleyFinds'][m['id']]==1
   p.locator('#alley-back').click()
   right=alley['drops'][m['correct']]
   save_at(*right['approach'],yaw=3.141592653589793,continue_progress=True)
   resume()
   p.keyboard.press('e')
   assert m['quiz']['prompt'] in p.locator('#card').inner_text()
   assert state()['game']['score']==40
   p.locator('[data-alley-answer="0"]').click()
   assert 'Nog niet goed' in p.locator('#alley-feedback').inner_text()
   assert state()['game']['score']==40 and state()['game']['alleyFinds'][m['id']]==1
   assert p.locator('[data-alley-answer="0"]').is_disabled()
   save_image('Leervraag-iPhone')
   p.locator('[data-alley-answer="%s"]' % m['quiz']['correct']).click()
   assert 'gelukt' in p.locator('#card').inner_text()
   assert m['quiz']['explanation'] in p.locator('#card').inner_text()
   assert state()['game']['score']==40+m['reward']
   assert state()['game']['alleyFinds'][m['id']]==2
   p.locator('#alley-back').click()
   resume()
   p.keyboard.press('e')
   assert state()['game']['score']==40+m['reward']
   waiting=p.locator('#card [role="status"]')
   assert waiting.inner_text()=='Kom later terug voor een nieuwe vraag.'
   p.locator('#alley-back').click()
   p.evaluate('''async ([x,z])=>{
    const {createLocalTestProfiles}=await import('/ui/test-profiles.js');
    const {streetLesson}=await import('/lessons.js');
    const {saveRouteGame,loadRouteSave}=await import('/ui/mijn-stad.js');
    const {noteOtherCityQuestion}=await import('/city-find-alleys.js');
    const profile=createLocalTestProfiles(); profile.selectName('Stadstest');
    const save=loadRouteSave(profile.storage,streetLesson);
    for(let i=0;i<10;i++)noteOtherCityQuestion(save.game,'straat-'+i);
    saveRouteGame(profile.storage,streetLesson,save.completed,save.game,0,{x,z,yaw:Math.PI,pitch:-.03});
   }''',right['approach'])
   resume()
   p.keyboard.press('e')
   card=p.locator('#card')
   assert '25% batterij' in card.inner_text() and m['quiz']['prompt'] not in card.inner_text()
   p.locator('[data-alley-answer="0"]').click()
   assert state()['game']['score']==40+2*m['reward']
   assert not logs,logs
   assert not [item for item in responses if item[1]!=200],responses
   print(mode,width,'steeg betreden, iPhone opgepakt, verkeerde bestemming geweigerd, bezorgd; wachttijd en nieuwe vraag na 10 andere plekken',flush=True)
