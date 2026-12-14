"""Merge independently verified skeletal assets into the city catalogue."""
import json,sys,hashlib,shutil
from pathlib import Path
from PIL import Image
records=Path('docs/assets/Personages.json')
def append_people(items):
 for rec in json.loads(records.read_text())['items']:
  assert not any(i['id']==rec['id'] for i in items)
  assert Path('dist',rec['preview']).is_file()
  for k,v in rec['variants'].items():
   p=Path('dist',v['path'])
   assert hashlib.sha256(p.read_bytes()).hexdigest()==v['sha256']
  items.append(rec)
if __name__=='__main__':
 src=Path(sys.argv[1]);new=json.loads((src/'manifest.json').read_text())
 ids={a['id'] for a in new['items']}
 assert ids in ({'leraar','zakkenroller'},{'wijkagent','buurtbewoner'})
 path=Path('dist/catalogus/index.json');data=json.loads(path.read_text())
 assert not any(o['id'] in ids and o['family']!='personages' for o in data['items'])
 data['items']=[i for i in data['items'] if i['family']!='personages']
 for item in new['items']:
  target=Path('dist',item['preview']);target.parent.mkdir(exist_ok=True)
  im=Image.open(src/(item['id'].capitalize()+'.jpg'))
  w=im.width;top=min(int(.12*im.height),im.height-round(w/1.5))
  im.crop((0,top,w,top+round(w/1.5))).resize((600,400),Image.Resampling.LANCZOS).save(target,quality=92)
  for v in item['variants'].values():
   p=Path('dist',v['path']);p.parent.mkdir(exist_ok=True)
   shutil.copy(src/v['original'],p)
 catalog=json.loads(records.read_text()) if records.exists() else new
 merged={item['id']:item for item in catalog['items']+new['items']}
 catalog['items']=list(merged.values())
 records.write_text(json.dumps(catalog,ensure_ascii=False,indent=2))
 append_people(data['items'])
 path.write_text(json.dumps(data,ensure_ascii=False,indent=1)+'\n')
