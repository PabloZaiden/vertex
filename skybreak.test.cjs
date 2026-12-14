const fs=require('fs'),esbuild=require('esbuild'),assert=require('node:assert/strict')
;(async()=>{
 const chrome=(await import('@sparticuz/chromium')).default
 const browser=await require('playwright').chromium.launch({executablePath:await chrome.executablePath(),args:chrome.args})
 try{
 const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(-800));console.error(errors.at(-1))}})
 const code=fs.readFileSync('game.js','utf8').replace('frame(last)',`
 window.api={grab,pitch:()=>pitch,sky,pad,shots,hostile,missiles,body,yaw:()=>yaw,boots,pilot,pos,orbit,cam,hero,feet,setCruise,release,reset,ops,foes,
 stick(x,y){drag=77;jx=x;jy=y},
 step(n){while(n--){body.position.y=0;tick(1/60)}},
 paint(){showFire(fx);traffic(time,pos);renderFlight(scene,cam,speed)}}
 `)
 const js=esbuild.buildSync({stdin:{contents:code,resolveDir:process.cwd()},loader:{'.webp':'dataurl','.mulaw':'binary'},bundle:true,write:false}).outputFiles[0].text
 await p.goto('file://'+process.cwd()+'/shell.html')
 await p.addScriptTag({content:js})
 await p.waitForFunction(()=>window.api!=null,null,{timeout:60000})
 async function shot(name){
 await p.evaluate(()=>api.paint())
 await p.screenshot({path:'/tmp/sky-'+name+'.png'})
 }
 const step=n=>p.evaluate(n=>api.step(n),n)
 assert.equal(await p.getAttribute('[data-mode=sky]','aria-pressed'),'true')
 await shot('menu')
 await p.tap('#touch');await step(5)
 await shot('jet')
 assert.equal(await p.isVisible('#fire'),false)
 await p.tap('#focus');await step(2)
 assert.ok(await p.evaluate(()=>api.orbit.auto&&api.orbit.pinned))
 await p.evaluate(()=>{api.stick(0,1);api.step(5)})
 assert.ok(await p.evaluate(()=>api.pitch()<0))
 await p.evaluate(()=>{api.release();api.reset();api.step(4);api.orbit.toggle()})
 await p.keyboard.down('e');await step(76)
 await shot('lock')
 const count=await p.evaluate(()=>[api.foes.length,api.sky.locks.length,new Set(api.sky.locks).size])
 console.log('Formation and locks',count)
 assert.ok(count[0]>=6&&count[1]===10&&count[2]>1)
 assert.equal(await p.textContent('#hitText'),'MISSILES')
 assert.ok(await p.evaluate(()=>api.orbit.auto&&api.sky.locks.every(f=>api.sky.locks.filter(x=>x===f).length<=2)))
 await p.keyboard.up('e');await step(1)
 assert.deepEqual(await p.evaluate(()=>[api.sky.ammo,api.missiles.available()]),[0,0])
 await step(14);await shot('ripple')
 await step(45);assert.equal(await p.evaluate(()=>api.sky.ammo),0)
 await step(2);assert.equal(await p.evaluate(()=>api.sky.ammo),1)
 await p.evaluate(()=>api.reset())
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
 assert.ok(await p.evaluate(()=>api.sky.flares===7&&api.shots.length===3&&api.shots.every(s=>s.evaded)))
 await p.keyboard.down('e');await step(60)
 assert.ok(await p.evaluate(()=>api.sky.locks.length>5&&api.sky.locks.every(f=>f===api.orbit.target)))
 await step(14)
 assert.equal(await p.evaluate(()=>api.sky.flares),8)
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
 await p.tap('#dodge');await step(2)
 assert.ok(await p.evaluate(()=>api.shots.every(s=>s.evaded)&&api.sky.flare===0))
 await step(55)
 await p.evaluate(()=>{const {foes,pos,orbit}=api;foes[0].g.position.copy(pos);foes[0].g.position.z-=55;orbit.pin(foes[0]);api.step(24)})
 await p.keyboard.down('f');await step(26);await p.keyboard.up('f')
 assert.ok(await p.evaluate(()=>api.foes[0].h<18&&api.sky.ammo===10),'Gun should hit without spending missiles')
 await p.evaluate(()=>{
 const {pad,step,sky}=api
 const device={index:0,connected:true,mapping:'standard',id:'test',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({value:0,pressed:false}))}
 Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[device]})
 function run(i,n){
 device.buttons.forEach((b,j)=>{b.pressed=i===j;b.value=Number(i===j)})
 while(n--){pad.poll(1/60);step(1)}
 }
 run(-1,1);run(3,2);run(-1,2)
 if(sky.mode!==0)throw Error('Gamepad transform')
 run(2,20);run(-1,1)
 if(sky.ammo>=10)throw Error('Gamepad salvo')
 delete navigator.getGamepads
 })
 await p.evaluate(()=>{
 const {reset,foes,pos,step,orbit,sky,setCruise}=api
 reset();setCruise(205)
 for(const f of foes){f.g.position.copy(pos);f.g.position.z+=100}
 step(4);orbit.toggle();step(3)
 if(!orbit.auto||orbit.pinned)throw Error('Auto waiting')
 const f=foes[0]
 f.g.position.copy(pos);f.g.position.z-=95;step(4)
 if(orbit.target!==f)throw Error('Acquire')
 f.g.position.z=pos.z+600;step(3)
 if(!orbit.auto||orbit.pinned)throw Error('Lost')
 f.g.position.copy(pos);f.g.position.z-=95;step(4)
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
 assert.equal(await p.textContent('#fire').then(s=>s.trim()),'PUNCH')
 await p.tap('#fire');await step(29)
 assert.ok(await p.evaluate(()=>api.foes[0].h<30),'Robot melee')
 await p.evaluate(()=>{const {foes,pos,step}=api;foes[0].g.position.copy(pos);foes[0].g.position.z-=20;step(22)})
 await p.keyboard.down('h');await step(3)
 assert.ok(await p.evaluate(()=>api.grab.active),'Robot grab')
 await p.keyboard.up('h');await step(45)
 await p.keyboard.press('Escape')
 await p.tap('[data-mode=rush]')
 assert.equal(await p.evaluate(()=>api.body.visible&&!api.ops.sky),true)
 assert.deepEqual(errors,[])
 console.log('Skybreak OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
