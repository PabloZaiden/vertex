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
 window.testHardware=()=>{
 const units=fleet(1,[4,0,5,1,3,4].map((type,i)=>[type,0,180,0,0,i]))
 const model=f=>f.hull.getObjectByName('BroodHull')
 const shared=model(units[0]).geometry===model(units[5]).geometry
 const results=units.map(f=>{
 const m=f.muzzles[f.rig.lane>0?1:0],y=m.parent.scale.y
 f.locking={t:2}
 flyEnemy(f,.01,1,new V(0,180,55),()=>1,()=>{})
 const fired=m.visible&&m.parent.scale.y>y&&m.getWorldPosition(new V()).z>f.g.position.z
 const attached=f.rig.wings.every(w=>w.blade.getObjectByName('BroodFoil')?.geometry.index.count>0)
 const camera=new T.PerspectiveCamera()
 camera.position.set(0,180,400);f.detail(camera)
 const far=!model(f).visible&&m.visible
 f.disabled=5;f.locking=null
 flyEnemy(f,.01,1.01,new V(0,180,55),()=>1,()=>{})
 f.detail(camera,true)
 const clear=!m.visible&&model(f).visible
 f.g.removeFromParent();f.mark.remove()
 return {name:f.spec.name,fired,attached,far,clear}
 })
 return {results,shared}
 }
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
 const {shared,results}=await page.evaluate(()=>testHardware())
 assert.ok(shared)
 for(const result of results)assert.ok(result.fired&&result.attached&&result.far&&result.clear,JSON.stringify(result))
 assert.equal(after.enemies,8)
 assert.ok(after.triangles<before.triangles&&after.calls<before.calls)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
