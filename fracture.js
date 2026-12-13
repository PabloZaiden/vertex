import * as T from 'three'
const V=T.Vector3
// One instanced batch, preallocated alongside the rest of the combat FX.
// Launch fragments into the free half-space of the actual surface struck.
export function fracture(scene){
 const count=84
 const surface=new T.MeshStandardMaterial({metalness:.48,roughness:.27,side:T.DoubleSide})
 const chips=new T.InstancedMesh(new T.TetrahedronGeometry(1),surface,count)
 const data=Array.from({length:count},()=>({at:new V(),speed:new V(),scale:new V(),spin:0,life:0}))
 const axis=new V(),side=new V(),normal=new V(),offset=new V(),up=new V(0,1,0)
 const obj=new T.Object3D(),color=new T.Color()
 const glass=[0x95bcd1,0x263b46,0x4d788b,0xb2d5df,0x152d3c]
 const stone=[0x33353a,0x545458,0x807d74,0xaca79d,0x292b2e]
 let elapsed=0
 chips.frustumCulled=false;chips.visible=false
 chips.instanceMatrix.setUsage(T.DynamicDrawUsage)
 for(let i=0;i<count;i++)chips.setColorAt(i,color)
 scene.add(chips)
 function strike(p,kind,face){
 const wall=kind==='wall',pieces=wall?glass:stone
 normal.copy(face||up)
 axis.set(1,0,0)
 if(wall)axis.crossVectors(up,normal).normalize()
 side.crossVectors(normal,axis)
 for(let i=0;i<count;i++){
 const d=data[i],a=i*2.4,r=Math.random(),size=.065+r**3*.62
 offset.copy(axis).multiplyScalar(Math.cos(a)).addScaledVector(side,Math.sin(a))
 d.at.copy(p).addScaledVector(offset,Math.random()*1.26)
 d.speed.copy(offset).multiplyScalar(3+Math.random()*17).addScaledVector(normal,4+Math.random()*14)
 d.speed.y+=wall?4:0
 d.scale.set(size,size*(.44+.57*Math.random()),size*(wall?.084:.65))
 d.life=.75+Math.random()*1.1
 d.spin=(Math.random()-.5)*29
 chips.setColorAt(i,color.setHex(pieces[i%pieces.length]))
 }
 chips.instanceColor.needsUpdate=true;elapsed=0;chips.visible=true
 }
 function update(dt){
 if(!chips.visible)return
 elapsed+=dt
 if(elapsed>1.86){chips.visible=false;return}
 for(let i=0;i<count;i++){
 const d=data[i]
 d.speed.y-=dt*29
 d.at.addScaledVector(d.speed,dt)
 if(d.at.y<.46&&d.speed.y<0){d.at.y=.46;d.speed.multiplyScalar(.46);d.speed.y*=-1}
 obj.position.copy(d.at)
 obj.rotation.set(elapsed*d.spin,i+elapsed*8,i*61.2+elapsed*d.spin*.7)
 obj.scale.copy(d.scale).multiplyScalar(1-T.MathUtils.smoothstep(elapsed,d.life*.6,d.life))
 obj.updateMatrix();chips.setMatrixAt(i,obj.matrix)
 }
 chips.instanceMatrix.needsUpdate=true
 }
 return {strike,update,reset(){chips.visible=false}}
}
