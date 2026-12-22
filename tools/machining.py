import sys
lite = "--lite" in sys.argv
import bpy, bmesh, os
from mathutils import Vector, Euler
from math import sin,cos,pi,tau
bpy.ops.wm.read_factory_settings(use_empty=True)
snow='dae1df'; pearl='acbec9'; steel='738494'; slate='354556'; black='111e29'
carbon='202f3f'; copper='b06f42'; vermilion='ee5317'; gold='e3b269'; ice='83dfff'
parts={}
def joint(name):
 global verts,faces,colors
 verts,faces,colors=parts[name]=([],[],[])
def solid(c,rows):
 start=len(verts); n=len(rows[0])
 for row in rows: verts.extend(row)
 faces.append(tuple(range(start,start+n)))
 for j in range(len(rows)-1):
  for i in range(n):
   a=start+j*n+i;b=start+j*n+(i+1)%n
   faces.append((a,b,b+n,a+n))
 end=len(verts)
 faces.append(tuple(range(end-n,end)))
 colors.extend([c]*(2+(len(rows)-1)*n))
def plate(c,x,y,z,w,h,d,angle=(0,0,0),taper=1,sweep=0):
 rot=Euler(angle).to_matrix()
 def row(k):
  a=w*.5*(taper if k<0 else 1);b=h*.5
  u=min(a*.38,b*.55);v=min(b*.4,a*.35)
  return [rot@Vector((i+k*sweep,j,k*d*.5))+Vector((x,y,z)) for i,j in
    [(-a+u,-b),(a-u,-b),(a,-b+v),(a,b-v),(a-u,b),(-a+u,b),(-a,b-v),(-a,-b+v)]]
 solid(c,[row(-1),row(1)])
def strut(c,a,b,r,t=None,n=10):
 a,b=Vector(a),Vector(b)
 q=(b-a).to_track_quat('Z','Y')
 solid(c,[[p+q@Vector((cos(tau*i/n)*rad,sin(tau*i/n)*rad,0)) for i in range(n)] for p,rad in [(a,r),(b,t or r)]])
def hub(x,y,z,r):
 for j,(c,k) in enumerate([(black,1),(steel,.88),(carbon,.72),(copper,.49),(black,.39),(gold,.21)]):
  a=x+j*r*.077
  strut(c,(a,y,z),(a+r*.088,y,z),r*k,n=16 if j<4 else 6)
 for i in range(6):
  a=i*tau/6
  plate(pearl,x+.26*r,y+.61*r*cos(a),z+.61*r*sin(a),.083*r,.095*r,.18*r,(a,0,0))
def vents(x,y,z,w,num,step):
 plate(black,x,y,z,w+.045,.031,num*step+.043)
 for j in range(num):
  plate(steel if j else copper,x,y+.022,z+(j-(num-1)*.5)*step,w,.017,.67*step,(.37,0,0))
def spine(c,rows):
 solid(c,[[(x+w*dx,y+h*dy,z) for dx,dy in [(-1,-.4),(-.74,-1),(.75,-1),(1,-.42),(1,.42),(.7,1),(-.68,1),(-1,.4)]] for z,x,y,w,h in rows])
def export(model):
 for name,(verts,faces,colors) in parts.items():
  palette_ids={c:i for i,c in enumerate(dict.fromkeys(colors))}
  mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
  bm=bmesh.new();bm.from_mesh(mesh)
  bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
  for f,c in zip(bm.faces,colors): f.material_index=palette_ids[c]
  if not lite: bmesh.ops.bevel(bm,geom=list(bm.edges),offset=.005 if name in ['Turbine','Digits','Crown','Shin','Spar'] else .009,segments=1,affect='EDGES',clamp_overlap=True)
  bm.to_mesh(mesh);bm.free()
  palette=[tuple((v/255)**2.2 for v in bytes.fromhex(c))+(1,) for c in dict.fromkeys(colors)]
  attr=mesh.color_attributes.new(name='Finish',type='BYTE_COLOR',domain='CORNER')
  for f in mesh.polygons:
   color=palette[f.material_index];f.material_index=0
   for i in f.loop_indices:attr.data[i].color=color
  ob=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(ob)
  mesh.color_attributes.active_color=attr
 bpy.ops.export_scene.gltf(filepath=os.path.abspath('assets/'+model+('-lite' if lite else '')+'.glb'),export_format='GLB',export_yup=False,export_materials='NONE',export_normals=True,export_colors=True,export_texcoords=False,export_animations=False)
