import sys
lite = "--lite" in sys.argv
"""Blender 4 · blender -b --factory-startup -t 4 -P tools/forge-kestrel.py
Each object is a rigid assembly in its joint's local frame (Y up, nose -Z).
Model the starboard hardware once. The flight rig mirrors it at the socket.
"""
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
joint('Cockpit')
# Recessed centre console, coaming, crash rails and pilot helmet.
for s in [-1,1]:
 spine(slate,[(-2.64,s*.18,.208,.032,.024),(-1.61,s*.37,.308,.049,.043),(-.71,s*.392,.321,.055,.056),(.23,s*.29,.393,.063,.049)])
 for j in range(7):
  plate(black,s*.401,.331,-1.38+j*.107,.037,.051,.04)
 plate(steel,s*.177,.528,-1.21,.075,.14,.46,(.14,0,-s*.22))
 for j in range(5):plate(ice if j==1 else copper,s*.176,.61,-1.4+j*.053,.041,.012,.019)
spine(slate,[(-1.44,0,.577,.073,.068),(-1.32,0,.591,.126,.112),(-1.17,0,.59,.117,.116),(-1.11,0,.592,.059,.077)])
plate(black,0,.618,-1.413,.217,.075,.05,(.25,0,0))
plate(ice,0,.633,-1.446,.157,.009,.006)
plate(black,0,.516,-1.72,.352,.119,.173,(.27,0,0),.76)
for j in range(3):plate(ice,.098*(j-1),.544,-1.636,.072,.042,.008)
joint('Dorsal')
for s in [-1,1]:
 spine(carbon,[(.01,.26*s,.396,.058,.044),(.37,.287*s,.366,.074,.061),(1.37,.231*s,.193,.056,.052),(1.92,.105*s,.078,.03,.026)])
 strut(copper,(.306*s,.434,.28),(.26*s,.235,1.32),.017)
 for i in range(5):
  plate(steel,.28*s,.437-.041*i,.308+i*.184,.14,.026,.055,(.21,0,0))
spine(pearl,[(-.17,0,.51,.225,.058),(.21,0,.521,.259,.036),(1.24,0,.309,.184,.048),(1.96,0,.087,.038,.027)])
plate(vermilion,0,.451,.738,.089,.017,1.03,(.209,0,0),.42)
for j in range(5):plate(slate,0,.377-j*.022,1.124+.078*j,.253-.023*j,.023,.045,(.32,0,0))
joint('Inlet')
spine(steel,[(-2.092,0,-.044,.191,.139),(-2.025,0,-.042,.226,.164),(-1.77,0,-.031,.312,.215)])
plate(black,0,-.039,-2.101,.353,.225,.025)
for j in range(6):plate(slate,0,-.125+.036*j,-2.121,.282,.014,.032,(.42,0,0))
for s in [-1,1]:
 spine(pearl,[(-2.081,.176*s,.023,.034,.086),(-1.52,.293*s,.117,.104,.152),(-.81,.352*s,.141,.134,.214),(-.27,.423*s,.182,.071,.181)])
 spine(vermilion,[(-1.88,.247*s,.011,.022,.018),(-1.43,.387*s,.059,.047,.034),(-.36,.482*s,.074,.023,.046)])
vents(0,.489,-.611,.273,8,.104)
joint('Turbine')
for i in range(18):
 a=i*tau/18
 def pad(c,r,z,w,h,l,pitch=0):
  plate(c,r*cos(a),r*sin(a),z,w,h,l,(0,pitch,a))
 pad(black,.415,1.814,.06,.156,.246,-.11)
 pad(steel,.445,1.815,.016,.102,.194,-.12)
 pad(copper if i%3 else gold,.42,1.947,.046,.107,.043)
 pad(carbon,.429,1.514,.039,.127,.122)
 pad(pearl,.452,1.521,.012,.041,.058)
for s in [-1,1]:
 spine(pearl,[(.012,.436*s,.126,.053,.176),(.76,.418*s,.118,.075,.187),(1.24,.378*s,.074,.077,.183),(1.56,.35*s,.043,.042,.113)])
 strut(black,(s*.478,.023,.17),(s*.447,.023,1.34),.042)
 strut(copper,(s*.488,.023,.22),(s*.458,.023,1.31),.025)
 for j in range(6):plate(slate,s*(.499-.005*j),.032,.32+.162*j,.06,.123,.056)
hub(.455,.05,.69,.162)
joint('Hatch')
spine(carbon,[(-.664,0,-.013,.243,.035),(-.484,0,.029,.309,.061),(.398,0,.026,.306,.059),(.644,0,-.004,.211,.024)])
spine(pearl,[(-.626,0,.025,.202,.02),(-.45,0,.093,.275,.024),(.263,0,.105,.27,.024),(.569,0,.045,.206,.023)])
vents(0,.131,-.203,.327,5,.067)
plate(vermilion,0,.115,.313,.495,.027,.124,(.22,0,0))
for s in [-1,1]:
 strut(steel,(.308*s,.055,-.42),(.308*s,.05,.435),.027)
 for i in range(3):plate(slate,s*.242,.124,-.311+i*.21,.039,.022,.073)
joint('Spar')
spine(slate,[(-1.41,.43,.04,.052,.045),(-.514,.854,.061,.192,.067),(.41,1.19,.014,.192,.064),(1.438,.811,.052,.074,.057)])
for i in range(9):
 x=1.484+i*.103;z=-.421+i*.089
 plate(steel,x,.13,z,.075,.038,.122,(0,-.61,0))
 plate(black,x,.153,z,.028,.012,.091,(0,-.61,0))
