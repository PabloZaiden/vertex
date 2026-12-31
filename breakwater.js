import thermalKit from './assets/redline.glb'
import redViews from './redlineViews.json'
import whiteoutViews from './whiteoutViews.json'
import polarKit from './assets/whiteout.glb'
import meridianViews from './meridianViews.json'
import {route,sector} from './sectors.js'
import {installations} from './installations.js'
import {textureBudget} from './gpu/textureBudget.js'



import {bayResolution,balancedResolution} from './bayResolution.mjs'
import {detailLevels} from './bayDetail.js'
import {architecturalMaterials} from './bayFinishes.js'
import rockURL from './assets/basalt.webp'
import {coastalAir} from './bayAir.js'

import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import model from './assets/breakwater.glb'
import skyURL from './assets/breakwater-sky.webp'
import {skyAndSea} from './baySea.js'
import {terrain,ground,readTerrain} from './bayLand.js'
import {waterfront} from './bayArchitecture.js'

const $=id=>document.getElementById(id),clamp=T.MathUtils.clamp
import {bayDamage} from './bayDamage.js'
import {blackTide} from './blackTide.js'
export function breakwater({combat,pos,hero,original,asphalt,patina,cam,renderer,release,controls}){
 const scene=new T.Scene(),lens=new T.PerspectiveCamera(59,1,.28,9000)
 const finishes=architecturalMaterials()
 const sky=new T.TextureLoader().load(skyURL,textureBudget(1280))
 const basalt=new T.TextureLoader().load(rockURL,textureBudget())
 sky.colorSpace=T.SRGBColorSpace;sky.wrapS=T.ClampToEdgeWrapping
 sky.mapping=T.EquirectangularReflectionMapping
 scene.environment=sky;scene.environmentIntensity=.55
 scene.environmentRotation.y=-.55
 scene.fog=new T.FogExp2(0x788798,.00033)
 const light=new T.DirectionalLight(0xffce90,sector==='bay'?6.4:5.4)
 if(sector==='storm'){scene.fog.color.set(0x8fa8b6);scene.fog.density=.00032;light.color.set(0xffc483);light.intensity=7.4}else if(sector!=='bay'){
 const ice=sector==='ice'
 if(ice)scene.fog.density=.00032
 scene.fog.color.set(ice?0xa4adb7:0x90574d)
 light.color.set(ice?0xffe3c1:0xff9352)
 scene.environmentIntensity=ice?.55:.32
 }
 light.castShadow=!globalThis.vertexBayDevice.lowMemory
 // Avoid a 16 megapixel depth pass on memory-constrained touch devices.
 const mobile=matchMedia('(pointer: coarse)').matches
 const land=mobile?new T.Group():scene

 const native=renderer.isWebGPURenderer
 const ultra=native&&globalThis.vertexBayDevice.ultra
 const balanced=native&&globalThis.vertexBayDevice.balanced
 const nativeResolution=native&&globalThis.vertexBayDevice.nativeResolution&&!balanced
 let detail
 const resolution=balanced?balancedResolution():bayResolution()
 let scale=1
 function timing(ms){
 // Changing target size recreates HDR, depth and mip storage. Keep a
 // single capped allocation on touch devices, even during GPU spikes.
 if(!budget&&!globalThis.vertexBayDevice.lowMemory&&(mobile||balanced)&&!nativeResolution)scale=resolution(ms,renderer.getPixelRatio())
 }
 const mobileShadows=mobile&&!ultra
 const budget=globalThis.vertexBayDevice.budget
 const shadowSize=budget?.shadow??(globalThis.vertexBayDevice.lowMemory?1024:mobileShadows?1792:4096),radius=mobileShadows?98:140
 light.shadow.autoUpdate=!mobileShadows
 let shadowTime=-Infinity
 light.shadow.mapSize.set(shadowSize,shadowSize)
 Object.assign(light.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:1,far:1000})
 light.shadow.camera.updateProjectionMatrix()
 light.shadow.normalBias=.025;light.shadow.bias=-.000035
 scene.add(light,light.target,new T.HemisphereLight(0xe5f4ff,0x92908a,1.53))
 const sun=(sector==='storm'?new T.Vector3(-.58,.139,-1):sector==='ice'?new T.Vector3(.28,.315,-1):sector==='fire'?new T.Vector3(.083,.306,-1):new T.Vector3(-.89,.29,-1)).normalize()
 // Snap the shadow projection in light space to prevent sub-texel drift.
 const right=new T.Vector3(sun.z,0,-sun.x).normalize(),up=new T.Vector3().crossVectors(sun,right)
 const texel=2*radius/light.shadow.mapSize.x
 const params=new URLSearchParams(location.search)
 const raid=params.get('free')!=='1'&&!params.has('start')
 let damage,operation
 let air,render,kit,sea,city,active=false,free=false,clean=false,time=0
 const manager=T.DefaultLoadingManager
 const grid=params.get('explore')==='bay'?readTerrain():null
 manager.itemStart('Breakwater')
 const source=sector==='ice'?polarKit:sector==='fire'?thermalKit:model
 async function ready(file){
 try{
 const baked=await grid
 if(grid)globalThis.vertexBayDevice.stats.terrain=baked?'cached':'generated'
 kit=file.scene
 if(active)build(baked)
 }catch(err){console.error(err);manager.itemError('Breakwater')}
 manager.itemEnd('Breakwater')
 }
 if(sector==='storm')ready({scene:new T.Group()})
 else new GLTFLoader().parse(source.buffer.slice(source.byteOffset,source.byteOffset+source.byteLength),'',ready,
 err=>{console.error(err);manager.itemError('Breakwater');manager.itemEnd('Breakwater')})
 function build(baked){
 if(city||!kit)return
 let seed=42
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 if(mobile)scene.add(land)
 sea=skyAndSea(scene,sky,asphalt,pos,mobile)
 // Unregistered batches retain the original full geometry and instance counts.
 detail=ultra?()=>{}:detailLevels(scene,land)




 sea.screen.coast=terrain(land,basalt,rand,detail,baked)
 city=sector!=='bay'?installations(land,finishes,rand,kit):waterfront(land,kit,rand,finishes,detail)
 // Bake contact foam into the existing distance field. The ocean shader
 // animates the lip, with no per-pile work during flight.
 if(sector!=='bay'){
 const {data,width,height}=sea.screen.coast.image
 for(const o of sector==='ice'?city.pilings:city.solid){
 if(!(o.base<0))continue
 const radius=sector==='fire'&&o.w===85?48:o.w===10?6:o.w/2
 const reach=Math.ceil((Math.max(radius,o.d/2)+24)/4)
 const cx=(o.x+1024)/4-.5,cz=(o.z+1856)/4-.5
 for(let j=Math.floor(cz)-reach;j<=cz+reach;j++)for(let i=Math.floor(cx)-reach;i<=cx+reach;i++){
 if(i<0||j<0||i>=width||j>=height)continue
 const k=2*(j*width+i)
 const dx=Math.abs(i-cx)*4,dz=Math.abs(j-cz)*4
 const edge=Math.hypot(dx,dz)-radius
 // Water continues below open decks. Only the perimeter breaks waves.
 const dist=sector==='ice'?Math.max(0,edge)*2.6:sector==='fire'&&radius>40?Math.max(0,edge):Math.abs(edge)
 const blend=1-clamp((dist-13)/10,0,1)
 data[k+1]=Math.round(T.MathUtils.lerp(data[k+1],Math.min(data[k+1],Math.max(1,4*dist)),blend))
 }
 }
 }
 if(mobile&&city.dynamic.length)scene.add(...city.dynamic)
 sea.screen.vessels=city.vessels
 sea.screen.impact=city.impact
 sea.screen.deckMask=city.deckMask
 damage=bayDamage(scene,city,combat,pos,invalidate,cam)
 if(raid)operation=blackTide(scene,city,combat,pos,cam,damage)
 else $('mission').textContent=route.place.toUpperCase()
 render=globalThis.vertexBayDevice.createView(scene,sea.screen)
 air=coastalAir(scene,rand,city.sites)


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
 invalidate()
 scale=resolution(0,0)
 active=on;free=clean=false;time=viewIndex=0;drag.clear()
 if(on)build()
 const parent=on?scene:original
 if(hero.parent!==parent)parent.add(hero)
 hero.visible=true;ui()
 }
 const views=sector!=='bay'?cityViews():[
 [0,3,320,-106,142,-900],
 [275,225,396,-52,100,-710,48],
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
 function cityViews(){
 if(sector==='storm')return meridianViews.map(([, ...shot])=>shot)
 if(sector==='ice')return whiteoutViews.map(([, ...shot])=>shot)
 if(sector==='fire')return redViews.map(([, ...shot])=>shot)
 return [[0,112,480,0,36,-500],[0,340,-1240,0,62,12],...[[-270,24],[276,-188],[-311,-572],[267,-821]].flatMap(([x,z])=>[[x+80,66,z+80,x,60,z],[x,164,z+40,x,80,z]])]
 }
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
 if(!document.body.classList.contains('debug')||!active||$('hud').hidden||e.repeat)return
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

 function invalidate(){shadowTime=-Infinity}
 function draw(dt,yaw,speed,probe,pitch){
 if(!city)return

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
 if(!mobileShadows||time<shadowTime||time-shadowTime>=refresh||eye.position.distanceToSquared(light.target.position)>64){
 light.shadow.needsUpdate=true
 shadowTime=time
 light.target.position.copy(eye.position)
 for(const axis of [right,up]){
 const offset=eye.position.dot(axis)
 light.target.position.addScaledVector(axis,Math.round(offset/texel)*texel-offset)
 }
 light.position.copy(light.target.position).addScaledVector(sun,475)
 }
 if(!raid)city.update(time)
 air(time,eye)
 probe?.scene(eye,pos,yaw,pitch,speed,free)
 sea(time,eye,yaw,free?0:speed)
 render.draw(eye,time,probe,scale)
 probe?.cached(false,scale)
 }
 function floor(p,limit=Infinity){
 let h=Math.max(0,ground(p.x,p.z))

 for(const o of city?.solid||[])if(o.kind!=="Pier"&&!o.falling&&limit>=(o.base??0)&&Math.abs(p.x-o.x)<o.w*.5&&Math.abs(p.z-o.z)<o.d*.5)h=Math.max(h,o.h)
 return h
 }
 function separate(p,old){
 if(!city)return
 for(const o of city.solid){
 if(o.kind==="Pier"||o.falling||p.y>o.h||p.y<(o.base??-6)||old.y>=o.h)continue
 const dx=o.w*.5+.7-Math.abs(p.x-o.x),dz=o.d*.5+.7-Math.abs(p.z-o.z)
 if(dx<=0||dz<=0)continue
 if(old.y<o.base){p.y=o.base-.1;continue}
 if(dx<dz)p.x=o.x+(o.w*.5+.71)*Math.sign(old.x-o.x||1)
 else p.z=o.z+(o.d*.5+.71)*Math.sign(old.z-o.z||1)
 }
 for(const {x,falling} of city.piers)if(!falling&&Math.abs(p.x-x)<8.5&&p.y<171){
 const y=p.y,z=y<54?22:y<112?22-(y-54)*.33:3+(y-112)*.24
 if(Math.abs(Math.abs(p.z)-z)<5.5||y>41&&y<48&&Math.abs(p.z)<24)p.x=x+Math.sign(old.x-x||1)*8.6
 }
 }
 return {scene,raid,lens,resume:(stage,sabotage)=>operation.resume(stage,sabotage),get sabotage(){return operation?.sabotage},get phase(){return operation?.phase},get stations(){return city?.sites},get solids(){return city?.solid},
 reset(){time=0;damage?.reset();operation?.reset();city?.update(0);invalidate()},
 tick(dt,t){if(raid)city?.update(t);damage?.tick(dt);operation?.tick(t)},
 clip:(...args)=>damage?.clip(...args)??1,hit:(...args)=>damage?.hit(...args),
 warp:(...args)=>damage?.warp(...args),nova:p=>damage?.nova(p),
 exitInspect(){if(free)toggle();clean=false;ui()},timing,invalidate,select,draw,floor,separate,get active(){return active},get free(){return free}}
}
