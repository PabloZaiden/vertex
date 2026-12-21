import * as T from 'three'

// Distances are normalized to the vertical field of view. A zoomed camera
// keeps the high-resolution mesh longer.
export function detailLevels(scene,land){
 const list=[],eye=new T.Vector3(),center=new T.Vector3()
 function register(mesh,levels,cutoffs,kind){
 if(!mesh.boundingSphere)mesh.computeBoundingSphere()
 // Share transform buffers across fixed WebGPU vertex layouts.
 const draws=levels.map(([,geometry,material],i)=>{
 if(!geometry)return null
 if(i===0)return mesh
 const child=mesh.clone(false)
 child.geometry=geometry;child.material=material
 if(mesh.isInstancedMesh){
 child.instanceMatrix=mesh.instanceMatrix
 child.instanceColor=mesh.instanceColor
 }
 child.visible=false
 mesh.parent.add(child)
 return child
 })
 list.push({mesh,draws,kind,levels,cutoffs,sphere:mesh.boundingSphere,level:0})
 }
 function select(camera){
 eye.setFromMatrixPosition(camera.matrixWorld)
 const scale=(globalThis.vertexBayDevice?.lowMemory?4:2)/Math.abs(camera.projectionMatrix.elements[5])
 for(const item of list){
 const {sphere,levels,cutoffs,draws}=item
 let mesh=item.mesh
 if(mesh.parent?.visible===false)continue
 center.copy(sphere.center).applyMatrix4(mesh.matrixWorld)
 const base=Math.max(0,eye.distanceTo(center)-sphere.radius)*scale
 const kind=item.kind
 // Keep the close mesh. Distant trees reuse the textured crossed canopy.
 const factor=kind==='forest'?3.6:kind==='rocks'?2.8:2.1
 const distance=base+Math.max(0,base-85)*(factor-1)
 if(kind==='rocks'&&base>1450){
 for(const d of draws)if(d)d.visible=false
 mesh.visible=false
 continue
 }
 let index=0
 while(index+1<levels.length&&distance>levels[index+1][0])index++
 if(index>item.level&&distance<levels[index][0]*1.07)index--
 item.level=index
 mesh=draws[index]
 for(const d of draws)if(d)d.visible=d===mesh
 if(!mesh)continue
 if(cutoffs){
 let lo=0,hi=cutoffs.length
 while(lo<hi){
 const mid=(lo+hi)>>1
 if(cutoffs[mid]>=distance)lo=mid+1
 else hi=mid
 }
 mesh.count=lo
 mesh.visible=lo>0
 }
 }
 }
 scene.onBeforeRender=(renderer,root,camera)=>{
 // WebGPU nests the directional shadow pass inside the main render.
 // The orthographic light camera must not overwrite the player’s LOD,
 // visibility or instance counts while the main draw list is in use.
 if(!land.visible||camera.isOrthographicCamera)return
 select(camera)
 }
 const detail=(mesh,tiers,cutoffs,kind='buildings')=>register(mesh,[[0,mesh.geometry,mesh.material],...tiers.map(([d,g,m])=>[d,g,m||mesh.material])],cutoffs,kind)
 return detail
}
