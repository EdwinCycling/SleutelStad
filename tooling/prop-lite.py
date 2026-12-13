"""Produce a light browser fallback from an already exported production GLB."""
from pathlib import Path
import bpy, sys
files = sys.argv[sys.argv.index("--") + 1:]
for src,out,ratio in zip(files[::3],files[1::3],files[2::3]):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(Path(src).resolve()))
    for obj in [o for o in bpy.context.scene.objects if o.type == 'MESH']:
        bpy.context.view_layer.objects.active = obj
        m = obj.modifiers.new("Retain silhouette on lightweight renderer", 'DECIMATE')
        m.ratio=float(ratio)
        m.use_collapse_triangulate=True
        bpy.ops.object.modifier_apply(modifier=m.name)
    bpy.ops.export_scene.gltf(filepath=str(Path(out).resolve()), export_format='GLB')
