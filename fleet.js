import {prepareFleetDetail,bindFleetDetail} from './fleetDetail.js'
import {navigate} from './tactics.js'
import {steerRig,animateRig} from './enemy-rigs.js'
import {bindRig} from './flight-damage.js'
import {steerManta,animateManta} from './manta.js'
import * as T from 'three'
const V=T.Vector3
// The first patrol is in view at takeoff. Later flights enter over the skyline.
const routes=[[0,0,81,57,24,0],[4,44,96,12,38,1],[5,-44,103,-22,43,2]]
export const types=[
 {name:'REAPER',hp:6,range:36,pace:27,scale:.86,delay:1,damage:10},
 {name:'SENTINEL',hp:9,range:68,pace:18,scale:1.06,delay:1.55,damage:19},
 {name:'BASTION',hp:15,range:52,pace:13,scale:1.36,delay:1.3,damage:9},
 {name:'ECLIPSE',hp:38,range:60,pace:20,scale:2.18,delay:1.25,damage:12},
 {name:'MANTA',hp:8,range:49,pace:35,scale:1.04,delay:.73,damage:12},
 {name:'WASP',hp:5,range:34,pace:41,scale:.84,delay:.61,damage:9},
 {name:'KITE',hp:13,range:46,pace:21,scale:1.62,delay:1.36,damage:16},
 {name:'HOUND',hp:8,range:5,pace:18,scale:1.12,delay:1.05,damage:15}
]
export function buildFleet({hardware,warmModels,raid,scene,shell,plate,part,group,glow,combinePanels,metal,steel,white,red,gem,ring}){
// Grow a swept crown on the two command variants before warming the pool.
 function crown(hull,warden){
 const shell=new T.MeshStandardMaterial({color:warden?0x285562:0x91bed2,metalness:.37,roughness:.36})
 const vein=new T.MeshBasicMaterial({color:warden?0x52fbff:0xff6645})
 vein.color.multiplyScalar(3)
 const count=warden?5:3
 for(const side of [-1,1])for(let i=0;i<count;i++){
 const a=i/(count-1)
 const arch=new T.CatmullRomCurve3([
 new V(.24*side,.24,-.28),new V(side*(.72+a),.85-a*.4,-.75),
 new V(side*(1.14+1.32*a),1.23-a,-1.52),
 new V(side*(warden?.68+2.5*a:1.32+2*a),(warden?2.24:1.38)-a*1.82,-2.16-a)])
 const thorn=new T.TubeGeometry(arch,16,.19,8)
 const attr=thorn.attributes.position,v=new V()
 for(let j=0;j<=16;j++){
 const center=arch.getPointAt(j/16)
 for(let k=0;k<=8;k++){
 const idx=j*9+k
 v.fromBufferAttribute(attr,idx).sub(center).multiplyScalar(1.22-j*.075).add(center)
 attr.setXYZ(idx,v.x,v.y,v.z)
 }
 }
 thorn.computeVertexNormals()
 hull.add(new T.Mesh(thorn,shell))
 const ridge=new T.Mesh(new T.TubeGeometry(arch,16,.041,5),vein)
 ridge.position.y=.102;hull.add(ridge)
 }
 }
 // Twin ducted lift fans and a low, articulated four-legged chassis.
function chassis(hull,crawler){
 const dark=0x151c24,alloy=0x556778,paint=crawler?0xa54521:0xbd8648
 const length=crawler?3.9:6.2
 plate(hull,alloy,0,0,0,2.3,1.5,length,.71)
 plate(hull,dark,0,.52,.36,1.72,.92,length*.75,.62)
 plate(hull,dark,0,.1,length*.49,1.64,.7,.45,.69)
 part(hull,red,0,.17,length*.49+.24,1.1,.12,.07)
 const eye=glow(hull,0,.17,length*.49+.35,2,0xff5720);eye.name='eye'
 for(const s of [-1,1]){
 // Protective brow, split cheek cowl and stacked optical rangefinders.
 const nose=length*.49
 shell(hull,s,alloy,[[.04,.81],[.51,1.03],[1.21,.58],[1.1,-.05],[.74,.27],[.16,.38]],nose-.43,.61,.042)
 shell(hull,s,paint,[[.26,.67],[.62,.84],[1.19,.51],[1.08,.32],[.51,.51]],nose+.2,.065,.013)
 shell(hull,s,dark,[[.11,-.034],[.89,.11],[.77,-.52],[.41,-.61],[.18,-.39]],nose-.1,.43,.025)
 for(let j=0;j<4;j++)part(hull,steel,s*(.32+j*.111),-.22,nose+.351,.055,.247,.058).rotation.z=s*.31
 for(const [diam,z,c] of [[.33,.24,steel],[.22,.28,dark],[.15,.31,red]])part(hull,c,s*.78,.19,nose+z,diam,diam,.13,ring)
 const arm=group(hull);arm.name='wing'+s
 const leg=group(hull);leg.name='leg'+s
 for(let j=0;j<6;j++)part(hull,metal,s*.93,.66,-1.32+j*.25,.3,.27,.13).rotation.z=-s*.61
 part(hull,paint,s*1.07,.12,.37,.29,.8,2.64)
 if(crawler){
 for(const [bone,q] of [[leg,-1],[arm,1]]){
 bone.position.set(s*.92,.23,q*1.22)
 plate(bone,paint,s*.52,.05,q*.18,1.38,.62,.81,.82).rotation.z=s*.34
 part(bone,dark,s*1.15,.18,q*.31,.86,.86,.84,gem)
 plate(bone,alloy,s*1.41,-.76,q*.47,.55,2.08,.58,.6).rotation.z=s*.31
 // Twin hydraulic links and nested shin guards on each leg.
 for(const sign of [-1,1]){
 part(bone,steel,s*1.39,-.62,q*.49+sign*.31,.098,1.26,.098).rotation.z=s*.36
 part(bone,dark,s*1.48,-.94,q*.57+sign*.31,.154,.72,.151).rotation.z=s*.36
 }
 shell(bone,s,paint,[[1.16,-.45],[1.72,-.47],[1.97,-.96],[1.76,-1.52],[1.36,-1.08]],q*.46+.23,.17,.034)
 for(let j=0;j<3;j++)part(bone,dark,s*(1.48+j*.055),-.67-j*.133,q*.46+.44,.37,.053,.043).rotation.z=-s*.12
 for(const [r,c,z] of [[.78,alloy,.43],[.61,dark,.48],[.39,paint,.52],[.19,steel,.55]]){
 part(bone,c,s*1.15,.18,q*.31+z,r,r,.156,ring)
 }
 for(const dx of [-.22,.22])plate(bone,steel,s*1.71+dx,-1.79,q*.58+.43,.25,.28,.68,.61)
 part(bone,metal,s*1.71,-1.8,q*.58,.7,.32,.94)
 part(bone,red,s*1.69,-1.44,q*.79,.37,.1,.21)
 combinePanels(bone)
 }
 }else{
 part(hull,alloy,s*2,.08,0,3.8,.46,1.44).rotation.z=s*.1
 arm.position.set(s*3.91,.28,0)
 for(const [r,c,y] of [[2.14,dark,0],[2.16,paint,.17],[1.96,steel,-.21]]){
 part(arm,c,0,y,0,1,1,1,new T.TorusGeometry(r,.15,8,36)).rotation.x=Math.PI/2
 }
 for(let j=0;j<10;j++){
 const a=Math.PI*j*.2
 part(arm,metal,2.1*Math.sin(a),.1,2.1*Math.cos(a),.278,.61,.42).rotation.y=a
 }
 for(const z of [-1,1]){
 part(hull,dark,s*2,.14,z*1.01,2.42,.184,.24).rotation.y=-s*z*.43
 part(hull,alloy,s*2,.19,z*1.01,2.2,.094,.218).rotation.y=-s*z*.43
 }
 leg.position.copy(arm.position)
 for(let n=0;n<8;n++)part(leg,alloy,0,0,0,.14,.067,3.97).rotation.y=n*Math.PI/8
 part(leg,metal,0,0,0,.73,.62,.73,gem)
 combinePanels(leg);combinePanels(arm)
 part(hull,paint,s*.99,.77,-2.55,.29,1.88,1.24).rotation.z=-s*.37
 plate(hull,dark,s*1.5,-.48,.67,.76,.78,2.84)
 for(let n=-1;n<=1;n++)part(hull,red,s*1.5+n*.19,-.46,2.11,.118,.12,.1)
 glow(hull,s*.8,0,-3.17,1.9,0x6ebaff)
 }
 }
}
 const templates=types.map(({scale},type)=>{
 const root=group(),hull=group(root)
 hull.name='hull';hull.scale.setScalar(scale)
 if(type>=6)chassis(hull,type===7)
 else if(type===2){
 const dark=0x101422,trim=0xe38230,armor=0x414354
 const blade=new T.ConeGeometry(.5,1,5)
 part(hull,dark,0,.48,0,2.05,2.45,1.27,gem)
 part(hull,armor,0,-.57,0,1.33,.62,1)
 part(hull,metal,0,1.86,0,.9,1.1,.99,gem)
 plate(hull,armor,0,2.07,0,1.02,.87,1.04,.74)
 part(hull,dark,0,1.88,.39,.82,.4,.34)
 part(hull,red,0,1.91,.57,.55,.087,.12)
 const eye=glow(hull,0,1.88,.67,1.8,0xff3714);eye.name='eye'
 part(hull,trim,0,.71,.55,.48,.48,.24).rotation.z=.785
 part(hull,red,0,.71,.69,.26,.26,.16).rotation.z=.785
 for(let j=0;j<4;j++)part(hull,j===2?trim:steel,0,.19-j*.157,.46,.94-j*.065,.105,.15)
 for(const side of [-1,1]){
 shell(hull,side,armor,[[.04,1.21],[.83,1.53],[1.27,1.19],[.92,.61],[.29,.39],[.04,.81]],.19,.5,.047)
 shell(hull,side,steel,[[.12,1.26],[.86,1.54],[1.21,1.22],[.81,1.09],[.24,1.02]],.65,.095,.022)
 shell(hull,side,armor,[[.04,2.49],[.34,2.36],[.51,2.12],[.15,1.99],[.04,2.04]],.26,.29,.023)
 shell(hull,side,steel,[[.42,1.93],[.49,2.04],[.37,1.54],[.14,1.44],[.08,1.75]],.27,.23,.024)
 for(let k=0;k<4;k++)part(hull,metal,side*(.36+.126*k),.75+.044*k,.715,.071,.19,.083).rotation.z=-side*.38
 for(let k=0;k<3;k++)shell(hull,side,armor,[[.28,.39-.24*k],[.91,.62-.24*k],[.73,.28-.24*k],[.33,.12-.24*k]],.14,.37,.023)
 for(let k=0;k<3;k++){
 part(hull,steel,side*(.34+k*.12),1.23+k*.04,.824,.091,.126,.078).rotation.z=-side*.42
 part(hull,k===0?red:metal,side*(.14+k*.095),1.77,.654,.054,.128,.097).rotation.z=-side*.36
 }
 part(hull,trim,side*.72,.92,.724,.65,.12,.09).rotation.z=side*.33
 part(hull,metal,side*.88,.71,-.51,.68,1.85,.83).rotation.z=-side*.26
 glow(hull,side*.69,-.16,-.62,1.43,0xff5016)
 part(hull,trim,side*.42,2.35,-.05,.33,1.03,.46,blade).rotation.z=-side*.46
 const leg=group(hull);leg.name='leg'+side;leg.position.set(.43*side,-.67,0)
 part(leg,dark,0,-.61,0,.72,1.23,.74,gem)
 part(leg,armor,side*.13,-.46,.11,.53,.82,.69).rotation.z=-side*.18
 part(leg,trim,0,-1.05,.25,.48,.44,.42)
 part(leg,steel,0,-1.54,-.18,.54,1.13,.63).rotation.x=.29
 part(leg,dark,0,-2.12,-.27,.57,.34,.92)
 part(leg,red,0,-2.28,-.36,.31,.14,.37)
 glow(leg,0,-2.39,-.41,1.33,0xff562e)
 const arm=group(hull);arm.name='wing'+side;arm.position.set(side*1.18,1.03,0)
 plate(arm,armor,side*.1,.04,0,1.31,1.26,1.05,.84).rotation.z=-side*.29
 shell(arm,side,armor,[[-.31,.29],[.26,.87],[.64,.27],[.81,-.32],[.38,-.51],[-.21,-.24]],.19,.26,.055)
 part(arm,metal,side*.22,-.081,.47,.51,.51,.23,ring)
 part(arm,steel,side*.22,-.081,.478,.32,.32,.09,gem)
 for(let k=0;k<3;k++)part(arm,metal,side*.19,-1.15-k*.21,.629,.52,.081,.094).rotation.x=-.29
 part(arm,trim,side*.24,.29,.07,.87,.18,1.11).rotation.z=-side*.32
 part(arm,dark,0,-.78,0,.6,1.2,.59,gem)
 part(arm,steel,0,-1.41,.22,1,1.19,.78).rotation.x=-.34
 part(arm,trim,0,-1.48,.655,.23,.77,.12).rotation.x=-.34
 part(arm,dark,0,-2.02,.53,.63,.54,.56)
 part(arm,dark,side*.31,-1.72,.05,.6,1.85,.77)
 part(arm,red,side*.31,-2.65,.05,.43,.19,.5)
 combinePanels(leg)
 combinePanels(arm)
 }
 }
 combinePanels(hull)
 prepareFleetDetail(hull)
 hardware.install(hull,type)
 if(raid&&type===3){
 const id=new URLSearchParams(location.search).get('sector')
 if(id==='ice'||id==='storm')crown(hull,id==='storm')
 }
 root.removeFromParent();warmModels.push(root)
 return root
 })
 // The raid has a known roster. Keep the actual draw objects so their
 // WebGPU bindings survive sortie changes. A wreck owns its parts until
 // the falling hull and all detached pieces have left the scene.
 const reserve=raid?templates.map((template,type)=>
 Array.from({length:[1,1,0,1,6,6,0,0][type]},()=>{
 const g=template.clone(),pose=[]
 g.traverse(o=>pose.push({o,parent:o.parent,p:o.position.clone(),q:o.quaternion.clone(),s:o.scale.clone(),visible:o.visible}))
 warmModels.push(g)
 return {g,pose}
 })):null
 function acquire(type){
 if(!reserve)return templates[type].clone()
 const slot=reserve[type].find(({pose})=>pose.every(({o})=>o.parent!==scene))
 // Never create an unprepared draw if a sortie finds every berth occupied.
 if(!slot)return null
 for(const {o,parent,p,q,s,visible} of slot.pose){
 if(parent&&o.parent!==parent)parent.add(o)
 o.position.copy(p);o.quaternion.copy(q);o.scale.copy(s);o.visible=visible
 }
 return slot.g
 }
 return (wave,formation=routes)=>{
 const slots=types.map(()=>0)
 return formation.map(([type,x,y,z,length,id])=>{
 const g=acquire(type),base=types[type]
 if(!g)return null
 const level=Math.min(12,wave-1)
 const spec={...base,pace:base.pace+level*.95,damage:base.damage+Math.floor(level*.66),delay:base.delay*(1-level*.023)}
 scene.add(g)
 const mark=document.createElement('div')
 mark.className='contact';mark.hidden=true;document.getElementById('contacts').append(mark)
 const vanes=[]
 g.traverse(node=>{if(node.name==='vane')vanes.push(node)})
 const f={vanes,g,type,id,wave,spec,h:spec.hp,home:new V(x,y,z),length,mark,
 hull:g.getObjectByName('hull'),rotor:g.getObjectByName('rotor'),eye:g.getObjectByName('eye'),
 legs:[g.getObjectByName('leg-1'),g.getObjectByName('leg1')],
 wings:[g.getObjectByName('wing-1'),g.getObjectByName('wing1')],
 breakTime:0,slip:0,side:id%2?1:-1,wind:0,wait:.62+id%3*.34,stun:0,active:false,aim:new V(),velocity:new V(),screen:new V()}
 const pivots=type===4?vanes:f.hull.children.filter(node=>node.name==='pivot')
 if(pivots.length){
 bindRig(f,slots[type]++%2?1:-1,pivots)
 f.rig.jets=hullJets(f.hull)
 hardware.bind(f)
 }
 bindFleetDetail(f)
 g.position.copy(route(f,0))
 return f
 }).filter(Boolean)
 }
}
function route(f,t){
 const p=f.home.clone(),phase=t*.24+f.id*1.75
 p.z+=Math.sin(phase)*f.length
 p.y+=Math.sin(phase*1.46)*3
 return p
}
function hullJets(hull){
 return hull.children.filter(node=>node.name==='exhaust').map(pod=>pod.getObjectByName('plume'))
}
export function flyEnemy(f,dt,time,pos,blocked,shoot,pursuit=56){
 const p=f.g.position,dist=p.distanceTo(pos),spec=f.spec
 const clear=blocked(p,pos)===1
 f.active=dist<148
 const chasing=f.active&&clear
 const direction=pos.clone().sub(p).normalize()
 const side=new V(direction.z,0,-direction.x).normalize()
 f.stun=Math.max(0,f.stun-dt)
 f.breakTime-=dt;f.slip-=dt
 const phase=time*(f.type===5?1.92:1.13)+f.id*1.74
 const fast=f.type===4||f.type===5
 const desired=direction.clone().multiplyScalar(dist>110?Math.min(56,53+f.wave*3):spec.pace)
 if(chasing){
 const distanceGoal=f.enraged?40:spec.range
 const closing=T.MathUtils.clamp((dist-distanceGoal)*1.95,-spec.pace*.72,spec.pace)
 desired.copy(direction).multiplyScalar(closing)
 // Crossing passes, circling escorts, and brief retreats between attacks.
 if(f.type===4&&f.rig){
 steerManta(f,phase,dist,desired,direction,side)
 }else if(f.rig){
 steerRig(f,desired,side,direction,phase,dist)
 }else{
 desired.addScaledVector(side,f.side*(f.type===2?7:13)+Math.sin(phase)*6)
 desired.y+=Math.cos(phase)*(f.type===1?11:5)
 }
 if(f.type!==4&&f.wind>0)desired.multiplyScalar(.78)
 if(!f.rig&&f.breakTime>0){
 desired.addScaledVector(side,f.side*30)
 desired.y+=f.side*21
 }
 if(f.rig&&f.type!==4&&f.rig.stage)desired.multiplyScalar(f.rig.stage===2?.55:.84)
 // Ease out of close passes, leaving room to catch them with turbo.
 const retreat=1-T.MathUtils.smoothstep(dist,10,26)
 desired.addScaledVector(direction,-retreat*14)
 }else if(!clear){
 desired.y=pos.y>p.y||p.y<178?31:4
 }
 if(f.sentry){
 desired.set(0,0,T.MathUtils.clamp(pos.z-p.z,-7,7))
 if(Math.abs(pos.z-p.z)<10)desired.z=0
 }
 if(f.type===6&&chasing){
 desired.addScaledVector(side,17*Math.cos(phase*.47))
 desired.y+=(pos.y+13-p.y)*.42
 }
 if(f.type===7){
 desired.copy(direction).multiplyScalar(T.MathUtils.clamp((dist-6)*2,-4,15))
 desired.y=0
 if(f.wind>0)desired.set(0,0,0)
 if(f.pounce>0){
 f.pounce-=dt
 desired.copy(f.aim).sub(p).multiplyScalar(11).clampLength(0,46);desired.y=0
 if(dist<4.6&&clear){f.pounce=0;f.contact=true}
 }
 }
 if(f.practice){
 desired.copy(f.home).sub(p)
 desired.x+=4*Math.sin(time*.81);desired.y+=1.3*Math.sin(time*1.6)
 desired.multiplyScalar(2).clampLength(0,21)
 f.wait=2
 }
 if(f.order&&f.breakTime<=0&&!f.locking&&!(f.rig?.pass>0)){
 const blend=f.role==='COVER'?.86:f.type===4?.72:.64
 desired.lerp(f.order,blend)
 if(f.rig?.stage)desired.multiplyScalar(f.rig.stage===2?.64:.89)
 }
 if(f.rig&&!f.practice&&!f.disabled){
 if(f.searching&&f.order&&!clear)desired.copy(f.order)
 if(f.breakTime>0&&f.stun<=0&&f.type!==4){
 const dodge=f.rig.stage===2?8:fast?38:23
 desired.addScaledVector(side,f.side*dodge)
 desired.y+=f.side*dodge*.38
 }
 if(f.rig.broken){
 const loss=f.rig.stage===2?1:.28
 desired.addScaledVector(side,f.rig.broken.side*loss*5)
 desired.y-=loss*3
 }
 if(f.stun<=0)navigate(f,desired,blocked,dt)
 }
 // Limit pursuit along the line to the pilot, preserving lateral dodges.
 const approach=f.searching&&!clear?0:desired.dot(direction)
 if(approach>pursuit)desired.addScaledVector(direction,pursuit-approach)
 if(f.stun<=0)f.velocity.lerp(desired,1-Math.exp(-dt*(fast?7:5)))
 const next=p.clone().addScaledVector(f.velocity,dt)
 const impact=f.knock>0?{normal:new V()}:null
 const travel=blocked(p,next,1.6,impact)
 if(travel===1)p.copy(next)
 else if(impact){
 p.lerp(next,travel*.96)
 f.velocity.reflect(impact.normal).multiplyScalar(.26)
 f.slam={point:p.clone().addScaledVector(impact.normal,-1.6),building:impact.building}
 f.knock=0
 }
 else{
 const vertical=p.clone();vertical.y=next.y
 if(blocked(p,vertical,1)===1&&next.y>p.y)p.y=next.y
 else p.y+=dt*18
 f.velocity.set(0,16,0);f.side*=-1
 }
 if(f.knock>0){
 f.knock=Math.max(0,f.knock-dt)
 if(p.y<6&&f.velocity.y<-7){
 f.slam={point:p.clone().setY(0)};f.knock=0;f.velocity.y*=-.28
 }
 }
 p.y=f.sentry?f.home.y:T.MathUtils.clamp(p.y,6,f.ceiling||215)
 let heading=chasing?pos:p.clone().add(f.velocity)
 if(f.sentry)heading=heading.clone().setY(p.y)
 const facing=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(heading,p,new V(0,1,0)))
 f.g.quaternion.slerp(facing,1-Math.exp(-dt*6))
 f.hull.rotation.z=Math.sin(time*1.8+f.id)*.11+f.stun*1.45+f.velocity.dot(side)*.014
 f.hull.rotation.x=f.stun*1.17
 const charge=f.disabled>0||f.stun>0?0:f.locking ? .58+.42*T.MathUtils.smoothstep(3-f.locking.t,0,1) : .58*Math.max(0,f.wind>0?1-f.wind/spec.delay:0)
 // Let the arms return over several frames while warning lights shut off instantly.
 f.poseCharge=charge>0?charge:T.MathUtils.damp(f.poseCharge||0,0,11,dt)
 const power=f.poseCharge
 if(f.type!==4)for(const vane of f.vanes??[]){
 const {angle,side}=vane.userData
 vane.rotation.z=angle+side*(.09*Math.sin(phase*2)+power*.42)
 vane.rotation.x=-.13-.011*Math.min(40,f.velocity.length())+.42*power
 }
 f.eye.scale.setScalar(f.rig?.43+charge*1.33:1.35+charge*2.55)

 if(f.rotor){
 f.rotor.rotation.z=.13*Math.sin(phase*1.2)+.31*power
 f.rotor.scale.setScalar(T.MathUtils.damp(f.rotor.scale.x,(f.enraged?1.17:1)+power*.06,5,dt))
 }
 f.wings.forEach((w,i)=>{
 const sign=i?1:-1
 const sweep=Math.sin(phase*2.1)*sign
 w.rotation.set(-.36+sweep*.27-power*1.47,0,sign*(.25+.19*sweep+.18*power))
 f.legs[i].rotation.set(.38+.35*sweep+Math.min(.73,f.velocity.length()*.012),0,sign*.15)
 })
 f.hull.rotation.x+=Math.min(.72,f.velocity.length()*.014)*(1-power)
 if(f.recoil>0){
 f.hull.rotation.x-=f.recoil
 f.hull.rotation.z+=f.side*f.recoil*.55
 f.recoil=Math.max(0,f.recoil-dt*1.12)
 }
 if(f.type===4&&f.rig)animateManta(f,dt,phase,power)
 else if(f.rig)animateRig(f,dt,phase,power)
 if(f.rig){
 const thrust=.65+Math.min(1.75,f.velocity.length()*.04)+.12*Math.sin(phase*25)
 for(let i=0;i<2;i++){
 const jet=f.rig.jets[i],wing=f.rig.wings[i]
 const misfire=Math.sin(phase*24+i)*Math.cos(phase*11)
 const size=thrust*(wing.stage===2?.08+.27*Math.max(0,misfire):wing.stage===1?.73+.23*misfire:1)
 jet.scale.set(size,size*1.3,1)
 jet.parent.rotation.x=.25+Math.min(.74,Math.abs(f.velocity.y)*.019)
 }
 }
 f.actuate?.(dt,phase,power,charge)
 f.hull.position.y=.19*Math.sin(phase*2)
 if(f.rig){
 const m=f.rig
 m.reaction*=Math.exp(-dt*8)
 const kick=m.reaction*Math.cos(m.age*21)
 m.age+=dt
 f.hull.rotation.z+=kick*m.roll+(m.broken?.side||0)*m.stage*.085
 f.hull.rotation.x+=kick*m.pitch
 f.hull.position.y-=Math.abs(kick)*.22
 }
 if(f.sentry){
 f.hull.rotation.x=0;f.hull.rotation.z*=.2
 f.legs.forEach((leg,i)=>leg.rotation.x=Math.sin(time*8+i*Math.PI)*Math.min(.57,Math.abs(f.velocity.z)*.08))
 }
 if(f.type===6){
 f.legs.forEach((rotor,i)=>rotor.rotation.set(0,time*28*(i?1:-1),0))
 f.wings.forEach(w=>w.rotation.set(0,0,0))
 f.hull.rotation.x*=.4
 }
 if(f.type===7){
 const gait=Math.min(1,f.velocity.length()*.13)
 f.hull.position.y=-power*.54+Math.sin(time*20)*.11*gait+(f.pounce>0?.64:0)
 for(let i=0;i<2;i++){
 const angle=(i?1:-1)*(.53*gait*Math.sin(time*10)+power*.41)
 f.legs[i].rotation.set(angle,0,0);f.wings[i].rotation.set(-angle,0,0)
 }
 }
 f.wait-=dt
 f.ready=!f.locking&&chasing&&dist<(f.type===7?15:110)&&f.stun<=0&&f.wait<=0
 if(!chasing||f.stun>0){
 f.wind=0
 if(f.rig)for(const wing of f.rig.wings)wing.signal.visible=false
 return
 }
 if(f.wind>0){
 f.wind-=dt
 if(f.wind<=0){
 if(f.rig)for(const wing of f.rig.wings)wing.signal.visible=false
 if(f.type===7){f.pounce=.49;f.aim.copy(pos)}else shoot(f)
 f.wait=f.enraged?1.2:2.4
 }
 }
}

