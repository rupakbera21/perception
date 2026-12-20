"""blender -b -t 4 -P tools/spine.py -- input.glb"""
import sys,bpy,numpy as np,struct
from pathlib import Path
bpy.ops.wm.read_factory_settings(use_empty=True)
np.bool=np.bool_
bpy.ops.import_scene.gltf(filepath=str(Path(sys.argv[-1]).resolve()))
obs=[o for o in bpy.context.scene.objects if o.type=='MESH']
for o in obs:o.select_set(True)
bpy.context.view_layer.objects.active=obs[0]
bpy.ops.object.join()
o=obs[0]
m=o.modifiers.new("Simplify","DECIMATE")
m.ratio=.084
bpy.ops.object.modifier_apply(modifier=m.name)
me=o.data
me.transform(o.matrix_world)
me.calc_loop_triangles()
n=len(me.vertices)
v=np.empty(3*n,'f')
a=v.copy()
tri=np.empty(3*len(me.loop_triangles),'i')
me.vertices.foreach_get('co',v)
me.vertices.foreach_get('normal',a)
me.loop_triangles.foreach_get('vertices',tri)
def orient(v):return v.reshape(-1,3)[:,[0,2,1]]*[1,1,-1]
v=orient(v)
print(n,v.min(0),v.max(0))
v=(v-(v.max(0)+v.min(0))*.5)*2/np.ptp(v[:,1])
assert n<65536
Path("docs/rig/spine.bin").write_bytes(struct.pack("<I",n)+np.rint(np.vstack([v,orient(a)])*32767).astype('<i2').tobytes()+tri.astype('<u2').tobytes())
