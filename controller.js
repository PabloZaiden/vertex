import {padGuide} from './padGuide.js'

const $=id=>document.getElementById(id)
const dead=.16
function readStick(raw,i,out){
 const x=raw?.[i]||0,y=raw?.[i+1]||0,r=Math.hypot(x,y)
 const scale=r<=dead?0:Math.min(1,(r-dead)/(1-dead))/r
 out[i]=x*scale;out[i+1]=y*scale
}

// Keep gamepad state separate from keyboard and touch so that unplugging
// never releases somebody else's input or commits a held throw.
export function controller(api){
 const mobile=navigator.userAgentData?.mobile||/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||
 (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
 $('gyroChoice').hidden=$('gyroOptions').hidden=$('motion').hidden=!mobile
 if(!mobile){$('touch').textContent='Play';$('touch').classList.add('primary')}
 const guide=padGuide(),app=$('app')
 const axes=[0,0,0,0]
 let index=null,previous=0,bits=0,moving=false,blocked=0,delta=0
 const held=i=>!!(bits&1<<i)
 const edge=i=>held(i)&&!(previous&1<<i)
 const state={active:false,axes,fire:false,hit:false,grabbing:false,poll,clear,rumble}
 function rumble(strength,duration){
 if(!state.active||index===null)return
 try{
 const motor=navigator.getGamepads()[index]?.vibrationActuator
 motor?.playEffect?.('dual-rumble',{duration,strongMagnitude:strength,weakMagnitude:strength*.7})?.catch(()=>{})
 }catch{}
 }
 function clear(){
 delta=0;state.fire=state.hit=state.grabbing=false
 axes.fill(0)
 }
 function mode(on){
 if(state.active===on)return
 api.release()
 state.active=on
 app.classList.toggle('usingPad',on)
 $('touch').textContent=on||!mobile?'Play':'Joystick'
 $('gripMeter').querySelector('span').textContent=on?'STICK TO AIM · RELEASE TO THROW':'DRAG TO AIM · RELEASE TO THROW'
 }
 function manual(){
 if(!state.active)return
 blocked=bits
 mode(false)
 }
 app.addEventListener('pointerdown',manual,true)
 window.addEventListener('keydown',e=>{
 manual()
 if(!guide.panel.hidden){
 if(e.code==='Escape')guide.close()
 e.stopImmediatePropagation()
 }
 },true)
 function disconnect(){
 if(state.active)mode(false)
 index=null;moving=false;bits=previous=blocked=0;clear()
 }
 window.addEventListener('gamepaddisconnected',e=>{if(e.gamepad.index===index)disconnect()})
 function poll(dt){
 let pads
 try{pads=navigator.getGamepads?.()}catch{}
 let device=pads?.[index]
 if(!device||device.connected===false||device.mapping!=='standard'){
 if(index!==null)disconnect()
 if(pads)for(const pad of pads)if(pad?.mapping==='standard'&&pad.connected!==false){device=pad;index=pad.index??0;break}
 }
 if(!device||index===null){guide.update(null,held,axes);return}
 readStick(device.axes,0,axes);readStick(device.axes,2,axes)
 previous=bits;bits=0
 for(let i=0;i<16;i++){
 const b=device.buttons[i]
 if(b?.pressed||b?.value>.12)bits|=1<<i
 }
 blocked&=bits
 bits&=~blocked
 const motion=axes.some(v=>Math.abs(v)>.075)
 const wake=(bits&~previous)||(motion&&!moving)
 moving=motion
 guide.update(device,held,axes)
 if(document.hidden)return
 if(!state.active&&wake){
 mode(true)
 // release() clears the previous input source, including cached axes.
 readStick(device.axes,0,axes);readStick(device.axes,2,axes)
 }
 if(!state.active){axes.fill(0);return}
 if(!guide.panel.hidden){
 if(edge(1)||edge(9))guide.close()
 else if(edge(14)||edge(15))guide.select(edge(15))
 return
 }
 if(!$('menu').hidden){
 menu(dt)
 return
 }
 if(!$('skipShot').hidden&&!$('film').hidden){if(edge(0)||edge(9))$('skipShot').click();return}
 if(!api.playing())return
 if(edge(9)){api.pause();return}
 if(edge(8))api.cycleRange()
 if(edge(11))api.focus()
 if(edge(14)||edge(15))api.form(edge(14)?-1:1)
 if(edge(10))api.reverse()
 if(edge(1))api.dodge()
 if(edge(4))api.anti()
 if(edge(13)){state.grabbing=api.grab();if(!state.grabbing)api.cycle(1)}
 if(previous&(1<<13)&&!held(13)){api.releaseGrab();state.grabbing=false}
 if(edge(12))api.land()
 if(edge(2))api.special()
 if(edge(3))api.emp()
 if(previous&4&&!held(2))api.releaseSpecial()
 state.fire=held(0)
 state.hit=held(5)
 if(edge(5))api.trigger()
 const pressure=i=>held(i)?device.buttons[i].value||1:0
 const change=pressure(7)-pressure(6)
 if(!change||state.grabbing)delta=0
 else{
 if(delta*change<0)delta=0
 // A very short tap still moves the lever one detent.
 const travel=change*dt*210
 delta+=edge(change>0?7:6)?Math.sign(change)*Math.max(5,Math.abs(travel)):travel
 const step=Math.trunc(delta/5)*5
 if(step){api.speed(step);delta-=step}
 }
 }
 function menu(dt){
 const area=$('menu')
 if(edge(9)){(document.body.classList.contains('debug')?$('touch'):area.querySelector('#playType [aria-pressed=true]')).click();return}
 const items=[...area.querySelectorAll('button:not(:disabled),input,select')].filter(el=>el.getClientRects().length&&!el.matches('[data-full],#motion'))
 if(!items.length)return
 let i=items.indexOf(document.activeElement)
 if(i<0)i=Math.max(0,items.indexOf($('playType').querySelector('[aria-pressed=true]')))
 const dir=edge(12)||edge(14)?-1:edge(13)||edge(15)?1:0
 const item=items[(i+dir+items.length)%items.length]
 if(item!==document.activeElement)item.focus()
 if(edge(0)){
 if(item.tagName==='SELECT'){
 do{item.selectedIndex=(item.selectedIndex+1)%item.options.length}while(item.options[item.selectedIndex].disabled)
 item.dispatchEvent(new Event('change'))
 }else item.click()
 }
 }
 return state
}
