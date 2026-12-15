import * as T from 'three'

// Distances are normalized to the vertical field of view. A zoomed camera
// keeps the high-resolution mesh longer. The mirror draws a separate list.
export function detailLevels(scene,mirrorCamera){
 const list=[],eye=new T.Vector3(),center=new T.Vector3()
 function register(mesh,levels,cutoffs){
 if(!mesh.boundingSphere)mesh.computeBoundingSphere()
 list.push({mesh,levels,cutoffs,sphere:mesh.boundingSphere,level:0})
 }
 function select(camera,mirror){
 eye.setFromMatrixPosition(camera.matrixWorld)
 const scale=(mirror?2.8:1)*2/Math.abs(camera.projectionMatrix.elements[5])
 for(const item of list){
 const {mesh,sphere,levels,cutoffs}=item
 center.copy(sphere.center).applyMatrix4(mesh.matrixWorld)
 const distance=Math.max(0,eye.distanceTo(center)-sphere.radius)*scale
 let index=0
 while(index+1<levels.length&&distance>levels[index+1][0])index++
 if(!mirror){
 if(index>item.level&&distance<levels[index][0]*1.07)index--
 item.level=index
 }
 const [,geometry,material]=levels[index]
 mesh.visible=!!geometry
 if(!geometry)continue
 mesh.geometry=geometry
 mesh.material=material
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
 // The mirror finishes before the main pass starts, so neither render
 // list can keep stale instance counts or materials from the other one.
 scene.onBeforeRender=(renderer,root,camera)=>select(camera,camera===mirrorCamera)
 return (mesh,tiers,cutoffs)=>register(mesh,[[0,mesh.geometry,mesh.material],...tiers.map(([d,g,m])=>[d,g,m||mesh.material])],cutoffs)
}
