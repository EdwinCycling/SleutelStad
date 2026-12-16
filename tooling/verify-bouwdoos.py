"""Looptest vanuit een bewaarde lokale speler in de winkelstraat. Geen schooldata."""
import argparse,time
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
cli=argparse.ArgumentParser()
cli.add_argument('--url',default='http://127.0.0.1:18776')
cli.add_argument('--chromium',default='/tmp/chromium')
cli.add_argument('--output',type=Path,required=True)
cli.add_argument('--video',action='store_true')
cli.add_argument('--final-models',action='store_true',help='Eis beide definitieve Astra-modellen.')
args=cli.parse_args();out=args.output;out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=args.chromium,headless=True,args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage','--no-zygote','--single-process'])
 options=dict(viewport={'width':1280,'height':800})
 if args.video:options['record_video_dir']=str(out);options['record_video_size']={'width':1280,'height':800}
 context=b.new_context(**options); zero=time.monotonic()
 def mark(label):print(label,round(time.monotonic()-zero,2),flush=True)
 p=context.new_page();errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
 p.goto(args.url+'/index.html',wait_until='domcontentloaded')
 seed="""async({x,z})=>{
  const {createLocalTestProfiles}=await import('/ui/test-profiles.js');
  const {saveRouteGame}=await import('/ui/mijn-stad.js');
  const {streetLesson}=await import('/lessons.js');
  const {initialState,STORAGE_KEY}=await import('/steenwerf-core.js');
  const p=createLocalTestProfiles(); p.selectName('Bouwdoos Proef');
  const w=initialState(); w.parcel.entryGateId='klaswijk.poort.eiken'; w.cityRewardDone=true;w.balance=20;
  p.storage.setItem(STORAGE_KEY,JSON.stringify(w));
  saveRouteGame(p.storage,streetLesson,new Set([streetLesson.questions[0].id]),{score:10,errors:0,step:1,open:false,done:false,keys:0,hit:true},0,{x,z,yaw:-Math.PI/2,pitch:0});
 }"""
 p.evaluate(seed,{'x':7,'z':-16.5});p.reload(wait_until='domcontentloaded')
 p.get_by_role('button',name='Ga verder',exact=True).click(timeout=50000)
 expect(p.locator('#use')).to_contain_text('Open De Bouwdoos',timeout=20000)
 expect(p.locator('#world')).to_have_attribute('data-fien-ready','true',timeout=30000)
 if args.final_models:
  expect(p.locator('#world')).to_have_attribute('data-erfpoort-ready','true',timeout=30000)
 if args.video:p.wait_for_timeout(650)
 p.screenshot(path=str(out/'Bouwdoos-winkel.jpg'),quality=92)
 mark("WINKEL")
 p.click('#use')
 shop=p.get_by_role('dialog',name='De Bouwdoos')
 expect(shop).to_be_visible(timeout=5000)
 shop.get_by_role('button',name='Hoe werkt het?').click()
 expect(p.locator('#shopkeeper-answer')).to_contain_text('2 stukken klinkerpad')
 shop.get_by_role('button',name='Wat kan ik kopen?').click()
 expect(p.locator('#shopkeeper-answer')).to_contain_text('20 dukaten')
 expect(p.locator('#shopkeeper-answer')).to_contain_text('plantenbak')
 shop.get_by_role('button',name='Waar is mijn erf?').click()
 expect(p.locator('#shopkeeper-answer')).to_contain_text('Erfpoort')
 p.screenshot(path=str(out/'Bouwdoos-advies.jpg'),quality=92)
 if args.video:p.wait_for_timeout(1000)
 shop.get_by_role('link',name='Naar mijn erf').click()
 mark("HEEN")
 trip=p.get_by_role('dialog',name='Op weg naar Mijn erf')
 expect(trip).to_be_visible()
 p.wait_for_url('**/steenwerf.html?from=city*',timeout=15000)
 expect(p.locator('#balance')).to_have_text('20 dukaten')
 expect(p.locator('#walk-hud')).to_be_visible(timeout=50000)
 if args.final_models:expect(p.locator('#yard')).to_have_attribute('data-erfpoort-ready','true',timeout=30000)
 expect(p.locator('#walk-erfpoort')).to_be_visible()
 # Step off the pad, look back through the gate, then return to the capsule.
 p.keyboard.down('w');p.wait_for_timeout(830);p.keyboard.up('w')
 p.mouse.move(260,300);p.mouse.down();p.mouse.move(784,300,steps=8);p.mouse.up()
 p.screenshot(path=str(out/'Bouwdoos-erf.jpg'),quality=92)
 mark("ERF")
 if args.video:p.wait_for_timeout(680)
 p.keyboard.press('Escape')
 expect(p.locator('#walk-enter')).to_be_visible(timeout=5000)
 p.locator('#walk-enter').click()
 expect(p.locator('#walk-erfpoort')).to_be_visible(timeout=5000)
 p.keyboard.press('e')
 mark("TERUG")
 expect(p.get_by_role('dialog',name='Terug naar de stad')).to_be_visible()
 p.wait_for_url('**/index.html?return=werf',timeout=15000)
 expect(p.locator('#use')).to_contain_text('Open De Bouwdoos',timeout=30000)
 assert not errors,errors
 if args.video:p.wait_for_timeout(1100)
 print('Winkeladvies, geld gelijk, heenanimatie, capsule voor de poort, E terug, zelfde winkel; geen browserfouten',flush=True)
 context.close(); b.close()
