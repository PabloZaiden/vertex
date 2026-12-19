const {launch,bundle}=require('./gpu/harness.cjs')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await launch((await import('@sparticuz/chromium')).default)
 try{
 const page=await browser.newPage({viewport:{width:740,height:360}})
 page.on('pageerror',console.error)
 page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,400))})
 await page.goto('file://'+process.cwd()+'/shell.html')
 const code=require('fs').readFileSync('game.js','utf8').replace('frame(last)',`
 window.testFleet=async full=>{
 for(const f of foes)f.detail(cam,full)
 r.info.autoReset=false;r.info.reset()
 renderFlight(scene,cam,0)
 await r.backend.device.queue.onSubmittedWorkDone()
 return {enemies:foes.length,calls:r.info.render.drawCalls,triangles:r.info.render.triangles}
 }`)
 await page.addScriptTag({content:await bundle(code)})
 await page.waitForFunction(()=>window.testFleet,null,{timeout:300000})
 const before=await page.evaluate(()=>testFleet(true))
 const after=await page.evaluate(()=>testFleet(false))
 console.log({before,after})
 assert.equal(after.enemies,8)
 assert.ok(after.triangles<before.triangles&&after.calls<before.calls)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
