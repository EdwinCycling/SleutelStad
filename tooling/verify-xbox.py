"""Verify gamepad/browser integration with a synthetic standard Xbox layout."""
from argparse import ArgumentParser
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[1]/'dist'
BASE='http://localhost:4132'
cli=ArgumentParser()
cli.add_argument('--chromium',required=True)
cli.add_argument('--output',type=Path,required=True)
options=cli.parse_args()
options.output.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=options.chromium,args=['--no-sandbox','--disable-dev-shm-usage','--disable-webgl','--no-proxy-server'])
 p=browser.new_page(viewport={'width':1366,'height':859})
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
  requestAnimationFrame=f=>{frames.push(f);return frames.length};
  window.advance=n=>{for(let i=0;i<n;i++){let q=frames;frames=[];tick+=50;q.forEach(f=>f(tick));}};
  const pad={index:0,id:'Xbox Wireless Controller (synthetic)',mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
  Object.defineProperty(navigator,'getGamepads',{value:()=>pad.connected?[pad]:[null]});
  window.pad=pad;window.tap=i=>{ pad.buttons[i]={pressed:true,value:1};advance(2);pad.buttons[i]={pressed:false,value:0};advance(2);};
 }''')
 p.goto(BASE+'/index.html',wait_until='networkidle')
 p.get_by_role('button',name='Pim',exact=True).click()
 p.get_by_role('button',name='Spelen',exact=True).click()
 expect(p.locator('#panel')).to_be_hidden()
 p.evaluate('advance(10)')
 expect(p.locator('#scan kbd')).to_have_text('R')
 p.evaluate('tap(2)')
 expect(p.locator('#scan kbd')).to_have_text('X')
 expect(p.locator('#radar')).to_be_visible()
 p.screenshot(path=str(options.output/'Sleutelstad-Xbox.jpg'),type='jpeg',quality=92)
 p.evaluate('tap(8)')
 expect(p.locator('#city-world-map')).to_be_visible()
 p.evaluate('tap(1)')
 expect(p.locator('#city-world-map')).to_be_hidden()
 p.evaluate('tap(9)')
 expect(p.get_by_role('heading',name='Even stilstaan.')).to_be_visible()
 p.evaluate('tap(9)')
 expect(p.locator('#panel')).to_be_hidden()
 p.evaluate('pad.axes[1]=-0.9; for(let i=0;i<80&&document.querySelector("#use").hidden;i++)advance(1);pad.axes[1]=0;advance(2)')
 expect(p.locator('#use')).to_be_visible()
 p.evaluate('tap(0)')
 expect(p.get_by_text('Welke plek ligt aan de rivier?',exact=True)).to_be_visible()
 p.evaluate('tap(1)')
 expect(p.locator('#panel')).to_be_hidden()
 p.keyboard.press('w')
 p.evaluate('advance(2)')
 expect(p.locator('#scan kbd')).to_have_text('R')
 p.evaluate('tap(2);pad.connected=false;advance(4)')
 expect(p.locator('#scan kbd')).to_have_text('R')
 assert not errors,errors
 print('Xbox: idle kept keyboard hints; X radar, Menu pause/resume, left stick walk, A question, keyboard and disconnect reset hints.')
 browser.close()
