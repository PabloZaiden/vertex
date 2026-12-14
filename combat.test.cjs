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

 window.test={pad,ops,pilot,setCruise,blockedAll,steer:(x,y)=>{ax=x;ay=y},stick:(x,y)=>{drag=99;jx=x;jy=y},hostile,hero,traffic,body,pause,release,burst,particles,draw:()=>{showFire(fx);renderFlight(scene,cam,speed)},wave:()=>wave,nova,charge,city,buildings,blocked,missiles,reinforcements,tick(dt){body.position.y=0;tick(dt)},fly,foes,pos,reset,orbit,shoot,dodge,hitEnemy,shots,cam,view,
 state:()=>({yaw,pitch,speed,hp,kills,armor,roll,points,playing,combo,strikeIndex,bestTime,energy,survival,link}),hold:button=>{if(button==='brake')setCruise(0);else keys[button]=true}}
 `)
 const js=esbuild.buildSync({stdin:{contents:code,resolveDir:process.cwd()},loader:{'.webp':'dataurl','.mulaw':'binary'},bundle:true,write:false}).outputFiles[0].text
 await page.goto('file://'+process.cwd()+'/shell.html?practice=focus')
 await page.addScriptTag({content:js})
 await page.waitForFunction(()=>!!window.test,null,{timeout:60000})
 await page.tap('#touch')
 await page.evaluate(()=>{for(let i=0;i<18;i++)test.tick(1/60)})
 await page.tap('#focus')
 await page.evaluate(()=>{
 const {pos,foes,orbit,tick,hold,ops,blocked,draw}=test
 if(ops.mode!=='practice'||foes.length!==3||orbit.target!==foes[0])throw Error('Initial focus drill')
 const first=foes[0]
 hold('fire')
 for(let i=0;i<160&&foes.includes(first);i++)tick(1/60)
 if(foes.length!==2||!orbit.pinned||orbit.target===first)throw Error('Focus drill kill')
 test.release()
 for(let i=0;i<24;i++)tick(1/60)
 draw()
 })
 await page.screenshot({path:'/tmp/vertex-drill.png'})
 await page.evaluate(()=>{
 const {pos,foes,orbit,blocked}=test
 const target=orbit.target,other=foes.find(f=>f!==target)
 pos.set(0,8,66)
 target.g.position.set(44,8,66);other.g.position.set(0,8,22)
 if(blocked(pos,target.g.position)===1||blocked(pos,other.g.position)<1)throw Error('Cover fixture')
 const track=()=>orbit.update(.1,pos,0,0)
 for(let i=0;i<9;i++)track()
 if(orbit.target!==target)throw Error('Momentary obstruction lost lock')
 target.g.position.set(0,8,44);track()
 target.g.position.set(44,8,66)
 for(let i=0;i<9;i++)track()
 if(orbit.target!==target)throw Error('Cover timer failed to reset')
 for(let i=0;i<3;i++)track()
 if(orbit.target!==other)throw Error('No switch behind tower')
 other.cloaked=true
 for(let i=0;i<12;i++)track()
 if(orbit.pinned||orbit.target||!orbit.free)throw Error('Locked to an invisible target')
 })
 await page.evaluate(()=>{
 const {reset,pos,foes,orbit,tick,setCruise,hold,hero}=test
 reset()
 pos.set(0,184,100)
 const target=foes[0]
 target.g.position.set(90,198,100)
 target.stun=target.wait=10
 orbit.pin(target)
 for(let i=0;i<36;i++)tick(1/60)
 if(Math.abs(orbit.x+Math.PI/2)>.04||Math.abs(hero.rotation.y)>.001)throw Error('Side focus rotated hovering pilot')
 setCruise(180);hold('fire')
 for(let i=0;i<23;i++)tick(1/60)
 if(pos.z>94||Math.abs(pos.x)>.001||Math.abs(pos.y-184)>.001||Math.abs(hero.rotation.y)>.001)throw Error('Focused launch or firing redirected thrust')
 test.release()
 })
 await page.tap('#reverse')
 await page.evaluate(()=>{
 const {orbit,pos,foes,hero,tick,state}=test
 const target=orbit.target
 for(let i=0;i<30;i++){
 tick(1/60)
 const d=target.g.position.clone().sub(pos)
 const error=Math.atan2(-d.x,-d.z)-state().yaw-orbit.x
 if(Math.cos(error)<.97||orbit.target!==target)throw Error('Camera followed the half-turn instead of the rival')
 }
 const before=pos.clone()
 for(let i=0;i<12;i++)tick(1/60)
 if(pos.z-before.z<6||Math.abs(pos.x-before.x)>.001||Math.cos(hero.rotation.y)>-.999)throw Error('Focused reverse did not reverse flight')
 orbit.unlock()
 const start=pos.clone()
 for(let i=0;i<90;i++)tick(1/60)
 if(Math.abs(pos.x-start.x)>.001||pos.z-start.z<60||Math.abs(orbit.x)>.02||Math.abs(orbit.y)>.02)throw Error('Unlock altered course or failed to recenter')
 })
 const session=await page.context().newCDPSession(page)
 const touch=(type,touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
 async function steerVertical({focused=false,down=true,drag=false,climb=!down,hover=false,distance=36}){
 await page.evaluate(({focused,hover})=>{
 const {release,reset,pos,orbit,foes,tick,setCruise}=test
 release();reset();pos.set(0,160,100)
 if(focused){
 if(hover){foes[0].g.position.set(0,180,50);foes[0].stun=foes[0].wait=10}
 orbit.pin(foes[0])
 if(hover)for(let i=0;i<45;i++)tick(1/60)
 }
 if(!hover)setCruise(160)
 tick(1/60)
 },{focused,hover})
 const r=await page.locator('#pad').boundingBox()
 const start=drag?{x:390,y:200,id:1}:{x:r.x+r.width/2,y:r.y+r.height/2,id:1}
 await touch('touchStart',[start])
 await touch('touchMove',[{...start,y:start.y+(down?distance:-distance)}])
 await page.evaluate(()=>new Promise(requestAnimationFrame))
 const result=await page.evaluate(()=>{
 for(let i=0;i<30;i++)test.tick(1/60)
 return {alt:test.pos.y,z:test.pos.z,pitch:test.state().pitch,focused:test.orbit.pinned,look:test.orbit.y}
 })
 await touch('touchEnd',[])
 const sign=climb?1:-1
 if(drag){
 if(result.focused!==focused||result.pitch!==0||Math.abs(result.alt-160)>.001||(!focused&&result.look*(down?-1:1)<.2))
 throw Error('Camera drag affected flight or flipped camera Y '+JSON.stringify(result))
 return
 }
 if(result.focused!==focused||(hover?(result.z-100)*(down?1:-1)<1||result.pitch!==0||(focused?(result.alt-160)*sign<.25:Math.abs(result.alt-160)>.001):(result.alt-160)*sign<1||result.pitch*sign<.12))
 throw Error('Vertical steering '+JSON.stringify({focused,down,drag,climb,hover,result}))
 return result.pitch
 }
 for(const focused of [true,false]){
 const full=await steerVertical({focused})
 const half=await steerVertical({focused,distance:15.5})
 if(half/full<.28||half/full>.37)throw Error('Touch pitch curve '+half/full)
 await steerVertical({focused,down:false})
 await steerVertical({focused,down:false,drag:true})
 await steerVertical({focused,down:false,hover:true})
 await steerVertical({focused,hover:true})
 }
 // Push the touch stick up while looking down and right with the other thumb.
 const left=await page.locator('#pad').boundingBox()
 const stickPoint={x:left.x+left.width/2,y:left.y+left.height/2,id:1}
 const cameraPoint={x:378,y:180,id:2}
 for(const [sensor,stick] of [[false,true],[true,false],[true,true]]){
 await page.evaluate(({sensor,stick})=>{
 test.release();test.reset();test.fly(sensor);test.setCruise(160);test.pos.set(0,160,100)
 if(sensor)test.steer(...(stick?[.5,-.8]:[-.5,.8]))
 test.tick(1/60)
 },{sensor,stick})
 if(!await page.isVisible("#pad"))throw Error("Missing flight joystick")
 if(stick)await touch('touchStart',[stickPoint])
 await touch('touchStart',!stick?[cameraPoint]:[stickPoint,cameraPoint])
 const look={...cameraPoint,x:452,y:244}
 await touch('touchMove',!stick?[look]:[{...stickPoint,x:stickPoint.x-18,y:stickPoint.y-28},look])
 await page.evaluate(()=>new Promise(requestAnimationFrame))
 await page.evaluate(()=>{
 for(let i=0;i<25;i++)test.tick(1/60)
 const {yaw,pitch}=test.state(),{cam,pos}=test
 if(pos.y<161||pos.x>=0||yaw<.1||pitch<.25||cam.rotation.y>-.35||cam.rotation.x>-.35)throw Error('Simultaneous look and climb failed '+JSON.stringify({yaw,pitch,pos,cam:cam.rotation,look:[test.orbit.x,test.orbit.y],gyro:document.getElementById('pad').hidden}))
 })
 await touch('touchEnd',[])
 }
 await page.evaluate(()=>test.fly(false))
 await page.click('#pause');await page.click('#pullFree')
 if(!await page.evaluate(()=>localStorage.getItem('pullFree')==='false'&&document.getElementById('pullFocus').checked))throw Error('Independent pitch settings')
 await page.click('#touch')
 await steerVertical({climb:false})
 await steerVertical({drag:true})
 await steerVertical({focused:true,drag:true})
 await page.click('#pause');await page.click('#pullFree')
 console.log('OK — progressive touch steering, independent drag with joystick and tilt, focus settings and hover')
 console.log('OK — independent takeoff, firing, half-turn and camera return')
 console.log('OK — 3-target drill, actual missile kill, brief and sustained cover, cloak')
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
 if(!await page.evaluate(()=>test.orbit.pinned&&test.orbit.target.id===0))throw Error('Drag cancelled explicit focus')
 await page.tap('#focus')
 if(!await page.evaluate(()=>test.orbit.free&&!test.orbit.target))throw Error('Focus toggle failed')
 await page.mouse.move(450,245);await page.mouse.down()
 await page.mouse.move(560,194);await page.mouse.up()
 const count=await page.evaluate(()=>{
 const {shots,foes,pos,tick,orbit,state,cam,reset,shoot,dodge,hitEnemy}=test
 function ok(value,label){if(!value)throw Error(label)}
 const step=n=>{for(let i=0;i<n;i++)tick(1/60)}
 const initial=foes.slice()
 test.setCruise(50) // Test the axial roll in flight, not a stationary jet sidestep.
 step(4)
 ok(orbit.target===null&&cam.rotation.y<-.4&&cam.rotation.x>.1&&state().yaw===0&&state().pitch===0&&test.hero.rotation.y===0,'drag moves camera only')
 step(150)
 ok(Math.abs(orbit.x)<.01&&Math.abs(orbit.y)<.01&&state().yaw===0,'camera returned without steering')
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
 if(roll<=0||yaw!==0||pitch!==0||test.orbit.x>-.4||test.orbit.y<.2)throw Error('Independent drag while rolling')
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
 await page.evaluate(()=>{
 const {release,reset,pos,foes,tick,setCruise,fly}=test
 release();reset();fly(false);pos.set(0,184,110);setCruise(100)
 foes.forEach((f,i)=>{
 f.g.position.set([0,21,-25][i],184,56)
 f.velocity.set(0,0,0);f.stun=f.wait=12
 })
 tick(1/60)
 })
 await page.tap('#focus')
 await page.evaluate(()=>{
 const {pos,orbit,foes,hitEnemy,dodge,tick,state,cam,draw}=test
 const step=n=>{for(let i=0;i<n;i++)tick(1/60)}
 const first=foes[0]
 if(orbit.target!==first||!orbit.pinned)throw Error('Center priority')
 dodge();step(15)
 if(orbit.target!==first)throw Error('Dropped during dodge')
 hitEnemy(first,100,true);step(10)
 if(!orbit.pinned||!foes.includes(orbit.target))throw Error('In-flight handoff')
 const current=orbit.target
 current.g.position.set(0,185,-300);step(2)
 if(!orbit.pinned||orbit.target===current)throw Error('Out of range handoff')
 step(25)
 const {yaw:a,pitch:b}=state(),x=orbit.x,y=orbit.y
 let r3=true
 Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[{mapping:'standard',buttons:{11:{pressed:r3}}}]})
 test.pad.poll(1/60);test.pad.poll(1/60)
 if(!orbit.free||orbit.target||Math.abs(state().yaw-a)>.001||Math.abs(state().pitch-b)>.001)throw Error('R3 unlock changed heading')
 if(orbit.x!==x||orbit.y!==y)throw Error('Camera snapped on unlock')
 orbit.assist(foes[0])
 if(orbit.target)throw Error('Free look auto locked')
 r3=false;test.pad.poll(1/60);r3=true;test.pad.poll(1/60)
 if(!orbit.pinned||!orbit.target)throw Error('R3 failed to re-lock')
 delete navigator.getGamepads
 step(8);draw()
 })
 await page.screenshot({path:'/tmp/vertex-focus.png'})
 await page.keyboard.press('t')
 if(!await page.evaluate(()=>test.orbit.free))throw Error('Keyboard unlock')
 await page.evaluate(()=>{
 const {pad,reset,state,pos,foes,orbit,ops,tick,release,charge}=test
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
 device.axes[0]=0;run(5,11)
 check(orbit.pinned&&pad.active&&!visible('focus')&&!visible('fire')&&visible('radar'),'focus and HUD')
 const first=orbit.target
 run(3,15);check(orbit.target!==first&&orbit.pinned,'next target')
 run(2,14);check(orbit.target===first,'previous target')
 run(45,7)
 const speed=$('throttle').valueAsNumber
 run(5)
 check(speed>=145&&$('throttle').valueAsNumber===speed,'trigger cruise')
 device.axes=[.7,.8,0,0];run(20)
 check(state().pitch>.2&&state().yaw<-.1&&orbit.pinned,'left stick and pitch')
 device.axes=[0,0,0,0];run(60,6)
 check($('throttle').valueAsNumber===0,'brake')
 const yaw=state().yaw,locked=orbit.target
 device.axes=[0,0,-1,-1];run(10)
 check(Math.abs(state().yaw-yaw)<.001&&orbit.pinned&&orbit.target===locked,'right stick changed flight under lock')
 device.axes.fill(0);run(1,11)
 check(!orbit.pinned,'release focus for free flight')
 release();reset();pos.set(0,174,110);test.setCruise(160)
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
 run(1,5);check(pad.fire,'missile button')
 run(1,1);check(!pad.fire&&state().roll>0&&!test.pilot.landing,'B / circle dodge')
 run(1,9);check(!state().playing,'pause')
 run(2);$('padHelp').click();run(1,5)
 check(visible('padGuide')&&$('ps').getAttribute('aria-pressed')==='true'&&document.querySelector('#padArt [data-key="5"].lit'),'live guide')
 run(1,14);check($('xbox').getAttribute('aria-pressed')==='true','switch layout')
 run(1,1);run(1,9)
 check(state().playing&&!visible('padGuide'),'resume')
 run(1,8);check(ops.paused&&visible('console'),'map')
 run(1,1);check(!ops.paused,'close map')
 run(2,4);check(test.pilot.landing,'LB / L1 starts landing once')
 run(1);run(1,4);check(!test.pilot.landing,'LB / L1 cancels landing')
 run(1,2);check(pad.hit,'punch')
 $('app').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))
 check(!pad.active&&!pad.hit&&visible('fire'),'touch takeover')
 run(1,2);check(!pad.active,'held button stole touch')
 run(1);run(1,5)
 device.connected=false;run(1)
 check(!pad.active&&!pad.fire&&visible('fire'),'unplug')
 delete navigator.getGamepads
 })
 console.log('OK — gamepad axes, focus cycling, triggers, combat, menus, live diagram and touch fallback')
 console.log('OK — touch focus, dodge, handoff, range, R3 and free look')
 console.log('OK — '+count+' enemies, waves, camera drag, 360° warnings, dodge, Nova, collapse, reset, missiles and boss')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
