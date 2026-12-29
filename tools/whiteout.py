"""blender -b -t 4 -P tools/whiteout.py"""
import bpy, bmesh, math, random
from mathutils import Vector, Matrix, noise
from math import pi, sin, cos
from pathlib import Path
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(121)
def emit(name, bevel=0):
    global bm
    mesh=bpy.data.meshes.new(name)
    if bevel:
        bmesh.ops.bevel(bm, geom=list(bm.edges),offset=bevel,segments=2,affect='EDGES')
    bm.to_mesh(mesh)
    if name.startswith("Serac"):
        for f in mesh.polygons: f.use_smooth=True
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    bm.free()
    bm=bmesh.new()
bm=bmesh.new()
def point(a):
    return Vector((a[0],-a[2],a[1]))
def box(x,y,z,w,h,d):
    bmesh.ops.create_cube(bm,size=1,matrix=Matrix.Translation(point((x,y,z)))@Matrix.Diagonal((w,d,h,1)))
def rod(a,b,r,n=8):
    a,b=point(a),point(b)
    q=Vector((0,0,1)).rotation_difference(b-a)
    bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=r,radius2=r,depth=(a-b).length,matrix=Matrix.Translation((a+b)/2)@q.to_matrix().to_4x4())
# Crane with a tapering lattice jib, cable winch and control cabin.
box(0,.6,0,6,1.2,7)
rod((0,1,0),(0,4,0),2.4,24)
box(-1,5,0,8,2,5)
box(-3,7,0,3,2.4,4)
box(.4,6.42,1.3,2.8,1.1,2)
box(.4,8.19,1.3,3.26,.23,2.45)
for x in [-1,.4,1.8]:
    box(x,7.39,2.37,.108,1.5,.14)
for x in [-1,1.8]:
    for z in [.27,1.27,2.33]: box(x,7.39,z,.14,1.5,.12)
for y in [1.78,3.16]: rod((0,y,0),(0,y+.14,0),2.49,32)
for x in [-2.6,2.6]:
    for z in [-3,3]:rod((x,1.1,z),(x,1.4,z),.23)
emit('CraneBody',.09)
box(.4,7.43,1.3,2.86,1.32,2.06)
emit('CabGlass')
for j in range(6):
    box(-3,6.35+j*.29,-2.04,2.36,.15,.15)
for x in [-2.65,2.65]:
    for z in [-3,3]: box(x,.69,z,.92,1.4,1.03)
for j in range(4):box(.2,4.42+j*.34,2.51,3.8,.17,.17)
for z in [-.42,.42]:
    rod((21,24,z),(21,9,z),.055)
    rod((21,23.9,z-.11),(21,23.9,z+.11),.54,16)
    rod((21,9,z-.11),(21,9,z+.11),.39,16)
for i in range(10):
    def hook(j):return (21+.47*sin(j*.48),7.54+.47*cos(j*.48),0)
    rod(hook(i),hook(i+1),.105)
for z in [-1.5,1.5]:
    rod((-4,6,z),(-2,12,z),.21)
    rod((-2,12,z),(1,6,z),.21)
    rod((-2,12,z),(21,24,z*.32),.07)
rod((-2,12,-1.65),(-2,12,1.65),.34)
rod((21,24,0),(21,9,0),.064)
rod((21,9,0),(21,8,0),.36)
emit('Rigging')
def jib(i,s):
    return (1+2*i,6+1.8*i,(1.3-.08*i)*s)
for s in [-1,1]:
    rod(jib(0,s),jib(10,s),.19)
    for i in range(10):
        rod(jib(i,s),jib(i+1,-s),.09)
        rod(jib(i,s),(2+i*2,8.5+1.8*i,0),.116)
rod((1,7.6,0),(21,25.6,0),.18)
emit('Boom')
for y in [1.4,3.5]:
    rod((0,y,0),(0,y+.23,0),2.68,24)
for j in range(24):
    a=pi*j/12
    rod((2.52*cos(a),3.71,2.52*sin(a)),(2.52*cos(a),3.91,2.52*sin(a)),.084)
for j in range(9):
    box(-4.22+j*.32,6.93,2.02,.17,1.48,.17)
for x in [-1,1]:
    rod((x,4,3.3),(x,5.8,3.3),.056)
    rod((x,4,-3.3),(x,5.8,-3.3),.056)
for z in [-3.3,3.3]:
    box(0,4,z,6,.25,1.5)
    for y in [5,5.7]:rod((-3,y,z),(3,y,z),.065)
    for x in [-3,3]:rod((x,4,z),(x,5.7,z),.065)
