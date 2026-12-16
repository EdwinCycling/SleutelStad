"""Generate categorized records for the original Bouwdoos runtime models."""
import hashlib, json, struct
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
SEEDS=[
 ('fien-bouwer','Fien Bouwer','Personages','Fien.blend','models/personages',['Idle','Walk','Greet'],[.60,1.73,.43],{'type':'capsule','radius':.27,'enforced':False}),
 ('bouwer-variant','Familie Bouwer · bril','Personages','bouwer-variant.blend','models/personages',['Idle','Walk','Greet'],None,{'type':'capsule','radius':.27,'enforced':False}),
 ('bouwer-variant-b','Familie Bouwer · koper','Personages','bouwer-variant-b.blend','models/personages',['Idle','Walk','Greet'],None,{'type':'capsule','radius':.27,'enforced':False}),
 ('erfpoort','Erfpoort · reiscapsule','Stad en straten','Erfpoort.blend','models/erfpoort',['Transport'],None,{'type':'walk-in','front':'open','enforced':False})]
def spec(path,wanted):
 raw=path.read_bytes()
 glb=json.loads(raw[20:20+struct.unpack_from('<I',raw,12)[0]])
 assert [a['name'] for a in glb.get('animations',[])]==wanted,path
 tri=sum(glb['accessors'][p['indices']]['count']//3 if 'indices' in p else glb['accessors'][p['attributes']['POSITION']]['count']//3 for m in glb['meshes'] for p in m['primitives'] if p.get('mode',4)==4)
 duration={}
 for a in glb.get('animations',[]):
  duration[a['name']]=max(glb['accessors'][x['input']]['max'][0] for x in a['samplers'])
 sizes=[glb['accessors'][p['attributes']['POSITION']] for m in glb['meshes'] for p in m['primitives']]
 bounds={'localMeshMin':[min(a['min'][i] for a in sizes) for i in range(3)],'localMeshMax':[max(a['max'][i] for a in sizes) for i in range(3)]}
 return {'path':path.relative_to(ROOT/'dist').as_posix(),'bytes':len(raw),'sha256':hashlib.sha256(raw).hexdigest(),'triangles':tri,'clips':duration,'untransformedMeshBounds':bounds}
records=[]
for id,name,category,source,directory,clips,size,collision in SEEDS:
 revision='1.0.0' if id=='erfpoort' else '2.0.0'
 variants={key:spec(ROOT/'dist'/directory/(id+suffix+'.glb'),clips) for key,suffix in [('full',''),('lite','-Lite')]}
 records.append(dict(id=id,name=name,category=category,subCategory='De Bouwdoos',version=revision,source=source,
  origin='Astra Medium: originele kap en animatie' if id=='erfpoort' else 'Astra Medium: oorspronkelijke kleding en rig; anatomische gezichten op basis van MakeHuman hm08 en core textures (CC0), aangepast in Blender',
  units='m',up='+Y',front='+Z',originMeters=[0,0,0],sizeMeters=size,collision=collision,
  sockets={'ground':{'position':[0,0,0]}},variants=variants,qa='Browserladen en spelroute afzonderlijk gecontroleerd; modelclips en bestand gecontroleerd.'
 ))
with open(ROOT/'docs/assets/Bouwdoos.json','w') as f:json.dump({'schema':1,'items':records},f,ensure_ascii=False,indent=2);f.write('\n')
print(f'{len(records)} gevalideerde modellen')
