// Test the actual simulation in Chromium with a fixed step, without waiting on GPU frames.
const fs=require('node:fs')
const esbuild=require('esbuild')
;(async()=>{
 const c=(await import('@sparticuz/chromium')).default
 const browser=await require('./gpu/harness.cjs').launch(c)
 try{
 const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true})
 page.on("console",m=>{if(m.type()==="error")console.error(m.text())});page.on('pageerror',e=>console.error(e))
 const code=fs.readFileSync('game.js','utf8').replace('frame(last)',`
function blockedAll(p,q,padding=0,contact=null){
 const dx=q.x-p.x,dy=q.y-p.y,dz=q.z-p.z
 let limit=1
 for(const t of [...towers,...waterClock.outer]){
 if(Math.min(p.y,q.y)>t.h+.28||Math.abs(p.x-t.x)>t.w/2+padding+Math.abs(dx)||Math.abs(p.z-t.z)>t.d/2+padding+Math.abs(dz))continue
 const x=t.w/2+padding,z=t.d/2+padding
 let a=(t.x-x-p.x)/(dx||.000001),b=(t.x+x-p.x)/(dx||.000001),c=(t.z-z-p.z)/(dz||.000001),d=(t.z+z-p.z)/(dz||.000001)
 const top=t.h+.28
 const start=Math.max(0,Math.min(a,b),Math.min(c,d),dy<0?(top-p.y)/dy:0)
 const end=Math.min(1,Math.max(a,b),Math.max(c,d),dy>0?(top-p.y)/dy:1)
 if(start<=end&&start<limit){
 limit=start
 if(contact)contact.building=t.owner
 }
 }
 return limit
}

 window.test={pad,ops,pilot,sky,shots,blockedAll,blocked,release,reset,orbit,foes,pos,cam,setCruise,
 tick(dt){body.position.y=0;tick(dt)},state:()=>({yaw,pitch,speed,hp,kills,roll,playing})}
 `)
 const js=await require('./gpu/harness.cjs').bundle(code)
 await page.goto('file://'+process.cwd()+'/shell.html?practice=flight&perf=1')
 await page.addScriptTag({content:js})
 await page.waitForFunction(()=>!!window.test,null,{timeout:360000})
 await page.tap('#touch')
 const distanceText=()=>page.locator('#camRange span').textContent()
 await page.tap('#camRange')
 if(await distanceText()!=='Far')throw Error('Camera tap')
 await page.keyboard.press('z')
 if(await distanceText()!=='Near'||await page.evaluate(()=>localStorage.getItem('vertex.cameraDistance'))!=='Near')throw Error('Camera keyboard and storage')
 await page.keyboard.press('z')
 await page.evaluate(()=>{for(let i=0;i<18;i++)test.tick(1/60)})
 const session=await page.context().newCDPSession(page)
 const touch=(type,touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
 await page.evaluate(()=>{
 const {foes,sky,ops,tick}=test
 for(let i=0;i<780;i++)tick(1/60)
 if(ops.drill!=='flight'||foes.length||sky.mode!==0)throw Error('Flight must stay clear')
 })
 await page.tap('#hit')
 await page.evaluate(()=>{
 test.tick(1/60);test.tick(1/60)
 if(test.sky.ammo!==4)throw Error('No free shot')
 test.reset()
 })
 const collisionTimes=await page.evaluate(()=>{
 const {blocked,blockedAll}=test
 let seed=901
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const paths=Array.from({length:3000},(_,i)=>{
 const p={x:rand()*850-425,y:rand()*175,z:rand()*1250-625}
 const span=[3,38,160,400][i%4]
 return [p,{x:p.x+span*(rand()-.5),y:p.y+span*(rand()-.5),z:p.z+span*(rand()-.5)},rand()*2]
 })
 for(const [p,q,pad] of paths){
 const a={},b={}
 if(blocked(p,q,pad,a)!==blockedAll(p,q,pad,b)||a.building!==b.building)throw Error('Spatial index mismatch')
 }
 function measure(fn){
 const start=performance.now()
 let sum=0
 for(let k=0;k<8;k++)for(const [p,q,pad] of paths)sum+=fn(p,q,pad)
 return {ms:performance.now()-start,sum}
 }
 return {full:measure(blockedAll),grid:measure(blocked)}
 })
 console.log('24,000 collision checks',collisionTimes)
 const reverse=page.locator('#reverse')
 const pad=await page.locator('#pad').boundingBox(),button=await reverse.boundingBox()
 if(pad.x+pad.width>button.x)throw Error('180 overlaps joystick')
 await reverse.tap()
 await page.evaluate(()=>{
 const api=test,initial=api.state().yaw
 for(let i=0;i<30;i++)api.tick(1/60)
 if(Math.abs(Math.abs(api.state().yaw-initial)-Math.PI)>.001)throw Error('180 turn')
 api.reset();api.tick(.016)
 })
 const gas=await page.locator('#throttle').boundingBox()
 if(gas.height<=gas.width||gas.x+gas.width>pad.x)throw Error('Vertical throttle layout')
 const center=(r,id)=>({x:r.x+r.width/2,y:r.y+r.height/2,id})
 const turbo={x:gas.x+gas.width/2,y:gas.y+12,id:1},turn=center(button,2)
 await page.evaluate(()=>{test.release();test.pos.y=204})
 await touch('touchStart',[center(gas,1)])
 await touch('touchMove',[turbo])
 await page.evaluate(()=>{for(let i=0;i<75;i++)test.tick(1/60)})
 const start=await page.evaluate(()=>test.state())
 await touch('touchStart',[turbo,turn])
 await page.evaluate(()=>{for(let i=0;i<30;i++)test.tick(1/60)})
 const end=await page.evaluate(()=>test.state())
 await touch('touchEnd',[])
 if(start.speed<70||end.speed<start.speed||Math.abs(Math.abs(end.yaw-start.yaw)-Math.PI)>.001)throw Error('Turbo + reverse')
 await page.evaluate(()=>{
 for(let i=0;i<90;i++)test.tick(1/60)
 if(test.state().speed<74)throw Error('Throttle released unexpectedly')
 })
 await page.tap('#pause')
 await page.tap('[data-drill=defense]')
 await page.tap('#touch')
 await page.evaluate(()=>{
 const {shots,sky,tick,ops}=test
 if(ops.drill!=='defense'||sky.mode!==1)throw Error('Defense start')
 const counts=[]
 for(let i=0;i<6*60*3;i++){
 tick(1/60)
 if(i%360===211){
 counts.push(shots.length)
 sky.deploy()
 }
 }
 if(counts.join()!=='1,2,3')throw Error('Defense volleys '+counts)
 })
 await page.tap('#pause')
 await page.tap('[data-drill=combat]')
 await page.tap('#touch')
 await page.evaluate(()=>{
 const {shots,sky,tick,ops,foes}=test
 if(ops.drill!=='combat'||sky.mode!==1||foes.length!==3)throw Error('Combat start')
 for(let i=0;i<900;i++){tick(1/60);if(shots.length)throw Error('Unexpected incoming')}
 })
 await page.tap('#scan')
 await page.evaluate(()=>{if(test.sky.mode!==2)throw Error('Transform in combat')})
 console.log('OK — Flight, Combat and Defense share Skybreak controls and defense escalates')
 await page.evaluate(()=>{
 const {pad,reset,state,pos,foes,orbit,ops,tick,release}=test
 const $=id=>document.getElementById(id)
 const visible=id=>!!$(id).getClientRects().length
 const check=(ok,msg)=>{if(!ok)throw Error('Gamepad '+msg)}
 const device={id:'DualSense',mapping:'standard',index:0,axes:[0,0,0,0],buttons:Array.from({length:16},()=>({value:0}))}
 Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[device]})
 function run(n,...buttons){
 device.buttons.forEach((b,i)=>b.value=+buttons.includes(i))
 while(n--){
 pad.poll(1/60)
 if(state().playing&&!ops.paused)tick(1/60)
 }
 }
 release();reset();pos.set(0,174,110);test.setCruise(0)
 foes.forEach((f,i)=>{f.g.position.set(32*(i-1),174,38);f.stun=f.wait=15})
 device.axes[0]=.1;run(2)
 check(!pad.active&&visible('fire'),'stick drift woke controller')
 device.axes[0]=0;run(5,0)
 check(orbit.pinned&&pad.active&&!visible('focus')&&!visible('fire')&&visible('radar'),'focus and HUD')
 const first=orbit.target
 const range=()=>$('camRange').querySelector('span').textContent
 check(range()==='Mid','default camera')
 run(28,8)
 const far=test.cam.position.distanceTo(pos)
 check(range()==='Far'&&orbit.target===first,'one change per View press')
 run(1);run(32,8)
 const near=test.cam.position.distanceTo(pos)
 check(range()==='Near'&&near<far*.75,'near camera')
 run(1);run(30,8)
 const mid=test.cam.position.distanceTo(pos)
 check(range()==='Mid'&&near<mid&&mid<far,'medium camera')
 run(3,13);check(orbit.target!==first&&orbit.pinned,'next target')
 run(2,14);check(test.sky.mode===0,'previous form')
 run(2,15);check(test.sky.mode===1,'next form')
 orbit.pin(first)
 run(45,7)
 const speed=$('throttle').valueAsNumber
 run(5)
 check(speed===135&&$('throttle').valueAsNumber===speed,'trigger cruise')
 device.axes=[.7,.8,0,0];run(20)
 check(state().pitch>.2&&state().yaw<-.1&&orbit.pinned,'left stick and pitch')
 device.axes=[0,0,0,0];run(60,6)
 check($('throttle').valueAsNumber===0,'brake')
 const yaw=state().yaw,locked=orbit.target
 device.axes=[0,0,-1,-1];run(10)
 check(Math.abs(state().yaw-yaw)<.001&&orbit.pinned&&orbit.target===locked,'right stick changed flight under lock')
 device.axes.fill(0);run(1,11)
 check(!orbit.pinned,'release focus for free flight')
 release();reset();orbit.unlock();pos.set(0,174,110);test.setCruise(160)
 device.axes=[0,0,-.65,-.8];run(18)
 check(test.cam.rotation.y>.4&&test.cam.rotation.x>.18,'right stick left and up')
 check(state().yaw===0&&state().pitch===0&&pos.x===0&&pos.y===174,'right stick steered flight')
 const heldLook=[orbit.x,orbit.y]
 device.axes.fill(0);run(150)
 check(Math.abs(orbit.x-heldLook[0])<.001&&Math.abs(orbit.y-heldLook[1])<.001,'right stick recentered after release')
 device.axes=[-.48,.83,.65,.8];run(32)
 check(state().pitch>.35&&state().yaw>.15&&pos.y>176,'left stick pull to climb')
 check(test.cam.rotation.x<-.23&&test.cam.rotation.y<-.2,'right stick down while climbing and turning')
 const heldCourse=state()
 device.axes.fill(0);run(12)
 check(state().yaw===heldCourse.yaw&&state().pitch===heldCourse.pitch,'left stick leveled flight on release')
 release();reset();orbit.unlock();pos.set(0,174,110);test.setCruise(160)
 $('pullFree').click()
 device.axes=[0,-.9,0,0];run(32)
 check(state().pitch>.35,'Push left stick up to climb with inversion off '+state().pitch)
 $('pullFree').click();device.axes.fill(0)
 run(1,0);check(pad.fire,'gun button')
 run(1,1);check(!pad.fire&&state().roll>0&&!test.pilot.landing,'B / circle dodge')
 run(1,9);check(!state().playing,'pause')
 run(2);$('padHelp').click();run(1,5)
 check(visible('padGuide')&&$('ps').getAttribute('aria-pressed')==='true'&&document.querySelector('#padArt [data-key="5"].lit'),'live guide')
 run(1,14);check($('xbox').getAttribute('aria-pressed')==='true','switch layout')
 run(1,1);run(1,9)
 check(state().playing&&!visible('padGuide'),'resume')
 run(2,12);check(test.pilot.landing,'Up starts landing once')
 run(1);run(1,12);check(!test.pilot.landing,'Up cancels landing')
 run(1,5);check(pad.hit,'missiles')
 $('app').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))
 check(!pad.active&&!pad.hit&&visible('fire'),'touch takeover')
 run(1,5);check(!pad.active,'held button stole touch')
 run(1);run(1,0)
 device.connected=false;run(1)
 check(!pad.active&&!pad.fire&&visible('fire'),'unplug')
 delete navigator.getGamepads
 })
 console.log('OK — gamepad axes, focus cycling, triggers, combat, menus, live diagram and touch fallback')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
