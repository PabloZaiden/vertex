// Reproducible close passes. Step simulation in seconds independently of
// shader compilation, screenshot latency and the host display refresh rate.
const {launch,bundle}=require('./gpu/harness.cjs')
const assert=require('node:assert/strict')
const fs=require('node:fs')
;(async()=>{
 const browser=await launch((await import('@sparticuz/chromium')).default)
 try{
 const page=await browser.newPage({viewport:{width:960,height:540},hasTouch:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))})
 const query=new URLSearchParams({explore:'bay',free:1,quality:process.argv.includes('--lite')?'lite':'balanced'})
 await page.goto('file://'+process.cwd()+'/shell.html?'+query)
 const code=fs.readFileSync('game.js','utf8').replace('frame(last)',`
 window.tour=async({seconds,look})=>{
 const train=bay.scene.getObjectByName('Harbour line')
 const shuttle=bay.scene.getObjectByName('Quay shuttle')
 const before=pos.z
 for(let t=seconds;t>0;t-=.04)tick(Math.min(t,.04))
 if(look){
 hero.visible=false
 cam.position.fromArray(look)
 cam.lookAt(...look.slice(3))
 cam.updateMatrixWorld()
 }
 bay.draw(seconds,yaw,speed)
 await r.backend.device.queue.onSubmittedWorkDone()
 return {before,z:pos.z,train:train.position.x,crane:shuttle.position.z,
 late:nativeBay.stats.late,enemies:foes.length}
 }`)
 await page.addScriptTag({content:await bundle(code)})
 await page.waitForFunction(()=>!!window.tour||loadStep.textContent.startsWith('WebGPU ·'),null,{timeout:300000})
 assert.ok(await page.evaluate(()=>!!window.tour),errors.join(' '))
 await page.tap('#explore')
 const route=[
 ['inbound',8],['crossing',2.8],['outbound',2],
 ['truss',1,[43,36,10,115,49,0]],
 ['foundations',1,[319,6,42,300,8,20]],
 ['shuttle',1,[464,9,-640,472,13,-675]],
 ['balconies',1,[-262,26,-790,-285,24,-800]],
 ['rail',1,[360,9,-1522,310,7,-1537]],
 ['ridge',1,[0,436,850,1080,320,1710]],
 ['glass',1,[-262,52,-790,-285,41,-810]],
 ['tideline',1,[325,3,46,309,1,29]],
 ['spray',1,[-226,12,66,-277,22,38]]
 ]
 let previous
 for(const [name,seconds,look] of route){
 const result=await page.evaluate(params=>tour(params),{seconds,look})
 console.log(name,result)
 assert.equal(result.late,0)
 assert.equal(result.enemies,0)
 if(previous){
 assert.notEqual(previous.train,result.train)
 assert.notEqual(previous.crane,result.crane)
 }
 if(!look)assert.ok(result.z<result.before)
 if(name==='outbound')assert.ok(result.z<0)
 previous=result
 if(process.env.BAY_CAPTURE)await page.screenshot({path:process.env.BAY_CAPTURE+name+'.png'})
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
