const {launch,bundle}=require('../gpu/harness.cjs')
const assert=require('node:assert/strict')
;(async()=>{
 const sector=process.argv.includes("--sky")?"sky":process.argv.includes('--storm')?'storm':process.argv.includes('--fire')?'fire':process.argv.includes('--bay')?'bay':'ice'
 const prefix={sky:"sky",storm:'strait',fire:'red',bay:'tide',ice:'art'}[sector]
 const browser=await launch((await import('@sparticuz/chromium')).default)
 const code=require('fs').readFileSync('game.js','utf8').replace('frame(last)',`
 window.sim={hero,cam,
 async draw(dt){showFire(fx);if(bay.active)bay.draw(dt,yaw,speed);else {traffic(dt,cam.position);renderFlight(scene,cam,0,null)}await r.backend.device.queue.onSubmittedWorkDone()
 const {late,flightTextures,flightBuffers}=nativeBay.stats
 return [late,flightTextures,flightBuffers]}}
 `)
 try{
 const js=await bundle(code)

 const page=await browser.newPage({viewport:{width:1280,height:660},hasTouch:true})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,220))}})
 await page.goto('file://'+process.cwd()+'/shell.html?'+(sector==='sky'?'mode=combat':'explore=bay&sector='+sector)+'&free=1'+(process.argv.includes('--lite')?'&quality=lite':''))
 await page.addScriptTag({content:js})
 await page.waitForFunction(()=>!!window.sim||document.querySelector('#loadStep').textContent.includes('Retry'),null,{timeout:180000})

 await page.evaluate(()=>{
 document.querySelector('#menu').hidden=true
 if(!location.search.includes("mode=combat"))sim.hero.visible=false
 })
 const views=sector==='sky'?[['city',0,99,280,45,42,-55,62],['street',0,7,97,4,26,-118,66],['lobby',0,4,85,-12,5,63,64],['avenue',0,21,92,-8,17,57,66],['roofs',60,82,74,0,25,-85,59],['park',44,9,16,91,4,-45,61]]:sector==='storm'?require('../meridianViews.json'):sector==='ice'?[...require('../whiteoutViews.json')]:sector==='fire'?require('../redlineViews.json'):[['approach',0,45,325,-95,86,-822,56],['dock',405,22,-330,516,20,-540,60],['trees',-181,35,68,-346,48,-23,62],['city',236,114,-489,540,88,-871,60],['gardens',-218,45,-815,-287,46,-919,55],['quayside',-12,57,-1421,73,52,-1570,65],['overview',275,225,396,-52,100,-710,48]]
 // Sample a 60 m/s low pass at explicit times in seconds.
 if(process.argv.includes('--pass'))for(const seconds of [0,.35,.7,1.05,1.4,1.75,2.1]){
 const z=153-60*seconds
 if(sector==='storm'){views.push(['pass-'+seconds,-89,22,z,-163,22,z-75,65,seconds===0?0:.35]);continue}
 views.push(['pass-'+seconds,-122,19,z,-190,24,z-61,65,seconds===0?0:.35])
 }
 for(const [label,...a] of views){
 const stats=await page.evaluate(async a=>{
 const c=sim.cam;c.position.fromArray(a);c.lookAt(a[3],a[4],a[5]);c.fov=a[6];c.updateProjectionMatrix();c.updateMatrixWorld()
 return sim.draw(a[7]??0)
 },a)
 console.log(label,stats)
 assert.deepEqual(stats,[0,0,0])
 await page.screenshot({path:'/tmp/'+prefix+'-'+(process.argv.includes('--lite')?'lite-':'')+label+'.png'})
 }
 assert.deepEqual(errors,[])
 await page.close()
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
