;(async()=>{
 const c=(await import('@sparticuz/chromium')).default
 const browser=await require('playwright').chromium.launch({executablePath:await c.executablePath(),args:c.args})
 try{
 const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true})
 page.on('pageerror',console.error)
 page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(-500))})
 await page.addInitScript(()=>{
 let cb,now=0,calls=0,tris=0
 window.allocations={};window.capture=[]
 for(const k of ['linkProgram','createTexture','createBuffer','createFramebuffer']){
 const p=WebGL2RenderingContext.prototype,fn=p[k]
 p[k]=function(...a){if(k==='linkProgram'&&window.capture)window.capture.push(this.getAttachedShaders(a[0]).map(s=>this.getShaderSource(s).split('\n').filter(l=>l.includes('SHADER_TYPE')||l.includes('INSTANCING')||l.includes('POINT_LIGHTS')).slice(0,7)));window.allocations[k]=(window.allocations[k]||0)+1;return fn.apply(this,a)}
 }
 window.requestAnimationFrame=f=>{cb=f}
 for(const k of ['drawElements','drawArrays','drawArraysInstanced','drawElementsInstanced']){
 const p=WebGL2RenderingContext.prototype,fn=p[k]
 p[k]=function(...a){calls++;tris+=a[k.includes('Elements')?1:2]*(k.endsWith('Instanced')?a.at(-1):1)/3;return fn.apply(this,a)}
 }
 window.step=()=>{
 const gl=document.querySelector('canvas').getContext('webgl2')
 now ||= performance.now()+1000
 calls=tris=0
 const start=performance.now()
 cb(now+=16.667)
 gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
 return [Math.round(performance.now()-start),calls,Math.round(tris),gl.drawingBufferWidth,gl.drawingBufferHeight]
 }
 window.ready=()=>!!cb
 })
 await page.goto('file://'+require('path').resolve(process.argv[2]||'index.html'))
 await page.waitForFunction(()=>window.ready(),null,{polling:100})
 await page.evaluate(()=>{document.querySelector('[data-mode=rush]')?.click();document.getElementById('touch').click()})
 const results=[]
 for(let i=0;i<14;i++){
 const row=await page.evaluate(()=>window.step())
 console.log(i,row)
 if(i>=4)results.push(row[0])
 }
 if(process.argv[3])await page.screenshot({path:process.argv[3]})
 results.sort((a,b)=>a-b)
 console.log('median ms',(results[4]+results[5])/2)
 if(process.argv.includes('--turbo')){
 await page.evaluate(()=>{
 window.allocations={};window.capture=[]
 window.dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}))
 })
 const times=[]
 for(let i=0;i<18;i++)times.push((await page.evaluate(()=>window.step()))[0])
 const info=await page.evaluate(()=>({allocations,capture:JSON.stringify(window.capture),score:document.getElementById('score').textContent}))
 console.log('turbo',times,info)
 if(info.allocations.createBuffer||info.allocations.linkProgram||info.allocations.createTexture||info.allocations.createFramebuffer)throw Error('Cold turbo pipeline')
 }
 }finally{await browser.close()}
})()
