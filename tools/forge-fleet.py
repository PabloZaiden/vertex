"""Living Skybreak brood. Blender 4, Y up, +Z forward, right side mirrored by rig."""
import bpy, sys, os
from math import sin, cos, tau, pi
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
lite='--lite' in sys.argv
dark='101329'; plum='291630'; bone='ffe3af'; pupil='060514'
def start(label):
 global verts, faces, colors, key
 verts=[];faces=[];colors=[];key=name+label
def finish():
 mesh=bpy.data.meshes.new(key)
 mesh.from_pydata(verts,[],faces);mesh.update()
 for p in mesh.polygons:p.use_smooth=True
 attr=mesh.color_attributes.new(name='Skin',type='BYTE_COLOR',domain='POINT')
 for a,c in zip(attr.data,colors):a.color=(*c,1)
 mesh.color_attributes.active_color=attr
 bpy.context.collection.objects.link(bpy.data.objects.new(key,mesh))
def rgb(c):return Vector([(v/255)**2.2 for v in bytes.fromhex(c)])
# Smooth variable cross sections. Parallel transport keeps ridges continuous
# around bent spines. A second radius flattens rays into fins.
def tube(c,rows,end=None,axis=(1,0,0),rib=0,steps=3,n=10):
 if lite:steps=2 if n>=18 else 1;n=max(5,n//2)
 first=len(verts)
 path=[Vector((*p[:4],p[-1])) for p in rows]
 rings=[]
 for i in range(len(path)-1):
  a,b,d,e=path[max(i-1,0)],path[i],path[i+1],path[min(i+2,len(path)-1)]
  for j in range(steps):
   t=j/steps
   rings.append(b+.5*t*((d-a)+t*((2*a-5*b+4*d-e)+t*(-a+3*b-3*d+e))))
 rings.append(path[-1])
 u=Vector(axis)
 for i,row in enumerate(rings):
  t=i/(len(rings)-1)
  w=(rings[min(i+1,len(rings)-1)]-rings[max(0,i-1)]).xyz.normalized()
  v=w.cross(u).normalized();u=v.cross(w).normalized()
  for j in range(n):
   a=tau*j/n
   ridge=cos(a*5+.7*sin(t*4))
   point=row.xyz+(u*(max(.004,row[3])*cos(a))+v*(max(.004,row[4])*sin(a)))*(1+rib*ridge)
   verts.append(point)
   colors.append(rgb(c).lerp(rgb(end or c),t*t)*(.84+.13*sin(t*pi)+rib*ridge*1.65))
   if i:
    k=first+(i-1)*n+j;l=first+(i-1)*n+(j+1)%n
    faces.append((k,l,l+n,k+n))
 faces.append(tuple(reversed(range(first,first+n))))
 faces.append(tuple(range(len(verts)-n,len(verts))))
def pod(c,x,y,z,w,h,d,end=None,rib=0):
 tube(c,[(x,y,z+d*sin(a),w*cos(a),h*cos(a)) for a in [-1.56,-1.08,-.52,0,.52,1.08,1.56]],end,rib=rib,steps=2,n=16)
def thorn(c,a,b,d,r,tip=bone):
 tube(c,[(*a,r),(*b,r*.62),(*d,.005)],tip,steps=4,n=8)
for name,skin,crest,light,L,width in [
 ('Manta','285073','6ab5ba','ff8044',4.9,1.31),
 ('Reaper','621934','c84128','ff5723',3.55,.83),
 ('Wasp','343626','9ab433','eaff57',3.12,.73),
 ('Sentinel','144757','39968c','5effee',2.8,1.41),
 ('Eclipse','381939','ae5537','ffbf46',4.52,1.09)]:
 ray=name=='Manta';wasp=name=='Wasp';crab=name=='Sentinel';claw=name=='Reaper';sun=name=='Eclipse'
 start('Hull')
 tube(dark,[(0,-.24,-2.48,.05),(0,-.1,-1.32,.48,.51),(0,.23,-.54,width*.83,.91),(0,.58,.24,width,1.04),(0,.6,1,width*.74,.64),(0,.5,1.29,.18)],skin,rib=.085,n=20)
 # Overlapping organic scutes, narrow ventral keel and gills.
 for s in (-1,1):
  for j in range(4 if not lite else 2):
   b=j*.157
   tube(skin,[(s*.04,.15-b,1.29-b*.58,.024),(s*width*.52,.37-b,1.02-b*.46,.118,.081),(s*width*.99,.63-b,.18-b,.042)],crest,axis=(0,1,0),n=7)
  tube(skin,[(s*.21,.89,-1.46,.07),(s*.46,1,-.43,width*.66,.63),(s*.53*width,1,.68,width*.61,.47),(s*.24,.85,1.31,.11)],crest,rib=.08,n=16)
  if crab:
   for j in range(3):pod(skin,s*(.81+.31*j),1.1-.18*j,-.5+j*.19,1.03-.14*j,1.19-.17*j,1.19,crest,.09)
  if ray:
   thorn(skin,(s*.72,.86,.49),(s*1.51,.63,1.19),(s*1.36,1.02,2.28),.34,crest)
  if wasp and s==1:
   for j in range(4):pod(dark if j%2 else crest,0,-.18-.19*j,-1.16-.48*j,.6-j*.084,.59-j*.064,.54,skin)
  if not lite:
   for j in range(6):pod(light,s*(.37+.076*j),1.12+.095*sin(j*.63),1.22-.076*j,.033,.046,.035)
 finish()
 start('Mask')
 pod(skin,0,.13,.02,.96 if ray else .78,.71 if not wasp else .61,.91,crest,.084)
 for s in (-1,1):
  x=s*(.54 if ray else .39)
  # Each species has a different sensory array under the brow.
  if wasp:
   pod(pupil,x,.11,.65,.363,.39,.32,plum)
   pod(light,x,.11,.966,.081,.109,.03)
   for j in range(7):
    a=tau*j/7+.53
    pod(light,x+s*.174*cos(a),.11+.208*sin(a),.92,.041,.054,.032)
  elif sun:
   for i in range(3):
    pod(pupil,s*(.23+i*.17),.026+i*.175,.86-i*.105,.18,.151,.157)
    pod(light,s*(.23+i*.17),.026+i*.175,1-i*.105,.073,.094,.048)
   thorn(crest,(s*.19,.33,.52),(s*.22,.93,.781),(s*.12,1.34,.87),.212)
  else:
   n=3 if claw else 2 if crab else 1
   for j in range(n):
    x=s*((.68 if ray else .39)-.102*j)
    y=.01+.166*j
    pod(pupil,x,y,.723-.05*j,.33,.139,.281)
    tube(light,[(x-s*.211,y-.052,.966-.05*j,.01),(x,y,1.001-.05*j,.054),(x+s*.21,y+.12,.95-.05*j,.009)],light,axis=(0,1,0))
   if ray:
    tube(skin,[(0,.09,1.06,.034),(s*.51,.27,.84,.156),(s*1.05,.32,.29,.218),(s*1.97,.02,-.41,.015)],crest,axis=(0,1,0))
   if crab:
    for i in range(3):thorn(skin,(s*.58,.39,.12),(s*(.91+i*.15),.6-i*.21,.026),(s*(1.19+i*.13),.9-i*.31,.46),.18,crest)
  if claw or sun:
   for j in range(3 if sun else 1):
    thorn(crest,(s*(.32+j*.14),.5,0),(s*(.44+j*.26),1.07-.09*j,-.28),(s*(.36+j*.62),1.71-j*.27,-.91),.165)
  if wasp:thorn(dark,(s*.26,.45,.16),(s*.48,1.21,.18),(s*1.19,1.61,.64),.064,light)
  if ray or sun:
   for j in range(3):
    tube(skin,[(s*(.21+j*.16),-.21,.66,.108),(s*(.28+j*.24),-.55,.84,.076),(s*(.75+j*.23),-.66-j*.13,1.23 if sun else 1.61,.01)],light)
  else:
   tube(crest,[(s*.52,-.12,.39,.215),(s*.69,-.39,.82,.15),(s*.46,-.75,1.21,.094),(s*.19,-.68,1.44,.007)],bone)
  for j in range(4 if not lite else 2):
   x=s*(.06+.122*j)
   thorn(dark,(x,-.19,.83),(x,-.35,.96),(x*.72,-.51-.094*(j%2),1.112),.077)
 finish()
 start('Foil')
 # Each membrane follows the leading rib of the detachable wing.
 W=1.48 if ray else .578 if wasp else .46 if claw else 1.03 if crab else .55
 curve=-1.29 if claw else .92 if sun else .73 if ray else .12
 tube(skin,[(0,0,0,.24,.21),(0,L*.29,0,W,.28),(.1,L*.56,-.05,W*.83,.16),(curve*.43,L*.83,-.22,W*.38,.086),(curve,L,-.46,.008,.008)],crest,rib=.055,n=18,steps=5)
 for i in range(6 if not lite else 3):
  t=i/(6 if not lite else 3)
  h=L*(.86-.48*t)
  x=W*(.29+.72*t)
  tube(crest if i%2 else skin,[(0,.35,0,.119),(.48*x,h*.6,.17,.16,.088),(x,h,-.017,.077),(x+curve*.55,h+.13*L,-.37,.007)],light if i==0 else crest,n=8)
 if not lite:
  for j in range(8):
   t=j/8
   pod(light,-W*.36*(1-t),L*(.32+.41*t),.258-.182*t,.044,.094,.032)
 finish()
 start('Cover')
 pod(skin,0,0,0,.56,.91,.52,crest,.12)
 for j in range(3):thorn(crest,(-.17,.14*j,.32),(-.34,.34+.2*j,.47),(-.42,.58+.21*j,.33),.094)
 finish()
 start('Launcher')
 # Sickle, stinger, crab pincer, feeler and feeding tentacle.
 tube(skin,[(0,.33,0,.06),(.12,-.11,0,.68 if crab else .43,.51),(.32,-.86,.12,.33),(.28,-1.44,.31,.51 if crab else .29),(.26,-1.98,.58,.176)],crest,rib=.12,n=14)
 for j in range(1 if wasp else 3):
  sign=j-1 if not wasp else 0
  tube(crest,[(.26+sign*.07,-1.38,.39,.166),(.29+sign*.23,-1.98,.54,.17 if crab else .116),(.29+sign*.3,-2.45,.8 if claw else .59,.071),(.22+sign*.072,-(3.17 if wasp or claw else 2.89)+abs(sign)*.13,1.53 if claw else .29,.006)],bone if not sun else light,n=10,steps=4)
 if crab:
  pod(skin,.38,-1.56,.28,.63,.79,.65,crest,.12)
  thorn(crest,(.67,-1.41,.23),(1.13,-2.4,.49),(.56,-3,.28),.25)
 if claw:thorn(crest,(.41,-1.11,.03),(.83,-2.03,1.12),(.38,-2.37,2.16),.25)
 if ray or sun:thorn(skin,(.26,-.61,-.11),(.83,-1.07,-.17),(1.32,-2.07,-.56),.25,crest)
 finish()
 start('Shank')
 for j in range(3 if not lite else 2):
  x=.09+j*.14
  tube(skin,[(0,.29,0,.22),(x,-.35,-.32,.29 if crab else .187),(x+.21,-1.08,-.69-j*.21,.17),(x-.06,-1.81,-1.09-j*.31,.088),(.25+j*.39,-2.43+j*.21,-1.32-j*.39,.006)],crest if j else light,n=8,steps=4)
 finish()
 start('Drive')
 for j in range(4):
  a=j*pi/2
  tube(skin,[(0,0,0,.24),(.28*cos(a),.28*sin(a),.54,.171),(.46*cos(a),.46*sin(a),1.22,.008)],crest)
 pod(light,0,0,.63,.23,.23,.4,bone)
 finish()
 if sun:
  start('Halo')
  for j in range(14):
   a=j*tau/14
   def pt(r,b,z):return (r*cos(a+b),r*sin(a+b),z)
   tube(skin,[(*pt(.51,0,-.6),.29),(*pt(1.84,.12,-1.46),.54),(*pt(3.38,.32,-1.04),.34),(*pt(4.12,.66,-.34),.109),(*pt(4.36,.93,.46),.006)],crest,n=10,steps=4)
   pod(light,*pt(3.31,.32,-.732),.119,.119,.124,bone)
  finish()
bpy.ops.export_scene.gltf(filepath=os.path.abspath('assets/fleet'+('-lite' if lite else '')+'.glb'),export_format='GLB',export_yup=False,export_materials='NONE',export_normals=True,export_colors=True,export_texcoords=False,export_animations=False)
