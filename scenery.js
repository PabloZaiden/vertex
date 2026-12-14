import * as T from 'three'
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
 const positions=new Float32Array(900*6)
 const geo=new T.BufferGeometry()
 const attr=new T.BufferAttribute(positions,3)
 geo.setAttribute('position',attr)
 const rain=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xb9dcff,transparent:true,opacity:.28,depthWrite:false}))
 rain.frustumCulled=false;scene.add(rain)
 function update({mode,time,pos}){
 const live=mode==='practice'
 world.visible=live
 on.fill(live?-1:0)
 const night=live?.5-.5*Math.cos(time*.019):0
 const weather=live?T.MathUtils.smoothstep(-pos.z,200,395):0
 const shade=1-.8*night-.16*weather
 sun.intensity=4.8*shade;rim.intensity=2.4*(1-.54*night)
 scene.environmentIntensity=1.08*(1-.57*night)
 sky.value=shade
 glass.uniforms.night.value=night
 glass.uniforms.sweep.value=0
 rain.visible=weather>.05
 if(rain.visible){
 rain.position.copy(pos);rain.material.opacity=.32*weather
 for(let j=0;j<900;j++){
 const x=(j*71.19)%60-30,z=(j*37.72)%60-30,y=20-(time*37+j*12.13)%40
 attr.setXYZ(2*j,x,y,z);attr.setXYZ(2*j+1,x+.19,y-1.35,z+.06)
 }
 attr.needsUpdate=true
 }
 }
 return {update}
}
