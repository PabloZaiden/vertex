const focusRadius=1200
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))

// Soft camera assists can follow a mission or a finisher. Explicit focus
// owns the camera until the pilot releases it or tracking is lost.
export function orbit(hud,select,{foes,pos,blocked,view,releaseView,onFocus,enabled,selecting=()=>false,autoMode=()=>false}){
 let pointer=null,lost=0,lookTime=0
 const button=document.getElementById('focus')
 const state={x:0,y:0,target:null,auto:false,pinned:false,free:false,
 reset(keepMode=false){
 pointer=null;state.x=state.y=lost=lookTime=0
 if(!keepMode||!state.pinned)state.target=null
 if(!keepMode){state.auto=autoMode();state.pinned=state.free=false}
 sync()
 },
 release(){pointer=null},
 assist(f){
 if(!state.free&&!state.pinned)state.target=f
 },
 pin(f){
 if(!f||f.h<=0)return
 state.target=f;state.pinned=true;state.free=false;lost=lookTime=0
 sync();onFocus(f)
 },
 unlock(){
 // Retain the current framing and ease back behind the pilot in update().
 releaseView()
 lookTime=0
 state.auto=false;state.free=true;state.pinned=false;state.target=null;lost=0
 sync()
 },
 toggle(){
 if(!enabled())return
 if(state.pinned||state.auto){state.unlock();return}
 if(autoMode()){state.auto=true;sync();return}
 const f=choose()
 if(f)state.pin(f)
 else onFocus(null)
 },
 next(old){
 if(autoMode()){state.auto=true;state.target=null;state.pinned=false;lost=0;sync();return}
 const f=choose(old)
 if(f)state.pin(f)
 else state.unlock()
 },
 cycle(direction){
 if(!enabled())return
 if(!state.pinned){if(!state.auto)state.toggle();return}
 const angle=f=>Math.atan2(f.g.position.x-pos.x,pos.z-f.g.position.z)
 const from=angle(state.target)
 let best=Infinity,pick=null
 for(const f of foes){
 if(f===state.target||!available(f))continue
 const gap=(direction*(angle(f)-from)+Math.PI*2)%(Math.PI*2)
 if(gap<best){best=gap;pick=f}
 }
 if(pick)state.pin(pick)
 },
 look(dx,dy,hold=false){
 if(state.pinned||!enabled())return
 // Camera deltas are always upright. Clamp the world angle, not the
 // offset from the suit, so looking down still works during a climb.
 const {pitch}=view()
 state.x=wrap(state.x+dx)
 state.y+=Math.max(-1.25,Math.min(1.29,pitch+dy))-pitch
 state.target=null
 state.free=true
 lookTime=hold?Infinity:1.15
 releaseView()
 },
 compensate(dx,dy){
 // Keep the world-space view steady while steering under a lock or looking around.
 if(!state.pinned&&lookTime<=0)return
 state.x=wrap(state.x-dx)
 state.y-=dy
 },
 update(dt,pos,yaw,pitch,flying=true){
 if(state.auto&&!state.pinned){
 const pick=choose()
 if(pick)state.pin(pick)
 }
 let f=state.target
 if(state.pinned&&f){
 const gone=f.h<=0||!foes.includes(f)||pos.distanceTo(f.g.position)>(autoMode()?focusRadius:245)
 const hidden=!autoMode()&&(f.cloaked||blocked(pos,f.g.position)<1)
 lost=hidden?lost+dt:0
 if(gone||lost>=1.1){
 state.next(f);f=state.target
 if(!f)return
 }
 button.classList.toggle('obscured',lost>0)
 }
 if(f){
 const p=f.g.position,dx=p.x-pos.x,dz=p.z-pos.z
 const ease=1-Math.exp(-dt*(state.pinned?10:7))
 state.x=wrap(state.x+wrap(Math.atan2(-dx,-dz)-yaw-state.x)*ease)
 state.y+=(Math.atan2(p.y-pos.y,Math.hypot(dx,dz))-pitch-state.y)*ease
 }else{
 // Hold a stationary view for aiming. Resume chase gently after the
 // player releases the camera in forward flight.
 if(lookTime>0){
 if(flying&&!pointer?.moved)lookTime=Math.max(0,lookTime-dt)
 return
 }
 const k=Math.exp(-dt*3.5)
 state.x*=k;state.y*=k
 }
 }}
 function sync(){
 button.setAttribute('aria-pressed',String(state.auto||state.pinned))
 button.setAttribute('aria-label',state.auto?'Disable auto focus':state.pinned?'Release target':'Focus enemy')
 button.querySelector('span').textContent=state.auto?'AUTO':state.pinned?'FREE':'FOCUS'
 button.classList.remove('obscured')
 hud.classList.toggle('focused',state.pinned)
 }
 function available(f){
 return f.h>0&&!f.grabbed&&(autoMode()?pos.distanceTo(f.g.position)<=focusRadius:!f.cloaked&&pos.distanceTo(f.g.position)<=210&&blocked(pos,f.g.position)===1)
 }
 function choose(except){
 const {yaw,pitch}=view()
 let best=Infinity,pick=null
 for(const f of foes){
 if(f===except||!available(f))continue
 const p=f.g.position,d=pos.distanceTo(p)
 const dx=p.x-pos.x,dz=p.z-pos.z
 const angle=Math.hypot(wrap(Math.atan2(-dx,-dz)-yaw),Math.atan2(p.y-pos.y,Math.hypot(dx,dz))-pitch)
 const score=angle+d*.005+(d>115?.44:0)-(f.raid?.3:0)-(f.module==='relay'||f.module==='core'?1.1:0)
 if(score<best){best=score;pick=f}
 }
 return pick
 }
 button.onpointerdown=e=>{if(e.button===0)state.toggle()}
 button.onclick=e=>{if(e.detail===0)state.toggle()}
 sync()
 hud.addEventListener('pointerdown',e=>{
 if(pointer||!enabled()||e.target.closest('button,#pad,input,select'))return
 if(selecting()){
 const rect=hud.getBoundingClientRect()
 state.cycle(e.clientX<rect.left+rect.width/2?-1:1)
 return
 }
 pointer={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false}
 hud.setPointerCapture(e.pointerId)
 })
 hud.addEventListener('pointermove',e=>{
 if(!pointer||pointer.id!==e.pointerId)return
 const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y
 if(!pointer.moved&&Math.hypot(dx,dy)<5)return
 pointer.moved=true
 const a=-dx*5.6/hud.clientWidth,b=-dy*2.7/hud.clientHeight
 state.look(a,b)
 pointer.x=e.clientX;pointer.y=e.clientY
 })
 hud.addEventListener('pointerup',e=>{
 if(!pointer||pointer.id!==e.pointerId)return
 if(!pointer.moved&&enabled()){
 const rect=hud.getBoundingClientRect()
 const f=select(e.clientX-rect.left,e.clientY-rect.top)
 if(f===state.target&&f&&state.pinned)state.unlock()
 else if(f){state.auto=false;state.pin(f)}
 else if(!state.pinned)state.target=null
 }
 pointer=null
 })
 hud.addEventListener('lostpointercapture',e=>{if(pointer?.id===e.pointerId)pointer=null})
 return state
}
