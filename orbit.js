const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
export function orbit(hud,select,steer){
 let pointer=null
 const state={x:0,y:0,target:null,
 reset(){pointer=null;state.x=state.y=0;state.target=null},
 release(){pointer=null},
 update(dt,pos,yaw,pitch){

 const f=state.target
 if(f){
 const p=f.g.position,dx=p.x-pos.x,dz=p.z-pos.z
 const ease=1-Math.exp(-dt*7)
 state.x=wrap(state.x+wrap(Math.atan2(-dx,-dz)-yaw-state.x)*ease)
 state.y+=(Math.atan2(p.y-pos.y,Math.hypot(dx,dz))-pitch-state.y)*ease
 }else{
 const k=Math.exp(-dt*3.5)
 state.x*=k;state.y*=k
 }
 }}
 hud.addEventListener('pointerdown',e=>{
 if(pointer||e.target.closest('button,#pad,input,select'))return
 pointer={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false}
 hud.setPointerCapture(e.pointerId)
 })
 hud.addEventListener('pointermove',e=>{
 if(!pointer||pointer.id!==e.pointerId)return
 const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y
 if(!pointer.moved&&Math.hypot(dx,dy)<5)return
 pointer.moved=true;state.target=null
 steer(state.x-dx*5.6/hud.clientWidth,state.y-dy*2.7/hud.clientHeight)
 state.x=state.y=0
 pointer.x=e.clientX;pointer.y=e.clientY
 })
 hud.addEventListener('pointerup',e=>{
 if(!pointer||pointer.id!==e.pointerId)return
 if(!pointer.moved){
 const rect=hud.getBoundingClientRect()
 const f=select(e.clientX-rect.left,e.clientY-rect.top)
 state.target=state.target===f?null:f
 }
 pointer=null
 })
 hud.addEventListener('lostpointercapture',e=>{if(pointer?.id===e.pointerId)pointer=null})
 return state
}
