import * as T from 'three'

// Distances are normalized to the vertical field of view. A zoomed camera
// keeps the high-resolution mesh longer. The mirror draws a separate list.
export function detailLevels(scene,mirrorCamera,land=scene,native=false){
 const list=[],eye=new T.Vector3(),center=new T.Vector3()
 let profile
 const proxies=new Map()
 function diffuse(material){
 if(!proxies.has(material))proxies.set(material,new T.MeshLambertMaterial({
 color:material.color??0xffffff,map:material.map,side:material.side,alphaTest:material.alphaTest
 }))
 return proxies.get(material)
 }
 function register(mesh,levels,cutoffs,kind){
 if(!mesh.boundingSphere)mesh.computeBoundingSphere()
 // Share transform buffers across fixed WebGPU vertex layouts.
 const draws=native?levels.map(([,geometry,material],i)=>{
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
 }):null
 list.push({mesh,draws,kind,levels,cutoffs,sphere:mesh.boundingSphere,level:0})
 }
 function select(camera,mirror){
 eye.setFromMatrixPosition(camera.matrixWorld)
 const scale=(mirror?(profile?.mirrorLOD?7:2.8):(profile?.sceneLOD?1.85:1))*2/Math.abs(camera.projectionMatrix.elements[5])
 for(const item of list){
 const {sphere,levels,cutoffs,draws}=item
 let mesh=item.mesh
 if(mesh.parent?.visible===false)continue
 center.copy(sphere.center).applyMatrix4(mesh.matrixWorld)
 const base=Math.max(0,eye.distanceTo(center)-sphere.radius)*scale
 const reflected=mirror&&profile?.proxy
 const kind=item.kind
 // Keep the close mesh. Distant trees reuse the textured crossed canopy.
 const factor=reflected?4:mirror?1:kind==='forest'&&profile?.forest?3.6:
 kind==='rocks'&&profile?.rocks?2.8:kind==='buildings'&&profile?.buildings?2.1:1
 const distance=base+Math.max(0,base-(reflected?0:85))*(factor-1)
 if(kind==='rocks'&&(reflected&&base>1200||!mirror&&profile?.rocks&&base>1450)){
 if(draws)for(const d of draws){if(d)d.visible=false}
 mesh.visible=false
 continue
 }
 let index=0
 while(index+1<levels.length&&distance>levels[index+1][0])index++
 if(!mirror){
 if(index>item.level&&distance<levels[index][0]*1.07)index--
 item.level=index
 }
 if(draws){
 mesh=draws[index]
 for(const d of draws)if(d)d.visible=d===mesh
 if(!mesh)continue
 }else{
 const [,geometry,material]=levels[index]
 mesh.visible=!!geometry
 if(!geometry)continue
 mesh.geometry=geometry
 const cheap=reflected||!mirror&&kind==='rocks'&&profile?.rocks&&base>220
 mesh.material=cheap&&material.isMeshStandardMaterial?diffuse(material):material
 }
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
 scene.onBeforeRender=(renderer,root,camera)=>{
 // WebGPU nests the directional shadow pass inside the main render.
 // The orthographic light camera must not overwrite the player’s LOD,
 // visibility or instance counts while the main draw list is in use.
 if(!land.visible||native&&camera.isOrthographicCamera)return
 select(camera,camera===mirrorCamera)
 }
 const detail=(mesh,tiers,cutoffs,kind='buildings')=>register(mesh,[[0,mesh.geometry,mesh.material],...tiers.map(([d,g,m])=>[d,g,m||mesh.material])],cutoffs,kind)
 detail.setProfile=value=>{profile=value}
 return detail
}
