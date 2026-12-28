import * as T from 'three'
import {rushRange,rushRecovery} from './forms.js'
import {throwPath,throwGuide} from './throwPath.js'
const V=T.Vector3,Q=T.Quaternion,down=new V(0,-1,0)
const {clamp,smoothstep}=T.MathUtils
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
const MAX_HOLD=3.2

// Two-bone solution, with an outward elbow pole. The palm socket sits
// 0.69 model units below the elbow in the suit's neutral pose.
function armSolver(){
 const hand=new V(),axis=new V(),pole=new V(),forearm=new V(),upper=new V()
 const a=.6,b=.69
 const rot=new Q()
 return function(body,arm,elbow,socket,sign,weight){
 hand.copy(socket);body.worldToLocal(hand);hand.sub(arm.position)
 const length=clamp(hand.length(),.15,a+b-.001)
 axis.copy(hand).normalize()
 const x=(length*length+a*a-b*b)/(2*length)
 pole.set(sign*.85,-.9,.12).addScaledVector(axis,-pole.dot(axis)).normalize()
 upper.copy(axis).multiplyScalar(x).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-x*x)))
 forearm.copy(axis).multiplyScalar(length).sub(upper).normalize()
 rot.setFromUnitVectors(down,upper.normalize())
 arm.quaternion.slerp(rot,weight)
 forearm.applyQuaternion(rot.invert())
 elbow.quaternion.slerp(rot.setFromUnitVectors(down,forearm),weight)
 }
}

