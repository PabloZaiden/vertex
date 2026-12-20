const {launch,bundle}=require('./harness.cjs')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await launch((await import('@sparticuz/chromium')).default)
 try{
 const page=await browser.newPage({viewport:{width:640,height:320},hasTouch:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error'||m.text().includes('Late WebGPU'))errors.push(m.text())})
 await page.goto('file://'+process.cwd()+'/shell.html')
 const code=require('fs').readFileSync('game.js','utf8').replace('frame(last)',`
 window.impactTest=async()=>{
 const point=cam.getWorldDirection(new V()).multiplyScalar(8).add(cam.position)
 burst(point,true,false,true)
 renderFlight(scene,cam,0)
 await r.backend.device.queue.onSubmittedWorkDone()
 return nativeBay.stats.late
 }`)
 await page.addScriptTag({content:await bundle(code)})
 await page.waitForFunction(()=>window.impactTest||loadStep.textContent.startsWith('WebGPU ·'),null,{timeout:180000})
 assert.equal(await page.evaluate(()=>window.impactTest?.()),0,errors.join(' / '))
 assert.deepEqual(errors,[])
 console.log('First city explosion used preloaded pipelines')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
