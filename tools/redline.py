"""Rebuild the thermal plant in Blender with blender -b -t 4 -P tools/redline.py"""
from pathlib import Path
import bpy,bmesh
from math import sin,cos,pi
from mathutils import Vector,Matrix
bpy.ops.wm.read_factory_settings(use_empty=True)
bm=bmesh.new()
def rod(a,b,r,n=6):
    a,b=Vector(a),Vector(b)
    mat=Matrix.Translation((a+b)/2)@Vector((0,0,1)).rotation_difference(b-a).to_matrix().to_4x4()
    bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=r,radius2=r,depth=(b-a).length,matrix=mat)
def emit(name):
    geo=bpy.data.meshes.new(name)
    bm.to_mesh(geo)
    bpy.context.collection.objects.link(bpy.data.objects.new(name,geo))
    bm.clear()
def p(j,r,z):
    a=pi*j/24
    return (cos(a)*r,sin(a)*r,z)
for j in range(48):
    for z in [0,1.2,2.2]:rod(p(j,24,z),p(j+1,24,z),.25 if not z else .085)
    rod(p(j,24,0),p(j,24,2.2),.095)
    rod(p(j,24,0),p(j,21,-2),.18)
    rod(p(j,24,0),p(j,21,0),.26)
emit('Gallery')
for j in range(48):
    rod(p(j,31,11),p(j,24,40),.78,8)
    for z in [14,19,24,29,34,39]:
        r=31-(z-11)*.24
        rod(p(j,r,z),p(j+1,r,z),.49)
emit('Intake')
for z in range(0,64,8):
    rod((0,0,z),(0,0,z+8),3.6-.012*z,24)
    rod((0,0,z),(0,0,z+.45),3.96-.012*z,24)
    if z%16==8:
        for i in range(5):rod((3.91,-.55,z+i*1.45),(3.91,.55,z+i*1.45),.09)
    for y in [-.55,.55]:rod((3.91,y,z),(3.91,y,z+8),.095)
emit('Flue')
for i in range(8):
    r=1.12
    z=i*1.2
    rod((-5,0,z),(5,0,z),.45)
    for x in [-5,5]:rod((x,0,z),(x,0,z+1.2),.24)
emit('Exchanger')
bpy.ops.export_scene.gltf(filepath=str(Path.cwd()/'assets'/'redline.glb'),export_format='GLB',export_materials='NONE')
