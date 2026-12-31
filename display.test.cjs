const fs=require('node:fs')
const js=require('esbuild').buildSync({stdin:{contents:`import {padGuide} from './padGuide.js';import {mount} from './interface.js';import {display} from './display.js';mount();window.diagram=padGuide();display(document.querySelector('#app'),console.log)`,resolveDir:process.cwd()},bundle:true,write:false}).outputFiles[0].text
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
 for(const node of [document.body,document.querySelector('#menu'),document.querySelector('#pause'),document.querySelector('#cycle')]){
 if(node.dispatchEvent(new TouchEvent('touchend',{bubbles:true,cancelable:true})))throw Error('Zoom guard '+node.id)
 }
 const pinch=new Event('touchmove',{bubbles:true,cancelable:true})
 Object.assign(pinch,{touches:[{},{}],scale:1.3})
 if(el.dispatchEvent(pinch))throw Error('Pinch')
 })
 await page.tap('#padHelp')
 for(const [width,height] of [[844,390],[640,320],[568,320],[390,844],[320,568]]){
 await page.setViewportSize({width,height})
 for(const layout of ['xbox','ps']){
 await page.tap('#'+layout)
 await page.evaluate(layout=>{
 diagram.update(null,()=>false,[0,0,0,0])
 const guide=document.getElementById('padGuide')
 if(!guide.clientHeight||guide.scrollWidth>guide.clientWidth||guide.scrollHeight>guide.clientHeight+1)throw Error('Clipped diagram '+innerWidth)
 const binding=i=>document.querySelector('.padGroup [data-key="'+i+'"]').textContent
 if(binding(8)!==(layout==='ps'?'Create':'View')+'Camera distance')throw Error('Camera binding')
 if(binding(5)!==(layout==='ps'?'R1':'RB')+'Missiles / Rush'||binding(0)!==(layout==='ps'?'✕':'A')+'Burn / Gun'||binding(2)!==(layout==='ps'?'□':'X')+'Warp / Nova / Drive')throw Error('Wrong primary, secondary or special binding')
 if(binding(1)!==(layout==='ps'?'○':'B')+'Dodge'||binding(4)!==(layout==='ps'?'L1':'LB')+'Anti-missiles'||binding(12)!=='↑Land / launch')throw Error('Wrong dodge, anti or landing label')
 if(document.querySelector('#padArt [data-key="5"] text').textContent!==(layout==='ps'?'R1':'RB'))throw Error('Wrong diagram bindings')
 },layout)
 }
 }
 await page.tap('#padBack')
 await page.evaluate(()=>{
 for(const id of ['hud','cycle','grab','pad','scan'])document.getElementById(id).hidden=false
 document.getElementById('menu').hidden=true
 })
 for(const action of ['grab','special']){
 await page.evaluate(action=>{
 for(const id of ['grab','special'])document.getElementById(id).hidden=id!==action
 },action)
 for(const [width,height] of [[844,390],[740,360],[640,320],[568,320],[480,320],[390,844],[320,568]]){
 await page.setViewportSize({width,height})
 await page.evaluate(action=>{
 const left=['lever','pad','reverse','dodge','focus','stance','cycle'],right=['fire','hit','nova','scan','prevForm',action,'emp']
 const focus=document.getElementById('focus').getBoundingClientRect(),lever=document.getElementById('lever').getBoundingClientRect()
 if(focus.left-lever.right>36||focus.bottom<lever.top||focus.top>lever.bottom)throw Error('Focus too far from throttle')
 const items=[]
 for(const id of [...left,...right]){
 const el=document.getElementById(id),r=el.getBoundingClientRect()
 const fail=why=>{throw Error(innerWidth+'×'+innerHeight+' '+id+' '+why)}
 if(r.width<44||r.height<44||r.left<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight)fail('out of bounds or too small')
 if((left.includes(id)?r.right>innerWidth/2:r.left<innerWidth/2))fail('wrong thumb')
 for(const [name,b] of items)if(r.left<b.right&&r.right>b.left&&r.top<b.bottom&&r.bottom>b.top)fail('overlaps '+name)
 items.push([id,r])
 if(!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))fail('cannot tap center')
 }
 },action)
 }
 }
 console.log('OK — mobile controls in landscape and portrait')
 console.log('OK — fullscreen, exit and simulated gestures')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
