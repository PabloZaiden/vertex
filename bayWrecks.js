import * as T from 'three'

// Fixed pools keep cascades from allocating meshes or changing pipelines.
export function wrecks(scene){
 const obj=new T.Object3D(),c=new T.Color()
 function batch(shape,material,n){
 const mesh=new T.InstancedMesh(shape,material,n)
 mesh.visible=false;mesh.frustumCulled=false
 scene.add(mesh)
 for(let i=0;i<n;i++)mesh.setColorAt(i,c.set(0xffffff))
 mesh.cursor=0
 return mesh
 }
 const slag=batch(new T.DodecahedronGeometry(1),new T.MeshStandardMaterial({roughness:.93}),1536)
 const beams=batch(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.52,metalness:.7}),768)
 const embers=batch(new T.IcosahedronGeometry(1),new T.MeshBasicMaterial(),192)
 const foam=batch(new T.IcosahedronGeometry(1),new T.MeshBasicMaterial({transparent:true,opacity:.7,depthWrite:false}),384)
 const spray=[],hot=[]
 function put(mesh,color){
 const i=mesh.cursor++%mesh.instanceMatrix.count
 mesh.count=Math.min(mesh.cursor,mesh.instanceMatrix.count)
 obj.updateMatrix()
 mesh.setMatrixAt(i,obj.matrix)
 mesh.setColorAt(i,c.set(color))
 mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
 mesh.visible=true
 }
 function settle(o){
 const sea=o.ship||o.kind==='Span'||o.kind==='Pier'
 if(sea){
 if(spray.length===6)spray.shift()
 spray.push({x:o.x,z:o.z,r:o.ship?29:14,t:0})
 return
 }
 const ground=o.kind==='Skybridge'?17:o.base
 const width=Math.min(60,o.w),depth=Math.min(80,o.d)
 const size=Math.min(4.5,width*.14,depth*.25)
 const count=Math.min(96,Math.ceil(width*depth/13))
 for(let i=0;i<count;i++){
 const a=i*2.4,r=Math.sqrt((i+.5)/count),k=size*(1.16-r*.71)
 obj.position.set(o.x+Math.cos(a)*r*width*.53,ground+k*.18,o.z+Math.sin(a)*r*depth*.53)
 obj.rotation.set(.45*Math.sin(i),a,.38*Math.cos(i*7))
 obj.scale.set(1.72*k,.73*k,1.25*k)
 put(slag,[0x393737,0x262930,0x544f48,0x343d42,0x67615c][i%5])
 if(i%2===0){
 obj.position.y+=k*.67
 obj.scale.set(k*3.4,k*.13,k*(i%4?.22:.65))
 obj.rotation.z+=Math.sin(i*.84)*.46
 put(beams,i%4?0x393135:0x74675e)
 }
 if(i%8===0)fire(obj.position,4+k)
 }
 }
 function fire(p,duration){
 if(hot.length===32)hot.shift()
 hot.push({p:p.clone(),age:0,duration})
 }
 function tick(dt){
 foam.cursor=embers.cursor=0;foam.visible=embers.visible=false
 for(let j=spray.length-1;j>=0;j--){
 const s=spray[j],t=s.t+=dt
 if(t>=3){spray.splice(j,1);continue}
 for(let i=0;i<64;i++){
 const a=i*2.4,r=s.r*(.52+t*.43+.17*Math.cos(i*14))
 const h=Math.max(0,(13+7*Math.cos(i*3))*t-10*t*t)
 const k=(1-t/3)*(1.7+.6*Math.sin(i))
 obj.position.set(s.x+Math.sin(a)*r,.3+h*.55,s.z+Math.cos(a)*r)
 obj.scale.set(k*2,k*.21+h*.67,k)
 obj.rotation.set(.4*!!h,a,0)
 put(foam,i%2?0xc4e0df:0x9bbfc9)
 }
 }
 for(let j=hot.length-1;j>=0;j--){
 const s=hot[j],t=s.age+=dt
 if(t>=s.duration){hot.splice(j,1);continue}
 for(let i=0;i<6;i++){
 const f=(i/6+t*.87)%1,k=(1-f)*Math.min(1,s.duration-t)
 obj.position.copy(s.p)
 obj.position.x+=f*(1+Math.sin(i*7+t*4))
 obj.position.y+=f*4
 obj.position.z+=Math.sin(i*3)*.8
 obj.rotation.set(t,i,-.4)
 obj.scale.set(.48*k,1.22*k,.44*k)
 put(embers,c.setRGB(5*k,.14+k*k*.68,.025))
 }
 }
 }
 function reset(){
 for(const mesh of [slag,beams,embers,foam]){mesh.visible=false;mesh.cursor=0}
 spray.length=hot.length=0
 }
 return {tick,reset,settle,fire}
}
