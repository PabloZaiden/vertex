import * as T from 'three'
import {contactPlot} from './tactics.js'
const V=T.Vector3
const roles={0:'VANGUARD',1:'SUPPORT',3:'COMMAND',4:'FLANK',5:'SCREEN'}

// Orders are expressed in the formation's frame. Keep it stable during a
// pass so that a quick camera turn doesn't teleport all the assigned slots.
export function squadron(){
 const plot=contactPlot()
 let known=new Set(),leader=null,regroup=0,clock=0,phase='',sign=1
 const axis=new V(0,0,-1),lateral=new V(),center=new V(),gap=new V()
 function reset(){
 plot.reset();known.clear();leader=null;regroup=clock=0;phase='';sign=1
 }
 function update(dt,foes,pilot,blocked=()=>1){
 const wing=foes.filter(f=>!f.module&&roles[f.type]&&f.h>0)
 for(const f of wing){f.order=null;f.priority=0}
 if(!wing.length){reset();return}
 const command=wing.find(f=>f.type===3&&!f.grabbed&&!f.disabled)
 const lost=[...known].some(f=>!wing.includes(f))
 if(lost){
 regroup=leader&&!wing.includes(leader)?3.6:1.8
 sign*=-1;clock=0
 }
 leader=command
 known=new Set(wing)
 center.setScalar(0)
 for(const f of wing)center.add(f.g.position)
 center.multiplyScalar(1/wing.length)
 const contact=plot.update(dt,wing,pilot,blocked)
 const pos=contact||center
 const facing=gap.subVectors(center,pos).setY(0)
 if(facing.lengthSq()>1){
 if(!phase||facing.length()>120)axis.copy(facing).normalize()
 else axis.lerp(facing.normalize(),1-Math.exp(-dt*.45)).normalize()
 }
 lateral.set(-axis.z,0,axis.x)
 const regrouping=regroup>0
 regroup=Math.max(0,regroup-dt)
 clock+=dt*(command?1.22:1)
 if(clock>=11){clock-=11;sign*=-1}
 phase=wing.length===1?'LAST STAND':regrouping?'REGROUP':clock<3?'SPLIT':clock<7.5?'PINCER':'COVER'
 if(plot.searching&&!regrouping)phase='SEARCH'
 const protectedUnit=wing.find(f=>!f.grabbed&&f.rig?.stage===2)||command||wing.find(f=>f.type===1)
 const counts={}
 for(const f of wing){
 const i=counts[f.type]||0
 counts[f.type]=i+1
 f.searching=plot.searching
 if(f.grabbed||f.disabled)continue
 const s=(i%2?-1:1)*sign,p=f.g.position
 const goal=f.slot??=new V()
 let depth=56,width=0,height=0
 f.role=roles[f.type]
 if(plot.searching){
 // Fan out around the last sighting. An unbriefed wing patrols its route.
 const radius=12+Math.min(5,plot.age)*6
 const angle=clock*.45+wing.indexOf(f)*2.4
 goal.copy(contact||f.home||center)
 goal.x+=Math.cos(angle)*radius;goal.z+=Math.sin(angle)*radius
 goal.y+=8+9*Math.sin(angle*2)
 }else if(regrouping){
 goal.copy(center).addScaledVector(lateral,(wing.indexOf(f)-(wing.length-1)*.5)*11)
 goal.y+=s*7
 if(f.wind>0)f.wind=0
 }else{
 switch(f.type){
 case 0:depth=phase==='COVER'?44:18;width=s*10;height=-6;break
 case 1:depth=84;width=-s*32;height=17;break
 case 3:depth=73;height=23;break
 case 4:depth=phase==='PINCER'?-18:36;width=s*(phase==='SPLIT'?68:44);height=6;break
 case 5:depth=31;width=-s*(33+9*Math.sin(clock*2));height=9*Math.cos(clock*2);break
 }
 goal.copy(pos).addScaledVector(axis,depth).addScaledVector(lateral,width)
 goal.y+=height+Math.floor(i/2)*12
 // Interceptors lead fast targets. Escorts stay between a limping ally and fire.
 if(f.type===4||f.type===0)goal.addScaledVector(plot.velocity,f.type===4?.72:.37)
 if(i>=2)goal.addScaledVector(lateral,s*13*Math.floor(i/2))
 if(protectedUnit&&protectedUnit!==f&&(f.type===5||phase==='COVER'&&f.type===0)&&
 (phase==='COVER'||protectedUnit.rig?.stage===2)){
 goal.lerpVectors(pos,protectedUnit.g.position,.68).addScaledVector(lateral,s*5)
 f.role='COVER'
 }
 f.priority=phase==='SPLIT'&&f.type===1||phase==='PINCER'&&(f.type===4||f.type===0)||phase==='COVER'&&f.type===5?4:0
 }
 if(f.rig?.stage===2&&wing.length>1&&!regrouping&&!plot.searching){
 f.role='WITHDRAW';f.priority=-5
 goal.copy(pos).addScaledVector(axis,102).addScaledVector(lateral,sign*22)
 goal.y+=12
 }
 if(p.distanceToSquared(pos)>200**2&&!plot.searching)goal.copy(pos)

 const order=f.order=f.intent??=new V()
 order.subVectors(goal,p).multiplyScalar(1.3).clampLength(0,f.type===4?49:f.type===5?42:28)
 for(const other of wing)if(other!==f){
 gap.subVectors(p,other.g.position)
 const d=gap.length()
 if(d<14)order.addScaledVector(gap,(14-d)*2/Math.max(d,.1))
 }
 }
 }
 return {reset,update,hear:plot.hear,get phase(){return phase},get commanded(){return !!leader},get regrouping(){return regroup>0}}
}
