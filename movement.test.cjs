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
 window.api={yaw:()=>yaw,boots,pilot,pos,orbit,cam,hero,feet,setCruise,release,reset,ops,foes,
 stick(x,y){drag=77;jx=x;jy=y},
 step(n){while(n--){body.position.y=0;tick(1/60)}},
 paint(){showFire(fx);traffic(time,pos);renderFlight(scene,cam,speed)}}
 `)
 const js=esbuild.buildSync({stdin:{contents:code,resolveDir:process.cwd()},loader:{'.webp':'dataurl','.mulaw':'binary'},bundle:true,write:false}).outputFiles[0].text
 await p.goto('file://'+process.cwd()+'/shell.html?practice=movement')
 await p.evaluate(()=>localStorage.setItem('vertex.pilot.v1',JSON.stringify({chapter:1,step:0,credits:75,parts:[0,0,0,0,0,0]})))
 await p.addScriptTag({content:js})
 await p.waitForFunction(()=>window.api!=null,null,{timeout:60000})
 // Direct practice links and in-menu changes share the same simulation.
 const selected=async selector=>assert.equal(await p.getAttribute(selector,'aria-pressed'),'true',selector)
 await selected('#practice')
 await selected('[data-drill=movement]')
 const saved=await p.evaluate(()=>localStorage.getItem('vertex.pilot.v1'))
 await p.tap('#fullGame')
 await selected('[data-mode=sky]')
 await p.tap('[data-mode=campaign]')
 await selected('[data-mode=campaign]')
 assert.equal(await p.evaluate(()=>api.ops.profile.chapter),1)
 await p.tap('[data-mode=roam]')
 await p.tap('#practice')
 for(const [drill,count] of [['focus',3],['grip',1],['movement',0]]){
 await p.tap('[data-drill='+drill+']')
 await selected('[data-drill='+drill+']')
 assert.deepEqual(await p.evaluate(()=>[api.ops.mode,api.ops.drill,api.foes.length]),['practice',drill,count])
 }
 await p.tap('#touch')
 await p.evaluate(()=>api.step(20))
 await p.tap('#stance')
 async function shot(name){
 await p.evaluate(()=>api.paint())
 await p.screenshot({path:'/tmp/vertex-motion-'+name+'.png'})
 }
 const height=await p.evaluate(()=>{
 const {pilot,pos,step,ops,foes,hero}=api
 if(ops.mode!=='practice'||foes.length)throw Error('Unexpected enemies')
 step(125)
 if(!pilot.ground||Math.abs(pos.y-1.2534)>.02)throw Error('Street height '+pos.y)
 return hero.scale.y*3.36
 })
 assert.ok(height>1.8&&height<1.95)
 await shot('standing')
 await p.evaluate(()=>{api.stick(0,1);api.step(27)})
 await shot('run')
 await p.evaluate(()=>{
 const {pilot,pos,step,orbit,stick,release,cam,setCruise,feet}=api
 if(pilot.move<5.9||pilot.move>6.3)throw Error('Run '+pilot.move)
 // Both soles should alternate between grounded contact and recovery.
 const low=[Infinity,Infinity],high=[-Infinity,-Infinity]
 for(let frame=0;frame<36;frame++){
 step(1)
 api.boots.forEach((boot,i)=>{
 const sole=boot.localToWorld(pos.clone().set(0,-.126,0)).y-pilot.floor(pos)
 low[i]=Math.min(low[i],sole);high[i]=Math.max(high[i],sole)
 })
 }
 if(low.some(n=>Math.abs(n)>.025)||high.some(n=>n<.22))throw Error('Foot contact '+JSON.stringify({low,high}))
 release();step(18)
 if(pilot.move>.05)throw Error('Sliding')
 pilot.jumpUp();step(18)
 if(pos.y<2.3||pos.y>2.65)throw Error('Jump height '+pos.y)
 step(35)
 if(!pilot.ground)throw Error('Jump did not land')
 orbit.look(Math.PI/2,0)
 const origin=pos.clone()
 stick(0,1);step(24)
 if(Math.abs(pos.x-origin.x)>.01||pos.z>origin.z-1||Math.abs(api.yaw())>.01)throw Error('Free look redirected run')
 stick(1,0);step(24)
 if(api.yaw()>-.45||pos.x<origin.x+.2)throw Error('Ground steering did not turn')
 stick(0,1);step(12)
 const start=pos.clone()
 setCruise(120);step(6)
 if(pilot.ground||pos.y<start.y+.6||pos.x<=start.x)throw Error('Running launch')
 release();step(48)
 if(pos.y<5)throw Error('Flight failed')
 pilot.land();step(4);pilot.land();step(40)
 if(pilot.ground||pilot.landing)throw Error('Abort failed')
 api.reset();pos.set(22,155,110);pilot.land();step(300)
 if(!pilot.ground||pos.y<6||Math.abs(pos.y-pilot.floor(pos)-feet)>.02||cam.position.distanceTo(pos)<3)throw Error('Roof landing '+pos.y)
 })
 await shot('roof')
 await p.tap('#stance')
 await p.evaluate(()=>{
 const {step,pos,pilot}=api
 const h=pos.y
 step(50)
 if(pilot.ground||pilot.landing||pos.y-h<3||pos.y-h>5)throw Error('Launch to hover')
 api.reset();pos.set(0,100,100);step(120)
 api.orbit.look(.65,-.24);step(2)
 const initial=pos.clone(),view=api.cam.quaternion.clone()
 const offset=api.cam.position.clone().sub(pos)
 api.stick(1,0);step(100)
 const right=initial.clone().set(Math.cos(.65),0,-Math.sin(.65))
 const delta=pos.clone().sub(initial)
 if(Math.abs(api.yaw())>.001||delta.length()<8||delta.normalize().dot(right)<.9999||pilot.move>7.01)throw Error('Hover strafe')
 api.release();step(24)
 const start=pos.clone()
 api.stick(0,1);step(48)
 const ahead=initial.clone().set(-Math.sin(.65)*Math.cos(.24),-Math.sin(.24),-Math.cos(.65)*Math.cos(.24))
 if(pos.clone().sub(start).normalize().dot(ahead)<.9999||pos.y>start.y-.6)throw Error('Hover aim')
 api.release();step(24)
 const back=pos.clone()
 api.stick(-.7,-.7);step(48)
 if(pos.clone().sub(back).normalize().dot(ahead.clone().add(right).normalize())>-.999||pilot.move>7.01)throw Error('Hover reverse diagonal')
 if(view.angleTo(api.cam.quaternion)>.001||api.cam.position.clone().sub(pos).distanceTo(offset)>.001)throw Error('Hover moved camera')
 api.release();step(24)
 if(pilot.move>.05)throw Error('Hover drift')
 })
 await p.tap('#pause')
 await p.tap('#fullGame')
 await selected('[data-mode=roam]')
 assert.equal(await p.evaluate(()=>api.ops.mode),'roam')
 assert.equal(await p.evaluate(()=>localStorage.getItem('vertex.pilot.v1')),saved)
 assert.deepEqual(errors,[])
 console.log('OK — practice menu, saved chapter, human scale, street, foot contact, run, jump, turn, running launch, abort, rooftop, hover')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
