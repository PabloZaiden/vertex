// Capture is optional. Safari can cancel or redirect a contact during
// browser gestures, orientation changes and app switches.
export function touchStick(surface,knob,steer,neutral){
 let owner=null,touch=false
 function reset(){
 if(owner===null)return
 const id=owner
 owner=null
 knob.style.transform=''
 neutral()
 try{if(surface.hasPointerCapture(id))surface.releasePointerCapture(id)}catch{}
 }
 function move(e){
 if(e.pointerId!==owner)return
 if(!touch&&e.buttons===0)return reset()
 const b=surface.getBoundingClientRect()
 const x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2
 const scale=Math.max(31,Math.hypot(x,y))
 knob.style.transform='translate('+x*31/scale+'px,'+y*31/scale+'px)'
 steer(owner,x/scale,-y/scale)
 }
 surface.addEventListener('pointerdown',e=>{
 if(e.button!==0)return
 e.preventDefault()
 // Only a fresh press inside this stick can supersede an orphaned press.
 reset()
 owner=e.pointerId
 touch=e.pointerType==='touch'
 try{surface.setPointerCapture(owner)}catch{}
 move(e)
 })
 function end(e){if(e.pointerId===owner)reset()}
 window.addEventListener('pointermove',move,true)
 for(const name of ['pointerup','pointercancel'])window.addEventListener(name,end,true)
 surface.addEventListener('lostpointercapture',e=>{
 if(!surface.hasPointerCapture?.(e.pointerId))end(e)
 })
 for(const name of ['touchend','touchcancel'])window.addEventListener(name,e=>{
 if(touch&&!e.touches.length)reset()
 },{capture:true,passive:true})
 for(const name of ['blur','pagehide','orientationchange'])window.addEventListener(name,reset)
 screen.orientation?.addEventListener?.('change',reset)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()})
 return reset
}
