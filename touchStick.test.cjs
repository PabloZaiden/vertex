const {buildSync}=require('esbuild')
const assert=require('node:assert/strict')
;(async()=>{
 const server=(await import('@sparticuz/chromium')).default
 const browser=await require('playwright').chromium.launch({executablePath:await server.executablePath(),args:server.args})
 try{
 const page=await browser.newPage({hasTouch:true})
 await page.setContent('<div style="width:100px;height:100px;touch-action:none" id="pad"><div id="knob"></div></div>')
 await page.addScriptTag({content:buildSync({entryPoints:['touchStick.js'],globalName:'lib',bundle:true,write:false}).outputFiles[0].text})
 await page.evaluate(()=>{
 window.axis=null
 window.reset=lib.touchStick(pad,knob,(id,x,y)=>window.axis=[id,x,y],()=>window.axis=null)
 })
 const cdp=await page.context().newCDPSession(page)
 const touch=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
 const a={x:85,y:58,id:1},b={x:200,y:20,id:2}
 await touch('touchStart',a)
 await touch('touchStart',a,b)
 await touch('touchMove',{...a,x:150},b)
 await touch('touchEnd',b)
 assert.equal(await page.evaluate(()=>axis[1]),1)
 await touch('touchCancel')
 assert.equal(await page.evaluate(()=>axis),null)
 await page.evaluate(()=>{
 pad.setPointerCapture=()=>{throw Error('lost')}
 const send=(node,type,pointerId)=>node.dispatchEvent(new PointerEvent(type,{pointerId,pointerType:'touch',buttons:1,clientX:8,clientY:58,bubbles:true}))
 for(const name of ['blur','pagehide','orientationchange','pointercancel','pointerup','lostpointercapture']){
 send(pad,'pointerdown',10)
 send(pad,'pointerdown',11)
 send(window,'pointerup',10)
 send(document.body,'pointermove',11)
 if(axis?.[0]!==11||axis[1]!==-1)throw Error('stale contact')
 send(name==='lostpointercapture'?pad:window,name,11)
 if(axis||knob.style.transform)throw Error(name)
 }
 })
 console.log('Stick takeover, two fingers, capture failure, cancellation and reset passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
