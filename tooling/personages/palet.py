"""Render the optional palette in memory from Personages.blend."""
import bpy as b,os,json
s=b.context.scene
for name,h in json.load(open(os.path.join(os.path.dirname(__file__),'zakkenroller-palet.json'))).items():
 m=b.data.materials[name]
 m.node_tree.nodes.get('Principled BSDF').inputs[0].default_value=[(v/255)**2.2 for v in bytes.fromhex(h[1:])]+[1]
b.data.collections['leraar'].hide_render=True
s.camera=b.data.objects['Ooghoogte'];s.camera.location.x+=.49;s.camera.location.z+=.29;s.camera.data.lens=102
s.frame_set(16);s.render.resolution_x=712;s.render.resolution_y=800;s.cycles.samples=9;s.cycles.use_denoising=True
s.render.filepath=os.path.abspath('Palet.jpg');s.render.image_settings.file_format='JPEG';b.ops.render.render(write_still=True)
