import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import liteKit from './assets/kestrel-lite.glb'
import fullKit from './assets/kestrel.glb'
const {smoothstep,clamp,lerp}=T.MathUtils

// The socket map is populated synchronously; only the machined shells need
// decoding. A private manager avoids recursively firing the game's load gate.
export function kestrel({root,body,helmet,arms,legs,knees,emitters,ports,jets,boots,guards,wings,engines,mechanisms,rigs,keel,panelFinish,group,part,combinePanels}){
 const tuckedRotation=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2)
 const orientation=new T.Quaternion()
 const mounts=[],hands=[],links=[],doors=[],cannons=[]
 const mount=(name,parent,side=1)=>mounts.push({name,parent,side})
 const nose=group(keel),radome=group(nose)
 nose.position.set(0,-.22,-2.58)
 radome.position.copy(nose.position).negate()
 const tail=group(keel)
 // Separate the fairings at their service joints. Only intersected station
 // profiles get new rings. The original contour remains continuous in flight.
 function section(parent,stations){
 const result=[]
 for(const [a,b,socket] of parent===keel?
 [[-Infinity,-2.58,radome],[-2.58,.25,keel],[.25,Infinity,tail]]:
 [[-Infinity,-.24,parent.userData.cowl],[-.24,Infinity,parent]]){
 const rows=[]
 for(let i=0;i<stations.length;i++){
 const p=stations[i],q=stations[i+1]
 if(p[0]>=a&&p[0]<=b)rows.push(p)
 if(q)for(const z of [a,b])if(p[0]<z&&z<q[0]){
 rows.push(p.map((v,j)=>lerp(v,q[j],(z-p[0])/(q[0]-p[0]))))
 }
 }
 if(rows.length>1)result.push([socket,rows])
 }
 return result
 }
 mount('Cockpit',keel);mount('Dorsal',tail);mount('Crown',helmet);mount('Vertebra',body)
 const bridge=group(root)
 const tube=new T.CylinderGeometry(1,1,1,12)
 for(const s of [-1,1]){
 part(bridge,0x1a2736,s*.19,0,0,.105,1,.105,tube)
 part(bridge,0xb5bec4,s*.19,.14,0,.071,1.21,.071,tube)
 }
 combinePanels(bridge)
 const up=new T.Vector3(0,1,0),span=new T.Vector3(),anchor=new T.Vector3()
 function link(parent,a,b,width){
 const base=group(parent),pin=group(parent)
 part(base,0x263542,0,.5,0,width,1,width,tube)
 for(const h of [.11,.79,.95])part(base,h===.79?0xfb661d:0xa5bbcb,0,h,0,width*1.18,.082,width*1.18,tube)
 part(pin,0xb7c2c9,0,.5,0,width*.59,1,width*.59,tube)
 combinePanels(base);combinePanels(pin)
 links.push({base,pin,a,b})
 }
 function side(i,fin,cowl){
 const s=i?1:-1,wing=wings[i],engine=engines[i]
 const gun=group(ports[i])
 gun.name='Kestrel.cannon'
 gun.position.set(0,-.026,-.19)
 const bore=new T.CylinderGeometry(1,1,1,10)
 for(const [z,r,d,color] of [[0,.095,.21,0x1c2731],[-.138,.065,.104,0x7e8993],[-.201,.074,.038,0xd76821],[-.244,.056,.052,0x132233]]){
 part(gun,color,0,0,z,r,d,r,bore).rotation.x=Math.PI/2
 }
 for(let j=0;j<6;j++){
 const a=j*Math.PI/3
 part(gun,0x758494,.052*Math.sin(a),.052*Math.cos(a),-.119,.016,.227,.016,bore).rotation.x=Math.PI/2
 }
 combinePanels(gun);cannons.push({gun,recoil:0})
 const palm=group(emitters[i].elbow)
 palm.position.set(s*.013,-.63,-.009)
 hands.push(palm)
 mount('Inlet',cowl,s);mount('Turbine',engine,s);mount('Hatch',rigs[i].lid,s)
 mount('Spar',wing,s);mount('Mantle',guards[i],s)
 mount('Forearm',emitters[i].elbow,s);mount('Digits',palm,s)
 mount('Shin',knees[i],s);mount('Sabatons',boots[i],s)
 const door=group(keel)
 door.position.set(.594*s,-.19,-.4)
 doors.push(door)
 part(door,0x313c47,-s*.254,-.159,.18,.557,.084,1.94)
 for(let j=0;j<6;j++)part(door,0x8796a1,-s*.268,-.211,-.45+j*.217,.407,.031,.084).rotation.x=-.21
 combinePanels(door)
 link(root,new T.Vector3(s*.38,.131,.12),{object:wing,local:new T.Vector3(s*.67,.03,.12)},.078)
 link(root,new T.Vector3(s*.29,-.18,-.13),{object:engine,local:new T.Vector3(-s*.22,.07,.16)},.089)
 link(legs[i],new T.Vector3(.093*s,-.411,.171),{object:knees[i],local:new T.Vector3(.093*s,-.147,.174)},.037)
 link(arms[i],new T.Vector3(s*.106,-.309,.116),{object:emitters[i].elbow,local:new T.Vector3(s*.119,-.144,.091)},.032)
 mechanisms[i].fin=fin
 }
 async function load(lite){
 const kit=lite?liteKit:fullKit
 const file=await new GLTFLoader(new T.LoadingManager()).parseAsync(kit.buffer.slice(kit.byteOffset,kit.byteOffset+kit.byteLength),'')
 const geometries=new Map()
 for(const {name,parent,side} of mounts){
 const source=file.scene.getObjectByName(name)
 if(!source?.geometry?.attributes.color)throw Error('Missing Kestrel assembly '+name)
 if(!geometries.has(name)){
 const geo=source.geometry
 // Opaque RGB, same vertex layout as the existing flight panels.
 const color=geo.attributes.color,values=new Float32Array(color.count*3)
 for(let i=0;i<color.count;i++){
 values[3*i]=color.getX(i);values[3*i+1]=color.getY(i);values[3*i+2]=color.getZ(i)
 }
 geo.setAttribute('color',new T.BufferAttribute(values,3))
 geometries.set(name,geo)
 }
 const mesh=new T.Mesh(geometries.get(name),panelFinish)
 mesh.name='Kestrel.'+name;mesh.scale.x=side
 mesh.castShadow=mesh.receiveShadow=true
 parent.add(mesh)
 }
 }
 function articulate(form,loads,grip){
 const deploy=smoothstep(form,.11,.94),fold=smoothstep(form,1,2)
 const lock=smoothstep(form,1.22,1.95),open=Math.sin(Math.PI*deploy)
 const tucked=1-deploy
 if(tucked>0){
 body.quaternion.slerp(orientation.copy(root.quaternion).multiply(tuckedRotation),tucked)
 body.position.set(0,-.238*tucked-.34*open,-.26*tucked).applyQuaternion(root.quaternion)
 for(const jet of jets)if(deploy<.48)jet.visible=false
 helmet.rotation.x=lerp(helmet.rotation.x,-.59,tucked)
 }
 // The canopy slides over the spine. The radome doubles back underneath
 // it before the tail translates along a separate pair of longerons.
 nose.rotation.x=-Math.PI*smoothstep(form,.96,1.74)
 tail.position.set(0,-.44*lock,-1.84*lock)
 keel.rotation.x=1.57*fold
 keel.position.set(0,.52*deploy-2.18*fold,.74*fold)
 anchor.set(0,0,-.52).applyQuaternion(keel.quaternion).add(keel.position)
 bridge.position.copy(anchor).multiplyScalar(.5)
 bridge.scale.y=anchor.length()
 bridge.quaternion.setFromUnitVectors(up,anchor.normalize())
 for(let i=0;i<2;i++){
 const s=i?1:-1
 const {fin}=mechanisms[i],e=engines[i]
 const intake=e.userData.cowl
 intake.position.set(0,-.068*lock,.76*deploy+.59*lock)
 fin.rotation.z=-s*(.39+1.99*lock+.12*loads.brake)
 doors[i].rotation.z=s*(1.33*open+.31*deploy)
 const cannon=cannons[i]
 cannon.recoil*=Math.exp(-loads.delta*25)
 cannon.gun.position.z=-.035-.15*deploy+.1*cannon.recoil
 cannon.gun.rotation.z+=s*loads.delta*(2*deploy+47*cannon.recoil)
 hands[i].rotation.x=.21+.98*grip+.26*loads.pull
 hands[i].rotation.z=s*.41*grip
 if(tucked>0){
 arms[i].rotation.x=lerp(arms[i].rotation.x,.15,tucked)
 emitters[i].elbow.rotation.x=lerp(emitters[i].elbow.rotation.x,-.22,tucked)
 arms[i].rotation.z=lerp(arms[i].rotation.z,s*.07,tucked)
 legs[i].rotation.x=lerp(legs[i].rotation.x,.8,tucked)
 knees[i].rotation.x=lerp(knees[i].rotation.x,-2.21,tucked)
 }
 }
 for(const {base,pin,a,b} of links){
 span.copy(b.local).applyQuaternion(b.object.quaternion).add(b.object.position).sub(a)
 const len=span.length()
 base.position.copy(a);pin.position.copy(a).addScaledVector(span,.41)
 base.scale.y=.56*len;pin.scale.y=.59*len
 base.quaternion.setFromUnitVectors(up,span.normalize());pin.quaternion.copy(base.quaternion)
 }
 }
 return {section,side,articulate,load,tail,radome,shoot(i){cannons[i].recoil=1}}
}
