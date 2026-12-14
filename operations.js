import {scenery} from './scenery.js'
const $=id=>document.getElementById(id)
export function operations(api){
 const {foes,pos,locomotion:pilot}=api,env=scenery(api)
 const drill=new URLSearchParams(location.search).get('practice')
 const practice=['movement','focus','grip'].includes(drill)
 const data={sky:!practice,mode:practice?'practice':'rush',drill:practice?drill:null,
 attack:1,melee:1,resist:1,agility:1,charge:1,cooldown:.54,range:115,scan:0,paused:false}
 function describe(){
 const training=data.mode==='practice'
 $('fullGame').setAttribute('aria-pressed',!training)
 $('practice').setAttribute('aria-pressed',training)
 $('drills').hidden=!training
 for(const button of document.querySelectorAll('#modes [data-mode],#modes [data-drill]')){
 button.setAttribute('aria-pressed',training?button.dataset.drill===data.drill:button.dataset.mode===(data.sky?'sky':data.mode))
 }
 if(data.mode==='practice'){
 if(data.drill==='movement'){
 $('record').textContent='PRACTICE   /   MOVEMENT'
 $('info').textContent='Land on the avenue. Walk, run or jump. Tap Launch to hover or raise the throttle to fly.'
 $('tip').textContent='Drag to look · Steer with the left stick at any speed'
 return
 }
 if(data.drill==='focus'){
 $('record').textContent='PRACTICE   /   TARGET FOCUS'
 $('info').textContent='Tap Focus to track a rival. Eliminate it to switch targets. Tap Free to release the camera.'
 $('tip').textContent='Practice · No progress saved · T on keyboard or R3 on gamepad'
 return
 }
 $('record').textContent='PRACTICE   /   AIR GRAB'
 $('info').textContent='Hold Grab, drag to aim, then release to throw. Tap for a quick slam. Dodge to break away.'
 $('tip').textContent='Practice · No progress saved · G + WASD on keyboard'
 return
 }
 if(data.sky){
 $('record').textContent='SKYBREAK   /   TRANSFORM'
 $('info').textContent='Hold Missiles to mark, release to fire. Anti uses one shared missile per threat. Focus tracks within 1,200 m in any direction.'
 $('tip').textContent='G Form · F Gun/Punch · H Grab · E Missiles · R Anti · Q Dodge'
 return
 }
 }
 function init(){
 api.equip(0)
 $('objective').hidden=data.mode!=='practice'
 document.body.classList.toggle('drill',data.mode==='practice')
 if(data.mode==='practice'){
 const targets=data.drill==='movement'?[]:data.drill==='focus'?[[0,0,126,114,0,1],[1,-27,132,101,0,2],[4,32,122,93,0,3]]:[[0,0,52,120,0,1]]
 for(const f of api.spawn(targets,1))f.practice=true
 }
 describe()
 }
 function update(dt,time){
 env.update({mode:data.mode,time,pos})
 if(data.mode!=='practice')return
 const prompt=foes.length?(data.drill==='focus'?'Targets '+foes.length+'/3 · Restart':'Grab drill · Restart'):'Repeat drill'
 if($('objective').textContent!==prompt)$('objective').textContent=prompt
 }
 function scanNow(){if(data.sky)api.transform()}
 $('scan').onclick=scanNow
 $('objective').onclick=()=>{api.release();api.restart()}
 $('stance').onclick=()=>{if(data.sky)api.robot();else api.unlock();pilot.land()}
 $('jump').onclick=pilot.jumpUp
 let lastDrill=data.drill||'movement'
 function select(drill=null){
 if(data.drill===drill)return
 if(drill)lastDrill=drill
 data.sky=!drill;data.mode=drill?'practice':'rush';data.drill=drill
 const url=new URL(location.href)
 url.searchParams.delete('mode')
 if(drill)url.searchParams.set('practice',drill)
 else url.searchParams.delete('practice')
 if(['http:','https:'].includes(url.protocol))history.replaceState(history.state,'',url)
 api.restart();$('title').textContent='VERTEX'
 }
 $('fullGame').onclick=()=>select()
 $('practice').onclick=()=>select(lastDrill)
 for(const b of document.querySelectorAll('[data-drill]'))b.onclick=()=>select(b.dataset.drill)
 return Object.assign(data,{init,update,describe,scanNow})
}
