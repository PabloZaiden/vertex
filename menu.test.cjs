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
 return {playing,raid:bay.active&&bay.raid,drill:ops.drill,foes:foes.length,before,after:sky.ammo,attached:bay.active?weapons.parent===bay.scene:weapons===scene}
 }`)
 const js=await bundle(code)
 for(const [query,button,drill] of [['','fullGame',null],['?explore=bay','explore','bay'],['?explore=bay&free=1','explore','bay']]){
 await page.goto('file://'+process.cwd()+'/shell.html'+query)
 await page.addScriptTag({content:js})
 await page.waitForFunction(()=>window.testMode,null,{timeout:300000})
 await page.screenshot({path:'/tmp/menuV'+button+'.png'})
 assert.equal(await page.locator('#playType button').count(),2)
 assert.equal(await page.isChecked('#freeFlight'),query.includes('free=1'))
 for(const empty of button==='fullGame'?[false,true]:[query.includes('free=1')]){
 await page.setChecked('#freeFlight',empty)
 assert.equal(await page.isVisible('#touch'),false)
 await page.tap('#'+button)
 const result=await page.evaluate(()=>testMode())
 console.log(button,result)
 assert.equal(result.drill,!drill&&empty?'flight':drill)
 if(drill)assert.equal(result.raid,!empty)
 if(empty)assert.equal(result.foes,0)
 else assert.ok(result.foes>0)
 assert(result.playing&&result.attached&&result.after<result.before)
 for(const control of ['hit','nova','fire'])assert(await page.isVisible('#'+control),control)
 await page.tap('#pause')
 }
 // Check the URL actually used when changing environment or toggling Bay.
 const nextFree=!query.includes('free=1')
 await page.setChecked('#freeFlight',nextFree)
 await Promise.all([page.waitForURL(url=>url.searchParams.has('launch')),page.tap('#explore')])
 const params=new URL(page.url()).searchParams
 assert.equal(params.get('explore'),'bay')
 assert.equal(params.get('free'),nextFree?'1':null)
 assert.equal(params.has('practice'),false)
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
