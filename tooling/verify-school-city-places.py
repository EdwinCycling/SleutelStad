"""Run against an isolated demo school server with fresh test data."""
import re
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
origin=sys.argv[2]
output=Path(sys.argv[3])
output.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=sys.argv[1],args=['--no-sandbox','--disable-dev-shm-usage','--disable-webgl'])
 t=b.new_context();c=b.new_context(viewport={'width':1100,'height':800})
 def post(context,action,data):
  res=context.request.post(origin+'/school/api/'+action,data=data,headers={'Origin':origin})
  assert res.ok,res.text()
  return res.json()
 post(t,'sign-in',dict(name='Juf Mara',code='VLIEGER'))
 post(c,'sign-in',dict(name='Noor',code='VLIEGER'))
 course=post(t,'lesson-start',dict(groupId='g7',title='Overal rekenen',math=[dict(type='add',level=2,min=10,max=75,terms=3)],count=3,minutes=12,free=False))['lessons'][-1]
 post(c,'request',dict(lessonId=course['id']))
 overview=t.request.get(origin+'/school/api/view').json()
 approved=post(t,'approve',dict(id=overview['requests'][-1]['id'],minutes=5))
 play=post(c,'unlock',dict(pin=approved['requests'][-1]['pin']))['play']
 def add(title):
  assert re.fullmatch(r'Wat is [0-9+ ]+\?',title),title
  return str(sum(map(int,re.findall(r'\d+',title))))
 s=c.new_page();problems=[]
 s.on('pageerror',lambda e:problems.append(str(e)))
 s.add_init_script('''let jobs=[];let tick=performance.now();Object.defineProperty(performance,'now',{value:()=>tick});window.requestAnimationFrame=f=>jobs.push(f);
 window.advance=n=>{for(let i=0;i<n;i++){let batch=jobs;jobs=[];tick+=50;batch.forEach(f=>f(tick));}};''')
 s.goto(origin+'/index.html?school=1',wait_until='networkidle')
 s.get_by_role('button',name='Loop de stad in').click(timeout=50000)
 expect(s.locator('#panel')).to_be_hidden()
 s.locator('#stage').focus()
 s.keyboard.down('w')
 for _ in range(14):
  s.evaluate('advance(4)')
  if s.locator('#use').is_visible() and 'pc' in s.locator('#use').inner_text().lower():break
 s.keyboard.up('w')
 assert not problems,problems
 expect(s.locator('#use')).to_contain_text('Bibliotheek-pc')
 s.keyboard.press('e')
 frame=s.frame_locator('#school-task-frame')
 title=play['questions'][0]['title']
 expect(frame.get_by_role('heading',name=title)).to_be_visible(timeout=50000)
 frame.get_by_label('Jouw antwoord').fill(add(title))
 frame.get_by_role('button',name='Controleer antwoord').click()
 frame.get_by_role('button',name='Verder →',exact=True).click()
 expect(frame.get_by_role('heading',name='Kom later terug voor een nieuwe vraag.')).to_be_visible()
 frame.get_by_role('button',name='Verder in de stad').click()
 # Enter the factory station component in a same-origin frame; the game-floor route is covered by verify-city-factories.py.
 q=c.request.get(origin+'/school/api/view').json()['play']['questions'][0]
 post(c,'answer',dict(id=q['id'],answers=[add(q['title'])],place='straat-letterpers-planning'))
 post(c,'factory-action',dict(id='letterpers-archiefsleutel'))
 post(c,'factory-action',dict(id='letterpers-archiefdeur'))
 q=c.request.get(origin+'/school/api/view').json()['play']['questions'][0]
 assert q['subject']=='Rekenen',q
 s.route(origin+'/__school-city-fixture__',lambda route:route.fulfill(content_type='text/html',body='<iframe id="station" width="1000" height="760" src="/school/mijn-school.html?plek=straat-letterpers-archief"></iframe>'))
 s.goto(origin+'/__school-city-fixture__')
 book=s.frame_locator('#station')
 expect(book.locator('.question-title')).to_contain_text('archiefboek · Rekenen')
 expect(book.get_by_role('heading',name=q['title'])).to_be_visible()
 s.locator('#station').screenshot(path=str(output/'Sleutelstad-rekenen-in-het-archief.png'))
 book.get_by_label('Jouw antwoord').fill(add(q['title']))
 book.get_by_role('button',name='Controleer antwoord').click()
 book.get_by_role('button',name='Verder →',exact=True).click()
 expect(book.get_by_role('heading',name='Goed gedaan!')).to_be_visible()
 assert not problems,problems
 print('Chromium: gelopen naar bibliotheek-pc, wachttijd getoond, daarna andere rekensom in het archiefboek en les afgerond.')
