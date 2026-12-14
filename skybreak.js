import * as T from 'three'
import {firstContact,salvoCapacity as capacity} from './comets.js'

const V=T.Vector3
const $=id=>document.getElementById(id)
const names=['JET','HYBRID','ROBOT']
const reloadInterval=4/capacity
const maxSpeed=[270,160,90],turnSpeed=[1.52,2.5,2.04]

// The same swept wings and twin engine housings fold onto the robot's back.
function airframe({hero,body,helmet,arms,legs,knees,shell,group,part,glow,combinePanels}){
 const root=group(hero),keel=group(root),wings=[],engines=[]
 const mechanisms=[],box=new T.BoxGeometry(),slate=0x566e87
 const pearl=0xd5e4ef,ink=0x172840,trim=0xff682b,ice=0xb9f6ff
 function panel(parent,points,y,depth,color){
 const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,z)))
 const geo=new T.ExtrudeGeometry(shape,{depth,bevelThickness:.022,bevelSize:.022,bevelSegments:1})
 geo.rotateX(Math.PI/2)
 part(parent,color,0,y,0,1,1,1,geo)
 }
 panel(keel,[[0,-3.45],[.58,-1.36],[.85,.86],[.48,1.85],[-.48,1.85],[-.85,.86],[-.58,-1.36]],.14,.4,pearl)
 panel(keel,[[0,-2.81],[.38,-1.26],[.33,1.38],[0,1.83],[-.33,1.38],[-.38,-1.26]],.21,.08,ink)
 const canopy=part(keel,0x1a7195,0,.22,-1.09,.74,.67,2.38,new T.SphereGeometry(.5,20,12))
 canopy.rotation.x=-.09
 part(keel,ice,0,.39,.47,.074,.055,1.19)
 for(const s of [-1,1]){
 const wing=group(root),engine=group(root)
 wings.push(wing);engines.push(engine)
 const sheet=(points,y,d,c)=>panel(wing,points.map(([x,z])=>[s*x,z]),y,d,c)
 sheet([[0,-1.49],[3.93,1.32],[3.81,1.58],[1.57,1.24],[.55,1.87],[0,1.44]],.07,.155,pearl)
 sheet([[.27,-.98],[3.66,1.36],[2.37,1.1],[.34,.08]],.11,.046,ink)
 sheet([[1.05,.54],[2.32,1.08],[1.57,1.06],[.54,1.5]],.12,.05,trim)
 sheet([[3.02,.74],[3.95,1.31],[3.81,1.59],[3.36,1.52]],.13,.15,trim)
 part(wing,ice,s*3.8,.14,1.4,.18,.072,.14)
 part(wing,slate,s*2.45,.019,1.31,1.79,.092,.117,box).rotation.y=-s*.148
 const flap=group(wing),rotor=group(engine)
 mechanisms.push({flap,rotor,light:glow(engine,0,0,2.41,1,0x389cff)})
 flap.position.set(s*1.64,.045,1.187)
 panel(flap,[[0,0],[s*1.65,.25],[s*1.48,.46],[s*.06,.32]],0,.063,ink)
 panel(flap,[[s*.08,.05],[s*1.5,.27],[s*1.44,.39],[s*.12,.29]],.025,.02,slate)
 sheet([[.4,-.76],[3.03,1.09],[1.52,.47],[.42,-.23]],.146,.02,slate)
 for(let j=0;j<6;j++){
 const x=1.04+j*.103
 part(wing,ink,s*x,.151,.36+j*.058,.054,.017,.29,box).rotation.y=s*.32
 }
 for(let j=0;j<3;j++)part(wing,j===2?trim:pearl,s*(2.5+j*.13),.157,1.09+j*.05,.065,.018,.28,box).rotation.y=s*.36
 // Faceted intake, armoured spine and a recessed rotating turbine.
 const tube=(parent,color,z,a,b,len,open=false)=>{
 const m=part(parent,color,0,0,z,1,1,1,new T.CylinderGeometry(a,b,len,16,1,open))
 m.rotation.x=Math.PI/2
 return m
 }
 tube(engine,ink,-1.03,.43,.23,1.32)
 tube(engine,slate,.6,.39,.435,2.02)
 tube(engine,ink,1.88,.36,.41,.62)
 tube(engine,slate,2.23,.37,.35,.24,true)
 tube(engine,ice,2.21,.303,.303,.025)
 tube(rotor,ink,2.27,.073,.143,.17)
 for(let j=0;j<16;j++){
 const a=j*Math.PI/8,x=Math.cos(a),y=Math.sin(a)
 part(engine,j%2?slate:0x8794a0,x*.371,y*.371,2.1,.045,.121,.44,box).rotation.set(0,-.12,a,'ZYX')
 part(rotor,ink,x*.19,y*.19,2.25,.189,.033,.053,box).rotation.set(.5,0,a+.31,'ZXY')
 }
 for(const z of [-.61,1.6,1.71])tube(engine,z<0?trim:ink,z,.446,.446,.052)
 for(const side of [-1,1]){
 const skin=part(engine,pearl,side*.255,.235,.28,.382,.18,2.55)
 skin.rotation.set(.035,0,-side*.66)
 }
 part(engine,ink,0,.412,.2,.267,.093,2.56)
 for(let j=0;j<9;j++)part(engine,slate,0,.47,-.92+j*.109,.223,.034,.045,box).rotation.x=.38
 const fin=group(engine)
 fin.position.set(.06*s,.35,.32)
 fin.rotation.set(0,-Math.PI/2,-s*.39,'ZXY')
 shell(fin,1,ink,[[0,0],[1.11,1.22],[1.67,1.28],[1.41,.36],[1.49,0]],-.061,.122)
 for(const side of [-1,1]){
 shell(fin,1,slate,[[.21,.11],[1.09,1.09],[1.45,1.1],[1.18,.22]],side*.071-.008,.016,.005)
 shell(fin,1,trim,[[1,1.11],[1.11,1.23],[1.68,1.29],[1.65,1.16]],side*.071-.008,.016,.005)
 }
 combinePanels(fin);combinePanels(rotor);combinePanels(flap)
 combinePanels(wing);combinePanels(engine)
 }
 combinePanels(keel)
 // Segmented plating moves with the original leg and shoulder joints.
 const armor=[]
 function mount(bone){
 const g=group(bone);armor.push(g);return g
 }
 const helm=mount(helmet),chest=mount(body)
 part(helm,ink,0,.308,-.14,.51,.32,.44)
 part(helm,ice,0,.313,-.372,.42,.055,.025)
 part(helm,pearl,0,.48,-.04,.41,.163,.54)
 for(let i=0;i<2;i++){
 const s=i?1:-1
 part(helm,trim,s*.24,.42,0,.045,.47,.122).rotation.z=-s*.2
 shell(helm,s,pearl,[[.02,.49],[.22,.52],[.29,.36],[.176,.35],[.018,.405]],-.415,.35)
 shell(helm,s,slate,[[.24,.35],[.31,.31],[.19,.1],[.08,.07],[.15,.26]],-.399,.39)
 shell(helm,s,ink,[[0,.278],[.14,.26],[.08,.08],[0,.055]],-.42,.2)
 for(let j=0;j<3;j++)part(helm,slate,s*.061,.22-j*.041,-.427,.088,.016,.021,box)
 const pauldron=mount(arms[i])
 shell(pauldron,s,ink,[[-.18,.21],[.23,.23],[.39,-.09],[.18,-.23],[-.18,-.12]],-.302,.614)
 shell(pauldron,s,pearl,[[-.19,.22],[.08,.34],[.36,.24],[.48,-.035],[.28,-.09],[.04,.097],[-.18,.07]],-.365,.73)
 for(const face of [-1,1]){
 for(let j=0;j<4;j++)part(pauldron,slate,s*(.092+j*.057),.197-j*.024,face*.38,.032,.123,.021,box).rotation.z=-s*.31
 part(pauldron,trim,s*.135,-.061,face*.323,.31,.043,.027,box).rotation.z=-s*.32
 }
 const thigh=mount(legs[i]),shin=mount(knees[i])
 shell(thigh,s,slate,[[-.13,-.09],[.15,-.06],[.21,-.28],[.129,-.58],[-.11,-.53]],-.214,.424)
 shell(shin,s,ink,[[-.158,.02],[.16,.045],[.224,-.39],[.15,-.75],[-.137,-.7]],-.21,.45)
 shell(shin,s,pearl,[[-.14,-.11],[.08,.01],[.207,-.21],[.082,-.65],[-.045,-.52]],-.28,.11)
 part(shin,slate,s*.18,-.058,0,.205,.094,.205,new T.CylinderGeometry(.5,.5,1,12)).rotation.z=Math.PI/2
 for(let j=0;j<5;j++)part(shin,j?slate:ice,0,-.25-j*.071,.256,.241,.037,.051,box).rotation.x=.3
 shell(chest,s,ink,[[0,.53],[.32,.6],[.52,.34],[.27,-.08],[0,.019]],-.341,.19)
 shell(chest,s,pearl,[[.02,.46],[.28,.56],[.51,.399],[.352,.19],[.06,.12]],-.4,.13)
 shell(chest,s,slate,[[.058,.38],[.39,.445],[.349,.303],[.128,.227]],-.422,.025)
 part(chest,ice,s*.207,.301,-.443,.217,.034,.025,box).rotation.z=s*.31
 for(let j=0;j<4;j++)shell(chest,s,j===3?trim:slate,[[.019,.051],[.316,.137],[.235,-.044],[.019,-.082]].map(([x,y])=>[x,y-j*.133]),-.325+j*.014,.165,.008)
 }
 for(const g of armor)combinePanels(g)
 let form=0
 function pose(dt,mode,pitch,bank,roll,speed=0){
 form=T.MathUtils.damp(form,mode,10,dt)
 const legs=T.MathUtils.smoothstep(form,0,1),fold=T.MathUtils.smoothstep(form,1,2)
 body.visible=legs>.035
 body.scale.setScalar(Math.max(.01,legs))

 root.rotation.set(pitch*(1-fold)-.15*legs,-.05*bank,-bank*.65*(1-fold)+roll,'YXZ')
 root.position.set(0,.35*legs,.5*legs)
 keel.scale.set(1-.5*fold,1-.53*fold,1-.48*legs-.31*fold)
 keel.rotation.x=1.45*fold
 for(let i=0;i<2;i++){
 const s=i?1:-1,w=wings[i],e=engines[i]
 const {flap,rotor,light}=mechanisms[i]
 const thrust=T.MathUtils.clamp(speed/75,0,1)
 rotor.rotation.z+=s*dt*(3+19*thrust)
 light.scale.setScalar(.85+thrust*.91)
 if(!dt)flap.rotation.x=legs*.31
 flap.rotation.x=T.MathUtils.damp(flap.rotation.x,T.MathUtils.clamp(pitch*.52+s*bank,-.67,.67)+legs*.31,12,dt)
 w.position.set(s*(.65-.36*fold),.08+.21*legs,.07)
 w.rotation.set(0,-s*(.25*legs+.46*fold),s*(.09+.38*legs+.7*fold))
 w.scale.setScalar(1-.29*legs-.49*fold)
 e.position.set(s*(1.06-.43*fold),-.07,.04)
 e.rotation.x=1.11*legs+.44*fold
 e.scale.setScalar(1-.32*legs-.42*fold)
 }
 }
 function reset(mode){
 form=mode
 pose(0,mode,0,0,0)
 }
 return {pose,reset}
}

