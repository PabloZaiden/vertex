import * as T from 'three'

// Fixed pools keep cascades from allocating meshes or changing pipelines.
export function wrecks(scene,cam){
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
 // Layer soft puffs in world space. The mask is generated once before warmup.
 const pixels=new Uint8Array(64*64*4).fill(255)
 for(let i=0;i<4096;i++){
 const x=(i%64-31.5)/32,y=(Math.floor(i/64)-31.5)/32
 const noise=1+.14*Math.sin(x*14+y*3)*Math.sin(y*16-x*5)
 pixels[i*4+3]=Math.round(152*Math.max(0,1-x*x-y*y)**2*noise)
 }
 const mask=new T.DataTexture(pixels,64,64)
 mask.magFilter=mask.minFilter=T.LinearFilter;mask.needsUpdate=true
 const cloud=batch(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:mask,transparent:true,depthWrite:false}),128)
 const spray=Array.from({length:6},()=>({t:3})),hot=Array.from({length:32},()=>({p:new T.Vector3(),age:0,duration:0}))
 let waterIndex=0,fireIndex=0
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
 const s=spray[waterIndex++%spray.length]
 s.x=o.x;s.z=o.z;s.r=o.ship?29:14;s.t=0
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
 const s=hot[fireIndex++%hot.length]
 s.p.copy(p);s.age=0;s.duration=duration
 }
 function tick(dt){
 cloud.cursor=0;cloud.visible=false
 foam.cursor=embers.cursor=0;foam.visible=embers.visible=false
 for(let j=spray.length-1;j>=0;j--){
 const s=spray[j],t=s.t+=dt
 if(t>=3)continue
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
 if(t>=s.duration)continue
 if(cam)for(let i=0;i<4;i++){
 const u=(t*.39+i*.25)%1
 const size=(9+17*u)*Math.sin(Math.PI*u)*Math.min(1,t*4,s.duration-t)
 obj.position.copy(s.p)
 obj.position.x+=u*u*11+Math.sin(j+i)*2
 obj.position.z+=Math.cos(i*11+j)*u*4
 obj.position.y+=2+u*18
 obj.quaternion.copy(cam.quaternion)
 obj.scale.set(size,size*1.22,1)
 put(cloud,i%2?0x403d39:0x686462)
 }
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
 for(const mesh of [slag,beams,embers,foam,cloud]){mesh.visible=false;mesh.cursor=0}
 for(const s of spray)s.t=3
 for(const s of hot)s.duration=0
 waterIndex=fireIndex=0
 }
 return {tick,reset,settle,fire}
}
