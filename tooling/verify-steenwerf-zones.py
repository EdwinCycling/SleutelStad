"""Browser acceptance for opening, walking and building in the new yard zones."""
import argparse
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]/'dist'
parser=argparse.ArgumentParser()
parser.add_argument('--chromium',required=True)
parser.add_argument('--output',type=Path,required=True)
parser.add_argument('--canvas',action='store_true')
args=parser.parse_args()
args.output.mkdir(parents=True,exist_ok=True)
URL='http://localhost:4132'
with sync_playwright() as pw:
 flags=['--no-sandbox','--disable-dev-shm-usage']+(['--disable-webgl'] if args.canvas else ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 b=pw.chromium.launch(executable_path=args.chromium,args=flags)
 p=b.new_page(viewport={'width':960,'height':660},reduced_motion='reduce')
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.add_init_script('''let q=[],t=performance.now();Object.defineProperty(performance,'now',{value:()=>t});
 requestAnimationFrame=f=>{q.push(f);return q.length};window.advance=n=>{for(let i=0;i<n;i++){t+=50;let next=q;q=[];next.forEach(f=>f(t))}}''')
 def serve(route):
  f=(ROOT/urlparse(route.request.url).path.lstrip('/')).resolve()
  if not f.is_file() or not f.is_relative_to(ROOT):return route.fulfill(status=404,body='not found')
  route.fulfill(path=f)
 p.route(URL+'/**',serve)
 def wait_count(n):
  p.wait_for_function("(n)=>document.querySelector('#part-count')?.textContent===n+' geplaatst'",arg=n,polling=200,timeout=30000)
 def snapshot():
  return p.evaluate("""async()=>{const {createLocalTestProfiles}=await import('/ui/test-profiles.js');return JSON.parse(createLocalTestProfiles().storage.getItem('sleutelstad:steenwerf:v1'))}""")
 def move(key,n):
  p.keyboard.down(key);p.evaluate('(n)=>advance(n)',n);p.keyboard.up(key)
 def pos():
  return [float(p.locator('#yard').get_attribute('data-walk-'+axis)) for axis in ['x','z']]
 def go(x=None,z=None):
  for axis,t,n,pkey in [(0,x,'a','d'),(1,z,'w','s')]:
   if t is None:continue
   start=pos()[axis];steps=round((t-start)/.125)
   if steps:move(pkey if steps>0 else n,abs(steps))
 def snap(label):
  p.screenshot(path=str(args.output/(label+'.jpg')),type='jpeg',quality=91,timeout=75000)
 p.goto(URL+'/index.html#spelers',wait_until='networkidle')
 p.get_by_role('button',name='Open Boerderijproef').click()
 wait_count(122)
 baseline=snapshot()
 p.get_by_role('button',name='Open twee bouwvakken').click()
 grown=snapshot()
 assert grown['pieces']==baseline['pieces'] and grown['stock']==baseline['stock'] and grown['balance']==baseline['balance']
 assert grown['parcel']['zones']=='erfpaden-1'
 p.get_by_role('button',name='Oostweide',exact=True).click()
 assert p.get_by_role('button',name='Oostweide',exact=True).get_attribute('aria-pressed')=='true'
 part=p.locator('#store .ss-part-card').filter(has_text='Houten vloer').first
 part.get_by_role('button',name='Kies om te plaatsen').click()
 p.locator('#panel-collapse').click()
 p.evaluate('advance(2)')
 # The turn controls must work independently of the collapsed inventory.
 dock=p.get_by_role('region',name='Bouwknoppen')
 assert dock.get_by_role('button',name='Draai naar rechts').is_visible()
 assert '°' not in dock.inner_text()
 dock.get_by_role('button',name='Draai naar links').click()
 dock.get_by_role('button',name='Draai naar rechts').click()
 dock.get_by_role('button',name='Draai naar rechts').click()
 assert snapshot()==grown,'Turning a preview must not save or consume stock'
 # Pick an empty grass cell beside the path using ordinary mouse input.
 for x,y in [(405,402),(472,450),(485,380),(560,450),(375,435)]:
  p.mouse.move(x,y);p.mouse.click(x,y)
  p.evaluate('advance(2)')
  if len(snapshot()['pieces'])==123:break
 placed=snapshot()
 assert len(placed['pieces'])==123 and placed['pieces'][:122]==baseline['pieces'],(len(placed['pieces']),p.locator('#status').text_content())
 assert placed['pieces'][-1]['ix']>=11,placed['pieces'][-1]
 assert placed['pieces'][-1]['turn']==1,placed['pieces'][-1]
 assert p.locator('#build-outline[data-kind="selected"]').is_visible()
 dock.get_by_role('button',name='Klaar').click();p.evaluate('advance(2)')
 assert not p.locator('#build-outline').is_visible()
 p.mouse.move(x,y);p.evaluate('advance(3)')
 assert p.locator('#build-outline[data-kind="hover"]').is_visible()
 p.mouse.click(x,y);p.evaluate('advance(2)')
 assert p.locator('#build-outline[data-kind="selected"]').is_visible()
 assert dock.get_by_text('Houten vloer',exact=True).is_visible()
 assert snapshot()==placed
 assert placed['stock']['vloer-vlonder']==baseline['stock']['vloer-vlonder']-1
 p.evaluate('advance(2)');snap('Sleutelstad-bouwen-in-Oostweide')
 p.locator('#panel-collapse').click()
 p.reload(wait_until='networkidle');wait_count(123)
 assert snapshot()==placed
 p.get_by_role('button',name='Rondlopen',exact=True).click();p.evaluate('advance(2)')
 go(z=-2.38);go(x=14.75)
 assert p.locator('#yard').get_attribute('data-walk-zone')=='oostweide',pos()
 p.evaluate('advance(2)');snap('Sleutelstad-over-het-erfpad')
 go(x=.0);go(z=-15.3)
 assert p.locator('#yard').get_attribute('data-walk-zone')=='noorderhof',pos()
 p.keyboard.press('Escape')
 p.goto(URL+'/index.html#spelers',wait_until='networkidle')
 p.get_by_role('button',name='Noor',exact=True).click()
 p.goto(URL+'/steenwerf.html?from=city',wait_until='networkidle');wait_count(0)
 assert snapshot()['parcel'].get('zones') is None
 assert not p.get_by_role('button',name='Open twee bouwvakken').is_visible()
 # A normal player buys two panels, sees an invalid duplicate, then joins them.
 fence=p.locator('#store .ss-part-card').filter(has_text='Laag gaashek').first
 for _ in range(2):fence.get_by_role('button',name='Koop · 4').click()
 def plot(x,z,y=0):
  return p.evaluate("""async ([x,z,y])=>{
    const T=await import('/vendor/three.module.min.js');
    const r=document.querySelector('#yard').getBoundingClientRect();
    const c=new T.PerspectiveCamera(43,r.width/r.height,.1,600);
    c.position.set(0,20*Math.sin(.48),-20*Math.cos(.48));
    c.lookAt(0,1.4,0);c.updateMatrixWorld(true);
    const v=new T.Vector3(x,y,z).project(c);
    return [r.left+(v.x+1)*r.width/2,r.top+(1-v.y)*r.height/2];
  }""",[x,z,y])
 a=plot(0,0);adjacent=plot(1.2,0)
 fence.get_by_role('button',name='Kies om te plaatsen').click()
 p.mouse.click(*a);wait_count(1)
 fence.get_by_role('button',name='Kies om te plaatsen').click()
 p.locator('#panel-collapse').click()
 p.mouse.move(*a)
 p.wait_for_function("document.querySelector('#build-feedback').textContent.includes('Past niet')")
 full=snapshot()
 p.mouse.click(*a)
 assert snapshot()==full
 p.mouse.move(*adjacent)
 p.wait_for_function("document.querySelector('#build-feedback').textContent.includes('Past hier')")
 p.evaluate('advance(2)');snap('Sleutelstad-draai-voor-plaatsen')
 p.mouse.click(*adjacent);wait_count(2)
 assert [i['ix'] for i in snapshot()['pieces']]==[0,1]
 p.evaluate('advance(2)');snap('Sleutelstad-hekjes-aangesloten')
 p.locator('#panel-collapse').click()
 p.locator('#undo').click();wait_count(1)
 assert snapshot()['stock']['erf-gaashek-laag']==1
 assert not errors,errors
 print('Twee naden lopend over, tegel in Oostweide geplaatst en herladen, oude onderdelen exact behouden, Noor start leeg; draaien, kiezen, passende en botsende hekken en undo getest.')
