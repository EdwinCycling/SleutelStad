"""Run from checkout root. Supply the parent of the original source folders."""
from pathlib import Path as P
import sys,json,hashlib,zipfile,struct,subprocess,re
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
src=P(sys.argv[1])
out=P('dist/catalogus')
bundle='Sleutelstad-Bronnen-1.0.0.zip'
files={}
def add(key,path):
 assert key not in files
 files[key]=path
def digest(f):return hashlib.sha256(f.read_bytes()).hexdigest()
orig={}
for n,name in enumerate(['straatwerk','ronde2','ronde3','ronde4','ronde5','klok'],1):
 root=src/('sleutelstad-'+name if n<6 else name)
 for f in sorted(root.iterdir()):
  if f.suffix in ['.py','.blend','.glb'] or f.name in ['steen.png','manifest.json','tuin.json','LEESMIJ.md','generator.mjs','plaats.mjs']:
   key=name+'/'+f.name
   add(key,f)
   if f.suffix=='.glb':orig[digest(f)]=key
for f in ['groen-kit.js','stadsnatuur.js','straatprofiel.js','vendor/three.module.min.js','vendor/three.core.min.js']:
 add('runtime/'+f,P('dist')/f)
add('straatwerk/prop-lite.py',P('tooling/prop-lite.py'))
add('runtime/package.json',P('package.json'))
import ctypes,tempfile
td=tempfile.TemporaryDirectory()
lib=td.name+'/paint.so'
subprocess.run(['cc','-O2','-shared','-fPIC','tooling/diepte.c','-lm','-o',lib],check=True)
paint=ctypes.CDLL(lib).paint
paint.argtypes=[ctypes.c_int]*3+[ctypes.c_void_p]*4
paint.restype=None
add('tooling/diepte.c',P('tooling/diepte.c'))
add('tooling/catalogus.py',P(__file__))
add('Onderhoud.md',P('docs/CATALOGUS.md'))
manifest=json.loads(P('dist/models/bouwdoos/manifest.json').read_text())['modules']
families={
 'gebouwen':'hoekpand portiek',
 'gevels':'pui raam deur boven balkon blind hoek zijmuur klokgevel nis entree wand',
 'daken':'mansarde dakpannen platdak luifel',
 'straat':'lantaarn bank plantenbak fietsenrek nietje abri fontein kraam poort muur straatband wegwijzer',
 'binnen':'balie kast parket hanglamp trap leestafel overloop',
 'groen':'linde salie margriet gras struik',
 'dieren':'mus atalanta'}
