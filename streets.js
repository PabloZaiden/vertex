import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export function streets(scene,texture,asphalt,heights,cam){
 let seed=378
 function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
 const roadMap=texture(1024,c=>{
 c.fillStyle='#393b42';c.fillRect(0,0,1024,1024)
 c.translate(512,512)
 for(let i=0;i<4;i++){
 c.rotate(Math.PI/2)
 for(const x of [24,63]){
 const lane=c.createLinearGradient(x-15,0,x+15,0)
 lane.addColorStop(0,'#12152400');lane.addColorStop(.5,'#10131e42');lane.addColorStop(1,'#12152400')
 c.fillStyle=lane;c.fillRect(x-15,110,30,404)
 }
 c.fillStyle='#eeb455';c.fillRect(2,170,2,344);c.fillRect(-4,170,2,344)
 c.fillStyle='#dbd5be';c.fillRect(-91,92,3,420);c.fillRect(88,92,3,420)
 for(let x=-81;x<90;x+=15)c.fillRect(x,108,8,44)
 c.fillRect(-86,164,83,5)
 for(let x=-63;x<=63;x+=126){
 c.fillRect(x,248,4,65);c.fillRect(x,377,4,65)
 }
 c.fillStyle='#171c26';c.fillRect(96,205,8,29);c.fillRect(96,412,8,29)
 for(let k=0;k<6;k++){c.fillStyle='#575760';c.fillRect(97,206+k*5,7,1)}
 }
 for(let i=0;i<85000;i++){
 c.fillStyle=rnd()<.5?'#ffffff15':'#00000026'
 c.fillRect(rnd()*1024-512,rnd()*1024-512,1+rnd()*2,1+rnd()*2)
 }
 })
 roadMap.colorSpace=T.SRGBColorSpace;roadMap.anisotropy=4
 roadMap.repeat.set(19,29)
 const ground=new T.Mesh(new T.PlaneGeometry(836,1276,38,58),new T.MeshStandardMaterial({map:roadMap,roughness:.53,metalness:.23}))
 asphalt.repeat.set(95,145)
 ground.material.bumpMap=asphalt
 ground.material.bumpScale=.012
 ground.material.onBeforeCompile=shader=>{
 shader.uniforms.cityHeight={value:heights}
 shader.fragmentShader='uniform sampler2D cityHeight;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
 #include <map_fragment>
 float grit=texture2D(bumpMap,vBumpMapUv).r;
 diffuseColor.rgb*=clamp(grit*3.,.35,1.9);
 `).replace('#include <roughnessmap_fragment>',`
 #include <roughnessmap_fragment>
 roughnessFactor=clamp(.23+.72*grit,.28,.87);
 `).replace('#include <opaque_fragment>',`
 vec3 road=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
 float cover=0.;
 for(int i=1;i<=8;i++){
 float t=float(i)*7.;
 float obstacle=texture2D(cityHeight,(road.xz+vec2(.29,-1.)*t)*vec2(1.,.8)/1024.+.5).r*255.;
 cover=max(cover,smoothstep(0.,4.,obstacle-.2*t));
 }
 outgoingLight*=mix(vec3(1.),vec3(.39,.49,.62),cover);
 #include <opaque_fragment>
 `)
 }
 ground.rotation.x=-Math.PI/2;ground.position.y=.055;scene.add(ground)
 const parts=[]
 function component(geo,x,y,z,color){
 const g=geo.index?geo.toNonIndexed():geo.clone()
 g.translate(x,y,z)
 const tint=new T.Color(color),colors=new Float32Array(g.attributes.position.count*3)
 for(let i=0;i<colors.length;i+=3)tint.toArray(colors,i)
 g.setAttribute('color',new T.BufferAttribute(colors,3))
 parts.push(g)
 }
 function box(x,y,z,w,h,d,c){component(new T.BoxGeometry(w,h,d),x,y,z,c)}
 const tire=new T.CylinderGeometry(.355,.355,.22,12).rotateZ(Math.PI/2)
 const rim=new T.CylinderGeometry(.196,.196,.235,10).rotateZ(Math.PI/2)
 const dark=0x0e1117
 for(const s of [-1,1])for(const v of [-1,1]){
 component(tire,s*.8,.372,v*1.31,dark)
 component(rim,s*.8,.372,v*1.31,0x77848d)
 }
 box(0,.17,0,2.1,.024,4.67,0x14151c)
 box(0,.392,0,1.68,.234,4.22,0x25272b)
 box(0,.61,2.129,.81,.224,.062,dark)
 box(0,.58,-2.14,.47,.16,.025,0xf8dfb9)
 for(const s of [-1,1]){
 box(s*.604,.74,2.111,.48,.155,.091,0xfff4cc)
 box(s*.582,.748,-2.11,.535,.163,.093,0xff2715)
 box(s*.84,1.012,.784,.287,.11,.155,dark)
 box(s*.772,1.127,-.26,.04,.572,.104,dark)
 }
 const cabin=new T.BoxGeometry(1.56,.6,2.76)
 const attr=cabin.attributes.position
 for(let i=0;i<attr.count;i++)if(attr.getY(i)>0){
 attr.setX(i,attr.getX(i)*.85)
 attr.setZ(i,attr.getZ(i)*.61-.1)
 }
 cabin.computeVertexNormals()
 component(cabin,0,1.103,-.18,0x182632)
 const trimGeometry=mergeGeometries(parts)
 parts.length=0
 component(new RoundedBoxGeometry(1.76,.54,4.25,1,.13),0,.653,0,0xffffff)
 box(0,1.43,-.29,1.36,.092,1.72,0xffffff)
 for(const s of [-1,1])box(s*.875,.752,0,.028,.071,1.63,0x85939e)
 const paintGeometry=mergeGeometries(parts)
 const paints=[0xd6e1e5,0x284657,0x8b2226,0xffa412,0x596270,0x0e141a,0xdddddc]
 const cars=[]
 for(let lane=-8;lane<=8;lane++)for(const sign of [-1,1])for(let k=0;k<21;k++){
 cars.push({x:44*lane+sign*1.32,z:(k+rnd()*.63)*58,sign,speed:6+(lane+9)%6,color:new T.Color(paints[Math.floor(rnd()*paints.length)])})
 }
 // Parked cars occupy the curb lanes, leaving crosswalks clear.
 for(let lane=-8;lane<=8;lane++)for(let block=-13;block<=12;block++){
 if(rnd()>.55)continue
 const sign=rnd()>.5?1:-1
 for(let k=0;k<3;k++){
 if(rnd()>.68)continue
 cars.push({x:44*lane+sign*3.46,z:609+44*block+14+k*6,sign,speed:0,color:new T.Color(paints[Math.floor(rnd()*paints.length)])})
 }
 }
 const make=(geo,mat)=>{const mesh=new T.InstancedMesh(geo,mat,110);mesh.frustumCulled=false;scene.add(mesh);return mesh}
 const paint=make(paintGeometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.23,metalness:.43}))
 const trim=make(trimGeometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.28}))
 const fast=make(new T.BoxGeometry(1.75,1.2,4.25),new T.MeshLambertMaterial())
 // Allocate both color attributes before compilation, even when every
 // detailed car is outside the initial camera frustum.
 for(const mesh of [paint,fast])mesh.setColorAt(0,new T.Color())
 const shadowSurface=texture(64,c=>{
 const glow=c.createRadialGradient(32,32,0,32,32,32)
 glow.addColorStop(0,'#000000ed');glow.addColorStop(.6,'#000000ad');glow.addColorStop(1,'#00000000')
 c.fillStyle=glow;c.fillRect(0,0,64,64)
 })
 const shadows=make(new T.PlaneGeometry(3.5,7).rotateX(-Math.PI/2).translate(0,.094,0),new T.MeshBasicMaterial({map:shadowSurface,transparent:true,depthWrite:false}))
 const m=new T.Matrix4()
 const frustum=new T.Frustum(),vp=new T.Matrix4(),bounds=new T.Sphere(new T.Vector3(),4.1)
 let last=0
 return (time,p)=>{
 const dt=Math.min(.1,Math.max(0,time-last))
 last=time
 cam.updateMatrixWorld()
 frustum.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
 let n=0,distant=0,nearSlots=0,farSlots=0
 for(const car of cars){
 if(Math.abs(car.x-p.x)>192)continue
 // Brake on approach to a grounded pilot and ease back into traffic.
 let z=((car.z+time*car.speed*car.sign+(car.delay||0))%1218+1218)%1218-609
 const ahead=(p.z-z)*car.sign
 if(car.speed){
 const braking=p.y<5&&Math.abs(car.x-p.x)<2.8&&ahead>0
 const limit=braking?Math.max(0,Math.min(car.speed,(ahead-6)*1.32)):car.speed
 car.pace=Math.min(limit,(car.pace??car.speed)+dt*4)
 const loss=(car.pace-car.speed)*dt*car.sign
 car.delay=(car.delay||0)+loss
 z+=loss
 }
 if(p.y<3.1&&Math.abs(car.x-p.x)<1.52&&Math.abs(p.z-z)<2.7)continue
 const dist=Math.hypot(car.x-p.x,z-p.z,p.y)
 if(dist>192)continue
 const detailed=dist<109&&nearSlots<110
 if(detailed)nearSlots++
 else if(farSlots++>=110)continue
 bounds.center.set(car.x,.7,z)
 if(!frustum.intersectsSphere(bounds))continue
 m.makeRotationY(car.sign===1?0:Math.PI).setPosition(car.x,0,z)
 if(detailed){
 paint.setMatrixAt(n,m);paint.setColorAt(n,car.color);shadows.setMatrixAt(n,m);trim.setMatrixAt(n++,m)
 }else if(distant<110){
 fast.setMatrixAt(distant,m.setPosition(car.x,.67,z));fast.setColorAt(distant++,car.color)
 }
 }
 shadows.count=paint.count=trim.count=n;fast.count=distant
 for(const obj of [paint,trim,fast,shadows]){obj.instanceMatrix.needsUpdate=true;if(obj.instanceColor)obj.instanceColor.needsUpdate=true}
 }
}