for i in range(5):
 z=.437+i*.192
 plate(slate,2.411,.102,z,.173,.091,.108)
 plate(pearl,2.411,.152,z,.121,.018,.074)
 strut(copper,(2.408,.155,z),(2.408,.174,z),.024,n=6)
# Reinforced underside, actuator rail, exposed launch shoes.
for x in [1.2,1.72]:
 plate(carbon,x,-.096,.48,.176,.11,1.051,(0,0,0),.35)
 strut(steel,(x,-.152,.115),(x,-.152,1.001),.029)
 for z in [.28,.81]:plate(copper,x,-.159,z,.122,.061,.061)
joint('Crown')
for s in [-1,1]:
 spine(snow,[(-.46,.087*s,.395,.031,.024),(-.295,.144*s,.492,.069,.041),(-.101,.159*s,.516,.073,.046),(.179,.117*s,.447,.049,.041)])
 plate(vermilion,.192*s,.328,.197,.062,.057,.12)
 strut(black,(.208*s,.161,.165),(.196*s,.393,.222),.032)
plate(black,0,.277,.257,.289,.187,.051)
for i in range(4):plate(steel,0,.223+i*.033,.294,.204,.013,.035,(-.29,0,0))
plate(ice,0,.372,.281,.147,.019,.023)
joint('Mantle')
hub(.451,.073,.03,.149)
spine(pearl,[(-.31,.262,.153,.113,.062),(-.18,.294,.193,.177,.119),(.183,.287,.185,.179,.109),(.355,.243,.121,.122,.078)])
plate(carbon,.38,.088,.328,.185,.174,.094,(0,.24,-.16))
for j in range(4):plate(steel,.383,.052+.032*j,.384,.133,.014,.045,(-.35,0,0))
plate(vermilion,.268,.23,.313,.194,.046,.134,(.54,0,0))
joint('Forearm')
hub(.175,-.035,0,.127)
spine(pearl,[(-.215,.087,-.278,.051,.141),(-.122,.147,-.28,.062,.225),(.128,.15,-.269,.061,.22),(.201,.083,-.258,.042,.17)])
plate(carbon,.213,-.267,0,.036,.369,.146,(.08,0,0))
plate(vermilion,.24,-.307,0,.019,.205,.054)
for j in range(3):plate(steel,.228,-.155+j*.033,0,.034,.016,.118)
joint('Digits')
for j in range(4):
 z=(j-1.5)*.067
 plate(steel,.031,-.054,z,.138,.133,.061,(0,0,-.18))
 plate(carbon,.002,-.134,z,.097,.078,.057,(0,0,-.72))
 plate(pearl,.106,-.048,z,.038,.094,.051,(0,0,-.18))
 strut(copper,(.045,-.104,z-.032),(.045,-.104,z+.032),.024)
plate(slate,-.081,-.056,-.101,.081,.149,.091,(.42,0,.2))
joint('Shin')
hub(.138,-.02,0,.115)
plate(pearl,.147,-.352,.024,.101,.396,.264,(.138,0,-.086),.44)
plate(carbon,.197,-.36,.058,.063,.329,.124,(.15,0,-.09))
strut(steel,(.213,-.236,.067),(.19,-.506,.027),.022)
plate(vermilion,.167,-.519,-.022,.064,.045,.247)
for i in range(4):
 plate(steel,0,-.269-i*.063,.221,.257,.026,.069,(-.29,0,0))
plate(slate,0,-.392,.233,.076,.362,.045)
plate(ice,0,-.386,.257,.029,.185,.009)
joint('Sabatons')
spine(slate,[(-.409,0,-.039,.104,.035),(-.293,0,-.018,.168,.087),(-.079,0,.003,.159,.095),(.164,0,-.018,.132,.071)])
plate(pearl,0,.061,-.249,.246,.073,.244,(-.28,0,0),.79)
plate(vermilion,0,.024,-.378,.206,.035,.047)
for j in range(3):plate(black,0,.081+j*.014,-.244+.045*j,.214,.023,.024)
joint('Vertebra')
for i in range(7):
 y=.411-i*.123
 plate(carbon,0,y,.352,.376,.115,.161)
 plate(steel,0,y,.451,.081,.096,.046)
 for s in [-1,1]:
  plate(copper,s*.102,y,.443,.065,.043,.04)
  plate(pearl,s*.196,y,.359,.123,.059,.107,(0,.24*s,.16*s))
# Bevel exposed edges and bake weighted shading to each independent assembly.
for name,(verts,faces,colors) in parts.items():
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
 bm=bmesh.new();bm.from_mesh(mesh)
 bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
 for f,c in zip(bm.faces,colors): f.material_index=list(dict.fromkeys(colors)).index(c)
 if not lite: bmesh.ops.bevel(bm,geom=list(bm.edges),offset=.005 if name in ['Turbine','Digits','Crown','Shin','Spar'] else .009,segments=1,affect='EDGES',clamp_overlap=True)
 bm.to_mesh(mesh);bm.free()
 palette=[tuple((v/255)**2.2 for v in bytes.fromhex(c))+(1,) for c in dict.fromkeys(colors)]
 attr=mesh.color_attributes.new(name='Finish',type='BYTE_COLOR',domain='CORNER')
 for f in mesh.polygons:
  color=palette[f.material_index];f.material_index=0
  for i in f.loop_indices:attr.data[i].color=color
 ob=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(ob)
 mesh.color_attributes.active_color=attr
bpy.ops.export_scene.gltf(filepath=os.path.abspath('assets/kestrel-lite.glb' if lite else 'assets/kestrel.glb'),export_format='GLB',export_yup=False,export_materials='NONE',export_normals=True,export_colors=True,export_texcoords=False,export_animations=False)