names=dict(zip('hoekpand portiek pui raam deur boven balkon blind hoek zijmuur klokgevel nis entree wand mansarde dakpannen platdak luifel lantaarn bank plantenbak fietsenrek nietje abri fontein kraam poort muur straatband wegwijzer balie kast parket hanglamp trap leestafel overloop linde salie margriet gras struik mus atalanta'.split(),'Hoekpand|Portiekwoning|Winkelpui|Woonkamerraam|Voordeur|Verdiepingsraam|Balkon|Blinde gevel|Hoekstuk|Zijmuur|Klokgevel|Raamnis|Entree|Binnenwand|Mansardedak|Pannendak|Plat dak|Luifel|Straatlantaarn|Houten bank|Plantenbak|Fietsenrek|Fietsnietje|Bushokje|Pleinfontein|Marktkraam|Hofpoort|Lage muur|Straatband|Wegwijzer|Bibliotheekbalie|Boekenkast|Parket|Hanglamp|Trap|Leestafel|Overloop|Straatlinde|Salie|Margriet|Siergras|Struik|Huismus|Atalanta'.split('|'),strict=True))
groups={}
def glb(f):
 d=f.read_bytes();end=20+struct.unpack_from('<I',d,12)[0];j=json.loads(d[20:end])
 assert len(j['nodes'])==1 and set(j['nodes'][0])=={'name','mesh'}
 def read(i):
  a=j['accessors'][i];v=j['bufferViews'][a['bufferView']]
  assert not v.get('byteStride')
  width=3 if a['type']=='VEC3' else 1
  return np.frombuffer(d,{5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1'}[a['componentType']],a['count']*width,end+8+v.get('byteOffset',0)+a.get('byteOffset',0))
 for p in j['meshes'][0]['primitives']:
  m=j['materials'][p['material']]['pbrMetallicRoughness']
  color=np.array(m.get('baseColorFactor',[1]*4)[:3])**(1/2.2)*255
  if 'baseColorTexture' in m:color=np.array([172,89,61])
  yield read(p['attributes']['POSITION']).reshape(-1,3)[read(p['indices']).reshape(-1,3)],color
def bounds(a):
 lo=a.min(axis=0);hi=a.max(axis=0)
 return {k:v.astype(float).round(5).tolist() for k,v in [('min',lo),('max',hi),('size',hi-lo)]}
for f in sorted(P('dist/models').rglob('*.glb')):
 # Animated models have their own validation of deformed geometry and bind pose.
 if f.parts[2] in ('dierenwerf','personages','paris'):continue
 id=re.sub('-(Lite|light)$','',f.stem)
 level='full' if id==f.stem else 'lite'
 t=np.concatenate([a for a,c in glb(f)])
 h=digest(f)
 g=groups.setdefault(id,{})
 assert level not in g
 g[level]=dict(path=str(f.relative_to('dist')),sha256=h,bytes=f.stat().st_size,triangles=len(t),bounds=bounds(t.reshape(-1,3)),original=orig.get(h))
assert set(groups)==set(names)-set((families['groen']+' '+families['dieren']).split())
# Orthographic studies of actual triangles, or the seed-17 rest pose.
def preview(path,mesh,plants):
 w,h=960,640
 proj=np.array([[.891,-.454*-.4,.454*.9165],[0,-.9165,.4],[-.454,.891*.4,.891*.9165]])
 if mesh:
  tris=list(glb(P('dist')/mesh['path']))
  a=np.concatenate([t for t,c in tris])
  colors=np.concatenate([np.tile(c,(len(t),1)) for t,c in tris])
  n=np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0])
  n=n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-8)
  colors=np.clip(colors*(.72+.37*np.maximum(0,n@[-.47,.78,.41])+.12*n[:,1])[:,None],0,255).astype(int)
  b=a@proj
  points=b.reshape(-1,3)
 else:
  ps=[q for q in plants if q['mode']!='shadow']
  raw=np.array([np.array(q[k])+s*q['r'] for q in ps for k in 'ab' for s in [-1,1]])
  points=raw@proj
 lo=points.min(axis=0);hi=points.max(axis=0)
 scale=min(835/(hi[0]-lo[0]),522/(hi[1]-lo[1]))
 def xy(a):return (a[...,:2]-(lo+hi)[:2]/2)*scale+[480,304]
 img=Image.new('RGBA',(w,h));draw=ImageDraw.Draw(img)
 r=min(340,max(45,(hi[0]-lo[0])*scale*.36));base=304+(hi[1]-lo[1])*scale*.47
 draw.ellipse((480-r,base-25,480+r,base+36),(70,49,22,55))
 img=img.filter(ImageFilter.GaussianBlur(19));draw=ImageDraw.Draw(img)
 if mesh:
  b[:,:,:2]=xy(b)
  a=np.ascontiguousarray(b,dtype='float64')
  colors=np.ascontiguousarray(colors,dtype='uint8')
  rgba=np.array(img)
  depth=np.full((h,w),-np.inf)
  paint(w,h,len(b),a.ctypes.data,colors.ctypes.data,rgba.ctypes.data,depth.ctypes.data)
  img=Image.fromarray(rgba)
 else:
  for q in sorted(ps,key=lambda q:np.mean([q['a'],q['b']],axis=0)@proj[:,2]):
   u,v=xy(np.array([q['a'],q['b']])@proj)
   radius=q['r']*scale
   if q['mode'] in ['blade','wood','beak','leg']:draw.line([tuple(u),tuple(v)],q['color'],max(1,int(radius*1.6)))
   else:
    c=(u+v)/2;l=np.linalg.norm(v-u)/2
    delta=(u-v)/(2*l or 1)
    if l==0:delta=np.array([0,1])
    draw.polygon([tuple(c+delta*max(l,.7*radius)*np.cos(t)+delta[::-1]*[1,-1]*radius*np.sin(t)) for t in np.arange(0,6.29,.18)],q['color'])
 img.resize((480,320),Image.Resampling.LANCZOS).save(path,quality=88)
 if not mesh:return bounds(raw)
items=[]
for family,ids in families.items():
 (out/family).mkdir(exist_ok=True)
 for id in ids.split():
  v=groups.get(id,{})
  piece=v.get('lite') or v.get('full')
  data=manifest.get(id,{})
  p=out/family/(id+'.webp')
  o=dict(id=id,name=names[id],family=family,version='1.0.0',preview=str(p.relative_to('dist')),variants=v,pivot=[0,0,0],sockets=data.get('sockets'),collision=data.get('collision'),qa='Open')
  if piece:
   origin=(piece.get('original') or v['full']['original']).split('/')[0]
   base={'straatwerk':id.capitalize(),'ronde2':{'portiek':'Rijhuis','fietsenrek':'Fietsen'}.get(id,'Hoekpand'),'ronde3':'Bouwdoos','ronde4':'Leeshof','ronde5':'Stadsproef','klok':'Klokgevel'}[origin]
   o.update(origin=origin,source=origin+'/'+base+'.blend',script=origin+'/'+(base if origin=='ronde2' else 'bouw')+'.py',bounds=piece['bounds'])
   preview(p,piece,None)
  else:
   sample=json.loads(subprocess.check_output(['node','--input-type=module','-e',f'import {{parts}} from "./dist/groen-kit.js";console.log(JSON.stringify(parts("{id}",17)))']))
   o.update(origin='runtime',source='runtime/groen-kit.js',script='runtime/stadsnatuur.js',generator='parts',seed=17,bounds=preview(p,None,sample),collision={'type':'decor'})
  assert o['source'] in files and o['script'] in files
  items.append(o)
from personages.index import append_people
append_people(items)
small_kit=P('docs/assets/Kleine-dieren.json')
if small_kit.is_file():
 items.extend(json.loads(small_kit.read_text())['items'])
index=dict(schema=1,release='1.0.0',units='m',up='+Y',front='+Z',bundle=bundle,items=items,
 sources={k:digest(f) for k,f in files.items()},surface='runtime/straatprofiel.js')
(out/'index.json').write_text(json.dumps(index,ensure_ascii=False,indent=1)+'\n')
with zipfile.ZipFile(src/'catalogus'/bundle,'w',compression=zipfile.ZIP_DEFLATED) as z:
 for k,f in files.items():z.write(f,k)
 z.write(out/'index.json','index.json')
print(len(items),len(files),[(id,k) for id,v in groups.items() for k,a in v.items() if not a['original']])
