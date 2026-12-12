const fs=require('node:fs')
const js=require('esbuild').buildSync({stdin:{contents:`import {display} from './display.js';display(document.querySelector('#app'),console.log)`,resolveDir:process.cwd()},bundle:true,write:false}).outputFiles[0].text
;(async()=>{
 const c=(await import('@sparticuz/chromium')).default
 const browser=await require('playwright').chromium.launch({executablePath:await c.executablePath(),args:c.args})
 try{
 const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true})
 await page.setContent(fs.readFileSync('shell.html','utf8'))
 await page.addScriptTag({content:js})
 await page.evaluate(()=>{document.querySelector('#loading').hidden=true;document.querySelector('#menu').inert=false})
 const toggle=page.locator('#menu [data-full]')
 await toggle.tap()
 await page.waitForFunction(()=>document.fullscreenElement?.id==='app',null,{timeout:4000})
 await toggle.tap()
 await page.waitForFunction(()=>!document.fullscreenElement,null,{timeout:4000})
 await page.evaluate(()=>{
 const el=document.querySelector('#fire')
 for(const name of ['gesturestart','gesturechange','dblclick']){
 if(el.dispatchEvent(new Event(name,{bubbles:true,cancelable:true})))throw Error(name)
 }
 el.dispatchEvent(new TouchEvent('touchend',{bubbles:true,cancelable:true}))
 if(el.dispatchEvent(new TouchEvent('touchend',{bubbles:true,cancelable:true})))throw Error('Double tap')
 const pinch=new Event('touchmove',{bubbles:true,cancelable:true})
 Object.assign(pinch,{touches:[{},{}],scale:1.3})
 if(el.dispatchEvent(pinch))throw Error('Pinch')
 })
 console.log('OK — pantalla completa, salida y gestos simulados')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
