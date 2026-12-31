const fs=require('fs'),esbuild=require('esbuild'),assert=require('node:assert/strict')
;(async()=>{
 const chrome=(await import('@sparticuz/chromium')).default
 const browser=await require('./gpu/harness.cjs').launch(chrome)
 try{
 const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,userAgent:'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Mobile Safari/537.36'})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(-800));console.error(errors.at(-1))}})
 const code="import {firstContact} from './comets.js'\n"+fs.readFileSync('game.js','utf8').replace('frame(last)',`
 window.api={city,drive,get kick(){return kick},buildings,get hp(){return hp},abilitiesFX,energy,trails,get slow(){return dodgeTime},frames(n){while(n--){body.position.y=0;tick(simulationDelta(1/60))}},firstContact,hitEnemy,flyEnemy,fleetFX,get kills(){return kills},scene,ports,axes:()=>[ax,ay],pointers,grab,pitch:()=>pitch,sky,pad,shots,hostile,missiles,body,yaw:()=>yaw,boots,pilot,pos,orbit,cam,hero,feet,setCruise,release,reset,ops,foes,
 steering:()=>drag!=null,stick(x,y){
 const pad=document.getElementById('pad'),rect=pad.getBoundingClientRect()
 pad.dispatchEvent(new PointerEvent(drag===77?'pointermove':'pointerdown',{
 pointerId:77,pointerType:'touch',buttons:1,bubbles:true,cancelable:true,
 clientX:rect.left+rect.width/2+31*x,clientY:rect.top+rect.height/2-31*y}))
 },
 step(n){while(n--){body.position.y=0;tick(1/60)}},
 paint(){showFire(fx);traffic(time,pos);renderFlight(scene,cam,speed,abilitiesFX)}}
 `)
 const js=await require('./gpu/harness.cjs').bundle(code)
 await p.goto('file://'+process.cwd()+'/shell.html?perf=1')
 await p.addScriptTag({content:js})
 await p.waitForFunction(()=>window.api!=null,null,{timeout:360000})
 async function shot(name){
 await p.evaluate(()=>api.paint())
 await p.screenshot({path:'/tmp/sky-'+name+'.png'})
 }
 const step=n=>p.evaluate(n=>api.step(n),n)
 assert.equal(await p.getAttribute('[data-mode=sky]','aria-pressed'),'true')
 await shot('menu')
 await p.tap('#touch');await step(5)
 await shot('jet')
 await p.evaluate(()=>{
 const {foes,scene,hitEnemy,flyEnemy,fleetFX,pos}=api
 const [a,b]=foes.filter(f=>f.type===4)
 if(!b||a.rig.lane===b.rig.lane)throw Error('Manta formation')
 a.g.position.copy(pos);a.g.position.z-=60
 const fly=()=>flyEnemy(a,1/60,0,pos,()=>1,f=>api.hostile.fire(f,true),32)
 a.wind=.3;fly()
 if(!a.rig.wings.every(w=>w.signal.visible))throw Error('Manta warning')
 a.wind=.001;fly()
 if(a.rig.pass||!a.locking)throw Error('Manta must wait for launch')
 for(let i=0;i<60;i++)api.hostile.update(1/60,pos,api.cam,()=>{})
 if(!a.rig.pass||a.locking)throw Error('Manta pass')
 hitEnemy(a,3)
 const w=a.rig.broken
 if(a.h!==5||!w.heat.visible||w.cover.parent!==scene||w.blade.parent!==w.pin)throw Error('Manta cowling')
 hitEnemy(a,3)
 if(a.h!==2||w.blade.parent!==scene||b.rig.stage!==0)throw Error('Manta wing')
 const before=api.kills
 hitEnemy(a,3);hitEnemy(a,3)
 if(a.hull.parent!==scene||foes.includes(a)||api.kills!==before+1)throw Error('Manta down')
 a.hull.position.set(0,0,0);fleetFX.update(.05)
 if(a.hull.parent)throw Error('Manta crash')
 hitEnemy(b,12)
 api.reset();api.step(5)
 if(b.hull.parent||w.cover.parent||w.blade.parent)throw Error('Manta reset')
 })

 await p.evaluate(()=>{
 const {hero,sky,reset,step}=api
 const {scene,trails}=api
 const wakes=scene.getObjectsByProperty('name','engine wake')
 const nozzle=sky.wakes.filter(w=>!w.vapor)
 for(const fps of [30,60,120]){
 trails(0,0)
 for(let i=0;i<=fps/2;i++){
 hero.position.z=140-i*48/fps
 trails(1/fps,48)
 }
 const lit=wakes.filter(w=>w.visible)
 if(lit.length!==2)throw Error('Jet must emit from exactly two nozzles')
 for(const [i,wake] of lit.entries()){
 const geo=wake.geometry,p=geo.attributes.position
 const a=hero.position.clone(),b=a.clone()
 const last=p.count-geo.parameters.radialSegments-1
 const front=a.fromBufferAttribute(p,0)
 const tail=b.fromBufferAttribute(p,last)
 if(front.distanceTo(nozzle[i].anchor.getWorldPosition(hero.position.clone()))>.2||
 Math.abs(tail.z-front.z-48*.245)>.01||!p.array.every(Number.isFinite))throw Error('Detached or unstable wake '+fps)
 }
 }
 trails(0,0)
 if(wakes.some(w=>w.visible))throw Error('Stale wake after stop')
 reset()
 const parts=name=>hero.getObjectsByProperty('name',name)
 for(let i=0;i<12;i++)sky.pose(1/60,0,0,.8,0,65,20,0)
 const [l,r]=parts('aileron')
 if(!(l.rotation.x>.4&&r.rotation.x<-.4&&parts('airbrake').every(m=>m.rotation.x<-.7)))throw Error('Jet surfaces did not respond')
 reset();step(5)
 })
 await p.evaluate(()=>{
 const {reset,foes,sky,cam,ports,pos,missiles}=api
 const enemy=foes[0]
 const hp=enemy.h
 for(const f of foes)f.visible=false
 sky.update(1/60,false,true,null,false)
 sky.update(1/60,false,false,null,false)
 if(sky.ammo!==4)throw Error('Expected a single free shot')
 const end=pos.clone().set(0,.18,.5).unproject(cam).sub(cam.position).normalize().multiplyScalar(260).add(cam.position)
 ports[0].getWorldPosition(enemy.g.position).lerp(end,.35)
 missiles.update(1/60,cam)
 const shell=api.scene.getObjectsByProperty('name','shell').find(m=>m.parent.visible&&m.parent.parent===api.scene)
 if(!shell||shell.morphTargetInfluences[0]<.99)throw Error('Expected folded panels at departure')
 for(let i=1;i<45;i++)missiles.update(1/60,cam)
 if(shell.morphTargetInfluences[0]!==0)throw Error('Panels failed to deploy')
 if(!(enemy.recoil>0))throw Error('Missing impact response')
 api.step(2)
 if(!api.scene.getObjectByName('Combat discharge').visible)throw Error('Missing rocket fragments')
 if(enemy.h!==hp-3)throw Error('Free shot missed crossing target')
 api.step(1)
 if(!document.querySelector('.hitConfirm[data-hit=heavy]:not([hidden])'))throw Error('Missing hit confirmation')
 api.step(18)
 if(document.querySelector('.hitConfirm:not([hidden])'))throw Error('Stale hit confirmation')
 reset();api.step(5)
 })
 await p.evaluate(()=>{
 const {reset,step,sky,stick,release,hostile,shots,foes,orbit,setCruise}=api
 for(const mode of [0,1,2]){
 reset();orbit.unlock();sky.change(mode);setCruise(130);stick(0,1);step(8)
 if(api.pitch()>=0||orbit.pinned)throw Error('Inverted flight stick '+mode)
 release()
 const held=api.pitch()
 step(22)
 if(api.pitch()!==held)throw Error('Touch pitch recentered '+mode)
 setCruise(0)
 if(Number(document.getElementById('throttle').value)!==(mode===0?35:0))throw Error('Throttle minimum')
 }
 const pull=document.getElementById('invertY')
 document.getElementById('invertY').click()
 reset();orbit.unlock();setCruise(130);stick(0,1);step(8)
 if(api.pitch()<=0)throw Error('Touch forward should climb with inversion off')
 release();pull.click()
 reset();step(3)
 sky.ammo=2;sky.locks.push(foes[0],foes[1])
 for(const f of foes.slice(0,3))hostile.fire(f,true)
 shots[2].t=.8
 sky.deploy()
 if(sky.ammo||sky.locks.length||!shots[2].flare||shots.filter(s=>s.flare).length!==2)throw Error('Shared rack priority')
 reset();step(5)
 })
 const session=await p.context().newCDPSession(p)
 const touch=(type,touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
 async function point(selector,id,dx=0){
 const b=await p.locator(selector).boundingBox()
 return {id,x:b.x+b.width/2+dx,y:b.y+b.height/2}
 }
 const steering=await point('#pad',1,12),salvo=await point('#hit',2)
 await touch('touchStart',[steering])
 await touch('touchStart',[steering,salvo])
 await step(20)
 assert.ok(await p.evaluate(()=>api.sky.locks.length>1&&api.yaw()<-.025))
 await p.evaluate(()=>document.getElementById("hit").dispatchEvent(new PointerEvent("pointerup",{pointerId:api.pointers.get("hit"),pointerType:"touch"})))
 await step(3)
 assert.ok(await p.evaluate(()=>api.sky.ammo<5&&api.steering()&&api.yaw()<-.03),'Second finger release')
 await touch('touchEnd',[])
 await p.evaluate(()=>{
 const {reset,step,sky,foes,pos}=api
 for(let mode=0;mode<2;mode++){
 reset();sky.change(mode);step(2)
 for(const [i,f] of foes.entries()){
 f.g.position.copy(pos);f.g.position.z-=100;f.g.position.x+=i*4
 f.visible=true;f.screen.set(0,0,0)
 }
 let frames=0
 while(sky.locks.length<10&&frames<90){sky.update(1/30,false,true,null,false);frames++}
 const counts=foes.map(f=>sky.locks.filter(l=>l===f).length)
 if(sky.locks.length!==[5,10][mode]||Math.max(...counts)-Math.min(...counts)>1)throw Error('30 fps salvo '+mode+' '+counts)
 }
 reset();sky.change(1);step(4)
 const agile=foes.find(f=>f.type===4)
 agile.h=100;agile.visible=true;agile.breakTime=5
 agile.g.position.copy(pos);agile.g.position.z-=90
 api.orbit.unlock();api.orbit.pin(agile)
 for(let i=0;i<90;i++)sky.update(1/30,false,true,null,false)
 sky.update(1/30,false,false,null,false)
 for(let i=0;i<110;i++){
 agile.g.position.x+=.7
 api.missiles.update(1/60,api.cam)
 }
 if(agile.h!==70)throw Error('Expected 10 hits on moving target, hp '+agile.h)
 reset();step(4)
 })

 assert.equal((await p.textContent('#fire')).trim(),'BURN')
 assert.ok(await p.evaluate(()=>api.orbit.auto&&api.orbit.pinned))
 await p.evaluate(()=>{api.stick(0,1);api.step(5)})
 assert.ok(await p.evaluate(()=>api.pitch()<0))
 await p.evaluate(()=>{api.release();api.reset();api.sky.change(1);api.setCruise(110);api.step(4)})
 await p.keyboard.down('e');await step(175)
 await shot('lock')
 assert.ok(await p.evaluate(()=>api.hero.getObjectsByProperty('name','bayDoor').every(m=>Math.abs(m.rotation.z)>1)))
 const count=await p.evaluate(()=>[api.foes.length,api.sky.locks.length,new Set(api.sky.locks).size])
 console.log('Formation and locks',count)
 assert.ok(count[0]>=6&&count[1]===10&&count[2]>1)
 assert.equal(await p.textContent('#hitText'),'MISSILES')
 assert.ok(await p.evaluate(()=>api.orbit.auto&&new Set(api.sky.locks).size===api.foes.length))
 await p.keyboard.up('e');await step(1)
 assert.deepEqual(await p.evaluate(()=>[api.sky.ammo,api.missiles.available()]),[0,10])
 await step(14);await shot('ripple')
 assert.ok(await p.evaluate(()=>api.hero.getObjectsByProperty('name','wingPort').every(m=>m.parent.visible)))

 await step(33);assert.equal(await p.evaluate(()=>api.sky.ammo),1)
 await step(1);assert.equal(await p.evaluate(()=>api.sky.ammo),2)
 await step(191);assert.equal(await p.evaluate(()=>api.sky.ammo),9)
 assert.ok(await p.evaluate(()=>api.hero.getObjectsByProperty('name','bayDoor').every(m=>Math.abs(m.rotation.z)<.001)))
 await step(1);assert.equal(await p.evaluate(()=>api.sky.ammo),10)
 await p.evaluate(()=>api.reset())
 await p.tap('#prevForm');await step(2)
 assert.equal(await p.evaluate(()=>api.sky.mode),2)
 await p.tap('#scan');await step(2)
 assert.equal(await p.evaluate(()=>api.sky.mode),0)
 await p.tap('#scan');await step(48);await shot('hybrid')
 assert.equal(await p.evaluate(()=>api.sky.mode),1)
 await p.keyboard.press('g');await step(46);await shot('robot')
 assert.equal(await p.evaluate(()=>api.sky.mode),2)
 await p.evaluate(()=>{
 const {foes,orbit,hostile,shots,pos}=api
 hostile.clear()
 const f=foes[0];f.g.position.copy(pos);f.g.position.z-=60;f.stun=10
 orbit.pin(f);hostile.fire(f,true);hostile.fire(foes[1],true);hostile.fire(foes[2],true)
 })
 await p.tap('#nova');await step(3)
 assert.ok(await p.evaluate(()=>api.sky.ammo===3&&api.shots.length===3&&api.shots.every(s=>s.flare&&!s.evaded)))
 assert.equal(await p.locator('#dodge.ready').count(),0)
 assert.equal(await p.locator('#skyLocks .cover').count(),3)
 assert.ok(await p.evaluate(()=>api.shots.every(s=>!s.g.visible&&!s.flare.started)))
 await p.evaluate(()=>{for(const s of api.shots)s.t=1.05})
 await step(10)
 assert.ok(await p.evaluate(()=>api.shots.length===3&&api.shots.every(s=>s.airborne&&s.flare.started)))
 await shot('intercept')
 await step(22)
 assert.ok(await p.evaluate(()=>!api.shots.some(s=>s.flare)))
 await p.evaluate(()=>{api.sky.change(1);api.step(90);api.orbit.unlock();api.orbit.pin(api.foes[0])})
 await p.keyboard.down('e');await step(60)
 assert.ok(await p.evaluate(()=>api.sky.locks.length>5&&api.sky.locks.every(f=>f===api.orbit.target)))
 await step(14)
 assert.equal(await p.evaluate(()=>api.sky.ammo),10)
 await p.tap('#pause');await p.keyboard.up('e')
 assert.equal(await p.evaluate(()=>api.sky.locks.length),0)
 await p.tap('#touch')
 await p.evaluate(()=>{
 const {reset,setCruise,step,foes,hostile,shots,sky,pos}=api
 reset();sky.change(2);setCruise(0);step(70)
 hostile.clear()
 for(const f of foes){f.stun=10;f.g.position.set(60,155,40)}
 const f=foes[0];f.g.position.copy(pos);f.g.position.z-=50
 f.h=20;f.spec.hp=20;hostile.fire(f,true)
 })
 await step(1)
 assert.equal(await p.locator('#skyLocks .pending').count(),1)
 await p.tap('#dodge');await step(1)
 assert.ok(await p.evaluate(()=>!api.shots[0].evaded&&!api.slow))
 await step(75)
 await p.evaluate(()=>{api.shots[0].t=.14;api.sky.deploy();api.step(1)})
 assert.equal(await p.locator('#dodge.ready').count(),1)
 assert.equal(await p.locator('#skyLocks .urgent').count(),1)
 await p.tap('#dodge');await step(2)
 assert.ok(await p.isHidden('#skyLocks'))
 assert.ok(await p.evaluate(()=>api.shots.length===1&&api.shots[0].evaded&&api.slow>0&&api.sky.ammo===5))
 await p.evaluate(()=>{
 const before=api.cam.fov
 api.frames(30)
 if(!api.cam.userData.evasion||api.slow<.49||api.cam.fov>before-6)throw Error('Dodge slow motion / zoom')
 if(!api.scene.getObjectByName('Combat discharge').visible)throw Error('Dodge arcs missing')
 api.beforeDodge=before
 })
 await shot('evade')
 await p.evaluate(()=>{
 api.frames(31)
 if(api.cam.userData.evasion||api.slow>0||api.cam.fov<api.beforeDodge-2)throw Error('Dodge camera recovery')
 })
 await step(55)
 await p.evaluate(()=>{const {foes,pos,orbit}=api;foes[0].g.position.copy(pos);foes[0].g.position.z-=80;orbit.pin(foes[0]);api.step(24)})
 await p.keyboard.down('f');await step(26);await p.keyboard.up('f')
 assert.ok(await p.evaluate(()=>api.foes[0].h===19&&api.sky.ammo===6),'Six gun hits should cost one HP and no missiles')
 await p.evaluate(()=>{
 const {pad,step,sky}=api
 const device={index:0,connected:true,mapping:'standard',id:'test',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({value:0,pressed:false}))}
 Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[device]})
 function run(i,n){
 device.buttons.forEach((b,j)=>{b.pressed=i===j;b.value=Number(i===j)})
 while(n--){pad.poll(1/60);step(1)}
 }
 run(-1,1);run(3,2);run(-1,2)
 if(sky.mode!==2)throw Error('EMP transformed Robot')
 run(15,2);run(-1,2)
 if(sky.mode!==0)throw Error('Gamepad transform')
 run(5,20);run(-1,1)
 if(sky.ammo>=5)throw Error('Gamepad salvo')
 delete navigator.getGamepads
 })
 await p.evaluate(()=>{
 const {reset,foes,pos,step,orbit,sky,setCruise}=api
 reset();setCruise(205)
 for(const f of foes){f.g.position.copy(pos);f.g.position.z+=1400}
 step(7)
 if(!orbit.auto||orbit.pinned)throw Error('Auto waiting')
 const f=foes[0]
 f.g.position.copy(pos);f.g.position.z+=960;step(4)
 if(orbit.target!==f)throw Error('Acquire')
 f.g.position.z=pos.z-860;step(22)
 if(orbit.target!==f)throw Error('Keep focus outside view')
 f.g.position.z=pos.z+1400;step(3)
 if(!orbit.auto||orbit.pinned)throw Error('Lost')
 f.g.position.copy(pos);f.g.position.z+=960;step(4)
 if(orbit.target!==f)throw Error('Reacquire')
 orbit.toggle()
 pos.z=-730
 for(const f of foes){f.g.position.copy(pos);f.g.position.z+=100}
 step(180)
 if(pos.z>-880||foes.some(f=>f.g.position.distanceTo(pos)<160))throw Error('Escape')
 reset();sky.change(2);step(75)
 const enemy=foes[0];enemy.g.position.copy(pos);enemy.g.position.z-=23;enemy.stun=10;enemy.h=30
 orbit.pin(enemy);step(5)
 })
 await p.keyboard.press("ShiftRight")
 assert.equal(await p.textContent('#fire').then(s=>s.trim()),'GUN')
 await p.tap('#fire');await step(29)
 assert.ok(await p.evaluate(()=>api.foes[0].h<30),'Robot gun')
 await p.evaluate(()=>{const {foes,pos,step}=api;foes[0].g.position.copy(pos);foes[0].g.position.z-=20;step(22)})
 await p.keyboard.down('j');await step(3)
 assert.ok(await p.evaluate(()=>api.grab.active),'Robot grab')
 await p.keyboard.up('j');await step(45)
 await p.keyboard.press('Escape')
 await p.check('#freeFlight');await p.tap('#fullGame')
 assert.equal(await p.evaluate(()=>api.body.visible&&api.body.scale.x===1&&api.boots.every(b=>b.parent.rotation.x < -2)&&api.ops.drill==="flight"&&api.sky.mode===0),true)
 await p.tap('[data-drill=combat]')
 await p.tap('#touch')
 await p.evaluate(()=>{
 const {reset,energy,sky,frames,foes,pos,abilitiesFX:a,hostile,shots,step}=api
 reset()
 if(energy.value!==100)throw Error('Practice CORE')
 sky.change(0);step(40)
 a.update(.5,true)
 if(!a.burning||energy.value!==95)throw Error('Burn cost')
 a.update(.1,false)
 if(a.burning)throw Error('Burn release')
 energy.reward()
 if(energy.value!==97)throw Error('Reward')
 energy.recover(3)
 a.begin();frames(1)
 if(!a.charge||a.zoom<.1)throw Error('Warp starts late')
 frames(28);a.release()
 if(a.warp||a.charge||energy.value!==100)throw Error('Warp tap')
 frames(22)
 for(const [i,f] of foes.entries()){
 f.g.position.copy(pos);f.g.position.z-=95;f.g.position.x+=[0,-42,42][i];f.stun=12
 }
 api.orbit.pin(foes[0])
 })
 const warpButton=await point('#special',21)
 await touch('touchStart',[warpButton])
 await p.evaluate(()=>api.frames(3))
 await touch('touchStart',[warpButton,{id:22,x:540,y:136}])
 assert.ok(await p.evaluate(()=>api.orbit.target===api.foes[2]&&api.orbit.auto),'Right tap cycles Warp')
 await touch('touchEnd',[])
 await p.evaluate(()=>{
 const {abilitiesFX:a,energy,frames,reset,foes,pos,hostile,shots,step,sky,orbit}=api
 if(a.warp||energy.value!==100)throw Error('Touch cancel')
 frames(20)
 orbit.pin(foes[0])
 const normal=api.cam.fov
 a.begin();frames(9)
 if(a.warp||api.cam.fov>normal-12)throw Error('Warp snap')
 const initial=a.boost
 const heading=api.yaw()
 api.stick(-1,0);frames(35)
 if(orbit.target!==foes[1]||api.yaw()!==heading)throw Error('Left should select once without steering')
 api.stick(1,0);frames(35)
 if(orbit.target!==foes[0])throw Error('Right should select next')
 api.stick(0,0);frames(2);api.stick(1,0);frames(39)
 if(orbit.target!==foes[2])throw Error('Warp target')
 api.stick(0,0)
 if(a.warp||a.boost<initial*3||a.zoom<.95)throw Error('Warp build-up')
 })
 await shot('warp-charge')
 await p.evaluate(()=>{
 const {abilitiesFX:a,energy,frames,reset,foes,pos,hostile,shots,step,sky}=api
 const delta=api.orbit.target.g.position.clone().sub(pos)
 a.release()
 if(Math.abs(api.yaw()-Math.atan2(-delta.x,-delta.z))>1e-6)throw Error('Warp heading')
 if(!a.warp||energy.value!==0)throw Error('Warp release')
 api.passStart=pos.clone()
 frames(9)
 if(!a.surge||api.cam.fov<85)throw Error('Warp surge')
 })
 await shot('warp-release')
 await p.evaluate(()=>{
 const {abilitiesFX:a,energy,frames,reset,foes,pos,hostile,shots,step,sky}=api
 const start=api.passStart
 frames(82)
 const wake=api.scene.getObjectByName('Warp wake')
 if(!wake.visible||wake.geometry.drawRange.count<1000)throw Error('Missing Warp wake')
 if(start.distanceTo(pos)<470||a.warp)throw Error('Warp distance '+start.distanceTo(pos))
 reset();step(30)
 if(wake.visible)throw Error('Wake survived reset')
 sky.change(0);api.orbit.unlock()
 a.begin(0);a.release(550)
 const pass=pos.clone().set(0,205,0)
 const targets=foes.slice(0,3)
 for(const [i,t] of targets.entries()){
 t.g.position.set([-6,7,8][i],205,-15-i*20)
 t.h=30
 }
 pos.copy(pass);pos.z-=75
 a.sweep(.1,pass);a.sweep(.1,pass)
 if(targets.some((t,i)=>t.h!==[8,8,30][i]))throw Error('Warp swept radius or repeated damage '+targets.map(t=>t.h))
 const tower=api.buildings.find(b=>b.parts.length&&b.parts[0].h>20)
 const part=tower.parts[0]
 pos.set(part.x,part.h+5,part.z);pass.copy(pos);pass.z+=30
 a.sweep(.1,pass)
 if(!tower.falling)throw Error('Warp missed roof')
 api.city.update(.61)
 if(!(part.h<part.initial&&Number.isFinite(part.x+part.z)))throw Error('Unsafe collapse bounds')
 api.city.reset()
 if(part.h!==part.initial||part.x!==tower.x||part.z!==tower.z)throw Error('Collapse reset')
 a.update(2.3,false)
 if(wake.visible)throw Error('Wake did not dissipate')
 reset();step(30)
 const f=foes[0]
 hostile.fire(f,true);step(65);hostile.fire(foes[1],true)
 a.emp()
 if(!f.disabled||energy.value!==25||shots.length!==1||!shots[0].evaded||hostile.fire(f,true))throw Error('EMP')
 sky.change(0);a.begin()
 if(a.aiming)throw Error('CORE exploit')
 step(12)
 })
 await shot('emp')
 await p.evaluate(()=>{
 const {step,reset,foes}=api
 step(290)
 if(foes.some(f=>f.disabled>0))throw Error('EMP expired')
 reset();step(25)
 for(const [i,f] of foes.entries()){
 f.g.position.copy(api.pos);f.g.position.z-=i===0?115:i===1?132:240
 f.stun=20
 }
 step(12)
 })
 await p.keyboard.down('h');await step(5);await shot('nova-preview')
 await p.keyboard.up('h');await step(86);await shot('nova-blast')
 await p.evaluate(()=>{
 if(api.foes.length!==1||api.hp!==100||api.energy.value>7)throw Error('Nova '+[api.foes.length,api.hp,api.energy.value])
 api.reset();api.step(30)
 })
 await p.tap('#special');await step(65)
 assert.ok(await p.evaluate(()=>api.hp<100),'Nova self damage')
 await p.evaluate(()=>{api.reset();api.step(10)})
 await p.tap('#scan');await step(35)
 await p.evaluate(()=>{
 const {foes,pos,step}=api
 foes.forEach((f,i)=>{
 f.stun=10;f.h=40
 f.g.position.copy(pos);f.g.position.x+=(i-1)*14;f.g.position.z-=42+8*i
 })
 step(5)
 })
 await p.keyboard.down('h')
 await p.evaluate(()=>api.frames(90))
 await shot('drive-lock')
 assert.equal(await p.evaluate(()=>api.drive.locks.length),3)
 await p.keyboard.up('h')
 await p.evaluate(()=>api.frames(20))
 await shot('drive-strike')
 await p.evaluate(()=>{
 api.frames(100)
 if(api.drive.active||api.energy.value>5||api.foes.some(f=>f.h!==16))throw Error('Overdrive '+api.foes.map(f=>f.h))
 api.reset();api.sky.change(2);api.step(35)
 })
 await p.evaluate(()=>{
 const {foes,pad,energy,sky,step,grab}=api
 const reaper=foes.find(f=>f.spec.name==='REAPER')
 const device={index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:{5:{pressed:false}}}
 Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[device]})
 function run(n,pressed=false){
 device.buttons[5].pressed=pressed
 while(n--){pad.poll(1/60);step(1)}
 }
 for(let i=1;i<=2;i++){
 energy.spend(energy.value)
 run(1,true);run(32)
 if(reaper.h!==6-i*3||sky.ammo!==6||pad.fire)throw Error('RB-only rush '+[i,reaper.h,energy.value,grab.phase])
 if(i===1){
 run(1,true);run(4)
 if(reaper.h!==3||grab.busy)throw Error('Rush cooldown ignored')
 run(60)
 }
 }
 if(api.kills!==1)throw Error('Expected one Rush kill')
 device.connected=false;run(1);delete navigator.getGamepads
 api.reset();sky.change(2);step(35)
 })
 assert.equal(await p.textContent('#hitText'),'RUSH')
 await p.evaluate(()=>{
 const {sky,energy,foes}=api
 if(sky.mode!==2||sky.ammo!==6||energy.value!==100)throw Error('Robot resources')
 for(const f of foes)f.stun=9
 })
 await p.evaluate(()=>api.energy.spend(100))
 await p.keyboard.down('e');await step(38)
 await shot('rushlock')
 await p.evaluate(()=>{
 const {sky,missiles,energy}=api
 if(sky.locks.length!==1||energy.value>1||missiles.available()!==20)throw Error('Free single Rush')
 window.first=sky.locks[0]
 window.before=first.h
 })
 await p.keyboard.up('e');await step(4)
 assert.ok(await p.evaluate(()=>api.grab.rushing&&api.sky.ammo===6))
 await step(24);await shot('rushhit')
 await p.evaluate(()=>{
 const {energy,grab,pos}=api
 if(first.h!==before-3||first.grabbed||grab.busy||grab.rushReady||pos.distanceTo(first.g.position)>10)throw Error('Rush impact '+[first.h,before,grab.busy,pos.distanceTo(first.g.position)])
 energy.recover(90)
 })
 await step(2)
 await p.keyboard.down('j');await step(60)
 await shot('rushgrab')
 await p.evaluate(()=>{
 if(!api.grab.throwTarget||api.energy.value<76||api.energy.value>78)throw Error('Grab follow-up '+[api.grab.phase,api.energy.value])
 window.second=api.grab.throwTarget
 if(api.grab.info.enemy!==second||api.grab.info.distance>110)throw Error('Assisted throw preview')
 })
 await p.keyboard.up('j');await step(100)
 await p.evaluate(()=>{
 if(first.h>0||second.h>0||api.grab.busy||api.missiles.available()!==20)throw Error('Grab failed to hit both targets')
 const {sky,reset,energy,step}=api
 reset()
 sky.ammo=5;sky.reload=.2
 sky.change(0)
 if(sky.ammo!==2)throw Error('Jet rack conversion')
 sky.change(2)
 if(sky.ammo!==3)throw Error('Robot rack conversion')
 sky.change(1)
 if(sky.ammo!==5||Math.abs(sky.reload-.2)>1e-8)throw Error('Free ammo from switching forms')
 if(!energy.spend(30)||!energy.spend(30)||!energy.spend(30)||energy.spend(30))throw Error('CORE limit')
 step(45)
 if(Math.abs(energy.value-10.8333)>.01)throw Error('CORE passive')
 step(150)
 if(Math.abs(energy.value-13.6111)>.01)throw Error('CORE regen')
 })
 await p.tap('#pause')
 await p.tap('[data-drill=squad]')
 await p.evaluate(()=>{
 const {foes,scene,hitEnemy,flyEnemy,pos,firstContact,reset}=api
 if(foes.length!==5||new Set(foes.map(f=>f.type)).size!==5)throw Error('Squad roster')
 api.step(360)
 if(!api.shots.length||foes.some(f=>!Number.isFinite(f.g.position.length())))throw Error('Squad encounter')
 reset()
 const block=api.buildings.find(b=>b.x===22&&b.z===110&&b.parts[0].h>12)
   ||api.buildings.find(b=>Math.abs(b.x)<90&&Math.abs(b.z)<130&&b.parts[0].h>24)
 const part=block.parts[0],unit=foes.find(f=>f.type===1)
 const edge=part.x+part.w/2
 unit.g.position.set(edge+4,10,part.z)
 pos.set(edge+8,10,part.z)
 hitEnemy(unit,3,true,true)
 api.step(17)
 if(block.life!==block.max-1||unit.open<=0||unit.knock>0)throw Error('Rush wall transfer')
 reset()
 if(block.life!==block.max)throw Error('Wall damage persisted')
 const hulls=[]
 for(const f of [...foes]){
 f.g.position.copy(pos);f.g.position.z-=60
 f.wind=f.spec.delay*.5
 flyEnemy(f,1/60,0,pos,()=>1,()=>true,32)
 if(!f.rig.wings.every(w=>w.signal.visible))throw Error('Warning '+f.spec.name)
 const w=f.rig.wings[0]
 if(f.type===4){
 f.g.quaternion.identity();f.hull.rotation.set(0,0,0)
 w.pin.rotation.set(0,0,Math.PI/2)
 const a=w.pin.localToWorld(pos.clone().set(0,4,-3))
 const b=w.pin.localToWorld(pos.clone().set(0,4,3))
 const impact={}
 if(firstContact([f],a,b,impact)!==f||impact.wing!==w)throw Error('Moving wing contact')
 hitEnemy(f,4,false,false,impact)
 if(firstContact([f],a,b))throw Error('Detached wing contact')
 }else{
 hitEnemy(f,Math.ceil(f.spec.hp*.5))
 if(!f.rig.broken?.heat.visible||f.type===3&&!f.enraged)throw Error('Damage '+f.spec.name)
 hitEnemy(f,f.h-1)
 }
 if(f.rig.stage!==2||f.rig.broken.blade.parent!==scene)throw Error('Wing loss '+f.spec.name)
 hitEnemy(f,20)
 hulls.push(f.hull)
 }
 if(foes.length||hulls.filter(h=>h.parent===scene).length!==4)throw Error('Wreck cap')
 reset()
 if(hulls.some(h=>h.parent)||foes.some(f=>f.rig.stage))throw Error('Squad reset')
 })
 await p.tap('[data-drill=combat]')
 await p.evaluate(async()=>{
 Object.defineProperty(window,'DeviceOrientationEvent',{value:{requestPermission:async()=>'granted'}})
 document.getElementById('motion').click()
 await Promise.resolve()
 const tilt=(beta,gamma)=>window.dispatchEvent(Object.assign(new Event('deviceorientation'),{beta,gamma}))
 tilt(10,-44)
 if(api.axes().some(Boolean)||document.getElementById('hud').hidden)throw Error('Direct gyro entry')
 tilt(30,-44)
 if(!api.axes().some(Boolean))throw Error('Gyro input missing')
 document.getElementById('center').click()
 tilt(30,-44)
 if(api.axes().some(Boolean)||document.getElementById('hud').hidden)throw Error('Recenter in flight')
 })
 await p.evaluate(()=>{
 api.setCruise(80);api.step(12)
 if(!api.orbit.pinned)throw Error('Auto focus missing')
 const [y,p]=[api.yaw(),api.pitch()]
 window.dispatchEvent(Object.assign(new Event('deviceorientation'),{beta:14,gamma:-25}))
 api.step(32)
 if(!api.axes().some(Boolean)||api.yaw()!==y||api.pitch()!==p)throw Error('Gyro changed focused course')
 api.orbit.unlock();api.step(10)
 if(api.yaw()!==y||api.pitch()!==p)throw Error('Focus handoff jumped')
 })
 await p.tap('#pause')
 await p.tap('[data-drill=flight]')
 await p.tap('#motion')
 await p.evaluate(()=>window.dispatchEvent(Object.assign(new Event('deviceorientation'),{beta:30,gamma:-44})))
 // Resume tilt from the attitude left by the touch stick, even if the
 // phone moved while the finger was down.
 const orient=(beta,gamma)=>p.evaluate(([beta,gamma])=>{
 window.dispatchEvent(Object.assign(new Event('deviceorientation'),{beta,gamma}))
 },[beta,gamma])
 for(const mode of [1,2,0]){
 await p.evaluate(mode=>{api.sky.change(mode);api.setCruise(80);api.step(45)},mode)
 const stick=await point('#pad',7,10)
 stick.y+=24
 await touch('touchStart',[stick])
 await orient(17,-32)
 await step(23)
 const held=await p.evaluate(()=>[api.yaw(),api.pitch()])
 await touch('touchEnd',[])
 await orient(17,-32)
 await step(60)
 assert.deepEqual(await p.evaluate(()=>[api.yaw(),api.pitch()]),held,'Gyro handoff '+mode)
 await orient(17,-49)
 await step(18)
 assert.ok(Math.abs(await p.evaluate(()=>api.pitch())-held[1])>.04,'Tilt resumes '+mode)
 await orient(17,-32)
 await step(80)
 assert.ok(Math.abs(await p.evaluate(()=>api.pitch())-held[1])<.01,'Tilt neutral '+mode)
 }
 await p.keyboard.press('Escape')
 await p.tap('#touch')
 await p.evaluate(()=>{api.sky.change(1);api.setCruise(80);api.step(30)})
 const noseDown=await point('#pad',8,-9)
 noseDown.y-=24
 await touch('touchStart',[noseDown])
 await step(24)
 const course=await p.evaluate(()=>[api.yaw(),api.pitch()])
 await touch('touchEnd',[])
 await step(60)
 assert.deepEqual(await p.evaluate(()=>[api.yaw(),api.pitch()]),course,'Touch only handoff')
 await p.tap('#pause');await p.tap('[data-drill=combat]');await p.tap('#touch')
 await p.evaluate(()=>{
 const {hostile,foes,shots,step,pos,reset}=api
 reset();step(2);hostile.clear()
 const f=foes[0]
 f.g.position.copy(pos);f.g.position.z-=36
 f.stun=10;hostile.fire(f,true)
 shots[0].t=.18
 step(14)
 if(!api.kick||api.hp>=100)throw Error('Missing hit kick')
 })
 await shot('rocket-hit')
 await step(26)
 assert.equal(await p.evaluate(()=>api.kick),0)
 assert.deepEqual(errors,[])
 console.log('Skybreak OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
