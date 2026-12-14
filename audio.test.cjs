const assert=require('node:assert/strict')
const fs=require('node:fs')
const {buildSync}=require('esbuild')

;(async()=>{
 const fingerprints=new Set()
 const chrome=(await import('@sparticuz/chromium')).default
 const browser=await require('playwright').chromium.launch({executablePath:await chrome.executablePath(),args:chrome.args})
 try{
 const page=await browser.newPage()
 const script=buildSync({entryPoints:['turbine.js'],bundle:true,globalName:'audioBank',loader:{'.mulaw':'binary','.pcm':'binary'},write:false}).outputFiles[0].text
 await page.addScriptTag({content:script})
 const levels=await page.evaluate(async()=>{
 const ctx=new OfflineAudioContext(1,44100*37,44100)
 const engine=audioBank.turbine(ctx)
 const events=['cannon','mark','locked','transform','launch','intercept','salvo','enemy0','enemy1','enemy3','enemy4','enemy5','warp','novaBlast','emp','spool','trackTone','breakTone','extraLock','flyby']
 const stops=events.map((_,i)=>ctx.suspend(.05+i*1.9))
 const render=ctx.startRendering()
 for(const [i,name] of events.entries()){
 await stops[i];engine.cue(name,name==="mark"||name==="salvo"?20:1);await ctx.resume()
 }
 const signal=(await render).getChannelData(0)
 return events.map((_,i)=>Math.max(...signal.slice((.05+i*1.9)*44100,(.25+i*1.9)*44100)))
 })
 assert.ok(levels.every(n=>n>.025&&n<.98),'Gun, lock, incoming and enemy audio peaks '+levels)
 const warp=await page.evaluate(async()=>{
 const hz=44100,ctx=new OfflineAudioContext(2,hz*4,hz)
 const engine=audioBank.turbine(ctx)
 const stops=Array.from({length:21},(_,i)=>ctx.suspend(.5+i*.1))
 engine.update(true,49,0)
 const output=ctx.startRendering()
 for(let i=0;i<=20;i++){
 await stops[i]
 const charge=i===20?0:.12+.88*i/20
 if(!i)engine.cue('spool')
 if(i===20)engine.cue('warp')
 engine.update(true,i===20?333:49,0,null,charge*1.22,charge)
 await ctx.resume()
 }
 const signal=(await output).getChannelData(0)
 function rms(start,end){
 const samples=signal.subarray(start*hz,end*hz)
 return Math.sqrt(samples.reduce((n,v)=>n+v*v,0)/samples.length)
 }
 return [rms(.2,.48),rms(2,2.48),rms(2.51,2.85),signal.reduce((max,x)=>Math.max(max,Math.abs(x)),0)]
 })
 console.log('Warp cruise, charge, launch RMS and peak',warp)
 assert.ok(warp[1]>warp[0]&&warp[2]>.1&&warp[3]<.98)
 for(const kind of ['wall','ground','roof','enemy','stress']){
 const result=await page.evaluate(async({kind,exportPCM})=>{
 let seed=37
 Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
 const hz=44100,ctx=new OfflineAudioContext(2,hz*7,hz)
 const engine=audioBank.turbine(ctx)
 engine.update(true,0,0)
 const events=[
 [.2,()=>engine.cue('reach')],
 [.52,()=>engine.cue('clamp')],
 [.53,()=>engine.update(true,0,0,{phase:'brace',charge:.1})],
 [.91,()=>engine.update(true,0,0,{phase:'brace',charge:.57})],
 [1.27,()=>engine.update(true,0,0,{phase:'brace',charge:1})],
 [1.52,()=>{engine.cue('throw',.6);engine.update(true,0,0,{phase:'flight'})}],
 [2.14,()=>{
 if(kind!=='stress')engine.impact(kind,42,.32)
 else{
 engine.update(true,75,1)
 engine.cue('salvo',20);engine.cue('alert');engine.cue('roll',1)
 for(let i=0;i<12;i++){engine.impact('blast',4,-.5);engine.impact('hit',2,.5)}
 }
 }],
 [6.13,()=>engine.update(false,0,0)]
 ]
 const stops=events.map(([t])=>ctx.suspend(t))
 const done=ctx.startRendering()
 for(let i=0;i<events.length;i++){await stops[i];events[i][1]();await ctx.resume()}
 const audio=await done
 const a=audio.getChannelData(0),b=audio.getChannelData(1)
 let peak=0,hash=0,width=0
 for(let i=0;i<a.length;i++){
 if(i<.19*hz)width+=Math.abs(a[i]-b[i])
 peak=Math.max(peak,Math.abs(a[i]),Math.abs(b[i]))
 if(i>=2.15*hz)hash=(hash*31+Math.round(a[i]*32767))|0
 }
 function rms(start,end){
 let total=0
 for(let i=Math.round(start*hz);i<end*hz;i++)total+=((a[i]+b[i])/2)**2
 return Math.sqrt(total/((end-start)*hz))
 }
 // Check the actual post-impact signal above the idle engine bed.
 const tail=rms(3.76,4.2),idle=rms(5.8,6.08)
 const levels=[[.2,.49],[.52,.73],[1.3,1.5],[1.52,1.94],[2.14,2.6],[6.6,7]].map(pair=>rms(...pair))
 let pcm=''
 if(exportPCM){
 const data=new Int16Array(a.length*2)
 for(let i=0;i<a.length;i++){data[i*2]=a[i]*32767;data[i*2+1]=b[i]*32767}
 const bytes=new Uint8Array(data.buffer)
 for(let i=0;i<bytes.length;i+=12000)pcm+=btoa(String.fromCharCode(...bytes.subarray(i,i+12000)))
 }
 return {peak,levels,hash,pcm,tail,idle,width}
 },{kind,exportPCM:!!process.env.VERTEX_AUDIO_DIR})
 console.log(kind,'tail/idle',(result.tail/result.idle).toFixed(2),'peak',result.peak.toFixed(3),'mono RMS',result.levels.map(v=>v.toFixed(3)).join(' '))
 if(result.pcm)fs.writeFileSync(process.env.VERTEX_AUDIO_DIR+'/'+kind+'.pcm',Buffer.from(result.pcm,'base64'))
 if(kind!=='stress')assert.ok(result.tail>result.idle*1.2,kind+' impact decayed too quickly')
 assert.ok(result.width>1,'Engine bed collapsed to mono')
 assert.ok(result.peak<.99&&result.peak>.16,kind+' peak')
 assert.ok(result.levels.slice(0,5).every(n=>n>.008),kind+' silent phase')
 assert.ok(result.levels[5]<.0001,kind+' audio after pause')
 assert.ok(!fingerprints.has(result.hash),'Material sounds identical')
 fingerprints.add(result.hash)
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
