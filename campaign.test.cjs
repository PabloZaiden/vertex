const {launch,bundle}=require('./gpu/harness.cjs')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await launch((await import('@sparticuz/chromium')).default)
 const code=require('fs').readFileSync('game.js','utf8').replace('frame(last)',`
 window.sim={campaignUI,bay,foes,cam,carrier,pos,reset,hitEnemy,
 sweep(t){bay.tick(.01,t)},
 die(){hp=0;pause()},
 step(seconds){while(seconds>1e-8){const dt=Math.min(seconds,.04);tick(dt);seconds-=dt}campaignUI.report(.04)},
 async draw(){showFire(fx);bay.draw(0,yaw,speed);await r.backend.device.queue.onSubmittedWorkDone()
 const {late,flightTextures,flightBuffers}=nativeBay.stats
 return [late,flightTextures,flightBuffers]}}
 `)
 try{
 const js=await bundle(code)
 for(const id of process.argv.slice(2).length?process.argv.slice(2):['storm','ice','fire','bay']){
 const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,220))}})
 await page.goto('file://'+process.cwd()+'/shell.html?explore=bay&sector='+id)
 await page.addScriptTag({content:js})
 await page.waitForFunction(()=>!!window.sim||document.querySelector('#loadStep').textContent.includes('Retry'),null,{timeout:180000})
 await page.tap('#'+({storm:'storm',ice:'ice',fire:'fireSector',bay:'explore'})[id])
 const draw=async label=>{
 assert.deepEqual(await page.evaluate(()=>sim.draw()),[0,0,0])
 await page.screenshot({path:'/tmp/'+id+'-'+label+'.png'})
 console.log(id,label)
 }
 await page.evaluate(()=>sim.campaignUI.report(.1))
 await draw('intro')
 await page.tap('#skipShot')
 assert.equal(await page.evaluate(()=>{
 sim.step(.2)
 for(const f of [...sim.foes])sim.hitEnemy(f,100)
 sim.step(.1)
 return sim.bay.phase
 }),2)
 await page.evaluate(()=>sim.die())
 await page.tap('#checkpoint')
 assert.equal(await page.evaluate(()=>{
 sim.step(.1)
 const f=sim.foes.find(f=>f.site)
 sim.cam.position.copy(f.g.position)
 sim.cam.position.x+=91;sim.cam.position.z+=115
 sim.cam.lookAt(f.g.position.x,f.g.position.y*.65,f.g.position.z)
 sim.cam.updateMatrixWorld()
 return sim.foes.filter(f=>f.site).length
 }),id==='fire'?4:3)
 await draw('station')
 if(id==='ice'){
 assert.deepEqual(await page.evaluate(()=>{
 const counts=[sim.foes.length]
 sim.pos.y=45;sim.sweep(10);counts.push(sim.foes.length)
 sim.pos.y=99;sim.sweep(23);counts.push(sim.foes.length)
 return counts
 }),[6,6,8])
 }
 if(id==='fire'){
 assert.equal(await page.evaluate(()=>{
 const targets=sim.bay.solids.filter(o=>o.cooler)
 for(const pipe of targets)sim.bay.hit(pipe,sim.pos,100)
 return targets.filter(o=>o.cooler.falling).length
 }),4)
 }
 assert.equal(await page.evaluate(()=>{
 for(const f of [...sim.foes])if(f.site){sim.hitEnemy(f,100);sim.step(.1)}
 return sim.bay.phase
 }),3)
 await page.evaluate(()=>sim.die())
 await page.tap('#checkpoint')
 await page.evaluate(()=>sim.step(.25))
 assert.equal(await page.evaluate(()=>sim.carrier.hangarsDisabled),id==='fire')
 if(id==='storm')assert.equal(await page.evaluate(()=>{
 const f=sim.foes.find(f=>f.warden)
 sim.hitEnemy(f,100)
 return f.h
 }),78)
 if(id==='ice')assert.deepEqual(await page.evaluate(()=>{
 const boss=sim.foes.find(f=>f.command)
 boss.active=true;sim.pos.y=41;sim.sweep(8)
 return [boss.spec.name,boss.stun,boss.open]
 }),['BOREAL',2.6,2.6])
 await draw('finale')
 if(id==='storm')assert.equal(await page.evaluate(()=>{
 for(const f of [...sim.foes])if(f.echo)sim.hitEnemy(f,100)
 sim.step(.12)
 return sim.foes.find(f=>f.warden).enraged
 }),true)
 assert.equal(await page.evaluate(()=>{
 const {foes,step,hitEnemy}=sim
 for(const f of [...foes])if(!f.module||f.module==='relay')hitEnemy(f,100)
 step(.12)
 for(const f of [...foes])if(!f.module||f.module==='core')hitEnemy(f,100)
 step(4.5)
 return sim.bay.phase
 }),4)
 assert.deepEqual(await page.evaluate(()=>{
 const record=JSON.parse(localStorage['vertex.sortie.v1.'+new URLSearchParams(location.search).get('sector')])
 return [record.stage,record.seconds>0,record.fastest]
 }),[4,true,0])
 assert.equal(await page.isVisible('#comms'),false)
 await draw('out')
 await page.tap('#skipShot')
 assert.equal(await page.textContent('#title'),'VICTORY')
 if(id!=='storm'){
 const next=id==='bay'?'Whiteout':id==='ice'?'Redline':'Aftershock'
 assert.equal(await page.textContent('#nextSortie'),'Next · '+next)
 }
 await page.tap('#again')
 assert.equal(await page.evaluate(()=>sim.bay.phase),0)
 assert.deepEqual(errors,[])
 await page.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
