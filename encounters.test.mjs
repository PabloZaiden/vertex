import * as T from 'three'
import {buildSync} from 'esbuild'
import assert from 'node:assert/strict'

// Load the same browser modules without creating a graphics context.
function load(module){
 const src=buildSync({entryPoints:[module],format:'esm',bundle:true,write:false,
 alias:{'three/addons/utils/BufferGeometryUtils.js':import.meta.resolve('three/addons/utils/BufferGeometryUtils.js'),three:import.meta.resolve('three')},external:['file:*']}).outputFiles[0].text
 return import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'))
}
const {flyEnemy,attackDirector}=await load('fleet.js')
const {hostiles}=await load('hostiles.js')
const scene=new T.Scene(),cam=new T.PerspectiveCamera(),pos=new T.Vector3(0,2.36,0),shots=[]
const noop=()=>{},blocked=()=>1
const f={
 g:new T.Group(),hull:new T.Group(),eye:new T.Group(),type:7,sentry:true,h:6,
 home:new T.Vector3(0,2,-12),id:1,side:1,spec:{range:6,pace:18,delay:1.05,damage:15},
 wait:0,slip:0,wind:0,velocity:new T.Vector3(),aim:new T.Vector3(),stun:0,breakTime:0,
 wings:[new T.Group(),new T.Group()],legs:[new T.Group(),new T.Group()]
}
f.g.position.copy(f.home)
const director=attackDirector()
for(let i=0;i<120;i++){
 flyEnemy(f,1/60,i/60,pos,blocked,noop)
 director.choose(i/60,[f],pos)
 if(i<60)assert.ok(!f.contact)
}
assert.ok(f.contact,'Hound should strike after windup')
const h=hostiles({scene,glow:noop,shots,cue:noop,burst:noop,blocked,combinePanels:noop,pilotPosition:pos,deck:()=>.22})
f.type=6
let hits=0
for(const x of [0,12]){
 pos.x=0;h.fire(f)
 assert.ok(shots[0].zone)
 pos.x=x
 for(let i=0;i<190;i++)h.update(1/60,pos,cam,()=>hits++)
 assert.equal(hits,1,'Only the pilot inside the blast zone should be hit')
}
console.log('OK — Hound pounce, blast zone damage and escape')

// A throw crossing a second moving unit in a single step must hit its
// leading surface before the wall. Remove it to check the wall and street.
const {throwPath}=await load('throwPath.js')
const rival={g:new T.Group(),h:5,spec:{scale:.9}}
rival.g.position.set(0,20,-6)
const sweep=throwPath({foes:[rival],blocked(a,b,r,contact){
 if(b.z> -9)return 1
 contact.normal.set(0,0,1);contact.building=rival
 return (-9-a.z)/(b.z-a.z)
}})
const path=Array.from({length:89},()=>new T.Vector3())
const start=new T.Vector3(0,20,0),speed=new T.Vector3(0,0,-660)
let forecast=sweep.project(start,speed,null,path)
assert.equal(forecast.kind,'enemy')
assert.ok(Math.abs(path[1].z+4)<.01)
rival.h=0
forecast=sweep.project(start,speed,null,path)
assert.equal(forecast.kind,'wall')
assert.equal(path[1].z,-9)
forecast=sweep.project(start,new T.Vector3(0,-19,0),null,path)
assert.equal(forecast.kind,'ground')
assert.ok(Math.abs(path[forecast.count-1].y-2.4)<1e-6)
console.log('OK — throw swept through enemy, facade and street')

// A lock is visible before the missile. Test both sides of the timing
// boundary and a mixed volley where one threat is still too early.
{
 const pending=[],events=[]
 let windowSize=1.5
 const threat=hostiles({windowSize:()=>windowSize,scene,glow:noop,shots:pending,cue:noop,burst:()=>events.push('burst'),blocked,pilotPosition:pos,deck:()=>0})
 const step=count=>{while(count--)threat.update(1/60,pos,cam,()=>events.push('hit'))}
 f.g.position.copy(pos);f.g.position.z-=72
 threat.fire(f,true)
 step(59)
 assert.equal(pending[0].g.visible,false)
 assert.equal(threat.avoid(),false)
 step(1)
 assert.equal(pending[0].g.visible,true)
 assert.equal(pending[0].t,2)
 step(29)
 assert.equal(threat.avoid(),false)
 step(1)
 assert.equal(pending[0].t,1.5)
 threat.fire(f,true)
 assert.equal(threat.avoid(),true)
 assert.deepEqual(pending.map(s=>s.evaded),[true,false])
 const before=pending[0].g.position.clone()
 step(12)
 assert.ok(pending[0].g.position.distanceTo(before)>10)
 step(50)
 assert.equal(pending.length,1)
 assert.deepEqual(events,[])
 step(119)
 assert.deepEqual(events,['hit'])
 threat.fire(f,true)
 step(120)
 threat.avoid()
 step(65)
 assert.deepEqual(events,['hit'])
 threat.fire(f,true)
 f.h=0;step(1)
 assert.equal(pending.length,0)
 const {forms}=await load('forms.js')
 f.h=6
 for(const form of forms){
 windowSize=form.dodge
 threat.fire(f,true)
 step(Math.round((3-windowSize)*60)-1)
 assert.equal(threat.avoid(),false,form.name+' early')
 step(1)
 assert.equal(threat.avoid(),true,form.name+' on time')
 threat.clear()
 }
 console.log('OK — delayed launch, 1.5-second dodge, silent flyby, independent locks and cancellation')
}

