const {launch}=require('./harness.cjs')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await launch((await import('@sparticuz/chromium')).default)
 try{
 const page=await browser.newPage({hasTouch:true,viewport:{width:1080,height:724},deviceScaleFactor:2})
 page.setDefaultTimeout(180000)
 page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,220))})
 const ready=()=>page.waitForFunction(()=>document.querySelector('#loading')?.hidden)
 await page.goto('http://localhost:8080/?practice=flight')
 await ready()
 await page.evaluate(()=>vertexBayDevice.renderer.backend.device.destroy())
 await page.waitForSelector('#retryGpu')
 assert.match(await page.textContent('#loadStep'),/Graphics device lost/)
 await page.click('#retryGpu')
 await page.waitForURL('**/*quality=lite*')
 await ready()
 assert.equal(new URL(page.url()).searchParams.get('practice'),'flight')
 const pixels=await page.evaluate(()=>{
 const {width,height}=vertexBayDevice.renderer.domElement
 return width*height
 })
 assert.ok(pixels>1200000&&pixels<=1250000)
 await page.tap('#fullGame')
 await page.waitForSelector('#hud')
 console.log('Device loss, recovery and flight verified',pixels)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
