const fs=require('fs'),esbuild=require('esbuild'),assert=require('node:assert/strict')
;(async()=>{
 const chrome=(await import('@sparticuz/chromium')).default
 const browser=await require('playwright').chromium.launch({executablePath:await chrome.executablePath(),args:chrome.args})
 try{
 const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,userAgent:'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Mobile Safari/537.36'})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,500))})
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(-1300));console.error(errors.at(-1))}})
 const code=fs.readFileSync('game.js','utf8').replace('frame(last)',`
 window.api={bay,draw(){bay.draw(.016,yaw,speed)},sky,pilot,pos,feet,foes,
 step(n){while(n--){body.position.y=0;tick(1/60)}}}
 `)
 const js=esbuild.buildSync({stdin:{contents:code,resolveDir:process.cwd()},loader:{'.glb':'binary','.webp':'dataurl','.mulaw':'binary','.pcm':'binary'},bundle:true,write:false}).outputFiles[0].text
 await p.goto('file://'+process.cwd()+'/shell.html?explore=bay')
 await p.addScriptTag({content:js})
 await p.waitForFunction(()=>window.api!=null,null,{timeout:60000})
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