export function skybreak(api){
 const {scene,pos,foes,shots,missiles,hostile,cue,hitEnemy,blocked,orbit,glow,ports,cam}=api
 const frame=airframe(api)
 const tracers=Array.from({length:3},()=>{
 const line=new T.Mesh(new T.BoxGeometry(.055,.055,1),new T.MeshBasicMaterial({color:0xffdc75}))
 line.life=0;line.visible=false;scene.add(line)
 return line
 })
 const core=new T.SphereGeometry(.27,8,6),amber=new T.MeshBasicMaterial({color:0xff771a})
 const sparks=Array.from({length:15},()=>{
 const g=new T.Group();scene.add(g);g.visible=false
 g.add(new T.Mesh(core,amber))
 glow(g,0,0,0,3.4,0xff9331);glow(g,0,0,0,1.7,0xffffda)
 return {g}
 })
 const state={mode:0,ammo:capacity,reload:0,locks:[]}
 let held=false,interval=0,gun=0,round=0
 function cancel(){held=false;interval=0;state.locks.length=0}
 function reset(mode){
 $('throttle').min=mode===0?35:0
 $('throttle').max=maxSpeed[mode]
 cancel();Object.assign(state,{mode,ammo:capacity,reload:0})
 gun=round=0
 for(const line of tracers){line.visible=false;line.life=0}
 for(const {g} of sparks)g.visible=false
 warning.hidden=true
 frame.reset(mode)
 document.body.classList.add('sky')
 $('fire').hidden=mode===0
 $('fire').lastChild.textContent='GUN'
 $('scan').textContent='FORM'
 $('nova').firstElementChild.textContent='ANTI'
 $('nova').setAttribute('aria-label','Launch anti-missiles')
 $('skyStatus').hidden=false
 }
 function change(mode=(state.mode+1)%3){
 if(api.busy())return
 if(mode!==2&&(api.pilot.ground||api.pilot.landing))api.pilot.launch()
 state.mode=mode
 $('fire').hidden=mode===0
 $('throttle').min=mode===0?35:0
 $('throttle').max=maxSpeed[mode]
 api.setCruise(mode===0?175:0)
 cue('transform',mode-1)
 api.message(names[mode]+['  /  HIGH SPEED','  /  VECTOR HOVER','  /  GROUND READY'][mode])
 }
 function flare(){
 const incoming=shots.filter(s=>!s.evaded&&!s.flare).sort((a,b)=>a.t-b.t)
 if(!state.ammo||!incoming.length){
 api.message(!state.ammo?'RACK EMPTY':shots.some(s=>s.flare&&!s.evaded)?'INTERCEPTING':'NO INCOMING MISSILE')
 return
 }
 incoming.length=Math.min(incoming.length,state.ammo)
 state.ammo-=incoming.length
 state.locks.length=Math.min(state.ammo,state.locks.length)
 cue('intercept',incoming.length)
 for(const s of incoming)s.flare={start:pos.clone(),elapsed:0,duration:T.MathUtils.clamp(s.t*.25,.16,.52)}
 api.message(incoming.some(s=>s.t<=s.flare.duration)?'TOO CLOSE  /  DODGE':'INTERCEPTING  ×'+incoming.length)
 }
 const marker=new V(),warning=$('skyLocks')
 function threats(){
 const active=shots.filter(s=>!s.evaded)
 const urgent=s=>s.t<=(s.flare?s.flare.duration-s.flare.elapsed:.65)||!s.flare&&!state.ammo&&s.t<=reloadInterval-state.reload+.16
 const pending=foes.filter(f=>f.wind>0&&f.h>0).length
 warning.hidden=!active.length&&!pending
 if(!warning.hidden){
 marker.copy(pos).project(cam)
 warning.style.left=(50+marker.x*50)+'%'
 warning.style.top=(50-marker.y*50)+'%'
 const states=active.map(s=>urgent(s)?'urgent':s.flare?'cover':'live')
 for(let i=0;i<pending;i++)states.push('pending')
 const key=states.join(' ')
 if(warning.dataset.states!==key){
 warning.dataset.states=key
 warning.replaceChildren(...states.map(type=>Object.assign(document.createElement('i'),{className:type})))
 }
 }
 // Each intercepted shot has a bright head and four trailing sparks.
 sparks.forEach(({g},i)=>{
 const shot=active[Math.floor(i/5)],effect=shot?.flare
 g.visible=!!effect
 if(!effect)return
 const k=i%5,t=Math.max(0,effect.elapsed/effect.duration-k*.045)
 g.position.lerpVectors(effect.start,shot.g.position,t)
 const bend=Math.sin(Math.PI*t)
 g.position.y+=bend*4
 g.position.x+=bend*(i<5?-6:i<10?6:0)
 g.scale.setScalar((1-.17*k)*(1+t))
 })
 return active.some(urgent)
 }
 function valid(f,acquire=true){
 return f.h>0&&(!acquire||f.visible)&&!f.cloaked&&pos.distanceTo(f.g.position)<220&&blocked(pos,f.g.position)===1
 }
 function freeAim(distance){
 const point=api.aim()
 if(point)return point.clone().lerp(pos,-.02)
 return new V(0,.18,.5).unproject(cam).sub(cam.position).normalize().multiplyScalar(distance).add(cam.position)
 }
 function update(dt,fire,locking,lock,close){
 $('fire').lastChild.textContent=close?'PUNCH':'GUN'
 const {locks}=state
 gun-=dt
 if(state.ammo<capacity){
 state.reload+=dt
 while(state.reload+1e-9>=reloadInterval&&state.ammo<capacity){
 state.ammo++;state.reload=state.ammo===capacity?0:Math.max(0,state.reload-reloadInterval)
 }
 }
 const single=orbit.pinned&&!orbit.auto
 const open=Math.min(state.ammo,missiles.available())
 for(let i=locks.length-1;i>=0;i--){
 if(!valid(locks[i],false)||single&&locks[i]!==orbit.target)locks.splice(i,1)
 }
 if(locking){
 interval=Math.max(-dt,interval-dt)
 if(interval<=0&&locks.length<open){
 const candidates=foes.filter(f=>(!single||f===orbit.target)&&valid(f))
 const score=f=>locks.filter(l=>l===f).length*4+Math.hypot(f.screen.x,f.screen.y-.18)
 candidates.sort((a,b)=>score(a)-score(b))
 if(candidates.length){locks.push(candidates[0]);cue('mark',locks.length);interval+=state.mode===0?.11:.145}
 }
 for(const f of new Set(locks)){
 f.mark.hidden=!f.visible
 f.mark.classList.add('painted')
 f.mark.textContent='×'+locks.filter(l=>l===f).length
 }
 }else if(held){
 let sent=0
 for(const f of locks){
 const port=ports[sent%2],s=sent%2?1:-1
 if(missiles.launch(port.getWorldPosition(new V()),f.g.position.clone(),f,s*(.72+.21*Math.floor(sent/2)),3,sent*.036,port,locks.filter(item=>item===f).length))sent++
 }
 if(!locks.length&&open){
 const start=ports[0].getWorldPosition(new V())
 if(missiles.launch(start,freeAim(260),null,0,3)){
 state.ammo--;cue('launch')
 }
 }else if(sent){state.ammo-=sent;cue('salvo',sent);api.message('RIPPLE  /  '+sent+' AWAY')}
 else api.message(open?'NO CLEAR LOCK':'RACK EMPTY')
 cancel()
 }
 held=locking
 for(const line of tracers){line.life-=dt;line.visible=line.life>0}
 if(state.mode!==0&&fire&&gun<=0){
 gun=state.mode===2?.075:.095
 const line=tracers[round++%tracers.length]
 const start=ports[round%2].getWorldPosition(new V())
 const target=lock&&valid(lock)&&Math.hypot(lock.screen.x,lock.screen.y-.18)<(state.mode===2?.45:.32)?lock:null
 const end=target?target.g.position.clone():freeAim(170)
 const fraction=blocked(start,end)
 end.lerp(start,1-fraction)
 line.position.lerpVectors(start,end,.5);line.lookAt(end);line.scale.z=start.distanceTo(end)
 line.life=.048;line.visible=true;cue('cannon',round%2?1:-1)
 const struck=target&&fraction===1?target:firstContact(foes,start,end)
 if(struck)hitEnemy(struck,1/6,false,true)
 }
 $('hitText').textContent='MISSILES'
 $('novaCharge').textContent=String(state.ammo)
 $('nova').style.setProperty('--energy',100*state.ammo/capacity+'%')
 $('nova').classList.toggle('charged',state.ammo>0)
 const status=names[state.mode]+'   /   '+state.ammo+' OF '+capacity+'   ·   '+locks.length+' LOCKED'
 if($('skyStatus').textContent!==status)$('skyStatus').textContent=status
 $('skyStatus').style.setProperty('--reload',(state.ammo===capacity?100:state.reload/reloadInterval*100)+'%')
 if($('app').classList.contains('usingPad')){
 const text='Y / △ FORM   ·   X / □ MISSILES'+(close?'   ·   RB PUNCH':state.mode?'   ·   RB GUN':'')+'\n↑ ANTI '+$('novaCharge').textContent+'   ·   B / ○ DODGE'+($('grab').hidden?'':'   ·   A / ✕ GRAB')
 if($('padReadout').textContent!==text)$('padReadout').textContent=text
 }
 }
 return Object.assign(state,{turnRate:()=>turnSpeed[state.mode],reset,change,deploy:flare,cancel,update,threats,pose:frame.pose})
}
