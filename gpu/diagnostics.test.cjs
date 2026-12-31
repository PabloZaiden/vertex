const assert=require('node:assert/strict')
const code=require('esbuild').buildSync({entryPoints:['gpu/diagnostics.js'],bundle:true,write:false,format:'cjs'}).outputFiles[0].text
const mod={}
new Function('module',code)(mod)
const nodes={}
global.document={visibilityState:'visible',getElementById:()=>({append(){}}),createElement:id=>nodes[id]={style:{},click(){}}}
global.setTimeout=()=>{}
let result
URL.createObjectURL=b=>{result=b}
const monitor=mod.exports.monitor({quality:'balanced',late:0},{domElement:{width:900,height:450},info:{render:{drawCalls:75,triangles:2700},reset(){}}})
function sample(t){
 monitor.begin(t,true)
 monitor.scene(null,{x:t,y:2,z:0},0,0,42,true)
 monitor.cached(false,.92)
 monitor.end()
}
;(async()=>{
 monitor.enable(true)
 for(let t=0;t<=180000;t+=10)sample(t)
 nodes.button.onclick()
 const {rows,columns}=JSON.parse(await result.text())
 assert.equal(rows.length,12001)
 assert.equal(rows[0][0],60000)
 assert.equal(rows.at(-1).length,columns.length)
 assert.deepEqual(rows.at(-1).slice(8),[180000,2,0,42,true,.92])
 monitor.enable(false)
 monitor.enable(true)
 sample(200000);sample(200017)
 nodes.button.onclick()
 assert.equal(JSON.parse(await result.text()).rows.length,1)
 console.log('Rolling telemetry, export and reset passed')
})()

const audit=require('../tools/flight-audit.cjs')
const capture={stats:{late:0,flightBuffers:0,flightTextures:0},columns:['elapsedMs','intervalMs','submitMs','x','y','z'],rows:[]}
for(let t=1000/60;t<61000;t+=1000/60)capture.rows.push([t,1000/60,6,0,75,2])
assert.equal(audit(capture).verdict,'within tolerance')
capture.stats.flightBuffers=1
assert.equal(audit(capture).verdict,'miss')
capture.stats.flightBuffers=0
capture.rows.push([61100,100,20,20,75,1])
assert.equal(audit(capture).verdict,'miss')
assert.deepEqual(audit(capture).worst.position,[20,75,1])
