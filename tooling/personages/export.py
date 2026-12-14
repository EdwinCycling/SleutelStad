for material in b.data.materials:
 if material.use_nodes:
  for link in list(material.node_tree.nodes.get("Principled BSDF").inputs["Normal"].links):material.node_tree.links.remove(link)
os.makedirs('web',exist_ok=True)
for k in figuren:
 a=b.data.objects['Rig.'+k];a.location.x=0
 for t in a.animation_data.nla_tracks:t.mute=False
 b.ops.object.select_all(action='DESELECT')
 for o in b.data.collections[k].objects:o.select_set(True)
 b.context.view_layer.objects.active=a;s.frame_set(0)
 b.ops.export_scene.gltf(filepath=os.path.abspath('web/'+k+('-Lite' if lite else '')+'.glb'),use_selection=True,export_format='GLB',export_animation_mode='NLA_TRACKS',export_frame_range=False,export_yup=True)
