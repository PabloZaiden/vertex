const {launch}=require('./gpu/harness.cjs')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await launch((await import('@sparticuz/chromium')).default)
 try{
 for(const lite of [false,true]){
 const page=await browser.newPage()
 await page.setContent('<input id="music" type="checkbox">')
 const code=require('esbuild').buildSync({entryPoints:['score.js'],loader:{'.mp3':'binary'},bundle:true,globalName:'lib',write:false})
 await page.addScriptTag({content:code.outputFiles[0].text})
 const levels=await page.evaluate(async lite=>{
 await lib.preloadScore(lite)
 const rate=24000,ctx=new OfflineAudioContext(2,rate*16,rate)
 const ui=lib.music()
 ui.attach(ctx)
 ui.set(0)
 const states=[1,2,3,-1]
 const stops=states.map((_,i)=>ctx.suspend(3+i*3))
 const done=ctx.startRendering()
 for(const [i,stop] of stops.entries()){await stop;ui.set(states[i]);await ctx.resume()}
 const data=(await done).getChannelData(0)
 return [1,4,7,10,14].map(t=>{
 let sum=0
 for(let i=t*rate;i<(t+1)*rate;i++)sum+=data[i]**2
 return Math.sqrt(sum/rate)
 })
 },lite)
 console.log(lite?'Lite':'Balanced',levels)
 assert(levels.slice(0,4).every(x=>x>.001&&x<.24))
 assert(levels[4]<.0001)
 await page.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