for j in range(12):
    rod((-3,1+j*.32,1),(-3,1+j*.32,1.8),.065)
for z in [1,1.8]:rod((-3,1,z),(-3,5,z),.085)
emit('CraneSteps')
# Factory-built skin fitted around a 17 x 14 m station module.
for side in [-1,1]:
    for x in [-8.5,8.5]:
        box(x,3,side*7,.31,6,.36)
    for y in [.28,5.89]:
        box(0,y,side*7.09,17.25,.28,.28)
        box(side*8.59,y,0,.28,.28,14)
    for j in range(-2,3):
        x=j*3.06
        box(x,4.97,side*7.42,2.82,.14,.98)
        box(x,2.5,side*7.28,2.62,.14,.6)
        for dx in [-1.17,0,1.17]: box(x+dx,3.72,side*7.34,.1,2.45,.12)
        box(x,4.37,side*7.33,2.44,.085,.11)
    # Door frame, canopy, ribbed louvers and downpipe
    for z in [-1.61,1.61]:box(side*8.79,2.36,z,.36,4.72,.2)
    box(side*9.1,4.98,0,1.54,.18,3.86)
    for z in [-4.55,4.55]:
        for j in range(9):box(side*8.72,1.96+j*.27,z,.23,.115,2.46)
    rod((side*8.92,.2,6.61),(side*8.92,6,6.61),.146)
emit('PolarTrim')
for side in [-1,1]:
    for z in [-4.55,4.55]:box(side*8.54,3,z,.21,2.8,2.81)
    for j in range(-2,3):
        x=j*3.06
        for dx in [-1.41,1.41]:box(x+dx,3,side*7.085,.105,5.6,.21)
        for k in range(6):box(x-1.05+k*.42,1.36,side*7.06,.057,2.02,.12)
    for z in [-6,6]:box(side*8.59,3,z,.21,5.6,.13)
emit('PolarSeams')
# Stacked pneumatic fenders on vertical guides
for y in [0,1.3,2.6]:
    rod((0,y-.52,0),(0,y+.52,0),1.13,16)
    rod((0,y-.24,0),(0,y+.24,0),1.22,16)
emit('Fender')
# Continuous lower chords of the reflector space frame.
def chord(k,j):
    angle=j*pi/18
    return (7.4*k*sin(angle),.55*k*k-2,7.4*k*cos(angle))
for j in range(36):
    for k in range(1,6):
        rod(chord(k,j),chord(k,j+1),.18,6)
        rod(chord(k,j),chord(k-1,j),.16,6)
        if k>2:rod(chord(k,j),chord(k-1,j+1),.085,5)
emit('Backplane')
# Geodesic radome panels and inset dark joints
bmesh.ops.create_icosphere(bm,subdivisions=3,radius=8)
bmesh.ops.inset_individual(bm,faces=list(bm.faces),thickness=.045,depth=.046)
emit('Radome')
# Dish azimuth bearing and elevation drive
for sign in [-1,1]:
    rod((0,0,sign*7),(0,0,sign*13),5,36)
    rod((0,0,sign*13),(0,0,sign*13.6),3.5,32)
    for j in range(16):
        a=j*pi/8
        rod((4*cos(a),4*sin(a),sign*13),(4*cos(a),4*sin(a),sign*13.45),.19)
    for x in [-9,9]:
        rod((x,-9,sign*8),(0,0,sign*9),1.9,12)
emit('Drive')
# A crevassed ice cliff tile with serrated crown, overhangs and fluted faces
for k in range(4):
    bmesh.ops.create_cube(bm,size=1)
    bmesh.ops.subdivide_edges(bm,edges=list(bm.edges),cuts=17,use_grid_fill=True)
    for vert in bm.verts:
        x,y,z=vert.co
        p=Vector((x*2+k*11,y*3,z*.56))
        r=noise.fractal(p,.86,2.1,4)
        f=abs(noise.noise(p*2.2))
        g=abs(noise.noise(p*5))
        # Narrow vertical clefts separate the broad shelves of compressed ice.
        fold=abs(noise.noise(Vector((y*6+k*7,x*1.5,z*.53))))
        cut=max(0,1-fold*5)**2
        vert.co=(x+.046*r+.075*z+.024*g+.067*cut,y+.044*r+.018*f,z+.077*r+.062*f-.044*g-.082*cut-.12*max(0,-x))
    bmesh.ops.triangulate(bm,faces=list(bm.faces))
    emit('Serac'+str(k))
bpy.ops.export_scene.gltf(filepath=str(Path.cwd()/'assets'/'whiteout.glb'),export_format='GLB',export_yup=True,export_materials='NONE')
