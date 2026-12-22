// Offscreen review of the actual flight rig and native GPU materials.
const fs=require('node:fs'),h=require('../gpu/harness.cjs'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await h.launch((await import('@sparticuz/chromium')).default)
 try{
 const p=await browser.newPage({viewport:{width:900,height:650}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(-300))})
 const code=fs.readFileSync('game.js','utf8').replace('frame(last)',`
 window.review=(mode,angle,advance)=>{
 if(advance===0){
 body.position.y=0;pose(0,0);sky.reset(mode)
 }else{
 pose(0,0)
 sky.pose(advance,mode,0,0,0,0,0)
 }
 pos.set(0,180,0);hero.rotation.set(0,0,0)
 const radius=mode===0?5.7:mode===1?6:4.9
 cam.fov=38;cam.updateProjectionMatrix()
 const a=angle*Math.PI/180
 cam.position.set(Math.sin(a)*radius,180+radius*(mode===0?.53:.23),Math.cos(a)*radius)
 cam.lookAt(0,mode===0?180:179.86,0)
 hero.updateMatrixWorld(true)
 renderFlight(scene,cam,0,null)
 return hero.children.length
 }
 `)
 await p.goto('file://'+process.cwd()+'/shell.html')
 await p.addScriptTag({content:await h.bundle(code)})
 await p.waitForFunction(()=>window.review||document.querySelector('#loadStep').textContent.includes('WebGPU · '),null,{timeout:180000})
 await p.evaluate(()=>{document.querySelectorAll('#app > :not(canvas)').forEach(e=>e.style.display='none')})
 for(const mode of [0,1,2]){
 for(const angle of [0,95,145,180]){
 await p.evaluate(([m,a])=>review(m,a,0),[mode,angle])
 await p.screenshot({path:(process.argv[2]||'/tmp/vx')+mode+'-'+angle+'.png'})
 }
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
