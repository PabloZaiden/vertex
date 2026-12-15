import {hudText,hudHidden} from './hudValues.js'
// Capture the original finger. Moving across another HUD button must never
// fire it, and interruption must never be mistaken for a deliberate throw.
export function gripInput(grip,start){
 const el=document.getElementById('grab'),hud=document.getElementById('hud')
 const meter=document.getElementById('gripMeter'),label=document.getElementById('gripLabel')
 let pointer=null,key=false
 function aim(e){
 if(!pointer||e.pointerId!==pointer.id)return
 const scale=Math.min(135,hud.clientHeight*.29,hud.clientWidth*.225)
 grip.aim((e.clientX-pointer.x)/scale,(pointer.y-e.clientY)/scale)
 }
 function cancel(){
 pointer=null;key=false
 if(grip.active)grip.cancel()
 }
 el.onpointerdown=e=>{
 if(pointer||key||e.button!==0||!start())return
 pointer={id:e.pointerId,x:e.clientX,y:e.clientY}
 el.setPointerCapture(e.pointerId)
 }
 el.onpointermove=aim
 el.onpointerup=e=>{
 if(pointer?.id!==e.pointerId)return
 aim(e);pointer=null;grip.release()
 }
 el.onpointercancel=el.onlostpointercapture=e=>{if(e.pointerId===pointer?.id)cancel()}
 window.addEventListener('blur',cancel)
 function update(canGrab,keys,pad){
 if(!grip.active){key=false;pointer=null;pad.grabbing=false}
 if(key&&pad.grabbing){
 const [lx,ly,rx,ry]=pad.axes
 if(rx||ry)grip.aim(rx,-ry)
 else grip.aim(lx,-ly)
 }else if(key)grip.aim(+!!keys.KeyD- +!!keys.KeyA,+!!keys.KeyW- +!!keys.KeyS)
 hudHidden(el,grip.rushing||!grip.active&&!canGrab)
 hudText(el,grip.active?'RELEASE':'GRAB')
 hud.classList.toggle('gripping',grip.active)
 hudHidden(meter,grip.rushing||!grip.active||grip.reaching)
 if(!meter.hidden){
 const info=grip.info
 const kind=grip.throwTarget&&info?.enemy?'THROW AT '+info.enemy.spec.name:({enemy:'INTERCEPT',wall:'FACADE',roof:'ROOFTOP',ground:'SLAM'})[info?.kind]||'THROW'
 meter.style.setProperty('--charge',100*grip.charge+'%')
 meter.style.setProperty('--hold',100*grip.remaining/3.2+'%')
 label.textContent=kind+(info?'  /  '+Math.round(info.distance)+' m':'')+'  ·  '+grip.remaining.toFixed(1)+' s'
 }
 }
 return {update,cancel,down(){if(!pointer&&!key)key=start()},up(){if(key)grip.release();key=false}}
}
