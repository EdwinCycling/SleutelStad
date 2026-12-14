"""Play the locally saved farmhouse with actual browser controls."""
import argparse
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]/'dist'
parser=argparse.ArgumentParser()
parser.add_argument('--chromium',required=True)
parser.add_argument('--output',type=Path,required=True)
parser.add_argument('--only',choices=('canvas','webgl'),default='webgl')
c=parser.parse_args()
c.output.mkdir(parents=True,exist_ok=True)
URL='http://localhost:4132'
with sync_playwright() as pw:
 args=['--no-sandbox','--disable-dev-shm-usage']+(['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] if c.only=='webgl' else ['--disable-webgl'])
 b=pw.chromium.launch(executable_path=c.chromium,args=args)
 p=b.new_page(viewport={'width':960,'height':690},reduced_motion='reduce')
 logs=[]
 p.on('pageerror',lambda e:logs.append(str(e)))
 p.add_init_script('''let q=[],t=performance.now();Object.defineProperty(performance,'now',{value:()=>t});
 requestAnimationFrame=f=>{q.push(f);return q.length};window.advance=n=>{for(let i=0;i<n;i++){t+=50;let next=q;q=[];next.forEach(f=>f(t))}}''')
 def serve(route):
  f=(ROOT/urlparse(route.request.url).path.lstrip('/')).resolve()
  if not f.is_file() or not f.is_relative_to(ROOT):return route.fulfill(status=404,body='not found')
  route.fulfill(path=f)
 p.route(URL+'/**',serve)
 def wait_loaded():
  try:p.wait_for_function("""()=>document.querySelector('#part-count')?.textContent.match(/^12[0-9] geplaatst$/) || document.querySelector('#status')?.textContent.includes('kon niet laden')""",timeout=30000,polling=200)
  finally:print('Kavel geladen?',p.locator('#part-count').text_content(),p.locator('#status').text_content(),logs,flush=True)
  p.evaluate('advance(3)')
 def snap(label):
  p.screenshot(path=str(c.output/(label+'.jpg')),type='jpeg',quality=90,timeout=75000)
 def move(key,n):
  p.keyboard.down(key);p.evaluate('(n)=>advance(n)',n);p.keyboard.up(key)
 def pos():
  return [float(p.locator('#yard').get_attribute('data-walk-'+axis)) for axis in ['x','z']]
 def go(x=None,z=None):
  for axis,t,n,pkey in [(0,x,'a','d'),(1,z,'w','s')]:
   if t is None:continue
   start=pos()[axis];steps=round((t-start)/.125)
   if steps:move(pkey if steps>0 else n,abs(steps))
 def prompt():
  return p.locator('#walk-status').text_content()
 p.goto(URL+'/index.html#spelers',wait_until='networkidle')
 p.get_by_role('button',name='Open Boerderijproef').click()
 p.wait_for_url('**/steenwerf.html?from=city')
 print('Kavel geopend',flush=True)
 wait_loaded()
 assert p.locator('#yard').get_attribute('data-renderer')==('webgl2' if c.only=='webgl' else 'canvas'),p.locator('#yard').get_attribute('data-renderer')
 saved=p.locator('#part-count').text_content()
 assert p.locator('#parcel-name-input').input_value()=='De Kromme Weide'
 assert p.locator('#yard').get_attribute('data-animal-detail')==('5' if c.only=='webgl' else '0')
 p.locator('#panel-collapse').click()
 snap('Bouwplaats-overzicht')
 p.locator('#panel-collapse').click()
 p.get_by_role('button',name='Rondlopen',exact=True).click()
 p.evaluate('advance(4)')
 assert 'Weides' in prompt(),prompt()
 assert not p.get_by_role('button',name='Open deur · E',exact=True).is_visible()
 p.get_by_role('button',name='Dierenbeweging aanzetten').click()
 p.get_by_role('button',name='Wind en water aanzetten').click()
 assert p.get_by_role('button',name='Wind en water uitzetten').get_attribute('aria-pressed')=='true'
 snap('Vanaf-het-erfpad')
 move('ArrowRight',14)
 before=p.locator('#yard').screenshot()
 p.evaluate('advance(48)')
 after=p.locator('#yard').screenshot()
 assert before!=after,'animal motion must change the rendered farm even when system motion is reduced'
 snap('Dieren-in-de-weide');move('ArrowLeft',14)

 go(z=-1.5);go(x=-4.8)
 go(z=-4.2)
 assert 'Deur dicht' in prompt() and 'Woonhuis' not in prompt(),prompt()
 p.keyboard.press('e');p.evaluate('advance(12)')
 assert 'Deur open' in prompt(),prompt()
 go(z=-5.85)
 assert 'Woonhuis' in prompt(),(prompt(),pos())
 snap('In-het-woonhuis')
 go(z=-1.55);go(x=4.8);go(z=-4.2)
 print('Bij de schuur',pos(),prompt(),flush=True)
 assert 'Deur dicht' in prompt() and 'Schuur' not in prompt(),prompt()
 p.get_by_role('button',name='Open schuurdeur · E').click();p.evaluate('advance(12)')
 assert 'Deur open' in prompt(),prompt()
 go(z=-5.85)
 assert 'Schuur' in prompt(),(prompt(),pos())
 snap('In-de-schuur')
 go(z=-1.52);go(x=8.36)
 p.get_by_role('button',name='Ga zitten · E').click(timeout=10000)
 assert 'Je zit' in prompt(),(prompt(),pos())
 seatpos=pos();move('w',8)
 assert pos()==seatpos
 p.keyboard.press('e')
 assert 'Je zit' not in prompt(),prompt()
 p.keyboard.press('Escape')
 assert p.locator('#part-count').text_content()==saved
 p.locator('#placed-parts').select_option(label='Wegwijzer')
 p.locator('#remove').click()
 assert p.locator('#part-count').text_content()!=saved
 p.reload(wait_until='networkidle')
 p.wait_for_function("""(expected)=>parseInt(document.querySelector('#part-count')?.textContent)===parseInt(expected)-1""",arg=saved,timeout=60000,polling=200)
 # Re-opening through the start configuration does not rebuild or overwrite the save.
 p.goto(URL+'/index.html#spelers',wait_until='networkidle')
 p.get_by_role('button',name='Open Boerderijproef').click()
 p.wait_for_url('**/steenwerf.html?from=city')
 p.wait_for_function("""(expected)=>parseInt(document.querySelector('#part-count')?.textContent)===parseInt(expected)-1""",arg=saved,timeout=60000,polling=200)
 p.goto(URL+'/index.html#spelers',wait_until='networkidle')
 p.get_by_role('button',name='Noor',exact=True).click()
 p.goto(URL+'/steenwerf.html?from=city',wait_until='networkidle')
 assert p.locator('#part-count').text_content()=='0 geplaatst'
 assert p.locator('#parcel-name-input').input_value()!='De Kromme Weide'
 assert not logs,logs
 print(c.only,saved,'bewegende weide, omgevingsstand, beide deuren, zitten/opstaan en profielopslag geverifieerd.')
