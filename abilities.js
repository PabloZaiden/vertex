import * as T from 'three'
import {coreCost,grabCost} from './forms.js'
import {warpRadius,warpWake} from './warpWake.js'
import {coreFX} from './coreFX.js'

const V=T.Vector3,$=id=>document.getElementById(id)
export function abilities({scene,sky,pos,foes,energy,orbit,aimWarp,hostile,pulse,blocked,cue,message,hitEnemy,impact,shake,glow,hitCity,waveFX}){
 const fx=coreFX(scene,glow),wake=warpWake(scene)
 function wave(kind,p){fx.wave(kind,p);waveFX(kind,p)}
 const crossed=new Set(),segment=new T.Line3(),point=new V()
 let charge=0,pressedAt
 let hold=null,age=0,warp=0,burning=false,empty=false,projectile=null,zoom=0,boost=0,clock=0
 const ready=cost=>energy.value+1e-8>=cost
 function cancel(){
 hold=null;age=charge=0;fx.preview.visible=false
 }
 function reset(){
 cancel();projectile=null;warp=zoom=boost=clock=0;burning=empty=false
 crossed.clear();fx.reset();wake.reset()
 }
 function target(){
 const valid=f=>f&&f.h>0&&f.visible&&!f.grabbed&&pos.distanceTo(f.g.position)<=220&&blocked(pos,f.g.position)===1
 return valid(orbit.target)?orbit.target:foes.filter(valid).sort((a,b)=>a.screen.lengthSq()-b.screen.lengthSq())[0]
 }
 function begin(now){
 if(hold!==null||warp||sky.mode===2)return
 if(!ready(100)){message('100 CORE REQUIRED');return}
 hold=sky.mode;age=0;pressedAt=now
 if(hold===0){charge=.12;cue('spool')}
 else cue('charge')
 }
 function release(now){
 // Input duration is independent of frame-rate limits on slow devices.
 const mode=hold,elapsed=now!=null&&pressedAt!=null?(now-pressedAt)/1000:age
 cancel()
 if(mode===null||mode!==sky.mode)return
 if(mode===0){
 if(elapsed<.5-1e-8)return
 if(!energy.spend(coreCost.warp))return
 if(orbit.auto&&orbit.pinned&&orbit.target?.h>0&&!orbit.target.grabbed&&foes.includes(orbit.target))aimWarp(orbit.target.g.position)
 warp=1.5;wake.reset();crossed.clear();hostile.disrupt()
 wave('warp',pos);cue('warp');shake(.16)
 }else{
 const f=target()
 if(!f){message('NOVA  /  NO CLEAR TARGET');return}
 if(!energy.spend(coreCost.nova))return
 const start=sky.depart()
 projectile={start,end:f.g.position.clone(),f,age:0,duration:.34+pos.distanceTo(f.g.position)/130}
 fx.bolt.position.copy(start);fx.bolt.visible=true
 cue('salvo',1);shake(.12)
 }
 }
 function emp(){
 if(hold!==null||warp)return
 if(!energy.spend(coreCost.emp)){message('75 CORE REQUIRED');return}
 for(const f of foes)if(pos.distanceTo(f.g.position)<=120){
 f.disabled=5;f.wind=f.pounce=0;f.contact=false
 if(pulse.source===f)pulse.reset()
 }
 hostile.disrupt(120)
 wave('emp',pos);cue('emp');shake(.08);message('EMP  /  5 S')
 }
 function detonate(p){
 projectile=null;fx.bolt.visible=false
 wave('nova',p);impact(p);cue('novaBlast')
 for(const f of [...foes]){
 const d=f.g.position.distanceTo(p)
 if(!f.site&&d<100)hitEnemy(f,26*(1-d/100),false,true,{direction:f.g.position.clone().sub(p).normalize()})
 }
 }
 // Charge time follows the player clock even when the simulation slows.
 function scale(dt){
 if(hold!==null&&hold!==sky.mode)cancel()
 if(hold===null)return 1
 age+=dt
 if(hold!==0)return 1
 // Use unscaled time for the lens, vibration and turbine ramp.
 charge=.12+.88*T.MathUtils.smoothstep(age,0,2)
 const snap=1-Math.exp(-26*age)
 zoom=snap*(.78+.22*charge+.13*Math.sin(age*23)*Math.exp(-6*age))
 return .11+.89*T.MathUtils.smoothstep(age,1.76,2)
 }
 function update(dt,fire){
 clock+=dt;wake.update(clock)
 if(!fire||sky.mode!==0)empty=false
 burning=sky.mode===0&&fire&&!warp&&hold===null&&!empty
 if(burning&&!energy.spend(dt*coreCost.burn)){empty=true;burning=false}
 if(!charge)zoom*=Math.exp(-dt*24)
 boost=charge?1.22*charge:T.MathUtils.damp(boost,warp?1.4:burning?.72:0,warp?40:14,dt)
 const f=hold===1&&target()
 fx.preview.visible=!!f
 if(f){
 fx.preview.position.copy(f.g.position)
 fx.preview.material.uniforms.tint.value.set(pos.distanceTo(f.g.position)<100?0xff3126:0xffb741)
 }
 if(projectile){
 const {start,end,f,duration}=projectile
 if(f.h>0)end.copy(f.g.position)
 const t=Math.min(1,(projectile.age+=dt)/duration)
 const p=start.clone().lerp(end,t);p.y+=4*Math.sin(t*Math.PI)
 const from=fx.bolt.position,limit=blocked(from,p)
 fx.bolt.lookAt(p);from.lerp(p,limit)
 if(limit<1||t>=1)detonate(from.clone())
 }
 fx.update(dt,clock,foes)
 const special=$('special')
 if(sky.mode!==2){
 const text=sky.mode===1?(hold===1?(f?pos.distanceTo(f.g.position)<100?'DANGER':'FIRE':'NO LOCK'):'NOVA'):hold===0?(age>=.5-1e-8?'RELEASE':'HOLD'):'WARP'
 if(special.textContent!==text)special.textContent=text
 }
 for(const [id,cost] of [['emp',coreCost.emp],['special',coreCost.warp],['grab',grabCost]]){
 const el=$(id)
 el.style.setProperty('--fill',Math.min(100,energy.value*100/cost)+'%')
 el.classList.toggle('litCore',ready(cost))
 }
 }
 function sweep(dt,from){
 if(!warp)return
 segment.set(from,pos)
 wake.sweep(from,pos,clock)
 hitCity(segment,warpRadius,crossed)
 for(const f of [...foes]){
 if(crossed.has(f))continue
 segment.closestPointToPoint(f.g.position,true,point)
 if(!f.site&&point.distanceTo(f.g.position)<=warpRadius&&blocked(point,f.g.position)===1){
 crossed.add(f);hitEnemy(f,22,false,true,{direction:pos.clone().sub(from).normalize()})
 }
 }
 warp=warp<=dt+1e-8?0:warp-dt
 }
 return {reset,cancel,begin,release,emp,scale,update,sweep,get warp(){return warp},get charge(){return charge},get phase(){return age},get surge(){return T.MathUtils.smoothstep(warp,0,.36)},get zoom(){return zoom},get boost(){return boost},get burning(){return burning},get selecting(){return hold===0&&orbit.auto&&orbit.pinned},get aiming(){return hold!==null}}
}
