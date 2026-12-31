const assert=require('node:assert/strict')
const fs=require('node:fs')
const {buildSync}=require('esbuild')
;(async()=>{
 const chrome=(await import('@sparticuz/chromium')).default
 const browser=await require('playwright').chromium.launch({executablePath:await chrome.executablePath(),args:chrome.args})
 try{
 const page=await browser.newPage()
 await page.goto('file://'+process.cwd()+'/shell.html?explore=bay&sector=fire')
 const script=buildSync({stdin:{contents:"export {music,preloadScore} from './score.js'; export {campaign} from './campaign.js'; export {turbine} from './turbine.js'",resolveDir:process.cwd()},globalName:'bank',bundle:true,loader:{'.mp3':'binary','.mulaw':'binary','.pcm':'binary'},write:false}).outputFiles[0].text
 await page.addScriptTag({content:script})
 const mix=await page.evaluate(async()=>{
 document.body.insertAdjacentHTML('beforeend','<input id="music" type="checkbox"><input id="radioVoice">')
 localStorage.vertexVoice='1'
 const ctx=new OfflineAudioContext(2,48000*7,48000)
 const engine=bank.turbine(ctx,'fire'),bay={active:true,raid:true,phase:1}
 let narration=0
 const make=ctx.createBufferSource.bind(ctx)
 ctx.createBufferSource=()=>{
 const source=make(),start=source.start.bind(source)
 source.start=(...args)=>{
 if(source.buffer.sampleRate===24000&&args.length===3)narration++
 start(...args)
 }
 return source
 }
 const point={clone:()=>({})}
 await bank.preloadScore()
 const soundtrack=bank.music()
 soundtrack.attach(ctx);soundtrack.set(1)
 const ui=bank.campaign({bay,soundtrack,score:()=>({kills:0,points:0}),cam:{position:point,quaternion:point},audio:()=>ctx,mix:()=>engine})
 ui.prepare()
 const stops=[.1,.53,.92,1.21,1.75,2.08,2.33,2.56,3.4,4.6,5.5].map(t=>ctx.suspend(t))
 const result=ctx.startRendering()
 for(const [i,s] of stops.entries()){
 await s
 engine.update(true,58,.1,0,0,0,0,{
 mode:0,bay:true,stations:[{x:45,y:0,h:131,z:0,falling:i>=7}],pos:{x:0,y:66,z:0},
 cam:{matrixWorld:{elements:[1,0,0]}},foes:[],shots:[]
 })
 if(i===0)ui.report(0)
 if(i===2){bay.phase=3;soundtrack.set(2);ui.report(.1)}
 if(i===9)document.getElementById('radioVoice').click()
 if(i<8){engine.cue('cannon');engine.cue('trackTone',i/9)}
 if(i===3||i===7)engine.impact('blast',14,0)
 await ctx.resume()
 }
 const data=await result,a=data.getChannelData(0),b=data.getChannelData(1)
 let peak=0
 const pcm=[]
 for(let i=0;i<a.length;i++){
 peak=Math.max(peak,Math.abs(a[i]),Math.abs(b[i]))
 if(i%3===0)pcm.push(Math.round((a[i]+b[i])*16383))
 }
 return {peak,pcm,narration}
 })
 console.log('Stereo combat, score and radio peak',mix.peak)
 assert.equal(mix.narration,2)
 assert.ok(mix.peak>.12&&mix.peak<.97)
 fs.writeFileSync('/tmp/atlas-combat.raw',Buffer.from(Int16Array.from(mix.pcm).buffer))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
