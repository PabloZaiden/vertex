"""blender -b --factory-startup -t 4 -P tools/build-bay.py"""
import bpy, math, os
from mathutils import Vector
from math import sin,cos,pi
bpy.ops.wm.read_factory_settings(use_empty=True)
materials={}
for name,color in dict(Vermilion='bc4024',Oxide='802c20',Steel='3d464e',Concrete='908c80',Road='343943',Enamel='f3e3c8',Lamp='ffab50',Amber='eb961e',Glass='284453',Garden='315632',Pearl='efe4d0',Bronze='967348').items():
 m=bpy.data.materials.new(name);m.use_nodes=True
 shader=m.node_tree.nodes.get('Principled BSDF')
 shader.inputs['Base Color'].default_value=[(b/255)**2.2 for b in bytes.fromhex(color)]+[1]
 shader.inputs['Roughness'].default_value=.16 if name=='Glass' else .43
 shader.inputs['Metallic'].default_value=.62 if name in ('Steel','Bronze','Glass') else .24
 materials[name]=m
verts=[];faces=[];mats=[]
def solid(c,rings):
 k=len(verts);n=len(rings[0])
 for row in rings: verts.extend(row)
 faces.append(tuple(reversed(range(k,k+n))))
 for j in range(len(rings)-1):
  for i in range(n):
   a=k+i;b=k+(i+1)%n
   faces.append((a,b,b+n,a+n))
  k+=n
 faces.append(tuple(range(k,k+n)))
 mats.extend([c]*(2+n*(len(rings)-1)))
def beam(c,p,q,w,d=None,n=0):
 p=Vector(p);q=Vector(q);axis=(q-p).normalized()
 u=axis.cross(Vector((0,0,1)) if abs(axis.z)<.98 else Vector((0,1,0))).normalized()
 v=axis.cross(u)
 profile=[(cos(i*2*pi/n),sin(i*2*pi/n)) for i in range(n)] if n else [(-1,-1),(1,-1),(1,1),(-1,1)]
 solid(c,[[a+u*(x*w*.5)+v*(y*(d or w)*.5) for x,y in profile] for a in [p,q]])
def box(c,x,y,z,w,d,h):
 solid(c,[[(x+i*w/2,y+j*d/2,z+t*h/2) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]] for t in [-1,1]])
def flush(name,bevel=0):
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces)
 obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj)
 keys=sorted(set(mats))
 for c in keys: mesh.materials.append(materials[c])
 for f,c in zip(mesh.polygons,mats): f.material_index=keys.index(c)
 if bevel:
  if hasattr(mesh,"use_auto_smooth"): mesh.use_auto_smooth=True
  mod=obj.modifiers.new('Rolled edges','BEVEL');mod.width=bevel;mod.segments=2;mod.harden_normals=True
  obj.modifiers.new('Normals','WEIGHTED_NORMAL')
 verts.clear();faces.clear();mats.clear()
# 24 m service bay with twin maintenance galleries.
box('Road',0,0,53.65,24,30,.7)
for y in range(-12,13,4):
 box('Amber' if y==0 else 'Enamel',0,y,54.012,24 if y%12==0 else 11,.15,.02)
for i in range(-3,3):
 x=i*4
 box('Steel',x,0,52.7,.42,31,1.3)
 for y in [-10,-5,0,5,10]:box('Oxide',x+2,y,52.3,4,.31,.65)
for s in [-1,1]:
 y=s*15
 # Expansion seal, embedded curb drains and an outer maintenance handrail.
 if s==1: box('Steel',11.88,0,54.013,.19,24.8,.016)
 for i in range(3):
  x=8*i-8
  box('Steel',x,s*12.23,54.02,1,.35,.023)
  for g in range(8):box('Concrete',x-.44+g*.12,s*12.23,54.04,.042,.34,.018)
  box('Steel',x,s*12.45,54.25,.79,.035,.25)
  for g in [-1,1]:box('Concrete',x+g*.31,s*12.42,54.26,.058,.06,.06)
 for h in [54.35,54.66,55.19]:
  box('Steel',0,y,h,24,.069,.065)
 box('Steel',0,s*14.22,54.23,.55,.56,.46)
 for k in [-1,1]:
  box('Amber',k*.27,s*14.22,54.35,.026,.36,.085)
  box('Steel',0,s*(14.2+k*.65),52.48,24,.23,.21)
 for i in range(6):
  x=i*4-10
  box('Steel',x,s*14,52.25,.13,2.24,.17)
  box('Steel',x,s*14,53.1,.14,.14,1.82)
 box('Concrete',0,13*s,54.27,24,1.05,.6)
 box('Steel',0,y,54.94,24,.115,.13)
 for i in range(12):
  x=i*2-11
  box('Steel',x,y,54.45,.09,.12,1)
  box('Amber',x,s*12.46,54.4,.32,.05,.11)
 for z in [46.4,52.7]:
  box('Oxide',0,y,z,24,.87,.84)
  for sign in [-1,1]:box('Vermilion',0,y,z+sign*.42,24,1.04,.09)
 for i in range(4):
  x=i*6-12
  beam('Vermilion',(x,y,46.4),(x+3,y,52.7),.36,.49)
  beam('Vermilion',(x+3,y,52.7),(x+6,y,46.4),.36,.49)
  box('Steel',x,0,46.45,.36,30,.42)
  box('Vermilion',x,y,46.4,1.26,1.11,1.07)
  for j in [-1,1]:
   for k in [-1,1]:beam('Steel',(x+j*.4,y,46.4+k*.3),(x+j*.4,y+.64*s,46.4+k*.3),.11,n=6)
 box('Steel',0,s*14,57,.19,.19,6)
 beam('Steel',(0,s*14,60),(0,s*11,61),.16)
 box('Lamp',0,s*11,60.95,.44,1.6,.13)
 # Transverse floor truss, cable trays, drainage and inspection gantries.
 for x in [-12,0]:
  beam('Oxide',(x,0,46.5),(x,s*14,52.6),.37,.46)
  beam('Steel',(x,0,52.6),(x,s*14,46.5),.29,.38)
  box('Steel',x,s*8,50.5,.21,13,.27)
  for a in [-1,1]:
   box('Vermilion',x,s*8,50.5+a*.16,.51,13,.06)
 for k in range(3):
  y=s*(8+.49*k)
  beam('Steel' if k else 'Oxide',(-12,y,51.3),(12,y,51.3),.36,n=10)
  for x in [-9,3]:beam('Concrete',(x,y,51.3),(x+.24,y,51.3),.45,n=10)
 for x in [-9,-3,3,9]:
  box('Steel',x,s*8.5,51,.18,2.1,.17)
  for y in [7.55,9.45]:box('Steel',x,s*y,52.13,.12,.1,2.28)
  box('Amber',x,s*15.52,52.69,.36,.08,.16)
 box('Steel',0,s*12,46.81,24,1.62,.15)
 for y in [11.25,12.75]:
  for z in [47.45,47.96]:box('Steel',0,s*y,z,24,.064,.06)
  for x in range(-12,12,3):box('Steel',x,s*y,47.4,.071,.071,1.12)
