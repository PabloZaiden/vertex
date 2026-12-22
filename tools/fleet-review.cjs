const {launch}=require('../gpu/harness.cjs')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await launch((await import('@sparticuz/chromium')).default)
 try{
 const p=await browser.newPage({viewport:{width:886,height:490},hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-300))})
 const quality=process.argv[2]||'balanced'
 await p.goto('file://'+process.cwd()+'/index.html?inspect=fleet&quality='+quality)
 await p.waitForSelector('button[aria-pressed=true]:visible',{timeout:180000})
 for(const name of ['MANTA','REAPER','WASP','SENTINEL','ECLIPSE']){
 const button=p.getByRole('button',{name,exact:true})
 await button.tap({timeout:45000})
 assert.equal(await button.getAttribute('aria-pressed'),'true')
 await p.waitForTimeout(1400)
 await p.screenshot({path:'/tmp/'+quality+name+'.png'})
 console.log(name,errors)
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
