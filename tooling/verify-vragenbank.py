"""Prove the bank and per-pupil selection through actual school screens."""
import os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
base=os.environ.get('SLEUTELSTAD_TEST_BASE','http://127.0.0.1:18770/school/')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=sys.argv[1],args=['--no-sandbox','--disable-dev-shm-usage','--no-proxy-server'])
 def login(name,width=1350):
  page=b.new_page(viewport={'width':width,'height':920})
  page.goto(base+'inloggen.html')
  page.get_by_label('Schoolcode').fill('VLIEGER')
  page.get_by_label('Je naam',exact=True).fill(name)
  page.get_by_role('button',name='Verder',exact=True).click()
  expect(page.get_by_role('heading',name=f'Hoi, {name}.').or_(page.get_by_role('heading',name=f'Hoi, {name}!'))).to_be_visible(timeout=20000)
  return page
 t=login('Juf Mara')
 t.get_by_role('button',name='Vragenbank',exact=True).click()
 if t.get_by_role('button',name='Vul standaardbank aan tot 1.000').count():
  t.get_by_role('button',name='Vul standaardbank aan tot 1.000').click()
  expect(t.get_by_role('heading',name='Vragenbank 1.000')).to_be_visible(timeout=20000)
 expect(t.locator('#results tr:has(th)')).to_have_count(30)
 t.get_by_role('button',name='Volgende',exact=True).click()
 expect(t.locator('#count')).to_contain_text('31–60 van 1.000')
 t.locator('#subject-filter').select_option('Algemene kennis')
 t.locator('#depth-filter').select_option('reason')
 expect(t.locator('#results tr:has(th)').first).to_be_visible()
 assert 'Redeneren' in t.locator('#results tr:has(th)').first.inner_text()
 t.screenshot(path=str(out/'Sleutelstad-vragenbank.jpg'),type='jpeg',quality=90)
 t.get_by_role('button',name='Lessen',exact=True).click()
 t.get_by_role('button',name='Nieuwe les voorbereiden').click()
 t.get_by_label('Lesnaam').fill('Wisselende tafels en sommen')
 t.get_by_role('button',name='Volgende: vragen kiezen').click()
 t.get_by_text('Meer filters',exact=True).click()
 t.locator('#lesson-subject').select_option('Rekenen')
 t.locator('#lesson-type').select_option('number')
 # The first several variable exercises belong to the same pool.
 numbers=t.locator('.lesson-question:not([hidden])')
 choices=[]
 for row in numbers.all():
  if 'wisselende getallen' in row.inner_text():
   row.locator('input').check()
   choices.append(row.locator('input').get_attribute('value'))
   if len(choices)==8:break
 assert len(choices)==8
 t.locator('input[name=draw]').check()
 t.get_by_label('Vragen per leerling').fill('1')
 t.get_by_role('button',name='Open de les').click()
 expect(t.get_by_role('heading',name='Wisselende tafels en sommen')).to_be_visible()
 noor=login('Noor',780)
 sam=login('Sam',780)
 def ask(page,name):
  page.get_by_role('button',name='Vraag toegang').click()
  area=t.locator('#requests .card').filter(has=t.get_by_role('heading',name=name,exact=True))
  expect(area.get_by_role('button',name='Geef toestemming')).to_be_visible(timeout=12000)
  area.get_by_role('button',name='Geef toestemming').click()
  expect(area.locator('.code')).to_be_visible()
  pin=area.locator('.code').inner_text()
  page.get_by_label('Startcode').fill(pin)
  page.get_by_role('button',name='Start mijn les').click()
  expect(page.get_by_label('Jouw antwoord')).to_be_visible()
 def play(page):
  return page.evaluate("fetch('./api/view?kort=1').then(r=>r.json()).then(d=>d.play)")
 ask(noor,'Noor');ask(sam,'Sam')
 for p in (noor,sam):
  first=play(p)['questions'][0]
  assert '{' not in first['title'] and 'key' not in first and 'variant' not in first
  p.reload()
  expect(p.get_by_label('Jouw antwoord')).to_be_visible()
  assert play(p)['questions'][0]==first
 noor.screenshot(path=str(out/'Sleutelstad-variabele-rekenvraag.jpg'),type='jpeg',quality=90)
 print('1.000 bankvragen, pagina’s, algemene kennis, diepgang, leerlingtrekking & stabiele formule na herladen geverifieerd.')
