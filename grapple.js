import * as T from 'three'
const V=T.Vector3
// Accelerate into a grapple, carry the target, then release it on a ballistic
// path. All three phases test the same destructible city as ordinary flight.
export function grapple({pos,body,hero,arms,foes,blocked,hit,impact,pilot,beep}){
 let target=null,elapsed=0,cool=0,origin=new V(),direction=new V()
 function cancel(){
 if(target)target.grabbed=false
 target=null;elapsed=0
 }
 function start(f){
 if(!f||target||cool>0||f.type===3||f.sentry||f.h<=0)return false
 if(f.g.position.distanceTo(pos)>42||blocked(pos,f.g.position,1)<1)return false
 target=f;target.grabbed=true;elapsed=0;origin.copy(pos)
 direction.copy(f.g.position).sub(pos).normalize()
 target.wind=0;target.ready=false;target.velocity.set(0,0,0)
 beep(75,670,.33,'triangle')
 return true
 }
 function update(dt){
 cool=Math.max(0,cool-dt)
 if(!target)return
 const f=target,p=f.g.position
 if(f.h<=0||!foes.includes(f)){cancel();return}
 const before=elapsed
 elapsed+=dt
 if(elapsed<.34){
 const dest=origin.clone().lerp(p.clone().addScaledVector(direction,-2.5),1-(1-elapsed/.34)**2)
 if(blocked(pos,dest,1)<1){cancel();return}
 pos.copy(dest)
 }else if(elapsed<.75){
 if(before<.34)beep(145,37,.21,'triangle')
 const next=pos.clone().addScaledVector(direction,dt*26)
 next.y=Math.max(next.y,pilot.floor(pos,pos.y)+3)
 if(blocked(pos,next,1.5)===1)pos.copy(next)
 const hold=pos.clone().addScaledVector(direction,2.45)
 if(blocked(pos,hold)===1)p.copy(hold)
 }else{
 if(before<.75){
 f.velocity.copy(direction).multiplyScalar(50)
 f.velocity.y=-75;beep(770,62,.25)
 }
 f.velocity.y-=dt*85
 const next=p.clone().addScaledVector(f.velocity,dt),contact={}
 const fraction=blocked(p,next,0,contact)
 p.lerp(next,fraction)
 f.hull.rotation.x+=dt*11
 if(fraction<1||p.y<=2.4||elapsed>2.8){
 p.y=Math.max(2.4,p.y)
 impact(p,contact.building)
 hit(f,20,true)
 for(const enemy of [...foes])if(enemy!==f&&enemy.g.position.distanceTo(p)<13)hit(enemy,9,true)
 cancel();cool=2.2
 }
 }
 }
 function pose(){
 if(!target||elapsed>.96)return
 hero.rotation.y=Math.atan2(-direction.x,-direction.z)
 const wind=Math.min(1,elapsed/.34)
 body.rotation.set(Math.asin(direction.y)-1.25+.95*wind-.9*Math.max(0,Math.sin((elapsed-.6)*7)),.18*wind,0)
 for(let i=0;i<2;i++)arms[i].rotation.set(1.66*wind+.3,0,(i?1:-1)*(.58-.45*wind))
 }
 return {start,update,pose,cancel,reset(){cancel();cool=0},get active(){return !!target},get ready(){return !target&&cool<=0}}
}
