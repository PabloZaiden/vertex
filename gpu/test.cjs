const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict')
async function run(){
 const server=(await import('@sparticuz/chromium')).default
 const executablePath=await server.executablePath()
 const browser=await chromium.launch({executablePath,env:{...process.env,VK_ICD_FILENAMES:path.resolve(path.dirname(executablePath),'vk_swiftshader_icd.json')},args:server.args.filter(x=>!/^--(in-process-gpu|use-angle|enable-features)/.test(x)).concat(['--enable-unsafe-webgpu','--disable-gpu-watchdog','--use-vulkan=swiftshader','--enable-features=Vulkan','--use-angle=vulkan','--disable-vulkan-surface'])})
 try{
 const p=await browser.newPage({hasTouch:true,deviceScaleFactor:2,viewport:{width:620,height:340}})
 p.setDefaultTimeout(360000)
 const errors=[]
 p.on('console',m=>{
 if(m.type()==='error'||/Late WebGPU|Invalid Shader|validation error/i.test(m.text()))errors.push(m.text().slice(0,450))
 if(m.type()!=='log'||!m.text().includes('pipelines'))console.log(m.type(),m.text().slice(0,450))
 })
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
 await p.addInitScript(()=>{
 window.progress=[]
 const create=GPUDevice.prototype.createBuffer,write=GPUQueue.prototype.writeBuffer
 GPUDevice.prototype.createBuffer=function(d){
 if(!d.size)throw Error("Empty GPU buffer")
 return create.call(this,d)
 }
 GPUQueue.prototype.writeBuffer=function(buffer,dst,src,start=0,length){
 const unit=src.BYTES_PER_ELEMENT||1,offset=start*unit,size=length===undefined?src.byteLength-offset:length*unit
 if(offset<0||size<0||offset+size>src.byteLength||dst+size>buffer.size||size%4||dst%4)throw Error("Invalid GPU upload range")
 return write.apply(this,arguments)
 }
 let last=''
 new MutationObserver(()=>{
 const label=document.getElementById('loadStep')
 if(label&&last!==label.textContent){
 last=label.textContent
 progress.push(document.getElementById('loadProgress').value)
 console.log(Math.round(performance.now()),last)
 }
 }).observe(document,{childList:true,subtree:true})
 })
 const towers=process.argv.includes('--towers')
 const lite=process.argv.includes('--lite')
 const balanced=process.argv.includes('--balanced')
 const ultra=process.argv.includes('--ultra')
 const native=ultra||process.argv.includes('--native')
 await p.goto('http://localhost:8080/index.html?explore=bay&perf=1'+(towers?'&start=towers':'')+(lite?'&quality=lite':balanced?'&quality=balanced':ultra?'&quality=ultra':native?'&quality=native':''))
 async function ready(){
 await p.waitForFunction(()=>loading.hidden||loadStep.textContent.includes('Retry')||loadStep.textContent.startsWith('WebGPU ·'))
 assert.ok(await p.locator('#loading').isHidden(),await p.locator('#loadStep').textContent())
 }
 await ready()
 if(process.argv.includes('--repeat')){
 const cold=await p.evaluate(()=>vertexBayDevice.stats)
 assert.equal(cold.terrain,'generated')
 await p.reload()
 await ready()
 const warm=await p.evaluate(()=>vertexBayDevice.stats)
 assert.equal(warm.terrain,'cached')
 assert.equal(warm.late,0)
 assert.equal(warm.pipelines,cold.pipelines)
 console.log('Terrain cache verified',warm)
 }
 assert.ok(await p.locator('#loading').isHidden(),errors.join(' '))
 const values=await p.evaluate(()=>progress)
 assert.equal(values.at(-1),100)
 assert.ok(values.length>24&&values.every((v,i)=>!i||v>=values[i-1]))
 const stats=()=>p.evaluate(()=>vertexBayDevice.stats)
 const initial=await stats()
 if(lite)assert.equal(initial.quality,'lite')
 if(balanced)assert.equal(initial.quality,'balanced')
 if(ultra)assert.equal(initial.quality,'ultra')
 assert.ok(initial.shaders>0&&initial.pipelines>0)
 console.log('ready',initial)
 if(towers){
 const eye=await p.evaluate(async()=>{
 document.getElementById('touch').click()
 const r=vertexBayDevice.renderer,render=r.render
 let xyz
 r.render=function(scene,camera,...args){
 if(camera.isPerspectiveCamera)xyz=camera.position.toArray()
 return render.call(this,scene,camera,...args)
 }
 await new Promise(requestAnimationFrame)
 r.render=render
 await r.backend.device.queue.onSubmittedWorkDone()
 return xyz
 })
 console.log('Tower approach',eye)
 assert.ok(Math.abs(eye[0]+191.5)<10&&Math.abs(eye[1]-185)<20&&Math.abs(eye[2]+660)<40)
 if(process.env.BAY_CAPTURE)await p.screenshot({path:process.env.BAY_CAPTURE+'towers.png',scale:'css'})
 assert.equal((await stats()).late,0)
 assert.deepEqual(errors,[])
 return
 }
 // Exercise the actual nested shadow render with an unchanged camera.
 const check=await p.evaluate(async()=>{
 const {renderer:r}=vertexBayDevice
 const render=r.render
 let world,eye
 r.render=function(scene,camera,...args){
 if(scene.isScene&&camera.isPerspectiveCamera){world=scene;eye=camera}
 return render.call(this,scene,camera,...args)
 }
 await new Promise(requestAnimationFrame)
 r.render=render
 const select=world.onBeforeRender
 let passes=0,changes=0
 world.onBeforeRender=function(renderer,scene,camera,...args){
 if(!camera.isOrthographicCamera)return select.call(this,renderer,scene,camera,...args)
 const state=[]
 scene.traverse(o=>{if(o.isInstancedMesh)state.push([o,o.visible,o.count])})
 select.call(this,renderer,scene,camera,...args)
 for(const [o,visible,count] of state)if(o.visible!==visible||o.count!==count)changes++
 passes++
 }
 const start=eye.position.clone()
 for(let i=0;i<2;i++){
 world.traverse(o=>{if(o.isLight&&o.castShadow)o.shadow.needsUpdate=true})
 await new Promise(requestAnimationFrame)
 }
 world.onBeforeRender=select
 return {passes,changes,moved:start.distanceTo(eye.position)}
 })
 console.log('Shadow checks',check)
 assert.ok((lite?check.passes===0:check.passes>=2)&&check.changes===0&&check.moved===0)
 await p.evaluate(()=>document.getElementById('touch').click())
 const capture=async name=>{
 if(process.env.BAY_CAPTURE)await p.screenshot({path:process.env.BAY_CAPTURE+name+'.png',scale:'css'})
 }
 await p.waitForFunction(()=>!document.getElementById('hud').hidden)
 await capture('pilot')
 for(const key of ['2','3','1']){
 await p.keyboard.press(key)
 await p.waitForFunction(mode=>document.getElementById('skyStatus').textContent.includes(mode),['JET','HYBRID','ROBOT'][key-1])
 console.log(key,await stats())
 }
 await p.keyboard.press('u')
 for(let i=0;i<12;i++){
 await p.keyboard.press('p')
 await p.waitForFunction(()=>document.body.classList.contains('inspect'))
 await p.evaluate(async()=>{await new Promise(requestAnimationFrame);await vertexBayDevice.renderer.backend.device.queue.onSubmittedWorkDone()})
 if([0,1,2,4,6,10].includes(i))await capture('view'+i)
 }
 await p.keyboard.press('b')
 await p.keyboard.press('u')
 await p.waitForFunction(()=>!document.body.classList.contains('inspect'))
 const saved=p.waitForEvent('download')
 await p.getByText('Save debug',{exact:true}).click()
 const data=JSON.parse(require('node:fs').readFileSync(await (await saved).path()))
 if(native)assert.ok(data.rows.every(row=>row[13]===1&&row[5]===1240&&row[6]===680))
 assert.ok(data.rows.some(row=>row[12])&&data.rows.some(row=>!row[12]))
 assert.equal((await stats()).late,0)
 assert.deepEqual(errors,[])
 assert.ok(await p.evaluate(async()=>(await (await caches.open('vertex-gpu-packages')).keys()).length>0))
 console.log('Native bay ready, three forms, twelve views and flight report verified')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
