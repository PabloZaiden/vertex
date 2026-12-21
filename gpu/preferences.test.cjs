const {launch}=require('./harness.cjs')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await launch((await import('@sparticuz/chromium')).default)
 try{
 const page=await browser.newPage({hasTouch:true,viewport:{width:844,height:390}})
 await page.addInitScript(()=>{
 Object.defineProperties(navigator,{
 platform:{value:'MacIntel'},maxTouchPoints:{value:5},hardwareConcurrency:{value:6},deviceMemory:{value:undefined}
 })
 })
 page.setDefaultTimeout(180000)
 const home='http://localhost:8080/'
 const ready=async()=>{
 await page.waitForFunction(()=>document.querySelector('#loading')?.hidden||document.querySelector('#loadStep')?.textContent.startsWith('WebGPU ·'))
 assert.ok(await page.isHidden('#loading'),await page.textContent('#loadStep'))
 }
 await page.goto(home)
 await ready()
 assert.equal(await page.isChecked('#lite'),true)
 assert.equal(await page.textContent('#liteLabel'),'Lite (auto)')
 assert.equal(await page.evaluate(()=>localStorage.getItem('vertexLite')),null)
 await page.screenshot({path:'/tmp/menuTouch.png'})
 await page.check('#freeFlight')
 await page.uncheck('#lite')
 await page.check('#lite')
 await page.uncheck('#invertY')
 await page.tap('#fullGame')
 await page.waitForSelector('#hud')
 assert.equal(await page.evaluate(()=>vertexBayDevice.stats.quality),'lite')
 await page.tap('#pause')
 await page.check('#debug')
 await page.goto(home)
 await ready()
 for(const key of ['lite','freeFlight','debug'])assert.ok(await page.isChecked('#'+key),key)
 assert.equal(await page.isChecked('#invertY'),false)
 assert.equal(await page.evaluate(()=>vertexBayDevice.stats.quality),'lite')
 await page.uncheck('#lite')
 await page.uncheck('#freeFlight')
 await page.uncheck('#debug')
 await page.goto(home)
 await ready()
 for(const key of ['lite','freeFlight','debug'])assert.equal(await page.isChecked('#'+key),false,key)
 assert.equal(await page.evaluate(()=>vertexBayDevice.stats.quality),'balanced')
 console.log('Lite launch, saved controls and Balanced restore OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
