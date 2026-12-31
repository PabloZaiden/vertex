import {initialQuality,bayBudget} from './quality.mjs'
import {effects,particles} from './effects.js'
import {shareLayouts,compiler,localBindings} from './prepare.js'
import {monitor} from './diagnostics.js'
import * as G from 'three/webgpu'
import {screenUV,sampler,texture,uniform} from 'three/tsl'
import {oceanPass,resolveWater} from './ocean.js'
import {shade,waterSpray} from './surfaces.js'
const el=id=>document.getElementById(id)
const pause=()=>new Promise(done=>requestAnimationFrame(()=>setTimeout(done,0)))
let failed=false
function fail(error){
 if(failed)return
 failed=true
 console.error(error.stack||error.message||error)
 el('loading').hidden=false
 const label=el('loadStep')
 label.textContent='WebGPU · '+label.textContent+' · '+error.message

}
async function stage(name,value){
 if(failed)throw Error('Graphics device unavailable')
 el('loadStep').textContent=name
 el('loadProgress').value=value
 await pause()
}
async function start(){
 if(!navigator.gpu)throw Error('WebGPU requires a supported browser and secure origin.')
 const url=new URL(location.href)

 // Resolve the allocation budget before the first device or canvas is created.
 const requested=url.searchParams.get('quality')
 let saved
 try{
 saved=localStorage.vertexLite
 if(requested==='lite')localStorage.vertexLite='1'
 }catch{}
 const profile=initialQuality(requested,saved,navigator)
 const lowMemory=profile!=='standard'
 url.searchParams.delete('isolate')
 history.replaceState(null,'',url)
 await stage('Initializing WebGPU',20)
 const r=new G.WebGPURenderer({antialias:false})
 await r.init()
 effects(r)
 if(!r.backend.isWebGPUBackend)throw Error('Native backend unavailable')
 const device=r.backend.device
 device.onuncapturederror=e=>fail(e.error)
 r.onDeviceLost=info=>{
 if(globalThis.vertexBayDevice)globalThis.vertexBayDevice.lost=true
 const detail=[info.reason,info.message].filter(Boolean).join(' · ')
 fail(Error('Graphics device lost · '+detail))
 const retry=el('retryGpu')
 retry.hidden=false
 retry.textContent=lowMemory?'Restart level':'Retry with lower memory'
 retry.onclick=()=>{
 const next=new URL(location.href)
 next.searchParams.set('quality','lite')
 location.replace(next)
 }
 }
 let view
 const ultra=url.searchParams.get("quality")==="ultra"
 const balanced=!ultra&&url.searchParams.get("quality")!=="native"
 const nativeResolution=ultra||balanced||url.searchParams.get("quality")==="native"
 const budget=bayBudget(url.searchParams.get('explore')==='bay',balanced,lowMemory,
 navigator.maxTouchPoints>0||matchMedia('(pointer: coarse)').matches)
 const stats={budget,quality:lowMemory?'lite':balanced?"balanced":ultra?"ultra":nativeResolution?"native":"mobile",shaders:0,pipelines:0,late:0}
 localBindings(r.backend)
 const jobs=compiler(device,stats,fail)
 const probe=monitor(stats,r)
 let debug=url.searchParams.get('perf')==='1'
 if(!url.searchParams.has('perf'))try{debug=localStorage.vertexDebug==='1'}catch{}
 function setDebug(on){
 document.body.classList.toggle('debug',on)
 probe.enable(on)
 }
 setDebug(debug)
 function createView(scene,screen){
 const ocean=oceanPass(screen)
 const target=new G.RenderTarget(1,1,{type:G.HalfFloatType,samples:ultra?4:0,
 generateMipmaps:!lowMemory&&(ultra||balanced),minFilter:!lowMemory&&(ultra||balanced)?G.LinearMipmapLinearFilter:G.LinearFilter,
 depthTexture:new G.DepthTexture(1,1)})
 const color=texture(target.texture),depth=texture(target.depthTexture)
 const inv=uniform(new G.Matrix4()),basis=uniform(new G.Matrix3()),eye=uniform(new G.Vector3())
 const output=new G.NodeMaterial()
 output.depthTest=output.depthWrite=false
 output.fragmentNode=resolveWater(ultra,balanced,lowMemory)(screenUV,color,sampler(color),depth,inv,basis,eye,ocean.sky,sampler(ocean.sky),ocean.wind,sampler(ocean.wind),ocean.time)
 const quad=new G.QuadMesh(output),size=new G.Vector2()
 function bind(scale){
 r.getDrawingBufferSize(size)
 target.setSize(Math.round(size.x*scale),Math.round(size.y*scale))
 r.setRenderTarget(target)
 }
 function draw(camera,time,probe,scale){
 view.track?.()
 bind(scale)
 r.render(scene,camera)
 inv.value.copy(camera.projectionMatrixInverse)
 basis.value.setFromMatrix4(camera.matrixWorld)
 eye.value.copy(camera.position)
 r.setRenderTarget(null)
 quad.render(r)
 }
 view={bind,ocean,resolve:()=>quad.render(r)}
 return {draw}
 }
 async function load(bay,cam,hero,world,flight,extras,weapons){
 const combat=!bay.active
 if(combat)view=flight
 weapons.add(...extras)
 await stage('Preparing terrain and aircraft',35)
 const scene=combat?world:bay.scene
 if((lowMemory||budget)&&!combat){
 // Only the lighting convolution needs a smaller source. The visible sky
 // and water still sample the original panorama through oceanPass.
 const source=scene.environment
 const canvas=document.createElement('canvas')
 canvas.width=Math.min(source.image.width,budget?.lighting??384)
 canvas.height=Math.round(canvas.width*source.image.height/source.image.width)
 canvas.getContext('2d').drawImage(source.image,0,0,canvas.width,canvas.height)
 const lighting=new G.CanvasTexture(canvas)
 lighting.mapping=source.mapping
 lighting.colorSpace=source.colorSpace
 scene.environment=lighting
 }
 const weaponMaterials=new Set()
 for(const p of weapons.getObjectsByProperty('isPoints',true))particles(p)
 if(!combat)weapons.traverse(o=>{if(o.material)weaponMaterials.add(o.material)})
 const cache=new Map()
 // Cached world shadows can project the aircraft onto its next pose.
 if(!combat&&balanced&&matchMedia("(pointer: coarse)").matches)hero.traverse(o=>{o.castShadow=false})
 scene.traverse(shareLayouts())
 const drops=scene.getObjectsByProperty('isPoints',true).filter(o=>o.geometry.attributes.density)
 scene.traverse(o=>{
 if(!o.material||drops.includes(o))return
 if(o.isMesh&&o.geometry.attributes.position&&!o.geometry.attributes.normal)o.geometry.computeVertexNormals()
 const m=o.material
 if((combat||weaponMaterials.has(m))&&m.isShaderMaterial)return
 if(!cache.has(m)){
 if(ultra)for(const tex of Object.values(m)){
 if(tex?.isTexture&&tex.generateMipmaps)tex.anisotropy=16
 }
 cache.set(m,shade(m,view.ocean,r,ultra))
 }
 o.material=cache.get(m)
 })
 for(const points of drops)waterSpray(points)
 cam.coordinateSystem=G.WebGPUCoordinateSystem
 cam.updateProjectionMatrix()
 view.bind(1)
 r.setRenderTarget(null)
 await stage(combat?'Preparing flight optics':'Compiling water reflections',39)
 if(!combat)view.resolve()
 await device.queue.onSubmittedWorkDone()
 view.bind(1)
 // Keep a single lighting configuration when the free camera hides the
 // aircraft. Preserve both the moving light direction and the dark state.
 const lamp=hero.children.find(o=>o.isDirectionalLight)
 if(lamp&&!combat){
 const intensity=lamp.intensity
 const offset=lamp.position.clone()
 scene.add(lamp,lamp.target)
 const track=view.track=()=>{
 hero.updateWorldMatrix(true,false)
 lamp.position.copy(offset).applyMatrix4(hero.matrixWorld)
 lamp.target.position.setFromMatrixPosition(hero.matrixWorld)
 lamp.intensity=hero.visible?intensity:0
 }
 track()
 }
 const saved=[],draws=[],shadows=[],select=scene.onBeforeRender
 const viewport=r.getRenderTarget().viewport
 const full=viewport.clone()
 viewport.set(0,0,8,8)
 scene.onBeforeRender=()=>{}
 scene.traverse(o=>{
 if(lowMemory)o.castShadow=false
 if(o.isLight&&o.castShadow)shadows.push(o.shadow)
 saved.push([o,o.visible,o.frustumCulled,o.count,o.boundingSphere,o.layers.mask])
 if(o.material){draws.push(o);o.layers.mask=0}
 if(!o.isLight)o.visible=true
 o.frustumCulled=false
 if(o.isInstancedMesh)o.count=Math.min(1,o.instanceMatrix.count)
 })
 try{
 // Compile in bounded submissions. The stage fraction is actual completed
 // draws, with progress inside a batch coming from device promises.
 // Allocate the shadow attachment before the compiled materials bind it.
 await stage('Preparing shadow maps',41)
 const receiver=!lowMemory&&draws.find(o=>o.receiveShadow)
 // A receiver triggers the shadow pass. Keep one present even in
 // batches of casters only, and invalidate the mobile shadow cache.
 function prepareShadows(){
 if(receiver)receiver.layers.mask=cam.layers.mask
 for(const shadow of shadows)shadow.needsUpdate=true
 }
 if(receiver){
 prepareShadows()
 r.render(scene,cam)
 await device.queue.onSubmittedWorkDone()
 receiver.layers.mask=0
 }
 const batchSize=lowMemory?64:192
 for(let i=0;i<draws.length;i+=batchSize){
 const batch=draws.slice(i,i+batchSize)
 for(const o of batch)o.layers.mask=cam.layers.mask
 const label='Preparing meshes '+i+' / '+draws.length
 await stage(label,43+36*i/draws.length)
 await jobs.compile(r,scene,cam,(done,total)=>{
 if(failed)return
 el('loadStep').textContent=label+' · pipelines '+done+' / '+total
 el('loadProgress').value=43+36*(i+batch.length*done/total)/draws.length
 })
 for(const o of batch)o.layers.mask=0
 }
 // Use a small viewport on the real target for transfer passes. Avoid
 // shading thousands of hidden meshes at native display resolution.
 const size=lowMemory?96:384
 for(let i=0;i<draws.length;i+=size){
 const batch=draws.slice(i,i+size)
 await stage('Uploading geometry '+i+' / '+draws.length,79+11*i/draws.length)
 for(const o of batch)o.layers.mask=cam.layers.mask
 prepareShadows()
 r.render(scene,cam)
 await device.queue.onSubmittedWorkDone()
 for(const o of batch)o.layers.mask=0
 }
 // The inspection camera owns a separate render list. Exercise the
 // mirrored and ordinary skinned draws with this camera before launch.
 if(!combat&&bay.raid&&!lowMemory){
 await stage('Checking inspection view',90)
 const mirrored=new Map()
 for(const o of draws)if(o.material.name==='Brood skin'){
 const side=o.matrixWorld.determinant()<0
 if(!mirrored.has(side))mirrored.set(side,o)
 }
 bay.lens.coordinateSystem=cam.coordinateSystem
 bay.lens.updateProjectionMatrix()
 for(const o of mirrored.values())o.layers.mask=cam.layers.mask
 r.render(scene,bay.lens)
 await device.queue.onSubmittedWorkDone()
 }
 }finally{
 viewport.copy(full)
 for(const [o,visible,culled,count,bounds,mask] of saved){
 o.visible=visible;o.frustumCulled=culled;o.layers.mask=mask
 if(o.isInstancedMesh){o.count=count;o.boundingSphere=bounds}
 }
 scene.onBeforeRender=select
 r.setRenderTarget(null)
 }
 weapons.remove(...extras)
 await stage('Resolving reflections and lighting',90)
 // The low deck angle selects additional shadow and reflection draws.
 if(!combat&&url.searchParams.get('sector')==='storm'){
 const savedCamera=cam.clone()
 try{
 cam.position.set(-89,22,153)
 cam.lookAt(-163,22,78)
 cam.fov=65
 cam.updateProjectionMatrix()
 cam.updateMatrixWorld()
 bay.draw(0,0,0)
 await device.queue.onSubmittedWorkDone()
 }finally{cam.copy(savedCamera);bay.invalidate()}
 }
 if(combat)flight(scene,cam,0);else bay.draw(0,0,0)
 await device.queue.onSubmittedWorkDone()
 await stage('Checking flight view',97)
 if(combat)flight(scene,cam,0);else bay.draw(0,0,0)
 await device.queue.onSubmittedWorkDone()
 if(failed)throw Error('Rendering failed')
 // Track device requests separately from pipeline compiles. The browser's
 // own private allocations are outside this API.
 stats.flightBuffers=stats.flightTextures=stats.flightBufferBytes=0
 const allocate=device.createBuffer.bind(device),image=device.createTexture.bind(device)
 device.createBuffer=desc=>{
 stats.flightBuffers++;stats.flightBufferBytes+=desc.size
 return allocate(desc)
 }
 device.createTexture=desc=>{
 stats.flightTextures++
 return image(desc)
 }
 jobs.beginFlight()
 }
 globalThis.vertexBayDevice={budget,autoLite:profile==='auto-lite',lowMemory,nativeResolution,ultra,balanced,renderer:r,probe,setDebug,createView,load,fail,stats}
 await stage('Building flight scene',26)
 require('../game.js')

}
start().catch(fail)
