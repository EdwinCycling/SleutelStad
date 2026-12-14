"""Verify the short pursuit and the two types of houses in Chromium."""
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


   def save_at(x,z,yaw=0,keys=2,continue_progress=False,hit=True,pitch=-.03):
    p.evaluate("""async ([x,z,yaw,keys,keep,hit,pitch])=>{
     const p=(await import('/ui/test-profiles.js')).createLocalTestProfiles(); p.selectName('Stadstest');
     const {streetLesson}=await import('/lessons.js');const {saveRouteGame,loadRouteSave}=await import('/ui/mijn-stad.js');
     const prev=loadRouteSave(p.storage,streetLesson);
     saveRouteGame(p.storage,streetLesson,new Set(streetLesson.questions.map(q=>q.id)),
       keep?prev.game:{score:40,errors:0,step:streetLesson.questions.length,open:true,done:true,keys,hit},0,{x,z,yaw,pitch});
    }""",[x,z,yaw,keys,continue_progress,hit,pitch])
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
   import json,math
   def thief():
    return next(f for f in json.loads(p.locator('#world').get_attribute('data-npc-proef')) if f['id']=='dief')
   save_at(.68,-6.45,hit=False)
   resume()
   first=thief()
   assert first['phase']=='pursue',first
   save_image('Korte-achtervolging')
   p.keyboard.down('s');p.evaluate('advanceWalk(30)');p.keyboard.up('s')
   after=thief()
   assert after['phase'] in ('return','patrol') and not after['overlap'],after
   assert abs(after['y']-after['ground'])<.00001
   assert state()['game']['score']==40,state()
   p.evaluate('advanceWalk(55)')
   assert thief()['phase']=='patrol',thief()
   viewpoints=p.evaluate("""async()=>{
    const {canalChunk,canalCanWalk}=await import('/canal-layout.js');
    function view(index,row){
     const chunk=canalChunk(index);
     const houses=chunk.parcels.filter(h=>row?h.street==='woonstraat':!h.street&&h.facing===1);
     if(!houses.length)return;
     const h=houses[Math.floor(houses.length/2)];
     const candidates=[];
     for(let dx=-9;dx<=9;dx+=.3)for(let dz=3.1;dz<=15;dz+=.3){
      const x=h.x+dx,z=h.z+dz;
      if(!canalCanWalk(x,z)||chunk.parcels.some(q=>Math.abs(x-q.x)<1.9&&Math.abs(z-q.z)<2.05))continue;
      if(chunk.parcels.some(q=>!houses.includes(q)&&[.2,.35,.5,.65,.8].some(t=>
       Math.abs(x-t*dx-q.x)<1.55&&Math.abs(z-t*dz-q.z)<1.7)))continue;
      candidates.push([x,z,Math.abs(Math.hypot(dx,dz)-(row?10.4:7.6))+.22*Math.abs(dx)]);
     }
     candidates.sort((a,b)=>a[2]-b[2]);
     const [p]=candidates;
     return p?{x:p[0],z:p[1],yaw:Math.atan2(p[0]-h.x,p[1]-h.z)}:null;
    }
    function gardenView(index){
     const chunk=canalChunk(index);
     const garden=chunk.gardens.filter(g=>g.kind==='buurttuin').sort((a,b)=>a.x-b.x).at(-1);
     if(!garden)return null;
     const h={x:garden.x-.65,z:garden.z};
     const candidates=[];
     for(let dx=-6;dx<=6;dx+=.2)for(let dz=2.3;dz<=11;dz+=.2){
      const x=h.x+dx,z=h.z+dz;
      if(!canalCanWalk(x,z)||chunk.parcels.some(q=>Math.abs(x-q.x)<1.9&&Math.abs(z-q.z)<2.05))continue;
      if(chunk.parcels.some(q=>[.15,.35,.55,.72].some(t=>
       Math.abs(x-t*dx-q.x)<1.48&&Math.abs(z-t*dz-q.z)<1.55)))continue;
      candidates.push([x,z,Math.abs(Math.hypot(dx,dz)-5.8)+.22*Math.abs(dx-1.6)]);
     }
     candidates.sort((a,b)=>a[2]-b[2]);
     const [p]=candidates;
     return p?{x:p[0],z:p[1],yaw:Math.atan2(p[0]-h.x,p[1]-h.z)}:null;
    }
    return [view(2,false),view(4,true)||Array.from({length:10},(_,i)=>view(i+3,true)).find(Boolean), gardenView(3),gardenView(7)];
   }""")
   for screenshot,v in zip(['Grachtengevels','Rijtjeshuizen','Dorpsgroen','Dorpsstraat'],viewpoints):
    assert v,viewpoints
    p.goto(START+'/index.html?testpersonen=1',wait_until='networkidle')
    save_at(v['x'],v['z'],v['yaw'],pitch=-.04 if screenshot.startswith('Dorps') else .33)
    resume()
    p.evaluate("dispatchEvent(new PageTransitionEvent('pagehide'))")
    pos=state()['position']
    assert pos and abs(pos['x']-v['x'])<.1 and abs(pos['z']-v['z'])<.1, (v,pos)
    assert 'Lindengracht' in p.locator('#objective').inner_text() or pos['x'] < -70,pos
    p.wait_for_timeout(500)
    save_image(screenshot)
    if screenshot=='Dorpsgroen':
     p.keyboard.down('d');p.evaluate('advanceWalk(13)');p.keyboard.up('d')
     p.evaluate("dispatchEvent(new PageTransitionEvent('pagehide'))")
     moved=state()['position']
     assert moved and math.hypot(moved['x']-v['x'],moved['z']-v['z'])>.35,(v,moved)
     assert state()['game']['score']==40
   assert not logs,logs
   assert not [item for item in responses if item[1]!=200],responses
   print(mode,width,'korte achtervolging, ontsnappen, terug naar patrouille en beide gevelsets',flush=True)