// The nearest uncovered threat owns one accelerating cadence for the salvo.
{
 const {threatPulse}=await load('threatPulse.js')
 globalThis.matchMedia=()=>({matches:false})
 const tag={style:{setProperty(){}},classList:{toggle(){},remove(){}}}
 const tones=[]
 let frame=0
 const beat=threatPulse(name=>tones.push([name,frame]),tag,tag)
 const urgent=s=>s.t<=1
 const a={t:3},b={t:3},safe={t:.7,flare:{}}
 for(;frame<180;frame++){
 a.t=b.t=(180-frame)/60
 beat(frame<30?[a]:[a,b],urgent,1/60,1)
 }
 const red=tones.filter(t=>t[0]==='breakTone')
 assert.equal(red[0][1],120)
 assert.ok(red.length>=4)
 assert.ok(red.at(-1)[1]-red.at(-2)[1]<tones.find(t=>t[1]>0&&t[0]==='trackTone')[1])
 assert.ok(tones.every(([name])=>name==='trackTone'||name==='breakTone'))
 assert.equal(new Set(tones.map(([,at])=>at)).size,tones.length)
 tones.length=0
 for(let i=0;i<90;i++)beat([safe],()=>false,1/60)
 assert.equal(tones.length,0)
 // Staggered salvo. Switching to the second lock cannot retrigger a beep.
 const alerts=[]
 let elapsed=0
 const salvo=threatPulse(name=>alerts.push({name,elapsed}),tag,tag)
 for(;elapsed<4.6;elapsed+=.01){
 const shots=[3,4.5].map(end=>({t:end-elapsed})).filter(s=>s.t>0&&s.t<=3)
 salvo(shots,urgent,.01,1)
 }
 for(let i=1;i<alerts.length;i++)assert.ok(alerts[i].elapsed-alerts[i-1].elapsed>=.16)
 for(const at of [2,3.5])assert.ok(alerts.some(a=>a.name==='breakTone'&&Math.abs(a.elapsed-at)<.011))
 delete globalThis.matchMedia
 console.log('OK — accelerating lock pulse, Dodge transition, shared cadence and intercept silence')
}

// Occluded movement must not leak through formation orders. A sound supplies
// an investigation point, then a new line of sight replaces it.
{
 const {contactPlot,navigate,breakAway}=await load('tactics.js')
 const {squadron}=await load('squadron.js')
 const {recoil}=await load('flight-damage.js')
 const V=T.Vector3,plot=contactPlot(),pilot=new V(0,40,0)
 const units=[0,4,5,3].map((type,id)=>({
 type,id,g:new T.Group(),h:5,side:1,spec:{scale:1,delay:.7},
 rig:{stage:0},velocity:new V(),screen:new V(id?-1:1,0,0),wait:0,ready:true
 }))
 units.forEach((f,i)=>f.g.position.set(i*10,40,-50))
 const hidden=()=>0,clear=()=>1
 plot.update(.13,units,pilot,clear)
 pilot.x=55
 assert.equal(plot.update(.13,units,pilot,hidden).x,0)
 plot.hear(pilot);pilot.x=83
 assert.equal(plot.update(.13,units,pilot,hidden).x,55)
 assert.equal(plot.update(.13,units,pilot,clear).x,83)
 plot.reset()
 assert.equal(plot.update(.15,units,pilot,hidden),null)
 const wing=squadron()
 units[0].rig.stage=2
 wing.update(.14,units,pilot,clear)
 assert.equal(units[0].role,'WITHDRAW')
 assert.equal(units[2].role,'COVER')
 wing.update(.14,units,pilot,hidden)
 assert.equal(wing.phase,'SEARCH')
 const target=units[0]
 const desired=new V(0,0,35)
 navigate(target,desired,(a,b)=>Math.abs(b.x)<2&&b.y<42?0:1,.2)
 assert.ok(target.nav.divert&&Math.abs(desired.x)>1)
 navigate(target,desired,clear,.3)
 assert.ok(!target.nav.divert)
 breakAway(target,new V(0,40,-100),(a,b)=>a.z===-100&&b.x>0?0:1)
 assert.equal(target.side,1)
 const force=new V(0,0,-1)
 recoil(target,force,{wing:{side:1}},3,false)
 const right=target.rig.roll
 recoil(target,force,{wing:{side:-1}},3,true)
 assert.ok(right*target.rig.roll<0&&target.knock>0&&target.velocity.z<-20)
 const pair=attackDirector()
 pair.fired(1,1,target,true)
 const follow=pair.choose(1.3,units,pilot)
 assert.ok(follow&&follow.screen.x<0)
 follow.wind=0
 pair.fired(2,1,follow,true)
 assert.equal(pair.choose(3,units,pilot),null)
 assert.ok(pair.choose(4.2,units,pilot))
 console.log('OK — lost contact, sound, escort, route clearance, missile cover, impact torque and paired attacks')
}
