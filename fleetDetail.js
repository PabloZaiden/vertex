import * as T from 'three'

// One reduced surface per rigid joint, shared by all copies of this aircraft.
// Weld only within one paint and normal sector so bright edges stay sharp.
const finish=new T.MeshStandardMaterial({vertexColors:true,roughness:.41,metalness:.66})
function surface(parts){
 const pos=[],rgb=[],indices=[],v=new T.Vector3(),n=new T.Vector3(),normal=new T.Matrix3()
 const c=new T.Color()
 for(const part of parts){
 part.updateMatrix()
 const {index,attributes:a}=part.geometry
 const cells=new Map(),lookup=[]
 normal.getNormalMatrix(part.matrix)
 for(let i=0;i<a.position.count;i++){
 v.fromBufferAttribute(a.position,i).applyMatrix4(part.matrix)
 n.fromBufferAttribute(a.normal,i).applyMatrix3(normal)
 const x=Math.abs(n.x),y=Math.abs(n.y),z=Math.abs(n.z)
 const axis=x>y&&x>z?Math.sign(n.x):y>z?2*Math.sign(n.y):3*Math.sign(n.z)
 if(a.color)c.fromBufferAttribute(a.color,i)
 else c.copy(part.material.color)
 const key=Math.round(v.x*12)+','+Math.round(v.y*12)+','+Math.round(v.z*12)+','+axis+','+c.getHex(T.LinearSRGBColorSpace)
 if(!cells.has(key)){
 cells.set(key,pos.length/3)
 pos.push(v.x,v.y,v.z);rgb.push(c.r,c.g,c.b)
 }
 lookup.push(cells.get(key))
 }
 const at=i=>lookup[index?index.getX(i):i]
 for(let i=0;i<(index?.count??lookup.length);i+=3){
 const a=at(i),b=at(i+1),c=at(i+2)
 if(a!==b&&b!==c&&a!==c)indices.push(a,b,c)
 }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geometry.setIndex(indices);geometry.computeVertexNormals()
 return geometry
}
export function prepareFleetDetail(hull){
 const joints=[]
 hull.traverse(o=>{if(o.isGroup)joints.push(o)})
 for(const joint of joints){
 const parts=joint.children.filter(m=>m.isMesh&&m.visible&&!m.name&&!m.children.length&&m.material.isMeshStandardMaterial&&!m.material.map&&!m.material.transparent&&m.geometry.attributes.normal)
 if(!parts.length)continue
 const geometry=surface(parts)
 if(!geometry.index.count)continue
 for(const part of parts)part.userData.closePanel=true
 const mesh=new T.Mesh(geometry,finish)
 mesh.userData.farPanel=true;mesh.visible=false
 joint.add(mesh)
 }
}
export function bindFleetDetail(f){
 const near=[],far=[]
 f.hull.traverse(o=>{
 if(o.userData.closePanel)near.push(o)
 if(o.userData.farPanel)far.push(o)
 })
 let reduced=false
 f.detail=(camera,forceFull=false)=>{
 const distance=camera.position.distanceToSquared(f.g.position)
 const radius=(reduced?83:103)*f.spec.scale*camera.projectionMatrix.elements[5]/1.65
 const next=!forceFull&&!f.grabbed&&distance>radius*radius
 if(next===reduced)return
 reduced=next
 for(const o of near)o.visible=!next
 for(const o of far)o.visible=next
 }
}
