import * as T from 'three'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

// Load the same browser modules without creating a WebGL context.
function load(module){
 const src=readFileSync(module,'utf8').replace("'three'",JSON.stringify(import.meta.resolve('three')))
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
const h=hostiles({scene,glow:noop,shots,beep:noop,burst:noop,blocked,combinePanels:noop,pilotPosition:pos,deck:()=>.22})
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
