import {streak} from './streak.js'
import * as T from 'three'
const V=T.Vector3
const defaultWindow=1.5
const flightTime=2
// Procedural game assets shared by all hostile flights.
export function hostiles({reflectHit,pilotPosition,deck,scene,glow,shots,cue,burst,blocked,windowSize=()=>defaultWindow}){
 const prefab=streak(glow,true)
 const ribbon=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 v;void main(){float t=v.y;float w=1.-abs(v.x*2.-1.);
 vec3 c=mix(vec3(.47,.43,.41),vec3(1.,.32,.035),smoothstep(.28,.86,t));
 c+=vec3(.54,.6,.53)*pow(w,4.)*t;
 gl_FragColor=vec4(c,sqrt(t)*w*.97);}`})
 const pool=Array.from({length:3},()=>{
 const g=new T.Group(),model=prefab.clone(),tail=new T.Mesh(new T.PlaneGeometry(1,1,1,19),ribbon)
 tail.frustumCulled=false;g.add(model)
 scene.add(tail);tail.visible=false
 return {g,tail,plume:model.getObjectByName('plume'),beacon:glow(g,0,0,-.76,1.4,0xff6326),history:Array.from({length:20},()=>new V())}
 })
 const danger=new T.Group();danger.visible=false;scene.add(danger)
 const warning=new T.MeshBasicMaterial({color:0xff561e,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide})
 const disk=new T.Mesh(new T.RingGeometry(5.84,6,64),warning)
 const timer=new T.Mesh(new T.RingGeometry(5.43,5.69,64),warning)
 danger.rotation.x=-Math.PI/2;danger.add(disk,timer)
 for(let i=0;i<16;i++){
 const angle=i*Math.PI/8
 const tick=new T.Mesh(new T.PlaneGeometry(.12,i%4?.31:1.32),warning)
 tick.rotation.z=angle;tick.position.set(-Math.sin(angle)*5.07,Math.cos(angle)*5.07,0)
 danger.add(tick)
 }
 function launch(s){
 const f=s.source
 const start=s.start.copy(f.g.position)
 if(f.rig){
 const arm=f.wings[f.rig.lane>0?1:0]
 const port=f.muzzles?.[f.rig.lane>0?1:0].getWorldPosition(new V())??arm.localToWorld(new V(0,-2,.45))
 if(blocked(start,port)===1)start.copy(port)
 }
 s.g.position.copy(start);s.g.quaternion.copy(f.g.quaternion)
 s.g.scale.setScalar(1)
 s.g.visible=s.tail.visible=s.airborne=true
 s.history.forEach(v=>v.copy(start))
 f.locking=null
 f.recoil=.22
 if(f.rig)f.rig.pass=f.type===4?1.26:.92
 cue('launch')
 }
 function fire(f,swarm=false){
 if(f.disabled>0||shots.length>=(swarm?3:1))return false
 const s=pool.find(item=>!shots.includes(item))
 if(!s)return false
 const start=f.g.position.clone()
 s.zone=null
 if(!swarm&&(f.type===6||f.type===2)){
 const floor=deck(pilotPosition,pilotPosition.y)
 if(pilotPosition.y-floor<9){
 s.zone=pilotPosition.clone().setY(floor+.17)
 danger.position.copy(s.zone);danger.visible=true
 }
 }
 const sign=f.side||1
 const bend=new V(sign*6,6+f.id%3,sign*2).applyQuaternion(f.g.quaternion)
 Object.assign(s,{flare:null,source:f,returning:false,victim:null,start,bend,damage:f.spec.damage,t:3,life:flightTime,airborne:false,evaded:false,flyby:false,warned:false})
 s.g.position.copy(start);s.g.quaternion.copy(f.g.quaternion)
 s.g.visible=s.tail.visible=false;scene.add(s.g)
 f.locking=s
 shots.push(s)
 return true
 }
 function drop(s){
 if(s.source.locking===s)s.source.locking=null
 danger.visible=false;scene.remove(s.g);s.tail.visible=false;shots.splice(shots.indexOf(s),1)
 }
 function returnShot(victim){
 const s=shots[0]
 if(!s.airborne)launch(s)
 s.returning=true;s.evaded=true;s.victim=victim
 s.start=s.g.position.clone()
 s.bend.set(0,2,0);s.life=s.t=.46
 }
 function disrupt(range=Infinity){
 for(const s of [...shots]){
 if(s.evaded||s.returning||s.g.position.distanceTo(pilotPosition)>range&&(!s.airborne||s.source.g.position.distanceTo(pilotPosition)>range))continue
 if(!s.airborne){drop(s);continue}
 s.evaded=true;s.zone=s.flare=null;s.t=.75
 s.escape=new V(0,0,155).applyQuaternion(s.g.quaternion)
 if(s.source.locking===s)s.source.locking=null
 }
 danger.visible=false
 }
 function avoid(side=1,velocity=new V()){
 const dodgeWindow=windowSize()
 let escaped=false
 for(const s of shots){
 if(s.evaded||s.t>dodgeWindow||s.t<=0)continue
 if(!s.airborne)launch(s)
 // Freeze a point just past the old course. After the break the visual
 // travels in a straight line, even if the pilot changes direction.
 const delta=pilotPosition.clone().sub(s.g.position)
 const lateral=new V(-delta.z,0,delta.x).normalize()
 if(!lateral.lengthSq())lateral.set(1,0,0)
 delta.addScaledVector(lateral,side*2.8)
 // Put the flyby inside the slowed roll. Preserve the pilot's velocity
 // at release so a fast Jet doesn't outrun the entire close-up.
 const passTime=T.MathUtils.clamp(s.t*.4,.095,.225)
 s.escape=delta.multiplyScalar(1/passTime).add(velocity)
 s.t=passTime+.42;s.flyby=true
 s.evaded=escaped=true
 s.flare=null
 danger.visible=false
 }
 return escaped
 }
 function update(dt,pos,cam,hurt){
 const dodgeWindow=windowSize()
 const right=new V().setFromMatrixColumn(cam.matrixWorld,0)
 for(const s of [...shots]){
 s.t-=dt
 // The opening second is a lock only. Follow the source until release.
 if(!s.airborne){
 if(s.source.h<=0||s.source.grabbed){drop(s);continue}
 if(s.t>flightTime+1e-8){s.g.position.copy(s.source.g.position);continue}
 s.t=Math.min(flightTime,s.t)
 launch(s)
 }
 if(!s.evaded&&!s.warned&&s.t<=dodgeWindow+1e-8){
 s.warned=true
 s.t=Math.min(s.t,dodgeWindow)

 }
 const prev=s.g.position.clone()
 if(s.flare&&!s.evaded){
 if(!s.flare.started)s.flare.begin()
 s.flare.elapsed+=dt
 if(s.flare.elapsed>=s.flare.duration&&s.t>0){
 burst(prev);drop(s);cue('confirm');continue
 }
 }
 const u=Math.min(1,1-s.t/s.life)
 const n=s.returning?u:u*(.38+.62*u)
 const arc=s.returning?n:u
 if(s.zone){
 warning.opacity=.68+.29*Math.sin(n*n*47)
 timer.scale.setScalar(1-n)
 }
 const point=s.returning?s.start.clone().lerp(s.victim?.g.position||s.source.g.position,n).addScaledVector(s.bend,Math.sin(Math.PI*arc)):s.evaded?prev.clone().addScaledVector(s.escape,dt):s.start.clone().lerp(s.zone||pos,n).addScaledVector(s.bend,Math.sin(Math.PI*arc))
 const limit=blocked(prev,point)
 if(limit<1){if(!s.evaded)burst(prev.lerp(point,limit));drop(s);continue}
 if(point.distanceToSquared(prev)>.000001)s.g.lookAt(point)
 s.g.position.copy(point)
 if(s.t<=0){
 if(s.returning&&s.victim?.h>0)reflectHit(s.victim)
 else if(s.zone&&!s.evaded){
 burst(point,true)
 if(point.distanceTo(pos)<6.35)hurt(s.damage)
 }else if(!s.evaded)hurt(s.damage)
 drop(s);continue
 }
 const fade=s.evaded?T.MathUtils.smoothstep(s.t,0,.19):1
 // Keep the hot exhaust visible at range without inflating the hull up close.
 const distance=point.distanceTo(cam.position)
 const range=T.MathUtils.smoothstep(distance,6,90)
 s.g.scale.setScalar(fade*(1+.38*range)*T.MathUtils.smoothstep(distance,.35,2.5))
 s.plume.scale.z=1.23+.16*Math.sin(83*s.t)
 s.plume.position.z=.58*(s.plume.scale.z-1)
 s.beacon?.scale.setScalar(1.55+Math.min(distance,160)*.083)

 const attr=s.tail.geometry.attributes.position
 const path=s.history
 for(let i=path.length-1;i>0;i--)path[i].lerp(path[i-1],1-Math.exp(-dt*50))
 path[0].copy(point)
 for(let i=0;i<path.length;i++){
 const v=path[i],w=fade*(.098+.016*i)*(1+2*range)
 for(const sign of [-1,1])attr.setXYZ(i*2+(sign+1)/2,v.x+sign*w*right.x,v.y+sign*w*right.y,v.z+sign*w*right.z)
 }
 attr.needsUpdate=true
 }
 }
 return {model:pool[0].g,models:pool.map(s=>s.g),fire,returnShot,avoid,disrupt,update,clear(){for(const s of [...shots])drop(s)}}
}
