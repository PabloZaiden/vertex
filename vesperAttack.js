import {pulseFront} from './encounters.js'
import * as T from 'three'

// All meshes live in the warm-up scene. The targeting ray freezes before
// discharge, while the shock front stays at the point of detonation.
export function reactorWeapon(scene,{pos,blocked,cue,hurt,avoid,reward,burst}){
 const origin=new T.Vector3(),aim=new T.Vector3(),end=new T.Vector3(),dir=new T.Vector3()
 const group=new T.Group()
 scene.add(group)
 function part(geo,color,opacity){
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({color,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false}))
 group.add(mesh)
 return mesh
 }
 const shaft=new T.CylinderGeometry(1,1,1,16,1,true).rotateX(Math.PI/2)
 const ray=part(shaft,0xff3812,.45),white=part(shaft,0xffefbc,.95)
 const rings=Array.from({length:3},()=>part(new T.TorusGeometry(1,.034,6,64),0xff9944,.8))
 const front=pulseFront()
 group.add(front)
 let source,mode,age,delay,passed,eta
 function reset(wait=0){
 source=null;mode='';group.visible=false;delay=wait;eta=age=0;passed=false
 }
 reset()
 function strike(damage){
 passed=true;eta=0
 if(blocked(origin,pos)<1)return
 if(avoid()){reward();cue('confirm')}
 else hurt(damage)
 }
 function update(dt,target,overload,busy){
 if(!target||target.disabled>0||source&&source!==target){reset(1.6);return}
 if(!source){
 delay-=dt
 const d=target.g.position.distanceTo(pos)
 if(delay>0||busy||d>235||blocked(target.g.position,pos)<1)return
 mode=overload&&d<132?'SURGE':'LANCE'
 source=target;group.visible=true
 aim.copy(pos);cue('charge')
 }
 const prev=age
 age+=dt
 const lance=mode==='LANCE',wind=lance?1.85:1.5
 const charging=age<wind,t=Math.min(1,age/wind)
 if(prev<wind)origin.copy(source.g.position)
 ray.visible=white.visible=lance
 front.visible=!lance&&!charging
 if(lance){
 if(age<wind-.72)aim.copy(pos)
 dir.subVectors(aim,origin)
 if(dir.lengthSq()<.001)dir.set(0,0,1)
 dir.normalize()
 end.copy(origin).addScaledVector(dir,260)
 const length=260*blocked(origin,end)
 end.copy(origin).addScaledVector(dir,length)
 for(const m of [ray,white]){
 m.position.copy(origin).lerp(end,.5)
 m.lookAt(end)
 const r=(charging?.09+t*.23:3.8*(1-(age-wind)/.38))*(m===ray?1:.37)
 m.scale.set(Math.max(.01,r),Math.max(.01,r),length)
 }
 eta=Math.max(0,wind-age)
 if(prev<wind&&age>=wind){
 cue('novaBlast')
 const along=dir.dot(aim.subVectors(pos,origin))
 if(along>=0&&along<=length&&origin.clone().addScaledVector(dir,along).distanceTo(pos)<5)strike(23)
 if(length<259)burst(end,true)
 }
 }else{
 const radius=Math.max(0,age-wind)*83
 front.material.uniforms.phase.value=age*5
 front.material.uniforms.strength.value=1-T.MathUtils.smoothstep(radius,124,150)
 front.position.copy(origin);front.scale.setScalar(radius)
 if(prev<wind&&age>=wind)cue('novaBlast')
 const d=origin.distanceTo(pos)
 eta=passed?0:Math.max(0,wind-age+d/83)
 if(!passed&&!charging&&radius>=d&&d<=150)strike(19)
 if(radius>150){reset(3.2);return}
 }
 rings.forEach((m,i)=>{
 m.position.copy(origin)
 if(lance){
 m.position.addScaledVector(dir,3+i*3+t*3)
 m.lookAt(end)
 }else m.rotation.set(i*Math.PI/3,age*.73,i*.45)
 m.scale.setScalar(charging?(12+i*3)*(1-.82*t):lance?4+i:Math.max(.01,front.scale.x-i*1.7))
 m.material.opacity=charging?.35+.55*t:lance?.6:.43*(1-front.scale.x/150)
 })
 if(lance&&age>=wind+.38)reset(overload?2.3:3.7)
 }
 return {reset,update,get eta(){return eta},get mode(){return mode},get source(){return source}}
}
