const fs=require('fs'),esbuild=require('esbuild')
;(async()=>{
 const chrome=(await import('@sparticuz/chromium')).default
 const browser=await require('playwright').chromium.launch({executablePath:await chrome.executablePath(),args:chrome.args})
 try{
 const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-600))})
 const code=fs.readFileSync('game.js','utf8').replace('frame(last)',`
 window.api={hostile,shots,orbit,pulse,shoot,look:(a,b)=>{yaw=a;pitch=b},ops,pilot,foes,pos,fly,reset,pause,setCruise,tick,keys:()=>keys,hitEnemy,dodge,
 step:n=>{for(let i=0;i<n;i++){body.position.y=0;tick(1/30)}},
 paint:()=>{showFire(fx);traffic(time,pos);renderFlight(scene,cam,speed)},state:()=>({yaw,speed,playing,hp,energy})}
 `)
 const js=esbuild.buildSync({stdin:{contents:code,resolveDir:process.cwd()},loader:{'.webp':'dataurl','.mulaw':'binary'},bundle:true,write:false}).outputFiles[0].text
 await p.goto('file://'+process.cwd()+'/shell.html?mode=campaign')
 await p.addScriptTag({content:js})
 await p.waitForFunction(()=>window.api!=null,null,{timeout:60000})
 async function shot(name){
 // Detect geometry occluding the whole camera even if mission logic passes.
 const contrast=await p.evaluate(()=>{
 api.paint()
 const c=document.createElement('canvas')
 c.width=72;c.height=32
 const ctx=c.getContext('2d')
 ctx.drawImage(document.querySelector('#app>canvas'),0,0,c.width,c.height)
 const data=ctx.getImageData(0,0,c.width,c.height).data
 let min=255,max=0
 for(let i=1;i<data.length;i+=4){min=Math.min(min,data[i]);max=Math.max(max,data[i])}
 return max-min
 })
 if(contrast<82)throw Error('Obstructed camera in '+name+' · '+contrast)
 await p.screenshot({path:'/tmp/vertex-'+name+'.png'})
 }
 await p.tap('#touch')
 // Real touch controls and real attacks for both opening finishers.
 await p.evaluate(()=>api.step(6))
 await p.tap('#objective')
 await p.tap('#fire')
 await p.evaluate(()=>api.step(18))
 await p.tap('#fire')
 await p.evaluate(()=>{
 const {step,foes}=api
 step(17)
 if(!(foes[0].open>0&&document.querySelector('#hitText').textContent==='RUSH'))throw Error('Two taps did not open guard')
 })
 await p.tap('#hit')
 await p.evaluate(()=>api.step(8))
 await shot('rush')
 await p.evaluate(()=>{
 const {reset,ops,step}=api
 step(24)
 if(ops.kind!=='breach')throw Error('Rush failed')
 ops.profile.chapter=0;ops.profile.step=0;reset();step(6)
 })
 await p.tap('#objective')
 await p.evaluate(()=>{
 const {shots,step}=api
 for(let i=0;i<320&&(!shots.length||shots[0].t>.53);i++)step(1)
 if(document.querySelector('#hitText').textContent!=='RETURN')throw Error('Return prompt missing')
 })
 await p.tap('#hit')
 await p.evaluate(()=>api.step(5))
 await shot('return')
 await p.evaluate(()=>{
 const {foes,step,reset,state,ops,pos}=api
 step(12)
 if(state().hp!==100||foes[0].h!==1||!foes[0].open)throw Error('Return failed '+foes[0].h+' '+state().hp)
 reset()
 ops.startJob(1,['rescue'])
 pos.set(88,139,-68);step(72)
 if(!ops.protection.attacker)throw Error('No rescue attack')
 })
 await shot('rescue')
 await p.evaluate(()=>{
 const {foes,step,reset,state,ops,pos}=api
 const first=foes[0],xp=ops.profile.xp
 for(let i=0;i<1200&&foes.includes(first);i++)step(1)
 if(foes.includes(first)||ops.kind!=='rescue'||ops.protection.hp!==100||ops.profile.xp!==xp)throw Error('Checkpoint retry failed')
 reset();ops.startJob(0,['boss']);pos.set(-88,149,104);step(2)
 api.orbit.target=foes[0]
 for(let i=0;i<510&&!(api.pulse.eta>0&&api.pulse.eta<.52);i++)step(1)
 if(!api.pulse.eta)throw Error('No pulse')
 })
 await shot('warden')
 await p.tap('#dodge')
 await p.evaluate(()=>{
 const {foes,step,reset,ops}=api
 step(20)
 if(!foes[0].open)throw Error('Pulse dodge failed')
 ops.profile.chapter=0;ops.profile.step=0;ops.profile.xp=0;ops.profile.credits=0
 reset()
 })
 await p.evaluate(()=>{
 const {ops,step,foes,pos,orbit}=api
 ops.startJob(0,['raid']);pos.set(0,181,47);step(3)
 foes[0].g.position.set(0,181,24);foes[1].g.position.set(0,181,-43)
 foes.forEach(f=>{f.stun=3;f.velocity.set(0,0,0)})
 orbit.target=foes[0];step(2)
 })
 await p.tap('#hit');await p.evaluate(()=>{
 api.step(19)
 if(document.getElementById('hitText').textContent!=='CHAIN')throw Error('Melee handoff')
 })
 await p.tap('#hit');await p.evaluate(()=>{
 api.step(28)
 if(api.foes.length!==0)throw Error('Melee chain missed')
 api.ops.profile.xp=api.ops.profile.credits=0
 api.reset();api.step(6)
 })
 await shot('start')
 await p.tap('#atlas')
 await p.screenshot({path:'/tmp/vertex-map.png'})
 await p.tap('#back')
 await p.evaluate(()=>{
 const {pilot,keys,step,pos,foes,ops,hitEnemy}=api
 if(ops.kind!=='gunship'||foes[0].type!==6)throw Error('Missing opening gunship')
 document.getElementById('objective').click()
 keys().KeyF=true;step(39)
 if(!document.getElementById('fire').classList.contains('salvo')&&document.getElementById('msg').textContent.indexOf('SALVO')<0)throw Error('No salvo')
 })
 await shot('salvo')
 await p.evaluate(()=>{
 const {pilot,keys,step,pos,ops}=api
 for(let i=0;i<120&&ops.kind==='gunship';i++)step(1)
 keys().KeyF=false
 if(ops.kind!=='breach')throw Error('Opening gunship survived sustained fire')
 step(4)
 document.getElementById('objective').click()
 for(let i=0;i<500&&!pilot.ground;i++)step(1)
 if(!pilot.ground||ops.kind!=='breach')throw Error('Street drop failed '+JSON.stringify({pos,kind:ops.kind}))
 })
 await shot('land')
 const pad=await p.locator('#pad').boundingBox()
 const x=pad.x+pad.width/2,y=pad.y+pad.height/2
 await p.mouse.move(x,y);await p.mouse.down()
 await p.mouse.move(x+pad.width*.15,y)
 const walk=await p.evaluate(()=>{api.step(10);return api.pilot.move})
 await p.mouse.move(x+pad.width*.5,y)
 const run=await p.evaluate(()=>{api.step(8);return api.pilot.move})
 await p.mouse.up()
 if(!(walk>.1&&walk<2&&run>5))throw Error('Analog stick '+walk+' / '+run)
 await p.evaluate(()=>{api.step(8);if(api.pilot.move>.1)throw Error('Sliding')})
 await shot('street')
 const events=await p.evaluate(()=>{
 const {ops,foes,step,hitEnemy,pos,state}=api
 const log=[]
 const button=id=>document.getElementById(id).click()
 // Use navigation for travel and resolve fights with deterministic damage.
 for(let i=0;i<2000&&ops.kind!=='complete';i++){
 const k=ops.kind,dist=pos.distanceTo(ops.target)
 if(log.at(-1)!==k)log.push(k)
 if(!state().playing)throw Error('Game stopped '+JSON.stringify(state()))
 if(!ops.auto&&!api.pilot.landing&&!(k==='convoy'&&dist<60))button('objective')
 for(const f of [...foes])if(pos.distanceTo(f.g.position)<155)hitEnemy(f,1000,true)
 step(9)
 }
 if(ops.kind!=='complete')throw Error(JSON.stringify({log,at:pos.toArray(),target:ops.target.toArray(),k:ops.kind,auto:ops.auto,p:state()}))
 return {log,xp:ops.profile.xp,credits:ops.profile.credits}
 })
 console.log(events)
 await p.evaluate(()=>api.pause())
 await p.tap('[data-mode=roam]');await p.tap('#touch');await p.tap('#atlas')
 await p.tap('#bay');await p.tap('[data-suit="2"]');await p.tap('[data-part="0"]')
 await p.tap('#chart');await p.tap('[data-zone="4"]');await p.tap('[data-job="cache"]')
 await p.evaluate(()=>{
 const {ops,profile}=api
 if(ops.mode!=='roam'||ops.kind!=='cache'||ops.profile.parts[0]!==1||ops.profile.suit!==2)throw Error('hangar or mission selection')
 const saved=JSON.parse(localStorage.getItem('vertex.pilot.v1'))
 if(saved.chapter!==6||saved.suit!==2||saved.parts[0]!==1)throw Error('missing progress')
 })
 await p.evaluate(()=>{
 const {pos,ops,step}=api
 ops.mode='roam';api.reset()
 pos.set(-498,42,30);api.look(-1.08,-.27);step(24)
 })
 await shot('quay')
 await p.evaluate(()=>{api.pos.set(-88,5,73);api.look(0,0);api.step(21)})
 await shot('avenue')
 await p.evaluate(()=>{api.pos.set(0,119,171);api.setCruise(270);api.look(0,-.1);api.step(28)})
 await shot('flight')
 await p.evaluate(()=>{
 const {ops,foes,step,reset}=api
 reset();step(140)
 if(foes.length!==4||foes.some(f=>f.active)||foes[0].home.distanceTo(foes[0].g.position)<22)throw Error('Idle patrol movement')
 })
 await p.tap('#atlas');await p.tap('[data-zone="2"]');await p.tap('[data-job="intercept"]')
 await p.evaluate(()=>{
 const {ops,foes,step,pos}=api
 for(let i=0;i<680&&ops.auto;i++)step(1)
 if(ops.auto||!foes[0].active||foes[2].active)throw Error('Intercept failed '+JSON.stringify({pos,target:ops.target}))
 step(10)
 })
 await shot('patrol')
 await p.evaluate(()=>{
 const {ops,foes,step,hitEnemy,pos}=api
 const before=ops.profile.credits
 for(const f of foes.slice(0,2))hitEnemy(f,100,false,true)
 step(5)
 if(foes.length!==2||ops.profile.credits!==before+55||ops.target)throw Error('Patrol bounty')
 step(500)
 if(foes.length!==4||foes.some(f=>f.g.position.distanceTo(pos)<150))throw Error('Nearby patrol spawned')
 ops.startJob(3,['street'])
 if(foes.length!==3||foes.some(f=>f.patrol||!f.sentry||f.type!==7))throw Error('Incorrect street encounter after patrol')
 })
 if(errors.length)throw Error(errors.join(' ').slice(-900))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
