"""Browser regression test for the personal build-yard gate picker."""
import argparse
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[1]/'dist'
parser=argparse.ArgumentParser();parser.add_argument('--chromium',required=True);parser.add_argument('--output',type=Path,required=True)
opts=parser.parse_args();OUT=opts.output;OUT.mkdir(parents=True,exist_ok=True)
URL='http://localhost:4132'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=opts.chromium,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':1366,'height':900})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 def serve(r):
  f=(ROOT/urlparse(r.request.url).path.lstrip('/')).resolve()
  r.fulfill(path=f) if f.is_file() and f.is_relative_to(ROOT) else r.fulfill(status=404,body='not found')
 p.route(URL+'/**',serve)
 def select(n):
  p.evaluate("""async n=>{const {createLocalTestProfiles}=await import('/ui/test-profiles.js');createLocalTestProfiles().selectName(n)}""",n)
  p.goto(URL+'/steenwerf.html?from=city',wait_until='domcontentloaded')
 def wallet():
  return p.evaluate("""async()=>{const {createLocalTestProfiles}=await import('/ui/test-profiles.js');return JSON.parse(createLocalTestProfiles().storage.getItem('sleutelstad:steenwerf:v1'))}""")
 def setbalance(n):
  p.evaluate("""async n=>{const {createLocalTestProfiles}=await import('/ui/test-profiles.js');const s=createLocalTestProfiles().storage,k='sleutelstad:steenwerf:v1',w=JSON.parse(s.getItem(k));w.balance=n;s.setItem(k,JSON.stringify(w))}""",n)
 def choose(name):p.get_by_role('button',name=name,exact=True).click()
 def change():p.locator('#gate-change').click()
 def gsubmit():return p.locator('[data-gate-submit]')
 def saved(name,amount):
  expect(p.locator('#gate-picker')).not_to_be_visible(timeout=20000)
  w=wallet();assert w['parcel']['entryGateId'].endswith('.'+name) and w['balance']==amount,w
 p.goto(URL+'/index.html#spelers',wait_until='domcontentloaded')
 select('Poortproef Een')
 d=p.get_by_role('dialog');expect(d).to_be_visible(timeout=25000)
 assert p.locator('.gate-cards button').count()==14
 assert 'dukaten' not in d.inner_text().lower()
 before=wallet();choose('Klimop')
 p.screenshot(path=str(OUT/'Poortkeuze.jpg'),type='jpeg',quality=78)
 gsubmit().click();saved('klimop',before['balance'])
 expect(p.locator('#yard')).to_have_attribute('data-renderer','webgl2',timeout=20000)
 p.screenshot(path=str(OUT/'Klimop-op-de-bouwplaats.jpg'),type='jpeg',quality=82)
 p.get_by_role('button',name='Rondlopen',exact=True).click()
 p.keyboard.down('w')
 try:p.wait_for_function("Number(document.querySelector('#yard').dataset.walkZ)>-11.8 && Number(document.querySelector('#yard').dataset.walkZ)<0",timeout=6000)
 finally:p.keyboard.up('w')
 p.keyboard.press('Escape')
 p.reload();expect(p.locator('#gate-picker')).not_to_be_visible();expect(p.locator('#gate-change')).to_be_visible(timeout=20000)
 assert wallet()['parcel']['entryGateId'].endswith('.klimop')
 change();choose('Klimop');expect(gsubmit()).to_have_text('Poort behouden');gsubmit().click();saved('klimop',before['balance'])
 change();choose('Glas');expect(gsubmit()).to_have_text('Wissel voor 25 dukaten');p.get_by_role('button',name='Annuleren').click();saved('klimop',before['balance'])
 change();choose('Glas');p.evaluate("""()=>{const b=document.querySelector('[data-gate-submit]');b.click();b.click()}""");saved('glas',before['balance']-25)
 setbalance(3);p.reload();expect(p.locator('#gate-change')).to_be_visible(timeout=20000)
 change();choose('Kasteel');expect(gsubmit()).to_be_disabled();p.get_by_role('button',name='Annuleren').click();saved('glas',3)
 select('Poortproef Twee');expect(d).to_be_visible(timeout=25000)
 b2=wallet()['balance'];p.route('**/klaswijk.poort.kasteel.glb',lambda r:r.fulfill(status=500,body='proef'))
 choose('Kasteel');gsubmit().click();expect(d.get_by_role('status')).to_contain_text('kon niet laden',timeout=15000)
 assert wallet()['balance']==b2 and 'entryGateId' not in wallet()['parcel']
 p.unroute('**/klaswijk.poort.kasteel.glb')
 gsubmit().click();saved('kasteel',b2)
 select('Poortproef Een');expect(p.locator('#gate-change')).to_be_visible(timeout=20000);saved('glas',3)
 assert not errors,errors
 print('Browser geslaagd: 14 opties, gratis, twee spelers, herladen, annuleren, dubbele klik, te weinig saldo en modelfout.')
 b.close()
