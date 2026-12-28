const fs=require('fs'),esbuild=require('esbuild'),assert=require('node:assert/strict')
;(async()=>{
 const chrome=(await import('@sparticuz/chromium')).default
 const browser=await require('./gpu/harness.cjs').launch(chrome)
 try{
 const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(-800));console.error(errors.at(-1))}})
 const code="import {firstContact} from './comets.js'\n"+fs.readFileSync('game.js','utf8').replace('frame(last)',`
 window.api={waveFour(){wave=3;reinforcements()},blocked,carrier,squad,get hp(){return hp},abilitiesFX,energy,trails,get slow(){return dodgeTime},frames(n){while(n--){body.position.y=0;tick(simulationDelta(1/60))}},firstContact,hitEnemy,flyEnemy,fleetFX,get kills(){return kills},scene,ports,axes:()=>[ax,ay],pointers,grab,pitch:()=>pitch,sky,pad,shots,hostile,missiles,body,yaw:()=>yaw,boots,pilot,pos,orbit,cam,hero,feet,setCruise,release,reset,ops,foes,
 stick(x,y){drag=77;jx=x;jy=y},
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
 await p.check('#freeFlight');await p.tap('#fullGame')
 await p.tap('[data-drill=capital]')
 await shot('vespermenu')
 await p.tap('#touch')
 await step(30)
 await shot('vesper')
 await p.evaluate(()=>{
 const {carrier,foes,hitEnemy,step,pos,pilot,sky,feet,orbit,reset}=api
 const nodes=kind=>foes.filter(f=>f.module===kind)
 if(!carrier.active||nodes('relay').length!==2||nodes('core').length)throw Error('Shield phase')
 const drive=nodes('drive')[0],deckPoint=drive.g.position.clone()
 deckPoint.x=0;deckPoint.z-=23
 const height=carrier.deck(deckPoint)
 const top=deckPoint.clone(),bottom=deckPoint.clone()
 top.y=height+10;bottom.y=height-10
 if(api.blocked(top,bottom)!==.5)throw Error('Hull cover')
 if(!Number.isFinite(height))throw Error('Deck missing')
 sky.change(2);orbit.unlock();pos.copy(deckPoint);pos.y=height+16
 step(70);pilot.land();step(95)
 if(!pilot.ground||Math.abs(pos.y-height-feet)>.2)throw Error('Moving landing '+[pos.y,pilot.ground])
 const relative=pos.z-drive.g.position.z
 step(65)
 if(Math.abs(pos.z-drive.g.position.z-relative)>.2)throw Error('Deck drift')
 for(const f of nodes('drive'))hitEnemy(f,50)
 const stopped=pos.z;step(60)
 if(pos.z!==stopped)throw Error('Drives')
 for(const f of nodes('turret'))hitEnemy(f,50)
 for(const f of nodes('bay'))hitEnemy(f,50)
 hitEnemy(nodes('relay')[0],50)
 if(nodes('core').length||!carrier.status.includes('II · LAST'))throw Error('Early core')
 carrier.update(1.15,pilot)
 if(carrier.weapon.mode!=='LANCE')throw Error('No lance')
 const relay=nodes('relay')[0]
 pilot.launch()
 pos.copy(relay.g.position);pos.y+=17
 if(!api.grab.start(relay,0,true))throw Error("Rush approach")
 api.grab.update(.35)
 if(carrier.weapon.mode||relay.h!==8)throw Error('Rush interrupt')
 hitEnemy(nodes('relay')[0],50);step(12)
 if(nodes('core').length!==1)throw Error('Core missing')
 })
 await shot('vesperdeck')
 await p.evaluate(()=>{
 const {carrier,foes,hitEnemy,step,pilot,reset}=api
 const core=foes.find(f=>f.module==='core')
 hitEnemy(core,35)
 carrier.update(.9,pilot)
 if(carrier.weapon.mode!=='SURGE'||!carrier.status.includes('OVERLOAD'))throw Error('No surge')
 core.disabled=2
 carrier.update(.1,pilot)
 if(carrier.weapon.mode)throw Error('EMP interrupt')
 hitEnemy(core,90)
 step(270)
 if(!carrier.won||carrier.active||foes.length||pilot.ground)throw Error('Capital defeat')
 reset();step(1)
 if(carrier.won||foes.filter(f=>f.module).length!==8)throw Error('Restart')
 })
 await p.tap('#pause');await p.tap('[data-drill=squad]')
 await p.tap('#touch');await step(180)
 await shot('formation')
 await p.evaluate(()=>{
 const {foes,squad,hitEnemy,step,carrier}=api
 if(carrier.active||!squad.commanded||!foes.every(f=>f.order))throw Error('Formation')
 hitEnemy(foes.find(f=>f.type===3),100)
 step(10)
 if(squad.commanded||!squad.regrouping)throw Error('Lost command')
 step(240)
 if(squad.regrouping)throw Error('Permanent retreat')
 })
 await p.tap('#pause');await p.tap('#fullGame');await p.tap('#touch')
 await p.evaluate(()=>{
 api.waveFour();api.step(5)
 if(api.ops.drill||!api.carrier.active||api.foes.filter(f=>f.module).length!==8)throw Error('Wave four')
 })
 assert.deepEqual(errors,[])
 console.log('OK — Vesper, deck, shield, restart and squad command')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
