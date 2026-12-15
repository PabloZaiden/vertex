import {detailLevels} from './bayDetail.js'
import {architecturalMaterials} from './bayFinishes.js'
import rockURL from './assets/basalt.webp'
import {coastalAir} from './bayAir.js'
import {film} from './bayLens.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import model from './assets/breakwater.glb'
import skyURL from './assets/breakwater-sky.webp'
import {skyAndSea} from './baySea.js'
import {terrain,ground} from './bayLand.js'
import {waterfront} from './bayArchitecture.js'

const $=id=>document.getElementById(id),clamp=T.MathUtils.clamp
export function breakwater({pos,hero,original,asphalt,patina,cam,renderer,release,controls}){
 const scene=new T.Scene(),lens=new T.PerspectiveCamera(59,1,.28,9000)
 const finishes=architecturalMaterials()
 const sky=new T.TextureLoader().load(skyURL)
 const basalt=new T.TextureLoader().load(rockURL)
 sky.colorSpace=T.SRGBColorSpace;sky.wrapS=T.ClampToEdgeWrapping
 sky.mapping=T.EquirectangularReflectionMapping
 scene.environment=sky;scene.environmentIntensity=.55
 scene.environmentRotation.y=-.55
 scene.fog=new T.FogExp2(0x84919c,.00041)
 const light=new T.DirectionalLight(0xffd49a,5.4)
 light.castShadow=true
 // Avoid a 16 megapixel depth pass on memory-constrained touch devices.
 const mobile=matchMedia('(pointer: coarse)').matches
 const shadowSize=mobile?1792:4096,radius=mobile?98:140
 light.shadow.autoUpdate=!mobile
 let shadowTime=-Infinity
 light.shadow.mapSize.set(shadowSize,shadowSize)
 Object.assign(light.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:1,far:1000})
 light.shadow.camera.updateProjectionMatrix()
 light.shadow.normalBias=.025;light.shadow.bias=-.000035
 scene.add(light,light.target,new T.HemisphereLight(0xe5f4ff,0x647589,1.21))
 const sun=new T.Vector3(-.89,.29,-1).normalize()
 // Snap the shadow projection in light space to prevent sub-texel drift.
 const right=new T.Vector3(sun.z,0,-sun.x).normalize(),up=new T.Vector3().crossVectors(sun,right)
 const texel=2*radius/light.shadow.mapSize.x
 let tiles,air,render,kit,sea,city,active=false,free=false,clean=false,time=0
 const manager=T.DefaultLoadingManager
 manager.itemStart('Breakwater')
 new GLTFLoader().parse(model.buffer.slice(model.byteOffset,model.byteOffset+model.byteLength),'',file=>{
 kit=file.scene
 if(active)build()
 manager.itemEnd('Breakwater')
 },err=>{console.error(err);manager.itemError('Breakwater');manager.itemEnd('Breakwater')})
 function build(){
 if(city||!kit)return
 let seed=42
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 render=film(renderer,mobile)
 sea=skyAndSea(scene,sky,asphalt,pos)
 const detail=detailLevels(scene,sea.mirrorCamera)
 tiles=terrain(scene,basalt,rand,detail)
 city=waterfront(scene,kit,rand,finishes,detail)
 air=coastalAir(scene,rand)
 }
 const panel=$('bayTools'),screen=$('bayScreen')
 let viewIndex=0
 function ui(){
 document.body.classList.toggle('explore',active)
 document.body.classList.toggle('inspect',free)
 document.body.classList.toggle('cleanBay',clean)
 $('freeBay').textContent=free?'Pilot':'Camera'
 }
 function select(on){
 active=on;free=clean=false;time=viewIndex=0;drag.clear()
 if(on)build()
 const parent=on?scene:original
 if(hero.parent!==parent)parent.add(hero)
 hero.visible=true;ui()
 }
 const views=[
 [0,3,320,-106,142,-900],
 [95,194,419,-122,88,-940,46],
 [-138,56,3,296,74,0],
 [212,93,-430,466,43,-900],
 [-61,243,-565,-210,221,-922],
 [80,15,-184,210,52,0],
 [445,8.3,-482,464,12,-545],
 [503,8.3,-490,515,8,-498],
 [611,8.4,-514,623,11,-530],
 [-260,48,-788,-285,45,-770],
 [-229,89,-865,-268,80,-920],
 [-226,12,66,-277,22,38]
 ]
 const drag=new Map()
 function toggle(){
 release();drag.clear();free=!free
 if(free){lens.fov=59;lens.position.copy(cam.position);lens.rotation.setFromQuaternion(cam.quaternion,'YXZ')}
 hero.visible=!free;ui()
 }
 function next(){
 if(!free)toggle()
 const [x,y,z,a,b,c,fov=59]=views[viewIndex++%views.length]
 lens.fov=fov;lens.position.set(x,y,z);lens.lookAt(a,b,c)
 }
 $('freeBay').onclick=toggle
 $('viewBay').onclick=next
 function hide(){clean=!clean;ui()}
 $('cleanBay').onclick=hide
 window.addEventListener('keydown',e=>{
 if(!active||$('hud').hidden||e.repeat)return
 if(e.code==='KeyB')toggle()
 if(e.code==='KeyP')next()
 if(e.code==='KeyU')hide()
 })
 let lastTap=-1
 window.addEventListener('pointerdown',e=>{
 if(!clean||$('hud').hidden)return
 if(e.timeStamp-lastTap<300)hide()
 lastTap=e.timeStamp
 },true)
 screen.onpointerdown=e=>{
 e.stopPropagation()
 screen.setPointerCapture(e.pointerId)
 drag.set(e.pointerId,{x:e.clientX,y:e.clientY,walk:e.clientX<innerWidth*.35&&e.pointerType==='touch',dx:0,dy:0})
 }
 screen.onpointermove=e=>{
 const s=drag.get(e.pointerId)
 if(!s)return
 if(s.walk){s.dx=clamp((e.clientX-s.x)/58,-1,1);s.dy=clamp((e.clientY-s.y)/58,-1,1)}
 else{lens.rotation.y-=(e.clientX-s.x)*.004;lens.rotation.x-=(e.clientY-s.y)*.004;s.x=e.clientX;s.y=e.clientY}
 }
 screen.onlostpointercapture=e=>drag.delete(e.pointerId)
 screen.onwheel=e=>lens.translateZ(clamp(e.deltaY,-120,120)*.11)
 let warmed=false
 function invalidate(){sea?.invalidate();shadowTime=-Infinity}
 function draw(dt,yaw,speed,probe,pitch){
 if(!city)return
 if(!warmed)warmRear()
 time+=dt
 const eye=free?lens:cam
 if(free){
 const {keys,pad}=controls()
 const [lx,ly,rx,ry]=pad.axes
 const walk=[...drag.values()].find(s=>s.walk)
 const d=dt*(keys.ShiftLeft?170:52)
 lens.rotation.y-=rx*dt*1.8;lens.rotation.x=clamp(lens.rotation.x-ry*dt*1.7,-1.54,1.54)
 lens.translateX(d*((walk?.dx||0)+lx+Number(!!keys.KeyD)-Number(!!keys.KeyA)))
 lens.translateZ(d*((walk?.dy||0)+ly+Number(!!keys.KeyS)-Number(!!keys.KeyW)))
 lens.position.y+=d*(Number(!!keys.Space)-Number(!!keys.ControlLeft))
 lens.position.y=clamp(lens.position.y,1.1,1550)
 lens.aspect=cam.aspect;lens.updateProjectionMatrix()
 }
 // Most casters are static. Keep the light and shadow matrix together
 // between updates. Refresh sooner near the ground and on camera jumps.
 const low=eye.position.y<20||Math.abs(eye.position.y-54)<12
 const stationary=eye.position.distanceToSquared(light.target.position)<.04
 const refresh=stationary?.2:low?.035:.08
 if(!mobile||time<shadowTime||time-shadowTime>=refresh||eye.position.distanceToSquared(light.target.position)>64){
 light.shadow.needsUpdate=true
 shadowTime=time
 light.target.position.copy(eye.position)
 for(const axis of [right,up]){
 const offset=eye.position.dot(axis)
 light.target.position.addScaledVector(axis,Math.round(offset/texel)*texel-offset)
 }
 light.position.copy(light.target.position).addScaledVector(sun,475)
 }
 city.update(time)
 air(time,eye)
 probe?.scene(eye,pos,yaw,pitch,speed,free)
 sea(time,eye,yaw,free?0:speed,probe)
 sea.prepare(renderer,eye)
 render(scene,eye,probe)
 }
 // Upload the far shore and compile its materials before the first turn.
 function warmRear(){
 const rear=cam.clone()
 rear.position.set(0,4,435)
 rear.rotation.set(0,Math.PI,0)
 rear.fov=74;rear.updateProjectionMatrix()
 const target=new T.WebGLRenderTarget(4,4),previous=renderer.getRenderTarget()
 // First sight of an instanced district uploads its entire transforms and
 // tint buffers. Upload them here, drawing only one example of each batch.
 const selectDetail=scene.onBeforeRender,batches=[]
 scene.onBeforeRender=()=>{}
 scene.traverseVisible(mesh=>{
 if(!mesh.isInstancedMesh)return
 batches.push([mesh,mesh.count,mesh.frustumCulled,mesh.boundingSphere])
 mesh.count=Math.min(1,mesh.count)
 mesh.frustumCulled=false
 })
 try{
 sea(0,rear,Math.PI,0)
 light.shadow.needsUpdate=true
 renderer.setRenderTarget(target)
 for(const tile of tiles)tile.frustumCulled=false
 renderer.render(scene,rear)
 warmed=true
 invalidate()
 }finally{
 scene.onBeforeRender=selectDetail
 for(const [mesh,count,culled,bounds] of batches){
 mesh.count=count;mesh.frustumCulled=culled
 // Bounds computed with the temporary count must never be used in flight.
 mesh.boundingSphere=bounds
 }
 for(const tile of tiles)tile.frustumCulled=true
 renderer.setRenderTarget(previous)
 target.dispose()
 }
 }
 function floor(p,limit=Infinity){
 let h=Math.max(0,ground(p.x,p.z))
 if(Math.abs(p.x)<696&&Math.abs(p.z)<15&&limit>=54)h=Math.max(h,54)
 for(const o of city?.solid||[])if(Math.abs(p.x-o.x)<o.w*.5&&Math.abs(p.z-o.z)<o.d*.5)h=Math.max(h,o.h)
 return h
 }
 function separate(p,old){
 if(Math.abs(p.x)<696&&Math.abs(p.z)<15.5&&p.y<54&&p.y>44&&old.y<54){
 if(old.y<=44)p.y=44
 else p.z=Math.sign(old.z||1)*15.6
 }
 for(const x of [-300,300])if(Math.abs(p.x-x)<8.5&&p.y<171){
 const y=p.y,z=y<54?22:y<112?22-(y-54)*.33:3+(y-112)*.24
 if(Math.abs(Math.abs(p.z)-z)<5.5||y>41&&y<48&&Math.abs(p.z)<24)p.x=x+Math.sign(old.x-x||1)*8.6
 }
 }
 return {invalidate,warmRear,select,draw,floor,separate,get active(){return active},get free(){return free}}
}
