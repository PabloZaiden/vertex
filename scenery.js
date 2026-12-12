import * as T from 'three'
import {districts} from './districts.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const V=T.Vector3
// One draw call per rigid assembly. Static pieces share the city's environment.
function assembly(parent,build){
 const shapes=[]
 function box(x,y,z,w,h,d,color,angle=0,geo=new T.BoxGeometry()){
 const g=geo.index?geo.toNonIndexed():geo
 g.scale(w,h,d);g.rotateZ(angle);g.translate(x,y,z)
 g.deleteAttribute('uv')
 const colors=new Float32Array(g.attributes.position.count*3),tint=new T.Color(color)
 for(let i=0;i<colors.length;i+=3)tint.toArray(colors,i)
 g.setAttribute('color',new T.BufferAttribute(colors,3));shapes.push(g)
 }
 build(box)
 const mesh=new T.Mesh(mergeGeometries(shapes),new T.MeshStandardMaterial({vertexColors:true,roughness:.43,metalness:.37}))
 parent.add(mesh)
 return mesh
}
export function scenery({scene,glass,sun,rim}){
 const world=new T.Group();scene.add(world)
 const on=Array(6).fill(0)
 glass.uniforms.online={value:on}
 glass.uniforms.night={value:0}
 glass.uniforms.sweep={value:0}
 const sky=scene.userData.skyTint
 const gold=new T.MeshBasicMaterial({color:0xffc563,transparent:true,opacity:.86,depthWrite:false,side:T.DoubleSide})
 const mark=new T.Group();world.add(mark)
 const ring=new T.Mesh(new T.TorusGeometry(1,.033,8,64),gold);mark.add(ring)
 const beam=new T.Mesh(new T.CylinderGeometry(.07,.36,34,8,1,true),new T.MeshBasicMaterial({color:0xffc465,transparent:true,opacity:.29,depthWrite:false}))
 beam.position.y=17;mark.add(beam)
 const relay=assembly(mark,b=>{
 b(0,.24,0,2.5,.5,2.5,0x192c43)
 b(0,1.3,0,.85,2.1,.85,0xc6d4d5)
 b(0,3,0,.19,3.7,.19,0x2c4059)
 for(let k=0;k<4;k++)b(0,3+k*.45,0,1.8-k*.29,.11,.33,0xffb548)
 })
 const rescue=assembly(mark,b=>{
 b(0,0,0,2.6,2.8,5.2,0xc44819,0,new T.SphereGeometry(.58,14,8))
 b(0,.24,-1.52,2.5,2,2.9,0x223b52,0,new T.SphereGeometry(.55,14,8))
 b(0,.26,4,.5,.55,5.8,0xe1ded1)
 b(0,.93,6.45,.24,1.93,.9,0xd14418)
 b(0,1.72,0,.16,1.5,.16,0x272936)
 for(const s of [-1,1]){
 b(s*1.1,-1.78,0,.14,.14,4.5,0x17262c)
 b(s*.85,-1.25,0,.12,1.2,.12,0x333b48,s*.45)
 b(s*1.48,0,.35,.12,1.16,.34,0xffffff)
 b(s*1.48,0,.35,.12,.35,1.16,0xffffff)
 }
 })
 const rotor=assembly(rescue,b=>{
 b(0,2.3,0,13,.08,.22,0x12162a);b(0,2.3,0,.22,.08,13,0x12162a)
 })
 const truck=assembly(mark,b=>{
 b(0,1.8,1,2.6,2.6,5,0xd37b26)
 b(0,1.45,-2.7,2.4,2.1,2.2,0x416582)
 b(0,1.98,-3.85,2.19,.74,.09,0x122332)
 for(const s of [-1,1])for(const z of [-2.7,2.6,1.4])b(s*1.16,.55,z,.38,1.1,1.1,0x141921,Math.PI/2,new T.CylinderGeometry(.5,.5,1,10))
 })
 const crate=assembly(mark,b=>{
 b(0,0,0,1.5,1.5,1.5,0x24405f)
 for(const s of [-1,1])b(0,s*.42,0,1.54,.13,1.54,0x9cfff9)
 })
 const landmark=assembly(world,b=>{
 // The working waterfront and the suspension bridge beyond the west quay.
 for(let j=0;j<4;j++){
 const z=310+j*73
 b(397,.4,z,36,1,47,0x454e5d)
 for(const s of [-1,1])b(396+s*6,20,z,2,42,2,0xe57031,s*.14)
 b(408,41,z,53,2,2,0xf99234)
 b(418,29,z,.18,24,.18,0x282c33)
 b(418,17,z,6,4,3,0x326884)
 for(let i=0;i<4;i++)b(393,2.65,z-17+i*6,10,4,4,i%2?0x426481:0x935336)
 }
 b(-453,11,300,19,2,470,0x384355)
 for(const s of [-1,1]){
 for(const z of [180,420]){
 b(-453+s*9,40,z,3,82,4,0x8f5245)
 b(-453,72,z,19,3,4,0x955e4c)
 }
 for(let j=0;j<30;j++){
 const z=75+15*j,h=7+57*Math.pow(Math.abs(Math.cos((z-180)*Math.PI/240)),2)
 b(-453+s*9,12+h/2,z,.31,h,.31,0x71483e)
 }
 }
 })
 // Moving beacon lights on reclaimed districts.
 const lamps=districts.map(d=>{
 const lamp=new T.Mesh(new T.TorusGeometry(5,.19,6,40),new T.MeshBasicMaterial({color:d.color}))
 lamp.rotation.x=Math.PI/2;world.add(lamp);return lamp
 })
 const positions=new Float32Array(900*6)
 const geo=new T.BufferGeometry()
 const attr=new T.BufferAttribute(positions,3)
 geo.setAttribute('position',attr)
 const rain=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xb9dcff,transparent:true,opacity:.28,depthWrite:false}))
 rain.frustumCulled=false;scene.add(rain)
 const scan=new T.Mesh(new T.SphereGeometry(1,32,12),new T.MeshBasicMaterial({color:0x5bf8ff,transparent:true,opacity:.18,wireframe:true,depthWrite:false}))
 world.add(scan)
 function update({mode,time,pos,target,kind,scanning,restored,anchors}){
 const live=mode!=='rush'
 world.visible=live
 for(let i=0;i<6;i++){
 on[i]=live?(restored.includes(i)?1:-1):0
 lamps[i].visible=on[i]>0
 if(lamps[i].visible)lamps[i].position.copy(anchors[i])
 }
 const night=live?.5-.5*Math.cos(time*.019):0
 const weather=live?T.MathUtils.smoothstep(-pos.z,200,395):0
 const shade=1-.8*night-.16*weather
 sun.intensity=4.8*shade;rim.intensity=2.4*(1-.54*night)
 scene.environmentIntensity=1.08*(1-.57*night)
 sky.value=shade
 glass.uniforms.night.value=night
 glass.uniforms.sweep.value=scanning
 rain.visible=weather>.05
 if(rain.visible){
 rain.position.copy(pos);rain.material.opacity=.32*weather
 for(let j=0;j<900;j++){
 const x=(j*71.19)%60-30,z=(j*37.72)%60-30,y=20-(time*37+j*12.13)%40
 attr.setXYZ(2*j,x,y,z);attr.setXYZ(2*j+1,x+.19,y-1.35,z+.06)
 }
 attr.needsUpdate=true
 }
 scan.visible=scanning>3
 if(scan.visible){scan.position.copy(pos);scan.scale.setScalar((4-scanning)*150+.3);scan.material.opacity=(scanning-3)*.22}
 mark.visible=!!target&&!['boss','ground','pursuit','patrol','saboteurs'].includes(kind)
 if(!mark.visible)return
 mark.position.copy(target)
 const gate=kind==='race'||kind==='trace'
 ring.rotation.x=gate?0:Math.PI/2
 ring.scale.setScalar(gate?17:6+Math.sin(time*3)*.35)
 ring.position.y=kind==='land'||kind==='defend'||kind==='street'||kind==='extract'?-2.03:0
 beam.visible=!gate&&pos.distanceTo(target)>12
 relay.visible=kind==='scan'||kind==='land'||kind==='defend'
 relay.position.set(3,-2.1,0)
 rescue.visible=kind==='rescue'
 rotor.rotation.y=time*19
 rescue.rotation.z=.16*Math.sin(time*3)
 truck.visible=kind==='convoy';truck.position.y=-.4
 crate.visible=kind==='cache';crate.rotation.y=time*1.7
 gold.color.setHex(scanning>0?0x68fffa:0xffc563)
 }
 return {update}
}