flush('Span')
for s in [-1,1]:
 box('Concrete',0,s*21,2,29,25,15)
 box('Steel',0,s*21,9.5,26,22,1.6)
 for low,hi,y1,y2,w in [(10,54,23,22,10),(54,112,22,3,8),(112,170,3,17,7)]:
  solid('Vermilion',[[ (i*size*.76,y*s+j*size*.5,z) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]] for z,y,size in [(low,y1,w),(hi,y2,w-1)]])
  for k in [-1,1]:
   for h in [-1,1]:
    beam('Oxide',(k*w*.74,y1*s+h*w*.4,low),(k*(w-1)*.74,y2*s+h*(w-1)*.4,hi),.58,.75)
  for i in range(1,6):
   a=i/6;box('Oxide',0,s*(y1+(y2-y1)*a),low+a*(hi-low),1.54*(w-a),1.04*(w-a),.29)
 box('Steel',0,s*17,170,13,8,3)
 box('Lamp',0,s*17,171.7,2,.9,.6)
 # Sacrificial marine fenders and high visibility pile markings.
 for k in [-1,1]:
  for j in range(-2,3):
   x=k*14.65;y=21*s+j*4.65
   box('Steel',x,y,3.3,.83,1.83,8.8)
   for z in [5.76,6.78]:box('Amber',x+k*.43,y,z,.09,1.77,.52)
  box('Steel',k*5,17*s,173,1.9,5,3)
  for j in range(5):box('Oxide',k*5,17*s,171.95+j*.54,2.05,5.12,.14)
box('Vermilion',0,0,44,14,49,5)
box('Oxide',0,0,109,11,12,9)
flush('Pier',.16)
# Sculpted tapered landmark. Paired on the island in the runtime.
def ellipse(z,r,offset=0):
 return [(offset+r*cos(t*pi/16),r*.81*sin(t*pi/16),z) for t in range(32)]
# Terraces and curtain walls flanked by curved metal sails.
for i in range(13):
 h=i*9; r=96-i*4.5
 solid('Glass',[ellipse(h,r),ellipse(h+9,r)])
 solid('Pearl',[ellipse(h,r+4),ellipse(h+1.25,r+4)])
 solid('Bronze',[ellipse(h+1.25,r+3),ellipse(h+2,r+3)])
 if i%3==0:
  solid('Garden',[ellipse(h+2,r+6),ellipse(h+4,r+6)])
  solid('Lamp',[ellipse(h-.4,r+4),ellipse(h,r+4)])
def profile(h):
 t=(h-117)/296
 return 38-17*t-18*max(0,(t-.78)/.22)**2,14*t*t
levels=[117+i*4 for i in range(75)]
for h in levels[:-1]:
 r,x=profile(h);q,y=profile(h+4)
 solid('Glass',[ellipse(h,r,x),ellipse(h+4,q,y)])
 solid('Steel',[ellipse(h,r+.65,x),ellipse(h+.36,r+.65,x)])
for i in range(32):
 a=i*pi/16
 wide=abs(cos(a))>.54
 rows=[]
 for h in levels:
  r,x=profile(h)
  da=.098 if wide else .012
  rows.append([(x+R*cos(A),R*.81*sin(A),h) for R,A in [(r-.1,a-da),(r+(2 if wide else 1),a-da),(r+(2 if wide else 1),a+da),(r-.1,a+da)]])
 solid('Pearl' if wide else 'Bronze',rows)
for i in range(36):
 a=i*pi/18
 for j in range(4):
  h=j*27+4; r=96-j*13.5
  beam('Bronze',(r*cos(a),.81*r*sin(a),h),((r-12)*cos(a),.81*(r-12)*sin(a),h+23),.75)
flush('Spire')
# Keep the editable assembly alongside the generated export when requested.
if os.getenv('BAY_BLEND'): bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(os.environ['BAY_BLEND']))
bpy.ops.export_scene.gltf(filepath=os.path.abspath('assets/breakwater.glb'),export_format='GLB',export_apply=True)
