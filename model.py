import bpy as b,sys,json,os
s=b.context.scene
if s.frame_end==204:
 keys=[]
 for f in range(1,205):
  s.frame_set(f)
  keys.append([round(s.objects[n].rotation_euler.x,4) for n in ('Foot pivot','Foot pivot.001','Ear pivot','Shoulder')])
 print('feet',[round(v[0],2) for v in keys[::3]])
 json.dump(keys,open('stride.json','w'))
 sys.exit()
s.frame_set(1)
# Scale around authored control points so face markings stay on the skin.
for o in s.objects:
 if o.name=='Nod':o.scale=(1.055,1.04,1.08)
 if o.name=='Belly':o.scale=(1.045,1.075,1.02)
 if o.name.startswith('Ear pivot'):o.scale=(1.14,1.09,.965)
 if o.name.startswith('Blink'):o.scale=(.89,1,.94)
 if o.name.startswith('Foot pivot'):o.scale=(1.14,1.13,1.08)

for m in b.data.materials:
 m.use_nodes=False
 if m.name=='Powder cheeks':m.diffuse_color=(1,1,1,1)
b.ops.object.select_all(action='DESELECT')
for o in list(s.objects):
 if o.name=='Spin' or o.parent and o.parent.name!='Lemon baton' and not o.name.startswith(('Forearm','Lemon baton')):
  o.animation_data_clear()
  if o.type=='CURVE':o.data.bevel_resolution=1;o.data.resolution_u=3
  if o.type=='MESH':
   dec=o.modifiers.new('LOD','DECIMATE')
   dec.ratio=.145 if o.name.startswith(('Marshmallow','Petal')) else .019 if o.name.startswith('Round') else .09
  o.select_set(True)
b.ops.export_scene.gltf(filepath=os.path.abspath('usagi.glb'),use_selection=True,export_apply=True,export_animations=False,export_vertex_color='ACTIVE',export_texcoords=False)
