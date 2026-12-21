const assert=require('node:assert/strict')
const {launch}=require('./harness.cjs')
;(async()=>{
 const browser=await launch((await import('@sparticuz/chromium')).default)
 try{
 const page=await browser.newPage({hasTouch:true,viewport:{width:1080,height:724},deviceScaleFactor:2})
 page.on('console',m=>{if(m.text().startsWith('GPU')||m.type()==='error')console.log(m.text().slice(0,300))})
 await page.addInitScript(()=>{
 let buffers=0,textures=0,count=0,last
 // Cumulative requested bytes, not resident GPU memory. Texture formats
 // and mip chains are approximated for this scene.
 window.allocations=()=>({buffers,textures,count})
 for(const method of ['createBuffer','createTexture']){
 const orig=GPUDevice.prototype[method]
 GPUDevice.prototype[method]=function(d){
 const resource=orig.call(this,d)
 const label=document.getElementById('loadStep').textContent
 if(label!==last){
 last=label
 console.log('GPU',label,Math.round(buffers/1048576),Math.round(textures/1048576),count)
 }
 if(method==='createBuffer'){buffers+=d.size;count++}
 else{
 const {width,height,depthOrArrayLayers,format,mipLevelCount,sampleCount}=resource
 const bytes=width*height*depthOrArrayLayers*sampleCount*(format.includes('rgba16')?8:4)*(mipLevelCount>1?4/3:1)
 textures+=bytes
 if(bytes>4000000)console.log('GPU texture',d.label,width,height,format,Math.round(bytes/1048576))
 }
 return resource
 }
 }
 })
 const city=process.argv.includes('--city')
 await page.goto('http://localhost:8080/?quality=lite&'+(city?'practice=flight':'explore=bay&free=1'))
 await page.waitForFunction(()=>loading.hidden||loadStep.textContent.startsWith('WebGPU ·'),null,{timeout:160000})
 assert.ok(await page.isHidden('#loading'),await page.textContent('#loadStep'))
 const totals=await page.evaluate(()=>allocations())
 console.log('Cumulative allocations at Ready',totals)
 assert.ok(totals.count<8000&&totals.textures<85*1048576)
 await page.tap(city?'#fullGame':'#explore')
 await page.waitForSelector('#hud')
 if(process.argv.includes('--flight')){
 await page.waitForTimeout(65000)
 console.log('After 65s',await page.evaluate(()=>[allocations(),document.querySelector('#score').textContent]))
 await page.screenshot({path:city?'/tmp/lite-city.png':'/tmp/lite-bay.png',scale:'css'})
 }
 await page.evaluate(async()=>{
 await new Promise(requestAnimationFrame)
 await vertexBayDevice.renderer.backend.device.queue.onSubmittedWorkDone()
 })
 assert.ok(await page.isHidden('#loading'))
 assert.equal(await page.evaluate(()=>vertexBayDevice.stats.late),0)
 console.log(city?'Skybreak':'Bay','Lite flight OK')
 }finally{await browser.close()}
})()
