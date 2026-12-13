import * as T from 'three'
const V=T.Vector3
// The neutral mesh spans 3.36 model units from soles to helmet.
export const suitScale=.56,feet=2.14*suitScale,streetHeight=.055+feet
const up=new V(0,1,0)
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
export function locomotion({pos,lot,separateCars,body,helmet,legs,knees,arms,jets,setCruise,cue,landFX,notify}){
 const state={ground:false,landing:false,jump:0,lift:0,impact:0,step:0,move:0,aim:null}
 let strideX=0,strideY=0,descent=0,peak=0,turn=0,weight=0
 const carry=new V(),velocity=new V()
 const joints=[body,helmet,...legs,...knees,...arms]
 const last=joints.map(j=>j.quaternion.clone())
 let mode='',blend=0,hip=0
 function takeHeading(){
 const heading=turn
 state.facing=turn=0
 return heading
 }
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
 body.position.y+=(hip-body.position.y)*hold
 hip=body.position.y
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
 const i=Math.floor(point.x/44),j=Math.floor(point.z/44)
 const edge=Math.max(Math.abs(point.x-i*44-22),Math.abs(point.z-j*44-22))
 let h=Math.abs(point.x)<418&&Math.abs(point.z)<638?.055:-.5
 if(i>=-9&&i<9&&j>=-14&&j<14&&edge<17.5)h=.2
 if(i>=1&&i<=3&&j>=-4&&j<=0&&edge<21)h=.45
 for(const t of lot(point)){
 if(t.h+.28<=limit&&Math.abs(point.x-t.x)<t.w/2+.1&&Math.abs(point.z-t.z)<t.d/2+.1)h=Math.max(t.h+.28,h)
 }
 return h
 }
 function reset(){
 Object.assign(state,{ground:false,landing:false,lift:0,jump:0,impact:0,step:0,move:0,aim:null})
 strideX=strideY=descent=peak=turn=weight=0;state.facing=0;state.brace=0
 carry.setScalar(0);velocity.setScalar(0)
 mode='';blend=hip=0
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
 if(Math.abs(pos.x)>410||Math.abs(pos.z)>625){notify('Move over solid ground');return}
 carry.copy(velocity).clampLength(0,13);descent=peak=0;state.landing=true;state.lift=0;state.aim=aim?.clone()||null
 setCruise(0);cue('brake')
 }
 function jump(){
 if(!state.ground)return
 state.jump=8;state.ground=false;state.landing=true
 cue('jump')
 }
 function move(dt,{yaw,pitch,x,y,speed,cruise,roll,side,look=0,aiming=false,active}){
 state.impact=Math.max(0,state.impact-dt)
 if(cruise>0&&(state.ground||state.landing)){
 liftOff(.56)
 }
 const low=cruise===0&&speed<4
 const strafe=low||state.ground||state.landing
 const onFoot=state.ground||!!state.jump
 const forward=new V(-Math.sin(yaw),0,-Math.cos(yaw)),right=new V(Math.cos(yaw),0,-Math.sin(yaw))
 const was=pos.clone()
 const surface=floor(pos,pos.y+.5)
 const input=Math.min(1,Math.hypot(x,y))
 // Reserve the inner travel for small steps. Release brakes faster than acceleration.
 const amount=Math.max(0,(input-.055)/.945)
 const gain=amount*(.24+.76*amount)/Math.max(.001,input)
 const response=1-Math.exp(-dt*(input<.055?30:onFoot?12:14))
 strideX+=((strafe?x*gain:0)-strideX)*response
 strideY+=((strafe?y*gain:0)-strideY)*response
 const walk=new V().addScaledVector(forward,strideY).addScaledVector(right,strideX).clampLength(0,1)
 if(onFoot)walk.applyAxisAngle(up,look)
 // Turn the suit independently of the view. Under lock, strafe around the target.
 const desired=onFoot?(aiming?look:input>.07?look+Math.atan2(-x,y):turn):0
 turn=wrap(turn+wrap(desired-turn)*(1-Math.exp(-dt*15)))
 state.facing=turn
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
 pos.addScaledVector(walk,dt*7)
 }
 }else if(strafe){
 const grounded=state.ground||state.jump
 if(!grounded)walk.y=Math.sin(pitch)*strideY
 pos.addScaledVector(walk,dt*(grounded?6.25:14-9*Math.min(1,state.lift/.35)))
 if(state.jump){
 // Zero denotes no jump, so keep the ballistic phase alive at the apex.
 state.jump=state.jump-dt*25||-Number.EPSILON
 pos.y+=state.jump*dt
 }
 }else{
 forward.multiplyScalar(Math.cos(pitch));forward.y=Math.sin(pitch)
 pos.addScaledVector(forward,dt*(speed+roll*31))
 }
 if(strafe&&roll>0)pos.addScaledVector(right,side*roll*dt*(state.ground?20:29))
 if(state.lift>0){
 pos.y+=dt*(2+27*state.lift);state.lift=Math.max(0,state.lift-dt)
 }
 }
 pos.y=Math.min(218,pos.y)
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
 if(pos.y<feet+1.33)separateCars(pos)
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
 state.move=velocity.length()
 if(onFoot)state.step+=Math.hypot(dx,dz)*T.MathUtils.lerp(4.75,2.35,T.MathUtils.smoothstep(state.move,1,6))
 weight+=((onFoot?Math.min(1,state.move/2.4):0)-weight)*(1-Math.exp(-dt*18))
 walk.applyAxisAngle(up,-yaw-turn).normalize()
 state.front=-walk.z;state.sideways=walk.x
 shadow.position.set(pos.x,deck+.035,pos.z)
 shadow.visible=pos.y-deck<15
 shadow.material.opacity=.75*Math.max(0,1-(pos.y-deck-feet)/13)
 for(const j of jets)j.visible=!state.ground&&!state.jump
 }
 function animate(bank,pitch,roll,side){
 const crouch=state.brace*Math.sin(Math.PI*state.impact/.38)
 if(state.ground||state.jump){
 const strength=weight,run=T.MathUtils.smoothstep(state.move,1.8,5.9)
 const front=state.front,sideways=state.sideways
 const twist=Math.sin(state.step)*strength
 const lean=.045+.23*run*front+.42*crouch
 body.position.y=-.42*crouch+(.05+.07*run)*Math.sin(state.step)**2*strength
 body.rotation.set(-lean,.12*twist,-roll*side*.39-.08*sideways*strength)
 helmet.rotation.set(pitch*.48+lean*.6,-body.rotation.y*.8,0)
 for(let i=0;i<2;i++){
 const phase=state.step+i*Math.PI
 const swing=Math.sin(phase)*strength
 const bend=strength*Math.max(0,Math.cos(phase))**2
 const knee=.1+(.62+.98*run)*bend+1.23*crouch+(state.jump?.76:0)
 legs[i].rotation.set(lean+knee*.5+(.43+.42*run)*swing*front+(state.jump?(i?.52:-.35):0),0,(i?1:-1)*.095+.52*swing*sideways)
 knees[i].rotation.x=-knee
 arms[i].rotation.set(.06-(.43+.4*run)*swing*front+.34*crouch,0,(i?1:-1)*(.14+.1*strength)-.15*sideways*strength)
 }
 }else{
 body.rotation.x=-.08+pitch*.23-.21*state.lift-.32*strideY
 body.rotation.z=-bank*.22-roll*side*.85
 helmet.rotation.x=pitch*.52
 legs[0].rotation.x+=.24
 knees[0].rotation.x-=.29
 arms[0].rotation.z-=.2;arms[1].rotation.z+=.2
 }
 }
 reset()
 return Object.assign(state,{shadow,contactMaterial:shadow.material.clone(),movePilot:move,takeHeading,settlePose,animate,reset,land,launch,jumpUp:jump,floor})
}
