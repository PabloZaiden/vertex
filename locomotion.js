import * as T from 'three'
const V=T.Vector3
const feet=2.14
export function locomotion({pos,lot,body,helmet,legs,knees,arms,jets,setCruise,beep,landFX,notify}){
 const state={ground:false,landing:false,jump:0,lift:0,impact:0,step:0,move:0,aim:null}
 const shadow=new T.Mesh(new T.PlaneGeometry(3,2.1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x010613,transparent:true,depthWrite:false}))
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=64
 const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32)
 g.addColorStop(0,'#000f');g.addColorStop(1,'#0000')
 ctx.fillStyle=g;ctx.fillRect(0,0,64,64)
 shadow.material.map=new T.CanvasTexture(canvas)
 body.parent.parent.add(shadow)
 function floor(point,limit=Infinity){
 let h=Math.abs(point.x)<418&&Math.abs(point.z)<638?.22:-.5
 for(const t of lot(point)){
 if(t.h+.28<=limit&&Math.abs(point.x-t.x)<t.w/2+.1&&Math.abs(point.z-t.z)<t.d/2+.1)h=Math.max(t.h+.28,h)
 }
 return h
 }
 function reset(){
 Object.assign(state,{ground:false,landing:false,lift:0,jump:0,impact:0,step:0,move:0,aim:null})
 shadow.visible=false
 for(const j of jets)j.visible=true
 }
 function launch(){
 state.ground=state.landing=false;state.aim=null;state.jump=0;state.lift=.68
 setCruise(0)
 beep(90,650,.47,'triangle')
 }
 function land(aim){
 if(state.ground||state.jump){launch();return}
 if(state.landing){state.landing=false;state.aim=null;return}
 if(Math.abs(pos.x)>410||Math.abs(pos.z)>625){notify('Move over solid ground');return}
 state.landing=true;state.lift=0;state.aim=aim?.clone()||null
 setCruise(0);beep(470,145,.34)
 }
 function jump(){
 if(!state.ground)return
 state.jump=12;state.ground=false;state.landing=true
 beep(130,380,.2)
 }
 function move(dt,{yaw,pitch,x,y,speed,cruise,roll,side,active,locked}){
 state.impact=Math.max(0,state.impact-dt)
 if(cruise>0&&(state.ground||state.landing)){
 state.lift=.6;state.ground=state.landing=false;state.aim=null;state.jump=0
 }
 const low=cruise===0&&speed<4
 const strafe=low||state.ground||state.landing
 const a=locked??yaw
 const forward=new V(-Math.sin(a),0,-Math.cos(a)),right=new V(Math.cos(a),0,-Math.sin(a))
 const was=pos.clone()
 const surface=floor(pos,pos.y+.5)
 if(active){
 if(state.landing&&!state.jump){
 if(state.aim){
 const altitude=state.aim.y+5
 const delta=state.aim.clone().sub(pos);delta.y=0
 if(pos.y<altitude&&delta.length()>.4)pos.y=Math.min(altitude,pos.y+dt*40)
 else if(delta.length()>.4)pos.addScaledVector(delta,Math.min(1,dt*42/delta.length()))
 else state.aim=null
 }
 if(!state.aim)pos.y-=dt*48
 }else if(strafe){
 const walk=new V().addScaledVector(forward,y).addScaledVector(right,x).clampLength(0,1)
 pos.addScaledVector(walk,dt*(state.ground||state.jump?11:19))
 if(state.jump){state.jump-=dt*25;pos.y+=state.jump*dt}
 }else{
 forward.multiplyScalar(Math.cos(pitch));forward.y=Math.sin(pitch)
 pos.addScaledVector(forward,dt*(speed+roll*31))
 }
 if(strafe&&roll>0)pos.addScaledVector(right,side*roll*dt*29)
 if(state.lift>0){
 pos.y+=dt*(12+25*state.lift);state.lift=Math.max(0,state.lift-dt)
 }
 }
 pos.y=Math.min(218,pos.y)
 for(const t of lot(pos)){
 if(t.h<=0)continue
 const dx=pos.x-t.x,dz=pos.z-t.z,a=t.w/2+1.2-Math.abs(dx),b=t.d/2+1.2-Math.abs(dz)
 if(a<=0||b<=0)continue
 const top=t.h+.28+feet
 if(was.y>=top-.35&&pos.y<=top+.15&&surface>=t.h-.1)continue
 if(pos.y>=top-.02)continue
 if(a<b)pos.x+=Math.sign(dx||1)*a
 else pos.z+=Math.sign(dz||1)*b
 }
 const deck=floor(pos,Math.max(was.y,pos.y)+.15)
 if(state.ground&&pos.y-deck-feet>.8){state.ground=false;state.landing=true}
 if(state.ground)pos.y=deck+feet
 else if(state.landing&&!state.aim&&pos.y<=deck+feet&&state.jump<=0){
 pos.y=deck+feet
 state.ground=true;state.landing=false;state.jump=0;state.impact=.38
 beep(107,27,.25,'triangle');landFX()
 }else if(!state.landing)pos.y=Math.max(pos.y,deck+feet+(state.lift>0?0:1.5))
 const dx=pos.x-was.x,dz=pos.z-was.z
 state.move=Math.hypot(dx,dz)/dt||0
 state.step+=Math.hypot(dx,dz)*1.37
 shadow.position.set(pos.x,deck+.035,pos.z)
 shadow.visible=pos.y-deck<15
 shadow.material.opacity=.75*Math.max(0,1-(pos.y-deck-feet)/13)
 for(const j of jets)j.visible=!state.ground&&!state.jump
 }
 function animate(bank,pitch,roll,side){
 const crouch=Math.sin(Math.PI*state.impact/.38)
 if(state.ground||state.jump){
 const strength=Math.min(1,state.move/10)
 body.position.y=-.31*crouch+Math.abs(Math.sin(state.step))*.07*strength
 body.rotation.set(-.22*strength-.39*crouch,.12*Math.sin(state.step)*strength,-roll*side*.39)
 helmet.rotation.x=pitch*.48
 for(let i=0;i<2;i++){
 const swing=Math.sin(state.step+i*Math.PI)*strength
 legs[i].rotation.set(.12+.68*swing+.72*crouch+(state.jump?.55:0),0,(i?1:-1)*.14)
 knees[i].rotation.x=-.19-.77*Math.max(0,-swing)-1.25*crouch-(state.jump?.74:0)
 arms[i].rotation.x=.11-.63*swing
 }
 }else{
 body.rotation.x=-.08+pitch*.23-.21*state.lift
 body.rotation.z=-bank*.22-roll*side*.85
 helmet.rotation.x=pitch*.52
 legs[0].rotation.x+=.24
 knees[0].rotation.x-=.29
 arms[0].rotation.z-=.2;arms[1].rotation.z+=.2
 }
 }
 reset()
 return Object.assign(state,{movePilot:move,animate,reset,land,launch,jumpUp:jump,floor})
}