export function grapple({scene,pos,body,hero,helmet,arms,legs,knees,emitters,foes,blocked,hit,impact,cue,contact,launched}){
 const landing=new V()
 const physics=throwPath({blocked,foes}),guide=throwGuide(scene),solve=armSolver()
 const origin=new V(),dir=new V(),next=new V(),velocity=new V(),socket=new V()
 const poseQ=new Q(),rotation=new T.Euler()
 let target=null,state='idle',age=0,carry=0,cool=0,travel=0,accum=0,airtime=0
 let candidates=[]
 let aiming=0,rushing=false,second=null,rushCool=0,manual=false
 const aimVector=new V()
 const pulse=new T.Mesh(new T.RingGeometry(.94,1,48),new T.MeshBasicMaterial({
 color:0x6bdfff,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending
 }))
 pulse.visible=false;scene.add(pulse)
 function validSecond(){
 return second&&second.h>0&&!second.grabbed&&foes.includes(second)
 }
 let heading=0,basePitch=0,side=0,lift=0,angle=0,elevation=0,force=0
 let requested=false,quick=false,prediction=null,blend=0,twist=0
 const locked=()=>state==='reach'||state==='brace'||state==='drive'
 function cancel(){
 if(target){
 target.grabbed=false
 target.hull.rotation.set(0,0,0)
 if(target.h>0){target.stun=.28;target.wait=.95;target.velocity.set(0,0,0)}
 }
 pulse.visible=false;rushing=false;second=null;candidates=[]
 target=null;state='idle';age=0;prediction=null;guide.hide()
 }
 function start(f,speed,rush=false){
 if(rush&&rushCool>0)return false
 if(!f||target||cool>0||f.type===3||f.sentry||f.h<=0||f.grabbed)return false
 const d=f.g.position.distanceTo(pos)
 if(d>(rush?rushRange:42)||d<.5||blocked(pos,f.g.position,1)<1)return false
 rushing=rush;second=null;manual=false
 // The close-up camera may hide both throw candidates. Use the pilot's
 // view at the instant Grab starts, then check the path again at lock.
 candidates=rush?[]:foes.filter(o=>o!==f&&o.visible)
 target=f;f.knock=0;f.grabbed=true;f.wind=0;f.ready=false;f.velocity.set(0,0,0)
 state='reach';age=carry=side=lift=twist=aiming=0;requested=quick=false
 origin.copy(pos);dir.subVectors(f.g.position,pos).normalize()
 heading=angle=Math.atan2(-dir.x,-dir.z)
 basePitch=Math.asin(dir.y)
 elevation=-.36
 travel=.19+Math.min(38,d)*.005
 force=clamp(speed/75,0,1)
 if(rush){
 travel=.17+Math.min(d,rushRange)*.0027
 requested=true; rushCool=rushRecovery
 pulse.position.copy(origin);pulse.lookAt(f.g.position)
 pulse.scale.setScalar(1.5);pulse.material.opacity=.75;pulse.visible=true
 cue('charge')
 }else cue('reach')
 return true
 }
 function aim(x,y){
 if(!locked()||requested)return
 if(Math.hypot(x,y)>.12){manual=true;second=null}
 side=clamp(x,-1,1);lift=clamp(y,-1,1)
 }
 function release(){
 if(!locked()||requested)return
 requested=true;quick=carry<.16&&Math.hypot(side,lift)<.08
 }
 function direction(){
 dir.set(-Math.sin(angle),0,-Math.cos(angle))
 }
 function prepare(){
 const power=61+force*28
 velocity.copy(dir).multiplyScalar(power*Math.cos(elevation))
 velocity.y=power*Math.sin(elevation)
 }
 function update(dt){
 cool=Math.max(0,cool-dt);rushCool=Math.max(0,rushCool-dt)
 blend+=((locked()?1:0)-blend)*(1-Math.exp(-dt*(locked()?10:5)))
 if(!target)return
 const f=target,p=f.g.position
 if(f.h<=0||!foes.includes(f)){cancel();return}
 age+=dt
 const scale=f.spec.scale,ship=f.type===6
 const reach=ship?5.94:.68+.74*scale
 if(state==='reach'){
 const n=smoothstep(age,rushing?.06:0,travel)
 if(rushing){
 if(age>=.06&&age-dt<.06)cue('boost')
 pulse.material.opacity=.85*(1-n)
 pulse.scale.setScalar(age<.14?1.6-age*8:.48+5*n)
 }
 next.copy(p).addScaledVector(dir,rushing?-Math.min(origin.distanceTo(p),3.4):-reach)
 next.lerpVectors(origin,next,n)
 if(blocked(pos,next,1)<1){cancel();return}
 pos.copy(next)
 if(age<travel)return
 if(rushing){
 // A single collision leaves the target in reach of a separate Grab.
 cancel();contact(f,true);hit(f,f.module?10:3,true,true)
 return
 }
 pulse.visible=false;state='brace';age=0;contact(f,false)
 }
 if(state==='brace'||state==='drive'){
 carry+=dt
 if(!requested&&carry>=MAX_HOLD)release()
 // A deliberate release commits the last visible prediction. Hold the
 // contact point through the arm extension instead of drifting to a new arc.
 // Holding without steering assists a throw at a second visible rival.
 // Manual input takes priority for the rest of this grab.
 if(!requested&&!manual&&carry>=.48&&!validSecond()){
 let range=rushRange
 for(const other of candidates){
 if(other.h<=0||other.grabbed||!foes.includes(other))continue
 const distance=p.distanceTo(other.g.position)
 if(distance<range&&blocked(p,other.g.position,.68)===1){range=distance;second=other}
 }
 if(validSecond())cue('mark',2)
 }
 const committed=!validSecond()&&requested&&!quick&&prediction&&carry>.15
 if(!committed)force=Math.min(1,force+dt*.87)
 const targetAngle=heading-side*1.48
 if(!committed)angle+=wrap(targetAngle-angle)*(1-Math.exp(-dt*15))
 if(!committed)elevation+=((quick?-1.1:-.36+lift*.94)-elevation)*(1-Math.exp(-dt*17))
 if(validSecond()){
 aimVector.subVectors(second.g.position,pos)
 angle+=wrap(Math.atan2(-aimVector.x,-aimVector.z)-angle)*(1-Math.exp(-dt*24))
 elevation=Math.atan2(aimVector.y,Math.hypot(aimVector.x,aimVector.z))
 }
 twist+=(side-twist)*(1-Math.exp(-dt*10))
 direction()
 // Move the pair only while both sweeps clear the scenery.
 const thrust=16*Math.exp(-carry*6)
 next.copy(pos).addScaledVector(dir,dt*thrust)
 if(!committed&&blocked(pos,next,1.3)===1&&blocked(next,p,.7)===1)pos.copy(next)
 const brace=smoothstep(carry,0,.16)
 const drive=state==='drive'?smoothstep(age,0,.14):0
 next.copy(pos).addScaledVector(dir,reach-.19*brace+.22*drive)
 next.y+=.26-.57*scale+.04*Math.sin(carry*5)+.16*drive
 next.lerpVectors(p,next,brace)
 if(blocked(pos,next,.75)<1||blocked(p,next,.75)<1){
 cancel();return
 }
 if(!committed)p.copy(next)
 poseQ.setFromEuler(rotation.set(0,angle,.075*Math.sin(carry*7),'YXZ'))
 f.g.quaternion.slerp(poseQ,1-Math.exp(-dt*24))
 f.hull.rotation.set(0,0,0);f.hull.position.y=0
 if(!ship)for(let i=0;i<2;i++){
 const s=i?1:-1
 f.wings[i].rotation.set(.58+.21*Math.cos(carry*6+s),0,s*(.41+.21*drive))
 f.legs[i].rotation.set(.45+s*.37*Math.sin(carry*6),0,s*.18)
 }
 prepare()
 if(state==='brace'&&requested&&carry>.15){state='drive';age=0}
 if(state==='drive'&&age>=.14){
 state='flight';age=airtime=accum=0;guide.hide();prediction=null
 if(validSecond()){
 velocity.subVectors(second.g.position,p).setLength(128)
 angle=Math.atan2(-velocity.x,-velocity.z)
 }
 launched(angle,elevation)
 }else{
 prediction=physics.project(p,velocity,f,guide.points,validSecond()?second.g.position:null)
 landing.copy(guide.points[prediction.count-1])
 aiming=smoothstep(carry,.29,.82)
 }
 return
 }
 accum+=dt
 while(accum>=physics.step){
 accum-=physics.step;airtime+=physics.step
 // Keep the throw on the marked moving rival. The ordinary sweep
 // still resolves the first obstacle, ground or intervening enemy.
 const result=physics.advance(p,velocity,f,validSecond()?second.g.position:null)
 f.hull.rotation.x+=physics.step*7
 f.hull.rotation.z+=physics.step*(side<0?-3:3)
 if(result){
 const direct=result.enemy
 impact(p,result.building,result.kind,result.normal)
 const splash=foes.filter(o=>o!==f&&o.h>0&&(o===direct||o.g.position.distanceTo(p)<12&&blocked(p,o.g.position)===1))
 const direction=velocity.clone().normalize()
 hit(f,20,true,false,{direction})
 for(const o of splash)hit(o,o===direct?16:8,true,false,{direction:o===direct?direction:o.g.position.clone().sub(p).normalize()})
 cancel();cool=1.9;return
 }
 if(airtime>=4.4){cancel();cool=.65;return}
 }
 }
 function pose(){
 if(!target||state==='flight'&&age>.26)return
 const n=state==='reach'?smoothstep(age,0,travel):1
 const grip=rushing||state==='flight'?0:smoothstep(n,.52,1)
 const follow=state==='flight'?1-smoothstep(age,0,.26):1
 const push=state==='flight'?1:state==='drive'?smoothstep(age,0,.14):0
 const lean=Math.sin(n*Math.PI)
 hero.rotation.y=angle
 body.position.y=0
 body.rotation.set(-.19-.85*lean+.32*grip-.46*push,-.13*grip+.37*push,-.12*twist,'YXZ')
 body.quaternion.slerp(poseQ.identity(),1-follow)
 helmet.rotation.set(.71*lean-.1*grip,-body.rotation.y,0)
 for(let i=0;i<2;i++){
 const s=i?1:-1
 legs[i].rotation.set((i?.44:-.55)*follow-.31*push*follow,0,s*.19)
 knees[i].rotation.x=-.27-(i?.63:.15)*follow
 arms[i].rotation.set(.12+follow*(1.85*n-.22*lean+.34*push),0,s*(.18+lean*.34))
 emitters[i].elbow.rotation.x=.25*follow
 if(!grip)continue
 const ship=target.type===6
 socket.set(s*(ship?.32:.48),ship?.16:.57,ship?3.36:.74)
 target.hull.localToWorld(socket)
 solve(body,arms[i],emitters[i].elbow,socket,s,grip)
 }
 }
 return {update,start,aim,release,pose,cancel,
 reset(){cancel();blend=cool=rushCool=aiming=0},
 draw(cam,time){if(prediction&&!requested)guide.draw(cam,time,prediction);else guide.hide()},
 get active(){return locked()},
 get busy(){return !!target},
 get ready(){return !target&&cool<=0},
 get rushCooldown(){return rushCool},
 get rushReady(){return !target&&cool<=0&&rushCool<=0},
 get throwTarget(){return validSecond()?second:null},
 get rushing(){return rushing&&locked()},
 get subject(){return target},
 get landing(){return landing},
 get aimView(){return aiming},
 get wide(){return target?.type===6},
 get info(){return prediction},
 get phase(){return state},
 get yaw(){return angle},
 get pitch(){return state==='reach'?basePitch:elevation},
 get turn(){return twist},
 get charge(){return force},
 get remaining(){return Math.max(0,MAX_HOLD-carry)},
 get camera(){return blend},
 get reaching(){return state==='reach'}
 }
}
