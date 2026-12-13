// Test the actual simulation in Chromium with a fixed step, without waiting on GPU frames.
const fs=require('node:fs')
const esbuild=require('esbuild')
;(async()=>{
 const c=(await import('@sparticuz/chromium')).default
 const browser=await require('playwright').chromium.launch({executablePath:await c.executablePath(),args:c.args})
 try{
 const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true})
 page.on("console",m=>{if(m.type()==="error")console.error(m.text())});page.on('pageerror',e=>console.error(e))
 const code=fs.readFileSync('game.js','utf8').replace('frame(last)',`
function blockedAll(p,q,padding=0,contact=null){
 const dx=q.x-p.x,dy=q.y-p.y,dz=q.z-p.z
 let limit=1
 for(const t of towers){
 if(Math.min(p.y,q.y)>t.h+2||Math.abs(p.x-t.x)>t.w/2+padding+Math.abs(dx)||Math.abs(p.z-t.z)>t.d/2+padding+Math.abs(dz))continue
 const x=t.w/2+padding,z=t.d/2+padding
 let a=(t.x-x-p.x)/(dx||.000001),b=(t.x+x-p.x)/(dx||.000001),c=(t.z-z-p.z)/(dz||.000001),d=(t.z+z-p.z)/(dz||.000001)
 const top=t.h+2
 const start=Math.max(0,Math.min(a,b),Math.min(c,d),dy<0?(top-p.y)/dy:0)
 const end=Math.min(1,Math.max(a,b),Math.max(c,d),dy>0?(top-p.y)/dy:1)
 if(start<=end&&start<limit){
 limit=start
 if(contact)contact.building=t.owner
 }
 }
 return limit
}

 window.test={ops,pilot,setCruise,blockedAll,steer:(x,y)=>{ax=x;ay=y},stick:(x,y)=>{drag=99;jx=x;jy=y},hostile,hero,traffic,body,pause,release,burst,particles,draw:()=>{showFire(fx);renderFlight(scene,cam,speed)},wave:()=>wave,nova,charge,city,buildings,blocked,missiles,reinforcements,tick,fly,foes,pos,reset,orbit,shoot,dodge,hitEnemy,shots,cam,view,
 state:()=>({yaw,pitch,speed,hp,kills,armor,roll,points,playing,combo,strikeIndex,bestTime,energy,survival,link}),hold:button=>{if(button==='brake')setCruise(0);else keys[button]=true}}
 `)
 const js=esbuild.buildSync({stdin:{contents:code,resolveDir:process.cwd()},loader:{'.webp':'dataurl','.mulaw':'binary'},bundle:true,write:false}).outputFiles[0].text
 await page.setContent(fs.readFileSync('shell.html','utf8'))
 await page.addScriptTag({content:js})
 await page.waitForFunction(()=>!!window.test)
 await page.evaluate(()=>{
 const api=window.test
 document.querySelector('[data-mode=rush]').click()
 api.fly(false);api.hold('brake')
 api.tick(.016)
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
 if(button.x+button.width>pad.x)throw Error('180 overlaps joystick')
 await reverse.tap()
 await page.evaluate(()=>{
 const api=test,initial=api.state().yaw
 for(let i=0;i<30;i++)api.tick(1/60)
 if(Math.abs(Math.abs(api.state().yaw-initial)-Math.PI)>.001)throw Error('180 turn')
 api.reset();api.tick(.016)
 })
 const session=await page.context().newCDPSession(page)
 const gas=await page.locator('#throttle').boundingBox()
 if(gas.height<=gas.width||pad.x+pad.width>gas.x)throw Error('Vertical throttle layout')
 const center=(r,id)=>({x:r.x+r.width/2,y:r.y+r.height/2,id})
 const turbo={x:gas.x+gas.width/2,y:gas.y+12,id:1},turn=center(button,2)
 const touch=(type,touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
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
 const gaps=await page.evaluate(()=>{
 const {foes,pos,tick,state}=test
 const yaw=state().yaw
 pos.set(0,199,0)
 for(const f of foes){
 f.g.position.set(Math.sin(yaw)*170,199,Math.cos(yaw)*170)
 f.velocity.set(0,0,0)
 }
 for(let i=0;i<180;i++)tick(1/60)
 return foes.map(f=>Math.round(f.g.position.distanceTo(pos)))
 })
 if(gaps.some(d=>d<225))throw Error('Pursuer closed the gap at full throttle')
 console.log('Pursuit starting at 170 m, distance after 3 s',gaps)
 await page.touchscreen.tap(gas.x+gas.width/2,gas.y+gas.height/2)
 await page.evaluate(()=>{
 for(let i=0;i<100;i++)test.tick(1/60)
 if(Math.abs(test.state().speed*3.6-135)>6)throw Error('Cruise speed not retained')
 })
 await page.touchscreen.tap(gas.x+gas.width/2,gas.y+gas.height-11)
 await page.evaluate(()=>{
 for(let i=0;i<100;i++)test.tick(1/60)
 if(test.state().speed>.1)throw Error('Throttle did not hold hover')
 })
 console.log('OK — throttle, cruise and multitouch 180° turn')
 await page.evaluate(()=>{test.release();test.reset();test.hold('brake');test.tick(.016)})
 const target=await page.locator('#target').boundingBox()
 await page.touchscreen.tap(target.x+16,target.y+16)
 if(await page.evaluate(()=>test.orbit.target?.id)!==0)throw Error('Tap lock failed')
 await page.mouse.move(450,245);await page.mouse.down()
 await page.mouse.move(560,194);await page.mouse.up()
 const count=await page.evaluate(()=>{
 const {shots,foes,pos,tick,orbit,state,cam,reset,shoot,dodge,hitEnemy}=test
 function ok(value,label){if(!value)throw Error(label)}
 const step=n=>{for(let i=0;i<n;i++)tick(1/60)}
 const initial=foes.slice()
 test.setCruise(50) // Test the axial roll in flight, not a stationary jet sidestep.
 step(4)
 ok(orbit.target===null&&state().yaw<-.4&&state().pitch>.2&&Math.abs(test.hero.rotation.y-state().yaw)<.001,'drag turns hero')
 step(90)
 ok(Math.abs(orbit.x)<.01&&Math.abs(orbit.y)<.01&&state().yaw<-.4,'heading held')
 ok(foes.length===3&&initial.every(f=>foes.includes(f)),'fleet persisted')
 test.hostile.clear()
 const f=foes[0]
 f.g.position.copy(pos);f.g.position.z-=6;f.aim.copy(pos)
 for(const e of foes){e.wait=30;e.wind=0}
 shoot(f);step(1)
 ok(shots[0].t>2.95&&document.querySelector('#alert').textContent.includes('MISSILE'),'3 second warning')
 const before=pos.clone(),heading=state().yaw
 dodge();step(45)
 const travel=pos.clone().sub(before)
 ok(Math.abs(travel.x*Math.cos(heading)-travel.z*Math.sin(heading))<.02&&travel.length()>10,'axial roll')
 ok(!shots.length&&state().hp===100,'dodge broke lock')
 step(35)
 f.g.position.copy(pos);f.g.position.z-=10
 shoot(f);step(150)
 dodge();step(9)
 ok(state().armor>0,'perfect dodge')
 step(36)
 ok(state().roll<=0,'roll completed')
 const {yaw}=state()
 for(const [angle,label] of [[0,'AHEAD'],[Math.PI/2,'RIGHT'],[Math.PI,'BEHIND'],[-Math.PI/2,'LEFT']]){
 f.g.position.copy(pos)
 f.g.position.x+=Math.sin(angle-yaw)*12
 f.g.position.z-=Math.cos(angle-yaw)*12
 shoot(f);step(1)
 ok(document.querySelector('#alert').textContent.includes(label),'incoming '+label)
 test.hostile.clear()
 }
 f.g.position.copy(pos);f.g.position.z-=8
 shoot(f);step(170)
 ok(state().hp===100,'no early hit')
 step(15)
 ok(state().hp<100,'unanswered attack')
 
 for(const enemy of initial)hitEnemy(enemy,100,true)
 ok(!foes.length&&state().kills===3&&state().combo===3,'clear squad')
 step(120)
 ok(!foes.length,'rest time')
 step(112)
 ok(test.wave()===2&&foes.length===4&&foes.every(f=>f.g.position.distanceTo(pos)>190),'distant rush')
 test.reinforcements();test.reinforcements()
 ok(test.wave()===4&&foes.some(f=>f.type===3),'boss every fourth wave')
 reset()
 ok(foes.length===3&&state().hp===100&&state().points===0,'reset')
 test.hold('trigger')
 step(3)
 ok(foes[0].h===foes[0].spec.hp,'no instant damage')
 step(50)
 ok(foes.some(f=>f.h===f.spec.hp-3),'missile arrived')
 reset()
 for(const [i,enemy] of foes.entries())enemy.g.position.copy(pos).setZ(pos.z-35-i*20)
 test.charge(100)
 test.nova()
 ok(state().energy===0,'Nova cost')
 step(112)
 ok(state().kills===3&&!foes.length,'Nova cleared nearby ships')
 reset()
 const b=test.buildings.find(t=>t.x===22&&t.z===110)
 const from=pos.clone().set(0,10,b.z)
 const end=from.clone().setX(22)
 ok(test.blocked(from,end)<1,'building present')
 for(let i=0;i<b.max;i++){
 test.missiles.launch(from.clone(),end.clone(),null,1,3)
 step(25)
 ok(b.life===b.max-i-1,'missile collision')
 }
 step(135)
 ok(test.blocked(from,end)===1,'clear after collapse')
 reset()
 ok(test.blocked(from,end)<1&&!b.falling&&b.life===b.max,'building restored')
 test.reinforcements();test.reinforcements();test.reinforcements()
 const heavy=foes.find(f=>f.type===2)
 for(const f of foes){f.g.position.set(220,190,-180)}
 heavy.g.position.copy(pos);heavy.g.position.z-=18
 orbit.target=heavy
 test.hold('hit')
 step(104)
 ok(state().strikeIndex===3&&heavy.h<=0,'three-hit combo: '+JSON.stringify(state()))
 test.pause()
 const record=state().bestTime
 ok(!state().playing&&record>0,'record after pause')
 test.release()
 reset()
 ok(state().bestTime===record,'record persists between runs')
 test.fly(false)
 test.reinforcements();test.reinforcements();test.reinforcements()
 const boss=foes.find(f=>f.type===3)
 pos.copy(boss.g.position);pos.z+=43
 orbit.target=boss
 hitEnemy(boss,20)
 step(55)
 ok(boss.enraged&&!document.querySelector('#bossBar').hidden,'phase II')
 test.draw()
 return foes.length
 })
 await page.screenshot({path:'/tmp/boss.png'})
 await page.evaluate(()=>{
 const {reset,foes,tick,draw,traffic,pos,shoot}=test
 reset();pos.set(0,6,139)
 traffic(2,pos)
 for(const f of foes)f.wait=30
 foes[0].g.position.set(0,9,117)
 tick(.02);shoot(foes[0])
 for(let i=0;i<38;i++)tick(.016)
 draw()
 })
 await page.screenshot({path:'/tmp/street8.png'})
 await page.evaluate(()=>{
 const {tick,draw,charge,nova}=test
 charge(100);nova()
 for(let i=0;i<32;i++)tick(.016)
 draw()
 })
 await page.screenshot({path:'/tmp/nova8.png'})
 await page.evaluate(()=>{
 const {reset,foes,burst,particles,draw,tick}=test
 reset();tick(.016);burst(foes[0].g.position,true)
 particles(.17);draw()
 })
 await page.screenshot({path:'/tmp/impact11.png'})
 const pacing=await page.evaluate(()=>{
 const {release,reset,foes,pos,shots,state,tick,reinforcements,dodge,hold,steer,stick}=test
 function assert(value,why){if(!value)throw Error(why)}
 function step(n){while(n-->0)tick(1/60)}
 for(const [control,sign] of [[steer,-1],[stick,1]]){
 release();reset();pos.set(0,155,0);control(sign*.75,.46)
 step(17)
 const angle=state().yaw,start=pos.clone()
 dodge()
 for(let i=0;i<45;i++){
 const a=state().yaw;step(1)
 assert((state().yaw-a)*sign<-.015,'turn stopped on roll frame '+i)
 }
 assert(Math.abs(state().yaw-angle)>.9&&pos.y>start.y+3,'roll failed to climb or curve')
 }
 release();steer(0,0);reset();pos.set(0,184,0);hold('brake')
 reinforcements();reinforcements();reinforcements()
 assert(foes.length===12,'crowd')
 foes.forEach((f,i)=>{
 f.g.position.set(Math.cos(i*2.4)*42,184,Math.sin(i*2.4)*42)
 f.wait=0
 })
 const times=[]
 let inFlight=false,max=0
 for(let i=0;i<60*60;i++){
 step(1)
 const live=shots.filter(s=>!s.evaded)
 max=Math.max(max,shots.length)
 assert(foes.filter(f=>f.wind>0).length<=1,'overlapping windups')
 if(live.length&&!inFlight)times.push(i/60)
 inFlight=!!live.length
 if(inFlight&&live[0].t<=.52)dodge()
 }
 const gap=Math.min(...times.slice(1).map((v,i)=>v-times[i]))
 assert(max===1&&gap>3.4&&times.length>=6,'poor pacing: '+times)
 return {count:times.length,max,minimumGap:gap.toFixed(2)}
 })
 console.log('60 s / 12 enemies',pacing)
 await page.evaluate(()=>{test.release();test.reset()})
 await page.mouse.move(360,170);await page.mouse.down()
 await page.evaluate(()=>{test.dodge();test.tick(1/60)})
 await page.mouse.move(473,122)
 await page.mouse.up()
 await page.evaluate(()=>{
 const {yaw,pitch,roll}=test.state()
 if(roll<=0||yaw>-.4||pitch<.2)throw Error('Drag blocked while rolling')
 })
 await page.evaluate(()=>{
 const {release,reset,pos,foes,tick,shoot,hold,dodge,state}=test
 release();reset();hold('brake')
 const step=n=>{for(let i=0;i<n;i++)tick(1/60)}
 pos.set(0,190,0)
 const attacker=foes[0]
 for(const f of foes){f.wait=30;f.g.position.set(120,190,60)}
 attacker.g.position.set(0,190,-20)
 shoot(attacker);step(153);dodge();step(12)
 hold('punch');step(32)
 attacker.g.position.copy(pos);attacker.g.position.z-=48
 attacker.velocity.set(0,0,0)
 step(3)
 if(state().strikeIndex!==1)throw Error('No queued counter beyond normal reach')
 step(32)
 if(attacker.h>0)throw Error('Counter failed')
 })
 console.log('OK — queued punch and counterattack at 48 m')
 console.log('OK — '+count+' enemies, waves, drag steering, 360° warnings, dodge, Nova, collapse, reset, missiles and boss')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
