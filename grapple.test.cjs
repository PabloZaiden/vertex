const fs=require('fs'),esbuild=require('esbuild'),assert=require('node:assert/strict')
;(async()=>{
 const c=(await import('@sparticuz/chromium')).default
 const browser=await require('playwright').chromium.launch({executablePath:await c.executablePath(),args:c.args})
 try{
 const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-500))})
 const source=fs.readFileSync('game.js','utf8').replace('frame(last)',`
 window.api={prepare(){
 sky.change(2);pos.set(0,52,146)
 for(const f of foes.slice(1)){scene.remove(f.g);f.mark.remove()}
 foes.length=1
 foes[0].home.set(0,52,120);foes[0].g.position.copy(foes[0].home)
 orbit.pin(foes[0])
 this.step(40)
 },pad,grab,foes,pos,orbit,cam,sounds:[],watch(){
 for(const name of ['impact','cue']){
 const original=engine[name]
 engine[name]=(...args)=>{this.sounds.push(args[0]);return original(...args)}
 }
 },step(n,dt=1/60){while(n--){body.position.y=0;tick(dt)}},
 paint(){showFire(fx);traffic(time,pos);renderFlight(scene,cam,speed)},
 gap(){return emitters.map(({elbow},i)=>elbow.localToWorld(new V(0,-.69,0)).distanceTo(foes[0].hull.localToWorld(new V(i?.48:-.48,.57,.74))))}}
 `)
 const js=esbuild.buildSync({stdin:{contents:source,resolveDir:process.cwd()},loader:{'.glb':'binary','.webp':'dataurl','.mulaw':'binary','.pcm':'binary'},bundle:true,write:false}).outputFiles[0].text
 await p.goto('file://'+process.cwd()+'/shell.html?practice=combat')
 await p.addScriptTag({content:js})
 await p.waitForFunction(()=>window.api,null,{timeout:60000})
 const step=n=>p.evaluate(n=>api.step(n),n)
 async function shot(name){
 await p.evaluate(()=>api.paint())
 await p.screenshot({path:'/tmp/grip-'+name+'.png'})
 }
 const session=await p.context().newCDPSession(p)
 const box=()=>p.locator('#grab').boundingBox()
 let x,y
 async function touch(type,dx=0,dy=0){
 if(type==='touchStart'){
 const b=await box()
 assert.ok(b,'grab button unavailable')
 x=b.x+b.width/2;y=b.y+b.height/2
 }
 await session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchStart'||type==='touchMove'?[{x:x+dx,y:y+dy,id:1}]:[]})
 await p.evaluate(()=>new Promise(requestAnimationFrame))
 }
 await p.tap('#touch');await p.evaluate(()=>(api.prepare(),api.watch()));await step(6);await shot('start')
 await touch('touchStart');await step(13);await shot('reach')
 await step(25);await shot('hold')
 assert.equal(await p.evaluate(()=>api.grab.phase),'brace')
 assert.ok(await p.evaluate(()=>api.gap().every(d=>d<.025)),'Hand missed chest lug')
 await touch('touchMove',76,-12);await step(39);await shot('aim')
 assert.equal(await p.evaluate(()=>api.grab.phase),'brace')
 assert.ok(await p.evaluate(()=>api.gap().every(d=>d<.025)),'Hand missed chest lug')
 const predicted=await p.evaluate(()=>{
 const {grab,cam}=api
 window.victim=grab.subject
 const ndc=grab.landing.clone().project(cam)
 if(Math.abs(ndc.x)>.93||Math.abs(ndc.y)>.9)throw Error('Landing outside camera')
 return {kind:grab.info.kind,p:grab.landing.toArray()}
 })
 assert.equal(predicted.kind,'wall')
 await touch('touchEnd');await step(14);await shot('launch')
 assert.equal(await p.evaluate(()=>api.grab.active),false,'Pilot still locked after release')
 await p.evaluate(()=>{for(let i=0;i<120&&api.grab.busy;i++)api.step(1,1/30)})
 const miss=await p.evaluate(point=>victim.g.position.distanceTo(api.pos.clone().fromArray(point)),predicted.p)
 assert.ok(miss<.01,'Impact missed preview by '+miss+' m')
 assert.equal(await p.evaluate(()=>api.foes.length),0)
 assert.deepEqual(await p.evaluate(()=>api.sounds),['reach','clamp','throw','wall'],'Duplicate or missing grip audio')
 await step(10);await shot('impact')
 const retry=async()=>{await p.tap('#objective');await p.evaluate(()=>api.prepare());await step(8)}
 await retry()
 await touch('touchStart');await step(34);await touch('touchCancel');await step(3)
 assert.ok(await p.evaluate(()=>!api.foes[0].grabbed&&!api.grab.busy),'Cancelled gesture threw target')
 await retry()
 await p.tap('#grab');await step(24)
 assert.equal(await p.evaluate(()=>api.grab.phase),'brace')
 await step(20)
 assert.equal(await p.evaluate(()=>api.grab.phase),'flight')
 await step(140)
 assert.equal(await p.evaluate(()=>api.foes.length),0,'Tap slam failed')
 await retry()
 await p.keyboard.down('h');await step(35);await p.keyboard.down('a');await step(28)
 assert.ok(await p.evaluate(()=>api.grab.yaw>.9),'Keyboard steering')
 await p.keyboard.press('q');await step(4)
 await p.keyboard.up('h');await p.keyboard.up('a')
 assert.ok(await p.evaluate(()=>!api.grab.busy&&api.foes.length===1),'Dodge did not disengage')
 await retry()
 await touch('touchStart');await step(38);await p.evaluate(()=>api.step(95,1/24))
 assert.ok(await p.evaluate(()=>!api.grab.active),'Hold never expired')
 await touch('touchEnd')
 await retry()
 await p.evaluate(()=>{
 const device={mapping:'standard',index:0,axes:[-.9,0,0,0],buttons:{2:{pressed:true}}}
 Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[device]})
 for(let i=0;i<60;i++){api.pad.poll(1/60);api.step(1)}
 if(api.grab.phase!=='brace'||api.grab.yaw<.6)throw Error('Gamepad grip aim')
 device.connected=false;api.pad.poll(1/60);api.step(2)
 if(api.grab.busy||api.foes[0].grabbed)throw Error('Gamepad disconnect fired a throw')
 delete navigator.getGamepads
 })
 await p.setViewportSize({width:640,height:320})
 await retry()
 await touch('touchStart');await step(31);await touch('touchMove',-68,40);await step(43)
 await shot('small')
 assert.ok(await p.evaluate(()=>api.grab.yaw>0&&api.grab.pitch<-.6))
 await p.evaluate(()=>document.getElementById('pause').click())
 assert.ok(await p.evaluate(()=>!api.grab.busy&&!api.foes[0].grabbed))
 await touch('touchEnd')
 assert.equal(await p.evaluate(()=>localStorage.getItem('vertex.pilot.v1')),null)
 console.log('Grab, hand placement, aim, release, wall impact, cancellation, tap slam, keyboard, timeout and pause passed. Error in meters',miss)
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
