const {launch,bundle}=require('./gpu/harness.cjs')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await launch((await import('@sparticuz/chromium')).default)
 try{
 const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true})
 page.on('pageerror',console.error)
 page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,400))})
 const code=require('fs').readFileSync('game.js','utf8').replace('frame(last)',`
 window.testMode=()=>{
 const before=sky.ammo
 keys.launch=true;tick(.03);tick(.03)
 return {playing,drill:ops.drill,foes:foes.length,before,after:sky.ammo,attached:bay.active?weapons.parent===bay.scene:weapons===scene}
 }`)
 const js=await bundle(code)
 for(const [query,button,drill] of [['','fullGame',null],['?explore=bay','explore','bay']]){
 await page.goto('file://'+process.cwd()+'/shell.html'+query)
 await page.addScriptTag({content:js})
 await page.waitForFunction(()=>window.testMode,null,{timeout:300000})
 await page.screenshot({path:'/tmp/menuV'+button+'.png'})
 for(const id of button==='fullGame'?[button,'practice']:[button]){
 assert.equal(await page.isVisible('#touch'),false)
 await page.tap('#'+id)
 const result=await page.evaluate(()=>testMode())
 console.log(id,result)
 assert.equal(result.drill,id==='practice'?'flight':drill)
 assert(result.playing&&result.attached&&result.after<result.before)
 for(const control of ['hit','nova','fire'])assert(await page.isVisible('#'+control),control)
 await page.tap('#pause')
 }
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
