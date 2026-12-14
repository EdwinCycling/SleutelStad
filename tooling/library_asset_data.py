"""Export a separate data record per catalogued asset; no publishing or upload."""
import json
import sys
from subprocess import check_output
from pathlib import Path

root = Path(__file__).resolve().parents[1]
dist = root / 'dist'
out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
city = json.loads((dist / 'catalogus/index.json').read_text())
farm = json.loads((dist / 'models/dierenwerf/manifest.json').read_text())
build = json.loads((dist / 'models/bouwdoos/manifest.json').read_text())

sets = {name: [] for name in ('Stad en straten', 'Flora en fauna', 'Gebouwen en interieur', 'Bouwplaats en bouwdelen', 'Kinderboerderij', 'Personages')}
def record(target, namespace, item, source):
    sets[target].append({**item, 'recordId': f"{namespace}/{item['id']}", 'metadataSource': source, 'category': target})

for item in city['items']:
    target = {'personages':'Personages', 'straat': 'Stad en straten', 'groen': 'Flora en fauna', 'dieren': 'Flora en fauna'}.get(item['family'], 'Gebouwen en interieur')
    record(target, 'stad', item, 'dist/catalogus/index.json')
paris = json.loads((dist / 'models/paris/manifest.json').read_text())
for item in paris['assets'].values():
    record('Gebouwen en interieur', 'parijs', item, 'dist/models/paris/manifest.json')
for id, item in farm['assets'].items():
    record('Kinderboerderij', 'erf', {**item, 'id': id, 'name': id.replace('-', ' '), 'source': farm['source']}, 'dist/models/dierenwerf/manifest.json')
for id, name, ports in (('pad-recht','Rechte padtegel',['W','E']),('pad-hoek','Bochttegel',['W','N'])):
    record('Kinderboerderij', 'erf', dict(id=id, name=name, version='ronde5-paving-1', variants=None, bounds=None, placementGrid=1.2, pivot=[0,0,0], sockets=ports, collision=None, source='dist/dierenwerf-pad.js', qa='Plaatsen, aansluiten, wijzigen en herladen getest in Chrome op de lokale proef'), 'dist/dierenwerf-pad.js; dist/dierenwerf-path-topology.js')
for id, label in (('blind','Muurpaneel'),('raam','Raam / open geveldeel'),('deur','Deur'),('dakpannen','Pannendak')):
    item = build['modules'][id]
    record('Bouwplaats en bouwdelen', 'steenwerf', {**item, 'id': id, 'name': label, 'version': build['version'], 'placementGrid': 1.2, 'modelGrid': build['grid']}, 'dist/steenwerf-core.js; dist/models/bouwdoos/manifest.json')

# Procedural pieces have no separate GLB; these are their placement envelopes.
core = (dist / 'steenwerf-core.js').as_uri()
parts = json.loads(check_output(['node','--input-type=module','-e',
    f"import {{PARTS}} from {json.dumps(core)}; console.log(JSON.stringify(PARTS));"],text=True))
for part in parts:
    if 'builtin' not in part:
        continue
    record('Bouwplaats en bouwdelen', 'steenwerf', {
        **part, 'name': part['label'], 'source': 'dist/steenwerf.js#makeBuiltin',
        'placementGrid': 1.2, 'pivot': [0,0,0], 'boundsKind': 'placement envelope',
        'qa': 'Plaatsingslogica getest; houten vloer en hellende dakpanelen in Chrome geplaatst.',
        'variants': None, 'preview': None
    }, 'dist/steenwerf-core.js')
pack = json.loads((root / 'docs/assets/Korenbloem-onderdelen.json').read_text())
for item in pack['items']:
    record('Bouwplaats en bouwdelen', 'steenwerf', item, 'docs/assets/Korenbloem-onderdelen.json')
meadow = json.loads((root / 'docs/assets/Weidedieren.json').read_text())
for item in meadow['assets'].values():
    record('Kinderboerderij', 'erf', {**item, 'id': item['id'].removeprefix('erf.')}, 'docs/assets/Weidedieren.json')
seen = set()
for category, items in sets.items():
    for item in items:
        assert item['recordId'] not in seen and item['version']
        seen.add(item['recordId'])
    target = out / (category.replace(' ', '-') + '.json')
    target.write_text(json.dumps({'schema':1, 'units':'m','up':'+Y','front':'+Z','category':category,'count':len(items),'items':items}, ensure_ascii=False, indent=2)+'\n')
    assert json.loads(target.read_text())['items'] == items
    print(category, len(items))
print('Totaal',len(seen))
