"""Verify the local-only start-screen switch in Chromium, without a real profile."""
from pathlib import Path
from argparse import ArgumentParser
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

args=ArgumentParser()
args.add_argument('--chromium',required=True)
options=args.parse_args()
root=Path(__file__).resolve().parents[1]/'dist'
local='http://127.0.0.1:4142'
deployed='https://sleutelstad-test.invalid'
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=options.chromium,args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
 page=browser.new_page(viewport={'width':1050,'height':660})
 page.add_init_script('''let frames=[];let tick=performance.now();window.requestAnimationFrame=f=>{frames.push(f);return frames.length}; window.advance=n=>{for(let i=0;i<n;i++){let q=frames;frames=[];tick+=50;q.forEach(f=>f(tick));}};''')
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 def route(r):
  p=(root/urlparse(r.request.url).path.lstrip('/')).resolve()
  if not p.is_relative_to(root) or not p.is_file():return r.fulfill(status=404,body='not found')
  r.fulfill(path=p)
 page.route(local+'/**',route)
 page.route(deployed+'/**',route)
 page.goto(local+'/index.html',wait_until='networkidle')
 page.get_by_role('textbox',name='Andere testnaam').fill('Poortproef')
 page.get_by_role('button',name='Kies naam').click()
 switch=page.get_by_role('checkbox',name='Wijkpoorten automatisch openen',exact=False)
 assert not switch.is_checked()
 def go(k,n):
  page.keyboard.down(k);page.evaluate('(n)=>advance(n)',n);page.keyboard.up(k)
 def start():
  page.locator('#start').click()
 def advance_to_gate():
  go('d',44);go('w',119)
 start();advance_to_gate();go('w',71)
 assert 'BIBLIOTHEEKSTRAAT' in page.locator('#routeTag').inner_text()
 assert 'Open de wijkpoort' in page.locator('#use').inner_text()
 page.reload(wait_until='networkidle')
 switch.check()
 pos_read="""async()=>{const {streetLesson}=await import('/lessons.js');const {loadRouteSave}=await import('/ui/mijn-stad.js');const p=(await import('/ui/test-profiles.js')).createLocalTestProfiles();return loadRouteSave(p.storage,streetLesson)}"""
 before_gate=page.evaluate(pos_read)['position']
 assert before_gate['z']>=-18.72,before_gate
 start();page.evaluate('advance(4)')
 go('w',round((before_gate['z']+35.47-.055*3.65)/.1825))
 assert 'TRAMREMISE' in page.locator('#routeTag').inner_text()
 go('a',108);assert 'LINDENGRACHT' in page.locator('#routeTag').inner_text()
 assert page.locator('#keys').inner_text()=='0'
 persisted=page.evaluate('''async()=>{const {streetLesson}=await import('/lessons.js');const {loadRouteSave}=await import('/ui/mijn-stad.js');const p=(await import('/ui/test-profiles.js')).createLocalTestProfiles();return (loadRouteSave(p.storage,streetLesson).game?.open===true)}''')
 assert persisted is False
 page.reload(wait_until='networkidle')
 assert page.evaluate(pos_read)['position']['z']>=-18.72
 assert switch.is_checked()
 switch.uncheck()
 start();go('w',71)
 assert 'BIBLIOTHEEKSTRAAT' in page.locator('#routeTag').inner_text()
 assert 'Open de wijkpoort' in page.locator('#use').inner_text()
 page.goto(deployed+'/index.html',wait_until='networkidle')
 page.evaluate("sessionStorage.setItem('sleutelstad:preview:wijkpoorten','1')")
 page.reload(wait_until='networkidle')
 assert switch.count()==0
 start();advance_to_gate();go('w',71)
 assert 'BIBLIOTHEEKSTRAAT' in page.locator('#routeTag').inner_text()
 assert not errors,errors
 print('Chromium: uit → poort dicht; aan → zonder sleutel naar gracht, herladen veilig vóór de poort; uit → dicht; publieke host → geen instelling.')
 browser.close()
