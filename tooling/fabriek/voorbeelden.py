import bpy as b,os,json,math
b.context.preferences.filepaths.save_version=0
b.context.scene.name='Losse onderdelen'
assert all(im.packed_file for im in b.data.images if im.source=='FILE' and im.users)
for r in json.load(open('recepten.json')):
 scene=b.data.scenes.new(r['name']);scene.unit_settings.system='METRIC'
 for item in r['blocks']:
  key=item['id'];o=b.data.objects.new(key+' • vak',None)
  o.instance_type='COLLECTION';o.instance_collection=b.data.collections[key];o.empty_display_size=.085
  x,y,z=item['position'];o.location=(x,-z,y);o.rotation_euler.z=math.radians(item['yaw'])
  scene.collection.objects.link(o)
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('Sleutelfabriek.blend'),compress=True)
