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
 ground.receiveShadow=true
 ground.rotation.x=-Math.PI/2;ground.position.y=.055;scene.add(ground)
 const parts=[]
 function component(geo,x,y,z,color){
 const g=geo.index?geo.toNonIndexed():geo.clone()
 g.deleteAttribute("uv")
 g.translate(x,y,z)
 const tint=new T.Color(color),colors=new Float32Array(g.attributes.position.count*3)
 for(let i=0;i<colors.length;i+=3)tint.toArray(colors,i)
 g.setAttribute('color',new T.BufferAttribute(colors,3))
 parts.push(g)
 }
 function box(x,y,z,w,h,d,c){component(new T.BoxGeometry(w,h,d),x,y,z,c)}
 // A continuous body loft preserves wheel arches, a sloping hood and trunk.
 function coach(rows){
 const coords=[],indices=[]
 for(let j=0;j<rows.length;j++){
 const [z,w,base,top,shoulder]=rows[j]
 const profile=[[-.91,base],[-1,base+.08],[-1,shoulder],[-.925,top-.04],[-.77,top],[0,top+.016],[.77,top],[.925,top-.04],[1,shoulder],[1,base+.08],[.91,base]]
 for(const [x,y] of profile)coords.push(w*x,y,z)
 for(let i=0;j&&i<10;i++){
 const k=(j-1)*11+i
 indices.push(k,k+11,k+1,k+11,k+12,k+1)
 }
 }
 for(const j of [0,rows.length-1]){
 const k=j*11
 for(let i=1;i<10;i++)indices.push(k,k+(j?i+1:i),k+(j?i:i+1))
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(coords,3));g.setIndex(indices);g.computeVertexNormals()
 return g
 }
 const tire=new T.CylinderGeometry(.353,.353,.212,20).rotateZ(Math.PI/2)
 const rim=new T.CylinderGeometry(.254,.254,.228,20).rotateZ(Math.PI/2)
 const dark=0x090b0e
 for(const s of [-1,1])for(const v of [-1,1]){
 component(tire,s*.831,.393,v*1.4,dark)
 component(rim,s*.831,.393,v*1.4,0x343c46)
 component(new T.TorusGeometry(.234,.016,4,24).rotateY(Math.PI/2),s*.95,.393,v*1.4,0xb8b6ad)
 for(let i=0;i<5;i++)component(new T.BoxGeometry(.021,.441,.028).rotateX(i*Math.PI/5),s*.955,.393,v*1.4,0xb1aca3)
 }
 box(0,.214,0,1.62,.162,4.31,0x12161b)
 box(0,.43,2.217,1.04,.25,.065,dark)
 for(let i=0;i<4;i++)box(0,.35+i*.052,2.257,.98,.012,.034,0x687279)
 box(0,.49,-2.217,.43,.154,.031,0xe3d1ac)
 for(const s of [-1,1]){
 box(s*.626,.635,2.205,.412,.116,.092,0x151621)
 box(s*.626,.667,2.263,.388,.038,.033,0xfff5d6)
 box(s*.581,.691,-2.191,.487,.106,.068,0x7d0913)
 box(s*.581,.713,-2.228,.49,.027,.025,0xff3018)
 box(s*.883,1.011,.737,.243,.094,.147,dark)
 box(s*.778,1.12,-.25,.055,.491,.115,dark)
 for(const z of [.24,-.86])box(s*.91,.806,z,.027,.031,.19,0xb4bfca)
 box(s*.909,.556,-.26,.015,.56,.019,dark)
 box(s*.926,.234,0,.068,.075,1.91,0x21252b)
 box(s*.801,.928,-.192,.053,.024,2.46,0xb5b0ab)
 }
 component(coach([[-1.64,.72,.81,.941,.896],[-.976,.764,.86,1.32,1.17],[-.611,.79,.849,1.38,1.26],[.352,.78,.847,1.332,1.23],[1.06,.78,.806,.91,.87]]),0,0,0,0x202f3b)
 const trimGeometry=mergeGeometries(parts)
 parts.length=0
 component(coach([[-2.2,.739,.282,.783,.664],[-2,.876,.242,.851,.723],[-1.47,.899,.22,.936,.78],[-.693,.91,.205,.952,.8],[.828,.916,.201,.913,.783],[1.403,.906,.231,.878,.767],[2.02,.866,.225,.76,.679],[2.215,.74,.294,.677,.574]]),0,0,0,0xffffff)
 component(coach([[-1.12,.63,1.249,1.288,1.264],[-.72,.684,1.307,1.4,1.345],[.27,.682,1.299,1.384,1.32],[.486,.639,1.223,1.289,1.25]]),0,0,0,0xffffff)
 for(const s of [-1,1]){
 component(new T.BoxGeometry(.066,.69,.079).rotateX(-.96),s*.718,1.113,.694,0xffffff)
 component(new T.BoxGeometry(.099,.766,.164).rotateX(.938),s*.721,1.112,-1.26,0xffffff)
 }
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
 const make=(geo,mat)=>{const mesh=new T.InstancedMesh(geo,mat,110);mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;scene.add(mesh);return mesh}
 const paint=make(paintGeometry,new T.MeshPhysicalMaterial({vertexColors:true,roughness:.29,metalness:.56,clearcoat:.73,clearcoatRoughness:.19}))
 const trim=make(trimGeometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.28}))
 const pilotPosition=new T.Vector3()
 for(const layer of [paint,trim]){
 layer.castShadow=layer.receiveShadow=true
 layer.material.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 streetPos;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n streetPos=(instanceMatrix*vec4(transformed,1.)).xyz;')
 shader.uniforms.pilotPosition={value:pilotPosition}
 shader.fragmentShader='uniform vec3 pilotPosition; varying vec3 streetPos;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 // Dither just the part of a passing car that crosses the view of the pilot.
 vec3 ray=pilotPosition-cameraPosition;
 vec3 rel=streetPos-cameraPosition;
 float t=dot(ray,rel)/max(.01,dot(ray,ray));
 if(t>0. && t<1. && pilotPosition.y<3.){
 float mask=smoothstep(.34,.84,length((rel-t*ray)*vec3(1.,.48,1.))/t);
 if(fract(dot(floor(gl_FragCoord.xy),vec2(.75488,.56984)))>mix(.19,1.,mask))discard;
 }
 float fade=mix(.17,.86,smoothstep(.12,1.17,streetPos.y));
 outgoingLight*=vec3(.88,.91,1.)*fade;
 if(diffuseColor.r>.89&&streetPos.y<.72&&streetPos.y>.64)outgoingLight+=vec3(1.8,1.4,.96);
 if(diffuseColor.r>.86&&diffuseColor.g<.09)outgoingLight+=vec3(1.43,.035,.012);
 #include <opaque_fragment>`)
 }
 }
 const fast=make(new T.BoxGeometry(1.75,1.2,4.25),new T.MeshLambertMaterial())
 // Allocate both color attributes before compilation, even when every
 // detailed car is outside the initial camera frustum.
 for(const mesh of [paint,fast]){mesh.setColorAt(0,new T.Color());mesh.instanceColor.setUsage(T.DynamicDrawUsage)}
 const shadowSurface=texture(64,c=>{
 const glow=c.createRadialGradient(32,32,0,32,32,32)
 glow.addColorStop(0,'#000000ed');glow.addColorStop(.6,'#000000ad');glow.addColorStop(1,'#00000000')
 c.fillStyle=glow;c.fillRect(0,0,64,64)
 })
 const shadows=make(new T.PlaneGeometry(3.5,7).rotateX(-Math.PI/2).translate(0,.094,0),new T.MeshBasicMaterial({map:shadowSurface,transparent:true,depthWrite:false}))
 const m=new T.Matrix4()
 const frustum=new T.Frustum(),vp=new T.Matrix4(),bounds=new T.Sphere(new T.Vector3(),4.1)
 let last=0
 // Keep collision proxies only for nearby vehicles, including those behind the camera.
 const nearby=[]
 function draw(time,p){
 pilotPosition.copy(p)
 nearby.length=0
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
 if(p.y<7&&Math.abs(car.x-p.x)<8&&Math.abs(p.z-z)<10){
 car.worldZ=z
 nearby.push(car)
 }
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
 draw.separate=p=>{
 for(const car of nearby){
 const dx=p.x-car.x,dz=p.z-car.worldZ
 const x=1.29-Math.abs(dx),z=2.57-Math.abs(dz)
 if(x<=0||z<=0)continue
 if(x<z)p.x+=Math.sign(dx||1)*x
 else p.z+=Math.sign(dz||1)*z
 }
 }
 return draw
}
