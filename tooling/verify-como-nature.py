"""Verify reflective water, animated mallards and matched WebGL viewpoints in Como."""
import math
import base64
import sys
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright,expect

root=Path(__file__).resolve().parents[1]/'dist'
origin='http://localhost:4132'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=sys.argv[1],args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':1220,'height':815})
 errors=[]
 page.on('pageerror',lambda e: errors.append(str(e)))
 page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' and 'WebGLProgram' in msg.text else None)
 def static(route):
  f=(root/urlparse(route.request.url).path.lstrip('/')).resolve()
  if urlparse(route.request.url).path=='/verify-shots':return route.fulfill(content_type='text/html',body='<html></html>')
  if not f.is_file() or not f.is_relative_to(root):return route.fulfill(status=404,body='not found')
  if f.name=='game.js':
   # Probe the browser scene without shipping diagnostics in the game bundle.
   return route.fulfill(content_type='application/javascript',body=f.read_text()+'\nwindow.testWorld=w;')
  route.fulfill(path=f)
 page.route(origin+'/**',static)
 page.add_init_script("""let jobs=[],t=0,held=false;
 const nativeRAF=requestAnimationFrame.bind(window),nativeNow=performance.now.bind(performance);
 Object.defineProperty(performance,'now',{value:()=>held?t:nativeNow()});
 window.requestAnimationFrame=f=>held?jobs.push(f):nativeRAF(f);
 window.hold=(ms)=>{t=ms;held=true;};
 window.tick=n=>{for(let i=0;i<n;i++){let q=jobs;jobs=[];t+=50;q.forEach(f=>f(t));}};
 """)
 url=origin+'/index.html?testpersonen=1'
 page.goto(url,wait_until='networkidle')
 output=Path(sys.argv[2]);output.mkdir(exist_ok=True)
 def shot(name,x,z,yaw,pitch,ticks=4):
  page.goto(origin+'/verify-shots')
  page.evaluate("""async ({x,z,yaw,pitch})=>{
   const {createLocalTestProfiles}=await import('/ui/test-profiles.js');
   const {streetLesson}=await import('/lessons.js');
   const {saveRouteGame}=await import('/ui/mijn-stad.js');
   const p=createLocalTestProfiles();p.selectName('Como Beeldproef');
   saveRouteGame(p.storage,streetLesson,new Set(streetLesson.questions.map(q=>q.id)),
    {score:40,errors:0,step:streetLesson.questions.length,open:true,done:true,keys:2,hit:true},0,{x,z,yaw,pitch});
  }""",dict(x=x,z=z,yaw=yaw,pitch=pitch))
  page.goto(url,wait_until='networkidle')
  page.get_by_role('button',name='Ga verder',exact=True).click()
  expect(page.locator('#panel')).to_be_hidden()
  assert page.locator('#world').get_attribute('data-renderer')=='webgl'
  print('WebGL scene ready:',name,flush=True)
  page.wait_for_function("""()=>{let ducks=0,plants=0;testWorld.scene.traverse(o=>{
   if(o.userData.mallard)ducks++;
   if(o.userData.comoShoreAsset)plants++;
  });return ducks===3&&plants>=7;}""",polling=150,timeout=14000)
  print('All three mallards and the detail plants loaded.',flush=True)
  page.evaluate('n=>hold((n-3)*50)',ticks)
  page.wait_for_timeout(120)
  page.evaluate('tick(3)')
  print('Rendered:',name,flush=True)
  probe="""()=>{const r={ducks:{},lake:false};testWorld.scene.traverse(o=>{
   if(o.userData.mallard)r.ducks[o.userData.mallard]=o.position.toArray();
   if(o.userData.reflectiveLake)r.lake=o.visible&&o.material.uniforms.reflection.value.isTexture;
  });return r;}"""
  at=page.evaluate(probe)
  assert at['lake'] and set(at['ducks'])=={'eend','jong','woerd'},at
  with_image=page.context.new_cdp_session(page)
  jpg=with_image.send('Page.captureScreenshot',{'format':'jpeg','quality':90,'captureBeyondViewport':False})
  (output/name).write_bytes(base64.b64decode(jpg['data']))
  with_image.detach()
  page.evaluate('n=>{hold(n*50+850);tick(1);}',ticks)
  after=page.evaluate(probe)
  assert all(at['ducks'][d]!=after['ducks'][d] for d in at['ducks']),after
 phase=sys.argv[3] if len(sys.argv)>3 else "detail"
 shot('Como-kade-'+phase+'.jpg',-10.0,61.65,math.pi+.27,-.075,108)
 shot('Como-waterkant-'+phase+'.jpg',1.8,60.1,math.pi-.31,-.085,108)
 assert not errors,errors
 b.close()
