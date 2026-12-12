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
 window.api={ops,pilot,foes,pos,fly,reset,pause,setCruise,tick,keys:()=>keys,hitEnemy,dodge,
 step:n=>{for(let i=0;i<n;i++){body.position.y=0;tick(1/30)}},
 paint:()=>{showFire(fx);traffic(time,pos);renderFlight(scene,cam,speed)},state:()=>({yaw,speed,playing,hp,energy})}
 `)
 const js=esbuild.buildSync({stdin:{contents:code,resolveDir:process.cwd()},loader:{'.webp':'dataurl'},bundle:true,write:false}).outputFiles[0].text
 await p.goto('file://'+process.cwd()+'/shell.html')
 await p.addScriptTag({content:js})
 await p.waitForFunction(()=>window.api!=null,null,{timeout:60000})
 async function shot(name){
 await p.evaluate(()=>api.paint())
 await p.screenshot({path:'/tmp/vertex-'+name+'.png'})
 }
 await p.tap('#touch')
 await p.evaluate(()=>api.step(6))
 await shot('start')
 await p.tap('#atlas')
 await p.screenshot({path:'/tmp/vertex-map.png'})
 await p.tap('#back')
 await p.tap('#scan')
 await p.tap('#objective')
 await p.evaluate(()=>api.step(255))
 await shot('land')
 console.log(await p.evaluate(()=>[api.ops.kind,api.pos,api.ops.target,api.pilot.ground,api.pilot.aim]))
 if(!await p.evaluate(()=>api.ops.kind==='defend'&&api.pilot.ground))throw Error('Scan and assisted landing failed')
 const events=await p.evaluate(()=>{
 const {ops,foes,step,hitEnemy,pos,state}=api
 const log=[]
 const button=id=>document.getElementById(id).click()
 // Use navigation for travel and resolve fights with deterministic damage.
 for(let i=0;i<2000&&ops.kind!=='complete';i++){
 const k=ops.kind,dist=pos.distanceTo(ops.target)
 if(log.at(-1)!==k)log.push(k)
 if(!state().playing)throw Error('Game stopped '+JSON.stringify(state()))
 if((k==='scan'&&dist<=150)||(k==='trace'&&dist<=85))button('scan')
 else if(!ops.auto&&!api.pilot.landing&&k!=='defend'&&!(k==='rescue'&&dist<26)&&!(k==='convoy'&&dist<60))button('objective')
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
 if(errors.length)throw Error(errors.join(' ').slice(-900))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
