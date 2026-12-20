import * as T from 'three'
const V=T.Vector3
// The neutral mesh spans 3.36 model units from soles to helmet.
export const suitScale=.56,feet=2.14*suitScale,streetHeight=.055+feet
export function locomotion({pos,bay,deck:deckHeight=()=>-Infinity,separateHull,lot,separateCars,body,helmet,legs,knees,boots,arms,jets,setCruise,cue,landFX,notify}){
 const state={ground:false,landing:false,jump:0,lift:0,impact:0,step:0,move:0,aim:null}
 let pace=0,descent=0,peak=0,weight=0,clock=0,direction=1
 const carry=new V(),velocity=new V()
 const joints=[body,helmet,...legs,...knees,...boots,...arms]
 const last=joints.map(j=>j.quaternion.clone())
 const hip=new V()
 let mode='',blend=0
 // Crossfade only when changing locomotion state so a punch stays responsive.
 function settlePose(dt,cruise){
 const next=state.jump?'jump':state.ground?'ground':state.landing?'land':cruise?'flight':'hover'
 if(mode&&mode!==next)blend=.16
 mode=next
 const hold=blend>0?Math.exp(-dt*23)*blend/.16:0
 for(let i=0;i<joints.length;i++){
 const q=joints[i].quaternion
 if(hold)q.slerp(last[i],hold)
 last[i].copy(q)
 }
 body.position.lerp(hip,hold)
 hip.copy(body.position)
 blend=Math.max(0,blend-dt)
 }
 function liftOff(duration){
 carry.copy(velocity).clampLength(0,6)
 state.lift=duration
 state.ground=state.landing=false;state.aim=null;state.jump=0
 descent=peak=0
 }
 const shadow=new T.Mesh(new T.PlaneGeometry(3,2.1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x010613,transparent:true,depthWrite:false}))
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=64
 const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32)
 g.addColorStop(0,'#000f');g.addColorStop(1,'#0000')
 ctx.fillStyle=g;ctx.fillRect(0,0,64,64)
 shadow.material.map=new T.CanvasTexture(canvas)
 body.parent.parent.add(shadow)
 function floor(point,limit=Infinity){
 if(bay?.active){const deck=deckHeight(point);return Math.max(bay.floor(point,limit),deck<=limit?deck:-Infinity)}
 const i=Math.floor(point.x/44),j=Math.floor(point.z/44)
 const edge=Math.max(Math.abs(point.x-i*44-22),Math.abs(point.z-j*44-22))
 let h=Math.abs(point.x)<418&&Math.abs(point.z)<638?.055:-.5
 if(i>=-9&&i<9&&j>=-14&&j<14&&edge<17.5)h=.2
 if(i>=1&&i<=3&&j>=-4&&j<=0&&edge<21)h=.45
 for(const t of lot(point)){
 if(t.h+.28<=limit&&Math.abs(point.x-t.x)<t.w/2+.1&&Math.abs(point.z-t.z)<t.d/2+.1)h=Math.max(t.h+.28,h)
 }
 const deck=deckHeight(point)
 return deck<=limit?Math.max(h,deck):h
 }
 function reset(){
 Object.assign(state,{ground:false,landing:false,lift:0,jump:0,impact:0,step:0,move:0,aim:null})
 pace=descent=peak=weight=clock=0;direction=1;state.brace=0
 carry.setScalar(0);velocity.setScalar(0)
 mode='';blend=0;hip.setScalar(0)
 shadow.visible=false
 for(const j of jets)j.visible=true
 }
 function launch(){
 liftOff(.46)
 setCruise(0)
 cue('boost')
 }
 function land(aim){
 if(state.ground||state.jump){launch();return}
 if(state.landing){liftOff(.28);return}
 if(bay?.active&&floor(pos,pos.y+.1)<=0){notify('Move above the bridge or land');return}
 if(!bay?.active&&(Math.abs(pos.x)>410||Math.abs(pos.z)>625)&&!Number.isFinite(deckHeight(pos))){notify('Move over solid ground');return}
 carry.copy(velocity).clampLength(0,13);descent=peak=0;state.landing=true;state.lift=0;state.aim=aim?.clone()||null
 setCruise(0);cue('brake')
 }
 function jump(){
 if(!state.ground)return
 state.jump=8;state.ground=false;state.landing=true
 cue('jump')
 }
 function move(dt,{hoverSpeed=7,yaw,pitch,x,y,speed,cruise,roll,side,active}){
 state.impact=Math.max(0,state.impact-dt)
 if(cruise>0&&(state.ground||state.landing)){
 liftOff(.56)
 }
 const low=cruise===0&&speed<4
 const slow=low||state.ground||state.landing
 const onFoot=state.ground||!!state.jump
 const forward=new V(-Math.sin(yaw),0,-Math.cos(yaw)),right=new V(Math.cos(yaw),0,-Math.sin(yaw))
 const was=pos.clone()
 const surface=floor(pos,pos.y+.5)
 const input=Math.min(1,Math.hypot(x,y))
 clock+=dt
 // Both grounded and airborne walking use the same heading and braking.
 const amount=Math.max(0,(input-.055)/.945)
 const reverse=T.MathUtils.smoothstep(-y,0,.45*Math.max(input,.01))
 const hover=low&&!state.landing&&!onFoot
 const target=slow?amount*(1-2*reverse):0
 pace=T.MathUtils.damp(pace,target,amount<.01?35:18,dt)
 if(Math.abs(pace)>.03)direction=Math.sign(pace)
 if(active){
 pos.addScaledVector(carry,dt)
 carry.multiplyScalar(Math.exp(-dt*(state.landing?5:7)))
 if(state.landing&&!state.jump){
 if(state.aim){
 const altitude=state.aim.y+5
 const delta=state.aim.clone().sub(pos);delta.y=0
 if(pos.y<altitude&&delta.length()>.4)pos.y=Math.min(altitude,pos.y+dt*40)
 else if(delta.length()>.4)pos.addScaledVector(delta,Math.min(1,dt*42/delta.length()))
 else state.aim=null
 }
 if(!state.aim){
 const gap=Math.max(0,pos.y-surface-feet)
 // Brake with the jets over the last few metres, preserving impact energy.
 descent=Math.min(57,descent+dt*78,3+Math.sqrt(150*gap))
 peak=Math.max(peak,descent)
 pos.y-=Math.min(gap,dt*descent)
 pos.addScaledVector(forward,dt*pace*6)
 }
 }else if(slow){
 const walkSpeed=hover?hoverSpeed:6.25
 pos.addScaledVector(forward,dt*pace*walkSpeed*(pace<0?.48:1))
 if(state.jump){
 // Zero denotes no jump, so keep the ballistic phase alive at the apex.
 state.jump=state.jump-dt*25||-Number.EPSILON
 pos.y+=state.jump*dt
 }
 }else{
 forward.multiplyScalar(Math.cos(pitch));forward.y=Math.sin(pitch)
 pos.addScaledVector(forward,dt*(speed+roll*31))
 }
 if(slow&&roll>0)pos.addScaledVector(right,side*roll*dt*(state.ground?20:29))
 if(state.lift>0){
 pos.y+=dt*(2+27*state.lift);state.lift=Math.max(0,state.lift-dt)
 }
 }
 pos.y=Math.min(bay?.active?1100:218,pos.y)
 for(const t of lot(pos)){
 if(t.h<=0)continue
 const dx=pos.x-t.x,dz=pos.z-t.z,a=t.w/2+.48-Math.abs(dx),b=t.d/2+.48-Math.abs(dz)
 if(a<=0||b<=0)continue
 const top=t.h+.28+feet
 if(was.y>=top-.35&&pos.y<=top+.15&&surface>=t.h-.1)continue
 if(pos.y>=top-.02)continue
 if(a<b)pos.x+=Math.sign(dx||1)*a
 else pos.z+=Math.sign(dz||1)*b
 }
 if(bay?.active)bay.separate(pos,was)
 separateHull?.(pos,was)
 if(!bay?.active&&pos.y<feet+1.33)separateCars(pos)
 const deck=floor(pos,Math.max(was.y,pos.y)+.15)
 if(state.ground&&pos.y-deck-feet>.8){
 state.ground=false;state.landing=false;state.lift=.28
 }
 if(state.ground)pos.y=T.MathUtils.damp(pos.y,deck+feet,30,dt)
 else if(state.landing&&!state.aim&&pos.y<=deck+feet&&state.jump<=0){
 pos.y=deck+feet
 state.ground=true;state.landing=false;state.jump=0;state.impact=.38
 state.brace=Math.min(1,.16+peak/55)
 carry.setScalar(0)
 landFX(peak);descent=peak=0
 }else if(!state.landing)pos.y=Math.max(pos.y,deck+feet+(state.lift>0?0:1.5))
 const dx=pos.x-was.x,dz=pos.z-was.z
 velocity.set(dx,0,dz).multiplyScalar(dt?1/dt:0)
 state.move=hover?Math.hypot(dx,pos.y-was.y,dz)/dt:velocity.length()
 if(onFoot&&roll<=0)state.step+=Math.min(state.move,6.25)*dt*T.MathUtils.lerp(4.55,2.04,T.MathUtils.smoothstep(state.move,1.8,5.9))
 weight=T.MathUtils.damp(weight,onFoot?Math.min(1,state.move/1.25):0,18,dt)
 shadow.position.set(pos.x,deck+.035,pos.z)
 shadow.visible=pos.y-deck<15
 shadow.material.opacity=.75*Math.max(0,1-(pos.y-deck-feet)/13)
 for(const j of jets)j.visible=!state.ground&&!state.jump
 }
 // Solve the two leg segments to a sole target in the pilot's local frame.
 // Cancel torso pitch and twist so the boot stays flat during stance.
 const inverse=new T.Quaternion(),ankle=new V(),hipPoint=new V()
 const legAngle=new T.Euler()
 function plant(i,sign,forward,rise,toe){
 const leg=legs[i],knee=knees[i],boot=boots[i]
 hipPoint.copy(leg.position).applyQuaternion(body.quaternion).add(body.position)
 ankle.set(sign*.237,-feet/suitScale+.126+rise,-forward).sub(hipPoint)
 const thigh=-knee.position.y,shin=-boot.position.y
 const reach=T.MathUtils.clamp(ankle.length(),.35,thigh+shin-.001)
 const bend=Math.acos(T.MathUtils.clamp((reach*reach-thigh*thigh-shin*shin)/(2*thigh*shin),-1,1))
 const angle=Math.atan2(-ankle.z,Math.hypot(ankle.x,ankle.y))+Math.atan2(shin*Math.sin(bend),thigh+shin*Math.cos(bend))
 const roll=Math.atan2(ankle.x,-ankle.y)
 inverse.copy(body.quaternion).invert()
 leg.quaternion.setFromEuler(legAngle.set(angle,0,roll,'ZXY')).premultiply(inverse)
 knee.rotation.x=-bend
 boot.quaternion.setFromEuler(legAngle.set(bend-angle,0,-roll,'XYZ'))
 boot.rotateX(-.56*toe)
 }
 function animate(bank,pitch,roll,side){
 const crouch=state.brace*Math.sin(Math.PI*state.impact/.38)
 if(state.ground||state.jump){
 const run=T.MathUtils.smoothstep(state.move,1.8,5.9)
 const stride=Math.sin(state.step)*weight
 const rest=(1-weight)*Math.sin(clock*1.9)
 const lean=.06+.23*run*direction+.42*crouch+.012*rest
 const sway=Math.cos(state.step)*weight
 body.rotation.set(-lean,.14*(1-weight)-.16*stride*direction,-roll*side*.39-.13*bank*weight+.045*sway)
 // Sink over the supporting foot, then extend into a short airborne phase.
 const compression=weight*(.067+.077*run)
 body.position.set(.045*(1-weight)+.062*sway,-.042-.42*crouch+.01*rest-compression+.079*run*stride*stride,.506*Math.sin(lean))
 helmet.rotation.set(lean*.72,-body.rotation.y*.78-.16*bank,-body.rotation.z*.68)
 // The stance moves back at ground speed. A shorter contact at high pace
 // leaves time for the heel to fold under the hip and the knee to lead.
 const contact=.54-.22*run
 const cycle=2*Math.PI/(4.55-2.51*run)/suitScale
 const reach=cycle*contact*.5*weight
 for(let i=0;i<2;i++){
 const sign=i?1:-1,phase=state.step+i*Math.PI
 const swing=Math.sin(phase)*weight*direction
 const t=(phase/(Math.PI*2)+.5+contact*.5)%1
 const recovery=Math.max(0,(t-contact)/(1-contact))
 const lift=Math.sin(Math.PI*recovery)*weight
 const travel=t<contact?1-2*t/contact:2*T.MathUtils.smoothstep(recovery,.09,.94)-1
 const forward=reach*travel*direction+sign*.136*(1-weight)
 const rise=lift*(.2+.59*run)*(1+.35*Math.cos(Math.PI*recovery))
 if(state.jump){
 legs[i].rotation.set(i?1.01:.12,0,sign*.13)
 knees[i].rotation.x=i?-1.16:-.78
 boots[i].rotation.x=-.27
 }else{
 plant(i,sign,forward,rise,run*lift*(1-recovery)*1.6)
 }
 arms[i].rotation.set(-.115-.185*run-(.41+.37*run)*swing+.19*crouch+sign*.085*(1-weight),sign*.09,sign*(.155+.14*run+.03*rest))
 }
 }else{
 body.rotation.x=-.08+pitch*.23-.21*state.lift-.32*pace
 body.rotation.z=-bank*.22-roll*side*.85
 helmet.rotation.x=pitch*.52
 legs[0].rotation.x+=.24
 knees[0].rotation.x-=.29
 arms[0].rotation.z-=.2;arms[1].rotation.z+=.2
 }
 }
 reset()
 return Object.assign(state,{shadow,contactMaterial:shadow.material.clone(),movePilot:move,settlePose,animate,reset,land,launch,jumpUp:jump,floor})
}
