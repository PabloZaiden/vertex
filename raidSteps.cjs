const assert=require('node:assert/strict')
module.exports=async(page,draw)=>{
 assert.equal(await page.evaluate(()=>{
 const {foes,bay,hitEnemy,step,pos}=sim
 for(const f of [...foes])hitEnemy(f,100)
 step(.1)
 pos.set(638,65,-396)
 step(.08)
 return bay.phase
 }),2)
 await page.evaluate(()=>sim.look(597,68,-419,646,22,-530))
 await draw('port')
 assert.equal(await page.evaluate(()=>{
 const {foes,bay,step,V}=sim
 const o=bay.solids.find(o=>o.kind==='Depot')
 const a=new V(o.x,16,o.z+60),b=new V(o.x,16,o.z)
 const contact={}
 if(bay.clip(a,b,0,contact)>=1||contact.building!==o)throw Error('Depot trace')
 const {missiles,cam}=sim
 if(!missiles.launch(a,b,null,0,3,0,null,0))throw Error('No missile')
 for(let t=0;t<.7;t+=.02)missiles.update(.02,cam)
 if(o.life!==11)throw Error('Missile failed '+o.life)
 bay.hit(o,b,1)
 if(o.life!==10||o.falling)throw Error('Damage')
 for(const f of [...foes])if(f.site)bay.hit(f.site,f.g.position,30)
 step(.98)
 return bay.phase
 }),3)
 await page.evaluate(()=>sim.look(597,68,-419,646,22,-530))
 await draw('collapse')
 await page.evaluate(()=>{
 const depot=sim.bay.solids.find(o=>o.kind==='Depot')
 const panels=depot.parts.filter(({m})=>m.elements[13]===24)
 const slopes=panels.map(({mesh,i,m})=>{
 const current=m.clone();mesh.getMatrixAt(i,current)
 return current.elements[6]
 })
 if(!slopes.some(v=>v<0)||!slopes.some(v=>v>0))throw Error('Depot roof stayed rigid')
 })
 assert.equal(await page.evaluate(()=>{
 const {foes,bay,step,hitEnemy,pos,V}=sim
 for(const kind of ['Tower','Gantry','Span','Spire','Cargo']){
 const o=bay.solids.find(t=>t.kind===kind&&(kind!=='Span'||t.x===12))
 if(!o.parts.length)throw Error('No parts '+kind)
 bay.hit(o,new V(o.x,o.h,o.z),100)
 }
 pos.set(216,183,-710)
 hitEnemy(foes.find(f=>f.module==='relay'),100)
 step(2.4)
 return sim.carrier.weapon.mode
 }),'LANCE')
 await page.evaluate(()=>sim.look(270,202,-730,216,170,-846))
 await draw('lance')
 assert.equal(await page.evaluate(()=>{
 const {foes,step,hitEnemy}=sim
 hitEnemy(foes.find(f=>f.module==='relay'),100)
 step(.12)
 return sim.carrier.status
 }),'III · CORE EXPOSED')
 await page.evaluate(()=>sim.look(216,200,-724,216,170,-846))
 await draw('vesper')
 assert.equal(await page.evaluate(()=>{
 const {foes,step,hitEnemy,pos,carrier}=sim
 const core=foes.find(f=>f.module==='core')
 pos.copy(core.g.position);pos.y+=26;pos.z+=62
 hitEnemy(core,37)
 step(2.62)
 return carrier.weapon.mode
 }),'SURGE')
 await page.evaluate(()=>{
 const p=sim.foes.find(f=>f.module==='core').g.position
 sim.look(p.x+66,p.y+45,p.z+98,p.x,p.y,p.z)
 })
 await draw('surge')
 assert.equal(await page.evaluate(()=>{
 const {foes,step,hitEnemy,bay}=sim
 hitEnemy(foes.find(f=>f.module==='core'),100)
 step(5)
 return bay.phase
 }),4)
 await draw('won')
 await page.evaluate(()=>sim.look(43,75,100,12,36,0))
 await draw('bridge')
 assert.deepEqual(await page.evaluate(()=>{
 const {bay,reset,step,foes}=sim
 reset();step(.2)
 return [bay.phase,foes.length,bay.solids.filter(o=>o.falling||o.life!==o.max).length]
 }),[1,3,0])
 await page.evaluate(()=>{
 const {bay,V}=sim
 const a=new V(12,49,40),b=new V(12,49,-40)
 const span=bay.solids.find(o=>o.kind==='Span'&&o.x===12)
 if(bay.clip(a,b)===1)throw Error('Missing span after restart')
 const line={start:a,end:b,at:(t,p)=>p.lerpVectors(a,b,t)}
 bay.warp(line,6,new Set())
 if(!span.falling||bay.clip(a,b)!==1)throw Error('Warp gap')
 const depot=bay.solids.find(o=>o.kind==='Depot')
 bay.nova(new V(depot.x,28,depot.z))
 if(!depot.falling)throw Error('Nova impact')
 if(!bay.solids.some(o=>o.kind==='Cargo'&&o.falling))throw Error('Nova splash')
 })
 await page.keyboard.down('e')
 await page.evaluate(()=>{
 const {sky,step}=sim
 step(.65)
 if(!sky.locks.length)throw Error('Cannot acquire interceptors')
 })
 await page.keyboard.up('e')
 await page.evaluate(()=>{
 const {sky,step}=sim
 step(.12)
 if(sky.ammo===sky.form.rack)throw Error('Salvo not released')
 step(1.6)
 })
 await draw('salvo')
 // A second run uses the real guided projectile solver with fixed test
 // launch points above each objective, without forcing any damage.
 const results=await page.evaluate(()=>{
 const {bay,foes,missiles,cam,V,step,reset}=sim
 reset();step(.15)
 for(const o of bay.solids)if(o.kind==='Depot')for(const {mesh,i,m} of o.parts){
 const restored=m.clone();mesh.getMatrixAt(i,restored)
 if(!restored.equals(m))throw Error('Depot reset left displaced parts')
 }
 const fire=f=>{
 let tries=0
 while(f.h>0&&tries++<8){
 const end=f.g.position.clone(),start=end.clone().add(new V(0,40,0))
 for(let i=0;i<Math.min(10,Math.ceil(f.h/3));i++)
 if(!missiles.launch(start.clone(),end.clone(),f,i%2?1:-1,3,0,null,8))throw Error('Rack')
 for(let t=0;t<.85;t+=.025)missiles.update(.025,cam)
 }
 if(f.h>0)throw Error('No damage on '+f.spec.name)
 }
 for(const f of [...foes])fire(f)
 step(.1)
 const sites=foes.filter(f=>f.site)
 for(const f of sites)fire(f)
 step(.1)
 const shields=foes.filter(f=>f.module==='relay')
 for(const f of shields)fire(f)
 fire(foes.find(f=>f.module==='core'))
 step(4.5)
 return [sites.length,shields.length,bay.phase]
 })
 assert.deepEqual(results,[3,2,4])
 console.log('Black Tide OK')
}
