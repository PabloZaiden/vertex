const fs=require('fs'),esbuild=require('esbuild'),assert=require('node:assert/strict')
;(async()=>{
 const chrome=(await import('@sparticuz/chromium')).default
 const browser=await require('playwright').chromium.launch({executablePath:await chrome.executablePath(),args:chrome.args})
 try{
 const bench=process.argv.includes('--bench')
 const p=await browser.newPage({viewport:bench?{width:960,height:540}:{width:844,height:390},hasTouch:true,userAgent:'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Mobile Safari/537.36'})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,500))})
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(-1300));console.error(errors.at(-1))}})
 const code=fs.readFileSync('game.js','utf8').replace('frame(last)',`
 window.api={loop:frame,now:()=>last,r,cam,bay,reverse,setCruise,reset,
 steer(x){drag=77;jx=x;jy=0},
 fly(seconds){
 const steps=Math.ceil(seconds/.05)
 for(let i=0;i<steps;i++){body.position.y=0;tick(seconds/steps)}
 bay.draw(seconds,yaw,speed)
 },draw(){bay.draw(.016,yaw,speed)},sky,pilot,pos,feet,foes,
 step(n){while(n--){body.position.y=0;tick(1/60)}}}
 `)
 const js=esbuild.buildSync({stdin:{contents:code,resolveDir:process.cwd()},loader:{'.glb':'binary','.webp':'dataurl','.mulaw':'binary','.pcm':'binary'},bundle:true,write:false}).outputFiles[0].text
 await p.goto('file://'+process.cwd()+'/shell.html?explore=bay')
 await p.addScriptTag({content:js})
 await p.waitForFunction(()=>window.api!=null,null,{timeout:60000})
 if(process.argv.includes('--idle')){
 // Exercise the full update loop on a controlled clock without testing GPU speed.
 const cdp=await p.context().newCDPSession(p)
 await p.evaluate(()=>{
 const gl=api.r.getContext()
 for(const key of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','generateMipmap','clear','blitFramebuffer'])gl[key]=()=>{}
 window.requestAnimationFrame=()=>0
 const target=AudioParam.prototype.setTargetAtTime
 let commands=0
 AudioParam.prototype.setTargetAtTime=function(...args){commands++;return target.apply(this,args)}
 document.getElementById('touch').click()
 api.sky.change(2);api.setCruise(0)
 window.idleFor=ms=>{
 const observer=new MutationObserver(()=>{})
 observer.observe(document.body,{attributes:true,subtree:true,childList:true})
 const start=performance.now(),from=api.now(),before=commands
 for(let elapsed=50;elapsed<=ms;elapsed+=50)api.loop(from+elapsed)
 const writes=observer.takeRecords().length
 observer.disconnect()
 const {memory,programs}=api.r.info
 return {workMs:Math.round(performance.now()-start),audio:commands-before,writes,
 state:[api.pos.z,document.getElementsByTagName('*').length,memory.geometries,memory.textures,programs.length]}
 }
 })
 let initial
 for(let seconds=30;seconds<=270;seconds+=30){
 const sample=await p.evaluate(()=>window.idleFor(30000))
 await cdp.send('HeapProfiler.collectGarbage')
 const {usedSize}=await cdp.send('Runtime.getHeapUsage')
 console.log(seconds,'s',sample,Math.round(usedSize/1024),'KiB')
 if(initial){
 assert.deepEqual(sample.state,initial)
 assert.equal(sample.audio,0)
 assert.equal(sample.writes,0)
 }
 initial=sample.state
 }
 assert.deepEqual(errors,[])
 return
 }
 if(process.argv.includes('--turn')){
 // Real jet inputs. Sample submission counts only, not GPU throughput.
 const routes=await p.evaluate(()=>{
 document.getElementById('touch').click()
 const {r,pos,reset,reverse,setCruise,steer,fly}=api,gl=r.getContext()
 for(const name of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])gl[name]=()=>{}
 r.info.autoReset=false
 let uploads=0
 const upload=gl.bufferData.bind(gl)
 gl.bufferData=(...args)=>{uploads++;return upload(...args)}
 const results=[]
 for(const path of ['straight','reverse','left','reverse']){
 reset();setCruise(270);uploads=0
 let turned=false,returned=false,peak=0,west=0,north=0
 for(let t=0;t<12;t+=.055){
 if(path==='reverse'&&!turned&&t>=.45){reverse();turned=true}
 if(path==='reverse'&&!returned&&t>=2.6){reverse();returned=true}
 steer(path==='left'&&pos.z<0?(pos.z>-80?-.4:pos.z>-160?.4:0):0)
 r.info.reset();fly(.055)
 peak=Math.max(peak,r.info.render.calls)
 west=Math.min(west,pos.x);north=Math.max(north,pos.z)
 }
 results.push({path,uploads,peak,west,north,z:pos.z,resources:[r.info.memory.geometries,r.info.memory.textures,r.info.programs.length]})
 }
 return results
 })
 console.table(routes)
 assert.ok(routes.every(route=>route.z<0))
 assert.ok(routes[1].north>500&&routes[2].west< -20)
 for(const route of routes.slice(1)){
 assert.deepEqual(route.resources,routes[0].resources)
 assert.equal(route.uploads,0,'A turn should not allocate new WebGL buffers')
 }
 assert.deepEqual(errors,[])
 return
 }
 if(bench){
 await p.evaluate(()=>{
 document.getElementById('touch').click()
 api.step(22)
 document.getElementById('cleanBay').click()
 })
 let current=0
 for(const view of [2,8,10]){
 while(current<view){
 await p.evaluate(()=>document.getElementById('viewBay').click())
 current++
 }
 const samples=[]
 for(let i=0;i<4;i++){
 const ms=await p.evaluate(()=>{
 const gl=api.r.getContext(),pixel=new Uint8Array(4)
 api.bay.invalidate() // Compare full reflection passes across versions.
 const start=performance.now()
 api.draw()
 // Test only. Wait for the final pass, not just JS command submission.
 gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
 if(gl.isContextLost())throw Error('WebGL context lost')
 return performance.now()-start
 })
 if(i)samples.push(ms)
 if(process.env.BAY_CAPTURE)await p.screenshot({path:process.env.BAY_CAPTURE+'-'+view+'-'+i+'.png',timeout:180000})
 }
 console.log({view,samples,medianMs:[...samples].sort((a,b)=>a-b)[1]})
 }
 assert.deepEqual(errors,[])
 return
 }
 const check=await p.evaluate(()=>{
 document.getElementById('touch').click()
 const {bay,sky,pilot,pos,feet,step,draw,foes}=api
 step(3);draw()
 pos.z=21;step(80)
 const flight=pos.z< -15&&bay.active&&!bay.free&&!foes.length&&pos.y<15
 document.getElementById('viewBay').click()
 const free=bay.free
 for(let i=1;i<12;i++)document.getElementById('viewBay').click()
 const dock=bay.floor({x:445,z:-482})
 const shed=bay.floor({x:646,z:-530})
 const boxes=bay.floor({x:514,z:-492.6})
 document.getElementById('freeBay').click()
 sky.change(2);step(50);pos.set(15,65,0);pilot.land();step(125)
 return {dock,shed,boxes,flight,free,pilot:!bay.free,ground:pilot.ground,height:pos.y-feet}
 })
 console.log(check)
 assert.equal(check.dock,6.5)
 assert.equal(check.shed,25)
 assert.ok(check.boxes>check.dock)
 assert.ok(check.flight&&check.free&&check.pilot&&check.ground&&Math.abs(check.height-54)<.1)
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