// Only one enemy can telegraph an attack. Rotate through nearby fighters
// and leave recovery time even when the entire wave is in range.
export function attackDirector(){
 let next=0,last=null,sequence=0,volley=0,lane=0
 return {
 reset(){next=0;last=null;sequence=volley=lane=0},
 fired(time,wave,attacker,swarm=false){
 const pace=Math.min(1,(wave-1)/9)
 const variation=[.45,1.05,.08,.74][sequence++%4]
 next=time+(swarm?.25:3.25+.65*(1-pace)+variation+(attacker.enraged?-.32:0))
 if(swarm){
 // Pair attacks from opposite bearings, then leave a recovery interval.
 if(++volley>=2){next=time+2.1-.45*pace;volley=0}
 lane=attacker.screen?.x||0
 }
 last=attacker
 },
 rest(until){next=Math.max(next,until)},
 choose(time,foes,pos){
 if(time<next||foes.some(f=>f.wind>0))return null
 let chosen=null,best=-Infinity
 for(const f of foes){
 if(!f.ready||f.disabled>0||f.h<=0||f.grabbed||f.stun>0||f.locking)continue
 const score=(volley&&lane*f.screen?.x<0?4:0)+(f.priority||0)+Math.min(5,-f.wait)+(f.type===3?2:0)-(f===last?5:0)-f.g.position.distanceTo(pos)*.007
 if(score>best){best=score;chosen=f}
 }
 if(chosen)chosen.wind=chosen.spec.delay
 return chosen
 }
 }
}
