import {Vector3 as V} from 'three'

// Contacts are shared by radio. A sound gives a search point, never a firing solution.
export function contactPlot(){
 const track=new V(),velocity=new V(),previous=new V(),noise=new V()
 let age=Infinity,heard=Infinity,scan=0,elapsed=0,visible=false
 function reset(){
 age=heard=Infinity;scan=elapsed=0;visible=false;velocity.setScalar(0)
 }
 function hear(p){noise.copy(p);heard=0}
 function update(dt,wing,pos,blocked){
 heard+=dt;age+=dt;scan-=dt;elapsed+=dt
 if(scan<=0){
 scan=.12
 const seen=wing.some(f=>!f.grabbed&&!f.disabled&&f.g.position.distanceToSquared(pos)<260**2&&blocked(f.g.position,pos)===1)
 if(seen){
 if(visible&&elapsed>0){
 const sample=track.subVectors(pos,previous).divideScalar(elapsed).clampLength(0,90)
 velocity.lerp(sample,1-Math.exp(-elapsed*6))
 }else velocity.setScalar(0)
 previous.copy(pos);age=0
 }
 visible=seen;elapsed=0
 }
 if(heard<age&&heard<2.4)return track.copy(noise)
 if(!Number.isFinite(age))return null
 return track.copy(previous).addScaledVector(velocity,Math.min(age,.75))
 }
 return {reset,hear,update,velocity,get searching(){return !visible},get age(){return Math.min(age,heard)}}
}

const ahead=new V(),offset=new V(),candidate=new V(),goal=new V()
// Local steering is sampled in seconds. The final swept collision test still
// runs on every integration step, including between route decisions.
export function navigate(f,desired,blocked,dt){
 const p=f.g.position
 const nav=f.nav??={wait:0,way:new V(),divert:false}
 nav.wait-=dt
 if(nav.wait<=0){
 nav.wait=.13+.017*(f.id%4)
 nav.divert=false
 if(desired.lengthSq()<4)return
 const reach=Math.min(36,10+desired.length()*.62)
 ahead.copy(desired).setLength(reach)
 goal.copy(p).add(ahead)
 if(blocked(p,goal,2)===1)return
 offset.set(-ahead.z,0,ahead.x).normalize()
 if(!offset.lengthSq())offset.x=1
 let best=0
 for(const [side,lift] of lanes){
 candidate.copy(p).addScaledVector(ahead,.38).addScaledVector(offset,side*f.side*reach)
 candidate.y=Math.max(7,Math.min(f.ceiling||215,candidate.y+reach*lift))
 const fraction=blocked(p,candidate,2)
 if(fraction<.48)continue
 candidate.lerp(p,1-fraction*.92)
 const score=fraction+.72*blocked(candidate,goal,1.7)-.12*Math.abs(lift)
 if(score>best){best=score;nav.way.copy(candidate);nav.divert=true}
 }
 }
 if(nav.divert){
 ahead.subVectors(nav.way,p)
 if(ahead.lengthSq()<5){nav.wait=0;nav.divert=false}
 else desired.copy(ahead).setLength(Math.max(16,Math.min(42,desired.length())))
 }
}
const lanes=[[1,0],[-1,0],[0,1],[0,-1],[.8,.7],[-.8,.7]]

// Commit once per missile warning. Prefer a clear lateral escape ending
// behind cover. Never teleport or change the missile's hit test.
export function breakAway(f,origin,blocked){
 const p=f.g.position
 ahead.subVectors(p,origin)
 offset.set(ahead.z,0,-ahead.x).normalize()
 if(!offset.lengthSq())offset.set(1,0,0)
 let best=-Infinity
 const fallback=-f.side
 for(const s of [fallback,-fallback]){
 candidate.copy(p).addScaledVector(offset,s*20)
 candidate.y=Math.max(7,Math.min(f.ceiling||215,candidate.y+s*6))
 const free=blocked(p,candidate,1.7)
 const conceal=free===1&&blocked(origin,candidate)<1
 const score=free+(conceal?.75:0)
 if(score>best){f.side=s;best=score}
 }
 if(f.nav)f.nav.wait=0
}
