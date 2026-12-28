const assert=require('node:assert/strict')
const T=require('three')
const code=require('esbuild').buildSync({entryPoints:['vesperAttack.js'],platform:'node',bundle:true,write:false,external:['three']}).outputFiles[0].text
const mod={}
new Function('module','require',code)(mod,require)
for(const dt of [.011,.037,.08]){
 const pos=new T.Vector3(0,0,60),scene=new T.Scene()
 const target={g:new T.Group(),disabled:0}
 let cover=false,avoid=false,hp=100,rewards=0
 const attack=mod.exports.reactorWeapon(scene,{pos,blocked:()=>cover?.4:1,cue(){},burst(){},hurt:n=>hp-=n,avoid:()=>avoid,reward:()=>rewards++})
 function advance(seconds,overload=false){
 while(seconds>1e-8){
 const step=Math.min(dt,seconds)
 attack.update(step,target,overload,false)
 seconds-=step
 }
 }
 advance(1.3);pos.x=18;advance(.8)
 assert.equal(hp,100)
 attack.reset();advance(2)
 assert.equal(hp,77)
 attack.reset();advance(1,true);cover=true;advance(2,true)
 assert.equal(hp,77)
 attack.reset();cover=false;avoid=true;advance(3,true)
 assert.equal(rewards,1);assert.equal(hp,77)
 attack.reset();avoid=false;advance(3,true)
 assert.equal(hp,58)
 attack.reset();advance(.9);target.disabled=5;advance(2)
 assert.equal(attack.mode,'');assert.equal(hp,58)
 assert.equal(scene.children.length,1)
}
console.log('Vesper targeting, cover, damage, evasion and EMP OK')
