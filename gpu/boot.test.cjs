const {launch}=require('./harness.cjs')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await launch((await import('@sparticuz/chromium')).default)
 try{
 const page=await browser.newPage({hasTouch:true,viewport:{width:844,height:390}})
 const errors=[],requests=[]
 let interrupted=false
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/vertex-pack/*.bin',route=>{
 requests.push(route.request().url())
 if(!interrupted){interrupted=true;return route.abort()}
 return route.continue()
 })
 async function open(){
 await page.goto('http://localhost:8080/?inspect=fleet')
 await page.waitForFunction(()=>document.querySelector('#loadStep a')||[...document.querySelectorAll('button')].some(b=>b.textContent==='MANTA'),null,{timeout:180000})
 assert.equal(await page.locator('#loadStep a').count(),0,await page.locator('#loadStep').textContent())
 assert.ok(await page.getByRole('button',{name:'MANTA',exact:true}).isVisible())
 }
 await open()
 assert.equal(requests.length,new Set(requests).size+1)
 assert.equal(requests.filter(url=>url===requests[0]).length,2)
 console.log('Recovered one failed request',requests.length)
 const bad=requests[0]
 await page.evaluate(async url=>(await caches.open('vertex-gpu-packages')).put(url,new Response('broken')),bad)
 requests.length=0
 await open()
 assert.deepEqual(requests,[bad])
 assert.deepEqual(errors,[])
 console.log('Reopened viewer, replaced only the corrupt chunk')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
