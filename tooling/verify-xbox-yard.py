"""Exercise construction and walking with synthetic Xbox input in real Chromium."""
from argparse import ArgumentParser
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright,expect

ROOT=Path(__file__).resolve().parents[1]/'dist'
BASE='http://localhost:4132'
cli=ArgumentParser()
cli.add_argument('--chromium',required=True)
cli.add_argument('--output',type=Path,required=True)
options=cli.parse_args()
options.output.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=options.chromium,args=['--no-sandbox','--disable-dev-shm-usage','--disable-webgl','--no-proxy-server'])
 p=browser.new_page(viewport={'width':1150,'height':785},reduced_motion='reduce')
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 def resolve(route):
  path=(ROOT/urlparse(route.request.url).path.lstrip('/')).resolve()
  if not path.is_relative_to(ROOT) or not path.is_file():
   return route.fulfill(status=404,body='not found')
  route.fulfill(path=path)
 p.route(BASE+'/**',resolve)
 p.add_init_script('''{
  let frames=[];let tick=performance.now();
  Object.defineProperty(performance,'now',{value:()=>tick});
  requestAnimationFrame=f=>{frames.push(f);return frames.length};
  window.advance=n=>{for(let i=0;i<n;i++){let q=frames;frames=[];tick+=50;q.forEach(f=>f(tick));}};
  const pad={index:0,id:'Xbox Wireless Controller (synthetic)',mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
  Object.defineProperty(navigator,'getGamepads',{value:()=>pad.connected?[pad]:[null]});
  window.pad=pad;window.tap=i=>{ pad.buttons[i]={pressed:true,value:1};advance(2);pad.buttons[i]={pressed:false,value:0};advance(2);};
 }''')
 def tap(i):p.evaluate('(i)=>tap(i)',i)
 def stick_axis(axis,force,steps):
  p.evaluate('([a,v,n])=>{pad.axes[a]=v;advance(n);pad.axes[a]=0;advance(2)}',[axis,force,steps])
 def snap(file):p.screenshot(path=str(options.output/file),type='jpeg',quality=90)
 p.goto(BASE+'/index.html#spelers',wait_until='networkidle')
 p.get_by_role('button',name='Pim',exact=True).click()
 p.goto(BASE+'/steenwerf.html?from=city',wait_until='networkidle')
 floor=p.locator('[data-yard-part="kb-vloer"]')
 expect(floor).to_be_attached()
 p.evaluate('advance(2)')
 expect(p.locator('#yard-guide')).to_contain_text('Klik')
 # Begin in a known store row, navigate with the real D-pad path, and buy by A.
 floor.get_by_role('button',name='Koop · 3',exact=True).focus()
 tap(12)
 assert p.evaluate('document.activeElement.textContent')!='Koop · 3'
 tap(13)
 assert p.evaluate('document.activeElement.textContent')=='Koop · 3'
 tap(0)
 expect(floor.locator('.ss-part-count')).to_have_text('1 op voorraad · 0 geplaatst')
 expect(floor.get_by_role('button',name='Kies om te plaatsen · 1')).to_be_focused()
 tap(0)
 expect(p.locator('#build-name')).to_have_text('Korenbloemvloer')
 expect(p.locator('#yard-pad-cursor')).to_be_visible()
 initial_cursor=p.locator('#yard-pad-cursor').get_attribute('style')
 stick_axis(0,.6,3)
 assert p.locator('#yard-pad-cursor').get_attribute('style')!=initial_cursor
 tap(5)
 expect(p.locator('#status')).to_have_text('Je onderdeel is gedraaid.')
 expect(p.locator('#build-feedback')).to_have_text('Past hier. Druk op A om neer te zetten.')
 snap('Xbox-bouwen.jpg')
 tap(0)
 expect(p.locator('#part-count')).to_have_text('1 geplaatst')
 expect(floor.locator('.ss-part-count')).to_have_text('0 op voorraad · 1 geplaatst')
 tap(2)
 expect(p.locator('#part-count')).to_have_text('0 geplaatst')
 expect(floor.locator('.ss-part-count')).to_have_text('1 op voorraad · 0 geplaatst')
 p.goto(BASE+'/index.html#spelers',wait_until='networkidle')
 p.get_by_role('button',name='Open Boerderijproef').click()
 p.wait_for_url('**/steenwerf.html?from=city')
 expect(p.locator('#walk-enter')).to_be_enabled(timeout=40000)
 tap(9)
 expect(p.locator('#walk-hud')).to_be_visible()
 expect(p.locator('#walk-status')).to_contain_text('linker stick: lopen')
 expect(p.locator('#walk-exit')).to_have_text('Terug naar bouwen · B')
 def pos(a): return float(p.locator('#yard').get_attribute('data-walk-'+a))
 def go(a,target):
  here=pos(a)
  stick_axis(0 if a=='x' else 1,1 if target>here else -1,round(abs(target-here)/.125))
 go('z',-1.5);go('x',-4.8);go('z',-4.2)
 expect(p.locator('#walk-door')).to_have_text('Open voordeur · A')
 tap(0);p.evaluate('advance(12)')
 expect(p.locator('#walk-status')).to_contain_text('Deur open')
 go('z',-5.8)
 expect(p.locator('#walk-status')).to_contain_text('Woonhuis')
 snap('Xbox-rondlopen.jpg')
 tap(1)
 expect(p.locator('#walk-hud')).to_be_hidden()
 p.evaluate('pad.connected=false;advance(2)')
 expect(p.locator('#yard-guide')).to_contain_text('Klik')
 assert not errors,errors
 print('Xbox-bouwplaats: D-pad winkel, A kopen, cursor, RB draaien, A plaatsen, X undo, Menu rondlopen, A deur, B terug en loskoppelen werken.')
 browser.close()
