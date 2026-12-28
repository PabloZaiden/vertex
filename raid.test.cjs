const {launch,bundle}=require('./gpu/harness.cjs')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await launch((await import('@sparticuz/chromium')).default)
 try{
 const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,220))}})
 await page.goto('file://'+process.cwd()+'/shell.html?explore=bay'+(process.argv.includes('--lite')?'&quality=lite':''))
 const code=require('fs').readFileSync('game.js','utf8').replace('frame(last)',`
 window.sim={bay,foes,cam,carrier,sky,pos,reset,hitEnemy,V,missiles,look(x,y,z,a,b,c){cam.position.set(x,y,z);cam.lookAt(a,b,c);cam.updateMatrixWorld()},
 step(seconds){while(seconds>1e-8){const dt=Math.min(seconds,.04);tick(dt);seconds-=dt}},
 async draw(){showFire(fx);bay.draw(0,yaw,speed);await r.backend.device.queue.onSubmittedWorkDone();return nativeBay.stats.late}}
 `)
 await page.addScriptTag({content:await bundle(code)})
 await page.waitForFunction(()=>!!window.sim||document.querySelector('#loadStep').textContent.includes('Retry'),null,{timeout:480000})
 await page.tap('#explore')
 console.log(await page.evaluate(()=>{sim.step(.16);return [sim.foes.length,sim.bay.phase,sim.bay.solids.length]}))
 const draw=async id=>{
 const late=await page.evaluate(()=>sim.draw())
 const counts=await page.evaluate(()=>{
 const {flightTextures,flightBuffers}=vertexBayDevice.stats
 return {flightTextures,flightBuffers}
 })
 console.log(id,late,counts)
 assert.equal(late,0)
 assert.deepEqual(counts,{flightTextures:0,flightBuffers:0})
 await page.screenshot({path:'/tmp/raid-'+id+'.png'})
 }
 await draw('start')
 await require('./raidSteps.cjs')(page,draw)
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
