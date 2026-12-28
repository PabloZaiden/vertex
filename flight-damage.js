import {Vector3 as V,Quaternion} from 'three'

export function bindRig(f,lane,pivots){
 const wings=pivots.map(pin=>({
 pin,stage:0,wear:0,span:pin.userData.span||4.9,side:pin.userData.side,blade:pin.getObjectByName('blade'),
 cover:pin.getObjectByName('cowling'),heat:pin.getObjectByName('fault'),
 signal:pin.getObjectByName('charge')
 }))
 f.rig={wings,lane,pass:0,stage:0,broken:null,smoke:0,reaction:0,age:0,roll:0,pitch:0}
}

// Resolve the lever arm in hull space. A hit above the centre and one
// below it pitch in opposite directions, regardless of flight heading.
const lever=new V(),local=new V(),inverse=new Quaternion()
export function recoil(f,force,contact,damage,close){
 const m=f.rig
 if(!m)return
 inverse.copy(f.g.quaternion).invert()
 local.copy(force).applyQuaternion(inverse)
 if(contact?.point)lever.subVectors(contact.point,f.g.position).applyQuaternion(inverse).divideScalar(f.spec.scale)
 else lever.set(0,0,0)
 const side=contact?.wing?.side??Math.max(-1,Math.min(1,lever.x/2.7))
 const strength=Math.min(1,(close?1.15:Math.sqrt(damage)*.37)/Math.sqrt(f.spec.scale))
 m.age=0;m.reaction=strength
 m.roll=side*.84-local.x*.41
 m.pitch=Math.max(-.85,Math.min(.85,lever.y*.24-local.y*.39+(close?.52:.19)))
 if(close&&!f.grabbed){
 f.knock=.4
 f.velocity.copy(force).multiplyScalar(Math.min(52,24+damage*2)/Math.sqrt(f.spec.scale))
 f.velocity.y+=4
 }else if(!f.grabbed)f.velocity.addScaledVector(force,strength*6)
}

// Wrecks are purely visual. Kills, focus handoff and wave progression happen
// at the lethal hit. No wreck can target, block, or damage another actor.
export function flightDamage({scene,smoke,burst,debris,blocked,floor}){
 const falling=[],point=new V(),end=new V()
 function damage(f,force,contact){
 const m=f.rig

 const stage=f.h<=f.spec.hp*.25?2:f.h<=f.spec.hp*.625?1:0
 const across=point.set(1,0,0).applyQuaternion(f.g.quaternion).dot(force)
 const side=Math.abs(across)<.08?m.lane:across>0?-1:1
 const w=contact?.wing||m.wings.find(w=>w.side===side)||m.broken
 if(contact?.wing)w.wear+=contact.damage
 const next=Math.max(stage,w.wear>=f.spec.hp*.5?2:w.wear>=f.spec.hp*.22?1:0)
 if(next<=w.stage)return
 if(!w.stage){
 debris.shed(w.cover,f.velocity,w.side)
 w.heat.visible=true
 }
 if(next===2){
 w.signal.visible=false
 debris.shed(w.blade,f.velocity,w.side)
 }
 w.stage=next
 if(next>=m.stage){m.broken=w;m.stage=next}
 w.heat.getWorldPosition(point)
 burst(point,false,false,true)
 }
 function trail(f,dt){
 const m=f.rig
 if(!m.broken)return
 m.smoke-=dt
 if(m.smoke>0)return
 m.smoke=m.stage===2?.045:.095
 for(const w of m.wings)if(w.stage)smoke.trail(w.heat.getWorldPosition(point),w.stage===2)
 }
 function down(f,force){
 const m=f.rig
 for(const wing of m.wings){
 wing.signal.visible=false
 if(wing.blade.parent!==scene&&wing.blade.parent)debris.shed(wing.blade,f.velocity,wing.side)
 }
 if(falling.length>=4)scene.remove(falling.shift().hull)
 if(f.rotor)debris.shed(f.rotor,f.velocity,m.lane)
 scene.attach(f.hull)
 f.eye.visible=false
 const side=m.broken?.side||m.lane
 const v=f.velocity.clone().multiplyScalar(f.knock>0?.92:.65).addScaledVector(force,6)
 if(!f.knock)v.y=Math.min(-7,v.y)
 falling.push({hull:f.hull,v,side,age:0,smoke:0})
 }
 function update(dt){
 for(let i=falling.length-1;i>=0;i--){
 const w=falling[i],p=w.hull.position
 w.age+=dt;w.smoke-=dt
 w.v.y-=dt*37
 end.copy(p).addScaledVector(w.v,dt)
 const t=blocked(p,end,.4)
 p.lerp(end,t)
 w.hull.rotateZ(w.side*dt*3.6);w.hull.rotateX(dt*1.65)
 if(t<1||p.y<=floor(p,p.y+1)+.8){
 burst(p,true,false,false,'wreck')
 }else if(w.age<4){
 if(w.smoke<=0){smoke.trail(p,true);w.smoke=.052}
 if(w.age>=.32&&w.age-dt<.32)burst(p,false,false,true)
 if(w.age>=.68&&w.age-dt<.68){
 point.set(w.side*1.2,.6,0).applyQuaternion(w.hull.quaternion).add(p)
 burst(point,false,false,true)
 w.v.x+=w.side*4
 }
 continue
 }
 scene.remove(w.hull);falling.splice(i,1)
 }
 }
 return {damage,trail,down,update,clear(){for(const w of falling)scene.remove(w.hull);falling.length=0}}
}
