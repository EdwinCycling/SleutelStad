"""Build the Canvas relief from Astra's node geometry (Blender background task)."""
import bpy, json, os
from mathutils import Vector
ROOT=os.path.abspath('dist/models/como')
OUT=[]
for order,name in enumerate(('brunate','ovest','curva','cresta','neve')):
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
 bpy.ops.import_scene.gltf(filepath=f'{ROOT}/Rilievo/como.{name}.glb')
 for ob in list(bpy.context.scene.objects):
  if ob.type!='MESH': continue
  bpy.context.view_layer.objects.active=ob
  mod=ob.modifiers.new('Canvas budget','DECIMATE');mod.ratio=min(1.,420/max(1,len(ob.data.polygons)))
  bpy.ops.object.modifier_apply(modifier=mod.name)
  mesh=ob.data;mesh.calc_loop_triangles()
  col=mesh.color_attributes.active_color
  def xyz(i):
   v=ob.matrix_world@mesh.vertices[i].co
   return [round(a,2) for a in (v.x*.072,v.z*.081-.8,v.y*.072+69)]
  def srgb(v):
   v=max(0,min(1,v))
   return round(255*(v*12.92 if v<=.00313 else 1.055*v**(1/2.4)-.055))
  for tri in mesh.loop_triangles:
   if col:
    keys=tri.vertices if col.domain=='POINT' else tri.loops
    c=[sum(col.data[j].color[k] for j in keys)/3 for k in range(3)]
    tint=(.68,.78,.85) if order>1 else (.67,.72,.72)
    color='#'+''.join(f'{srgb(v*t):02x}' for v,t in zip(c,tint))
   else: color=('#718b70' if order<2 else '#8aadb9')
   OUT.append([color,order,[xyz(i) for i in tri.vertices]])
with open(f'{ROOT}/canvas-relief.js','w') as f:f.write('export const canvasRelief='+json.dumps(OUT,separators=(',',':'))+';\n')
print(f'Canvas landscape: {len(OUT)} triangles')
