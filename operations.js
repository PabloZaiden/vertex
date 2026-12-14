import {feet,streetHeight} from './locomotion.js'
import * as T from 'three'
import {districts,grid,sector,suits,parts,power,tasks,loadPilot} from './districts.js'
import {escort,airPatrols} from './encounters.js'
import {scenery} from './scenery.js'
const V=T.Vector3,$=id=>document.getElementById(id)
const modes={campaign:'Campaign',roam:'Free Roam',rush:'Survival'}
const bossTips=[
 'Break the shield with a punch or scan its emitter.',
 'Phantom cloaks between passes. Scan to reveal it.',
 'Destroy both escorts to break the carrier shield.',
 'Goliath is grounded. Get behind its frontal armor or strike up close.',
 'Dodge the surge. Its core opens after each shot.',
 'Nemesis mirrors your loadout. Switch between punches and missiles.'
]
const suitColors=[0xae2020,0x63151a,0xe2aa68]
const patrols=['raid','rescue','race','raid','convoy','rescue']
export function operations(api){
 const {scene,glass,pos,cam,foes,locomotion:pilot,materials,cue}=api
 const protection=escort(api),wings=airPatrols(api,districts,reward)
 let tracking=null
 const env=scenery(api),profile=loadPilot()
 const drill=new URLSearchParams(location.search).get('practice')
 const practice=drill==='movement'||drill==='grip'||drill==='focus'
 const sky=!practice&&new URLSearchParams(location.search).get('mode')!=='campaign'
 const data={sky,protection,drill:practice?drill:null,mode:practice?'practice':sky?'rush':'campaign',kind:'',index:0,stage:0,scan:0,target:null,auto:false,ready:false,profile,paused:false}
 let chosen=0,route=[],progress=0,phaseTime=0,clock=0,group=[],started=false,gate=0,radioTime=0,incident=0,incidentAt=0,active=false,story=false,storage=true
 const anchors=districts.map(d=>{
 const candidates=api.buildings.filter(b=>!b.landmark&&b.height>34&&sector(b)===districts.indexOf(d))
 const lot=candidates.sort((a,b)=>Math.hypot(a.x-d.roof[0],a.z-d.roof[1])-Math.hypot(b.x-d.roof[0],b.z-d.roof[1]))[0]
 return new V(lot.x+2,lot.height+.28+feet,lot.z-6)
 })
 const cachePoints=districts.map(d=>new V(d.x-44,155,d.z+44))
 const cacheMarks=cachePoints.map((p,i)=>{
 const g=new T.Group();g.position.copy(p);scene.add(g)
 const mesh=new T.Mesh(new T.OctahedronGeometry(2.3),new T.MeshStandardMaterial({color:districts[i].color,metalness:.64,roughness:.2,emissive:0x123744}))
 g.add(mesh);api.glow(g,0,0,0,8,districts[i].color)
 return g
 })
 const selected=()=>districts[data.index]
 const role=()=>data.mode==='rush'?0:profile.suit
 const routing=()=>data.mode==='rush'?0:profile.power
 const level=()=>1+Math.floor(profile.xp/100)
 function save(){
 try{localStorage.setItem('vertex.pilot.v1',JSON.stringify(profile))}catch{storage=false}
 }
 function speak(text){
 $('radio').textContent=text;radioTime=4.8
 if(profile.voice&&window.speechSynthesis){
 try{
 const line=new SpeechSynthesisUtterance(text)
 line.lang='en-US';line.rate=1.05;window.speechSynthesis.cancel();window.speechSynthesis.speak(line)
 }catch{}
 }
 }
 function reward(xp,credits){
 profile.xp+=xp;profile.credits+=credits;save()
 api.message('+'+xp+' XP  ·  +'+credits+' CR')
 }
 function apply(){
 const model=role(),p=routing(),a=data.mode==='rush'?[0,0,0,0,0,0]:profile.parts
 api.equip(model)
 suitColors.forEach((c,i)=>materials.get(c).color.setHex(suits[model][i+2]))
 data.attack=(model===5?1.22:1)*(p===2?1.35:p===3?.83:1)
 data.melee=1+a[3]*.18+(model===2?.48:0)
 data.resist=(1-a[2]*.115)*(model===2?.76:1)*(p===3?.61:p===2?1.2:1)
 data.agility=1+a[1]*.18+(model===1?.34:0)+(p===1?.5:0)
 data.charge=(1+a[0]*.18)*(model===4?2:1)
 data.cooldown=.54*(1-a[5]*.09)*(model===5?.8:1)
 data.range=115+20*a[4]
 data.stealth=model===3
 }
 function describe(){
 const training=data.mode==='practice'
 $('fullGame').setAttribute('aria-pressed',!training)
 $('practice').setAttribute('aria-pressed',training)
 $('gameModes').hidden=training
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
 $('record').textContent='BLACKOUT   /   TARGET FOCUS'
 $('info').textContent='Tap Focus to track a rival. Eliminate it to switch targets. Tap Free to release the camera.'
 $('tip').textContent='Practice · No progress saved · T on keyboard or R3 on gamepad'
 return
 }
 $('record').textContent='BLACKOUT   /   AIR GRAB'
 $('info').textContent='Hold Grab, drag to aim, then release to throw. Tap for a quick slam. Dodge to break away.'
 $('tip').textContent='Practice · No progress saved · G + WASD on keyboard'
 return
 }
 if(data.sky){
 $('record').textContent='SKYBREAK   /   TRANSFORM'
 $('info').textContent='Jet escapes. Hybrid strafes. Robot punches and grabs. Hold Missiles to spread, release to fire. Tap a target to stack.'
 $('tip').textContent='G Form · F Gun/Punch · H Grab · E Missiles · R Flares · Q Dodge'
 return
 }
 const d=districts[profile.chapter]
 const campaign=data.mode==='campaign'
 $('record').textContent=data.mode==='rush'?'BEST  '+api.best():campaign?(d?'CHAPTER 0'+(profile.chapter+1)+' / 06   ·   '+d.title.toUpperCase():'CAMPAIGN COMPLETE'):'OPEN CITY  /  '+profile.caches.length+' OF 6 CACHES'
 $('info').textContent=data.mode==='rush'?'Survive escalating waves. Chain punches and dodge incoming missiles to charge Nova.':campaign?(d?.brief||'North Bay is back online. Replay the campaign or explore in Free Roam.'):'Choose a district on the map. Respond to calls, hunt for caches or fly your own route.'
 $('tip').textContent=data.mode==='rush'?'Drag to look · Steer with the left stick or tilt.':'Tap the radar for the map, armor and pilot guide.'
 }
 function init(){
 wings.reset();tracking=null
 protection.reset()
 data.scan=radioTime=clock=incident=0;incidentAt=28;data.auto=false
 data.target=null;data.kind='';data.ready=false;data.paused=false;data.guide=null
 active=false;group=[];story=false
 $('radio').hidden=$('objective').hidden=$('waypoint').hidden=$('scanner').hidden=$('escapeHint').hidden=true
 $('hud').classList.toggle('ops',data.mode!=='rush')
 $('scan').classList.remove('on')
 apply()
 document.body.classList.toggle('drill',data.mode==='practice')
 if(data.mode==='practice'){
 const targets=data.drill==='movement'?[]:data.drill==='focus'?[[0,0,126,114,0,1],[1,-27,132,101,0,2],[4,32,122,93,0,3]]:[[0,0,52,120,0,1]]
 group=api.spawn(targets,1)
 for(const f of group)f.practice=true
 }else if(data.mode==='campaign'&&profile.chapter<6){
 startJob(profile.chapter,districts[profile.chapter].steps,profile.step,true)
 }else if(data.mode==='campaign')data.kind='complete'
 else if(data.mode==='roam')speak('Two patrols on radar. Tap the map to intercept one for 55 credits or pick a contract.')
 chosen=data.mode==='campaign'?Math.min(5,profile.chapter):sector(pos)
 describe()
 }
 function deploy(types,point,spread=45){
 const units=api.spawn(types.map((type,i)=>{
 const angle=i*2.4+.35
 return [type,point.x+spread*Math.sin(angle),point.y+8+i*4,point.z-spread*Math.cos(angle),0,300+i+Math.round(clock*10)]
 }),1+data.index)
 for(const f of units)f.mission=true
 return units
 }
 function startJob(index,steps,step=0,main=false){
 wings.reset();tracking=null
 api.clear();data.index=index;data.stage=step;route=steps;story=main;active=true
 enter()
 }
 function enter(){
 protection.reset()
 group=[];progress=phaseTime=gate=0;started=false;data.auto=false
 const i=data.index,d=selected(),k=data.kind=route[data.stage],roof=anchors[i]
 data.target=roof.clone()
 if(k==='street'||k==='ground'||k==='breach')data.target.set(d.x,streetHeight,d.z)
 if(k==='boss'||k==='saboteurs'||k==='patrol')data.target.set(d.x,k==='boss'&&i===3?8:143,d.z)
 if(k==='rescue')data.target.set(d.x,135,d.z-45)
 if(k==='cache')data.target.copy(cachePoints[i])
 if(k==='convoy')data.target.set(d.x,.6,d.z+83)
 if(k==='race'||k==='hunt')gatePoint()
 if(k==='pursuit')data.target.set(d.x,157,d.z)
 if(k==='gunship')data.target.set(d.x,122,d.z)
 if(k==='extract')data.target.y=Math.max(118,roof.y+31)
 if(k==='raid')data.target.set(d.x,Math.max(78,pos.y),d.z-56)
 const hints={
 gunship:'Hit Kite twice, then tap Rush to close the gap.',
 breach:'Hounds on the avenue. Dive into the pack or engage from the air.',
 raid:'Reinforcements incoming. Break their formation before they surround you.',
 pursuit:'Intercept the courier before it reaches the edge of the district.',
 rescue:'Protect the rescue flight. Hit the raider on the orange line twice to interrupt it.',
 extract:'Pilot aboard. Fly through the extraction ring at any speed.',
 ground:'Clear the patrol. On foot, use the stick to move and drag to aim.',
 street:'Pouncing hounds below. Dodge as they spring, then counter.',
 convoy:'Intercept the orange tether before the truck takes damage. Watch for a second wave.',
 race:'Fly through the four amber rings before time runs out.',
 hunt:'Hunt both jammers. Knock out the first to expose the second.',
 saboteurs:'Destroy the jamming squad. Scan exposes targets through buildings.',
 boss:bossTips[i],patrol:'Civilians are pinned down. Clear the hostile patrol.',
 cache:'Scan the floating core within 65 m to recover its data.'
 }
 if(['gunship','raid','rescue','hunt','breach','street','ground'].includes(k)){
 started=true;startFight(k,data.target)
 }
 speak(hints[k]);cue('tick')
 }
 function gatePoint(){
 const d=selected()
 data.target.set(d.x+(gate%2?44:-44),145+(gate%2)*22,d.z+132-gate*88)
 }
 function retry(reason){
 api.clear();api.throttle(0);api.heal(35)
 enter()
 speak(reason+' Retrying this checkpoint.')
 }
 function complete(){
 protection.reset()
 if(data.auto)api.throttle(0)
 data.auto=false
 if(data.stage===route.length-1&&route===selected().steps&&!profile.cleared.includes(data.index))profile.cleared.push(data.index)
 if(story){
 profile.step=data.stage+1
 if(profile.step>=route.length){
 profile.step=0;profile.chapter++
 if(!profile.cleared.includes(data.index))profile.cleared.push(data.index)
 }
 }
 const end=++data.stage===route.length
 if(data.kind!=='cache')reward(end?100:25,end?140:35)
 if(!end){enter();return}
 api.clear();api.heal(100)
 const name=selected().name
 active=false;data.target=null;data.kind='';incidentAt=clock+24
 if(story&&profile.chapter<6){
 startJob(profile.chapter,districts[profile.chapter].steps,0,true)
 speak(name+' is back online. Next up, '+selected().name+'. Open the map for your briefing.')
 }else if(story){
 data.kind='complete'
 speak('All six districts are online. North Bay is yours. Free Roam is waiting.')
 }else speak('Contract complete. Open the map for another assignment.')
 }
 function collect(i){
 if(profile.caches.includes(i))return
 profile.caches.push(i);reward(45,85)
 speak(districts[i].name+' archive recovered. Research credits transferred.')
 if(data.kind==='cache'&&i===data.index)complete()
 }
 function scan(){
 if(data.sky){api.transform();return}
 if(data.mode==='practice')return
 data.scan=4;cue('scan')
 for(let i=0;i<6;i++)if(data.mode!=='rush'&&pos.distanceTo(cachePoints[i])<65)collect(i)
 }
 function startFight(k,t){
 const i=data.index
 if(k==='boss'){
 group=deploy(i===2?[3,1,1]:[3],t,i===3?0:34)
 const boss=group[0]
 boss.spec.name=selected().boss;boss.commander=i
 boss.h=boss.spec.hp=32+8*i
 boss.hull.scale.setScalar([1.85,1.65,2.65,3.65,2,1.6][i])
 boss.spec.range=[44,55,63,30,52,39][i]
 if(i===3){boss.g.position.copy(t);boss.g.position.y=10;boss.home.y=10;boss.sentry=true}
 api.dressBoss(boss,i)
 if(i===5)boss.spec.pace=39
 if(i===2)boss.escorts=group.slice(1)
 speak(bossTips[i])
 }else if(k==='gunship'||k==='hunt'||k==='rescue'){
 group=deploy(k==='rescue'?[0,5]:k==='hunt'?[gate?6:4]:i?[6,1]:[6],t,18)
 if(k==='gunship'&&i===0&&story){
 const kite=group[0]
 kite.home.set(0,82,81);kite.g.position.copy(kite.home)
 kite.spec.range=32;kite.wait=2.2
 }
 if(k==='hunt')group[0].spec.name='JAMMER'
 }else if(['ground','street','breach'].includes(k)){
 group=deploy(k==='ground'?[2,7,2]:k==='street'?[7,7,7]:[7,0],t,0)
 group.forEach((f,n)=>{
 f.g.position.set(t.x+(n%2?2:-2),(f.type===7?1.75:3.02)*f.spec.scale+.22,t.z-6-n*13)
 f.home.copy(f.g.position);f.sentry=true;if(f.type!==7)f.spec.name='ENFORCER'
 })
 }else if(k==='pursuit'){
 group=deploy([5],t,0);group[0].h=group[0].spec.hp=16;group[0].spec.name='COURIER'
 group[0].courier=true
 }else if(k==='raid'){
 group=deploy(i===0?[0,5]:i===3?[6,2]:[6,4,1],t,38)
 }else if(k==='convoy'){
 group=deploy([5,0],t,0)
 group.forEach((f,n)=>{
 f.g.position.set(t.x,34+n*11,t.z-(n+1)*32)
 f.home.copy(f.g.position)
 })
 }else group=deploy([4,2,5],t,45)
 }
 function mission(dt){
 if(!active)return
 const k=data.kind,t=data.target,d=pos.distanceTo(t),i=data.index
 phaseTime+=dt
 if(k==='extract'){
 if(d<21)complete()
 return
 }
 if(k==='rescue'){
 t.y=135+Math.sin(phaseTime)*2
 t.x=selected().x+Math.sin(phaseTime*.33)*29
 }
 if(k==='race'){
 if(d<19){
 if(!gate)phaseTime=0
 if(++gate===4){complete();return}
 gatePoint();cue('confirm')
 }
 if(gate&&phaseTime>36){gate=0;gatePoint();speak('Time expired. Restart at the first gate.')}
 return
 }
 if(k==='cache')return
 if(!started&&d<210){
 started=true;phaseTime=0;startFight(k,t)
 }
 if(!started)return
 const live=group.filter(f=>f.h>0)
 if(k==='rescue'||k==='convoy'){
 protection.update(dt,t,live,k==='convoy')
 if(protection.hp===0){retry(k==='rescue'?'Rescue flight lost.':'Convoy lost.');return}
 }
 if(k==='convoy'){
 if(d<90&&progress<166){
 const delta=Math.min(166-progress,dt*(live.length?10:20));progress+=delta;t.z-=delta
 }
 if(progress>=70&&!gate){
 gate=1
 const reinforcements=deploy([6,5],t,0)
 reinforcements.forEach((f,n)=>{
 f.g.position.set(t.x,62+n*12,t.z-74-n*28);f.home.copy(f.g.position)
 })
 group.push(...reinforcements)
 speak('Second wave up ahead. Intercept the lead attacker.')
 return
 }
 if(progress>=166&&!live.length)complete()
 }else if(!live.length){
 if(k==='hunt'&&gate===0){
 gate++;gatePoint();startFight(k,t);speak('Second jammer revealed. Take it out.')
 }else complete()
 }else if(k!=='rescue'){
 t.copy(live[0].g.position)
 if(k==='pursuit'){
 const f=live[0],d=selected()
 if(progress===0&&pos.distanceTo(f.g.position)<125)progress=.001
 if(progress>0){
 progress+=dt
 const u=progress/20
 const heading=i===5?1:-1
 f.path=new V(d.x+93*Math.sin(u*Math.PI*3),164+16*Math.cos(u*14),d.z+heading*345*u)
 if(progress>=20){retry('Courier escaped.');return}
 }
 }
 }
 }
 function targetLabel(){
 const k=data.kind
 if(tracking)return 'Bounty · '+tracking.units.filter(f=>f.h>0).length+' left · 55 CR'
 if(!active)return k==='complete'?'City restored':incident?'Distress call · open map':'Open map for contracts'
 if(k==='boss')return selected().boss
 if(k==='race'||k==='hunt')return tasks[k]+' '+gate+'/'+(k==='race'?4:2)+(gate&&k==='race'?' · '+Math.ceil(36-phaseTime)+'s':'')
 if(k==='pursuit'&&progress>0)return 'Intercept · '+Math.ceil(20-progress)+'s'
 if(k==='rescue'||k==='convoy'){
 const name=k==='rescue'?'Helicopter':'Truck'
 return name+' '+protection.hp+'% · '+(protection.attacker?(protection.attacker.g.position.distanceTo(data.target)>27?'Intercept':'Interrupt '+Math.ceil(protection.remaining)+'s'):k==='rescue'?'Protect':(data.target.distanceTo(pos)>=90?'Regroup':Math.floor(progress/1.66)+'%'))
 }
 if(started&&group.length>1)return tasks[k]+' · '+group.filter(f=>f.h>0).length

 return tasks[k]
 }
 function update(dt,time,yaw,lock){
 if(data.mode==='practice'){
 $('objective').hidden=false
 const prompt=foes.length?(data.drill==='focus'?'Targets '+foes.length+'/3 · Restart':'Grab drill · Restart'):'Repeat drill'
 if($('objective').textContent!==prompt)$('objective').textContent=prompt
 env.update({mode:data.mode,time,pos,target:null,kind:'',scanning:0,restored:profile.cleared,anchors})
 return
 }
 clock+=dt
 data.scan=Math.max(0,data.scan-dt);radioTime-=dt
 if(data.mode!=='rush'){
 mission(dt)
 if(data.mode==='roam'&&!active){
 wings.update(dt)
 if(tracking){
 group=tracking.units.filter(f=>f.h>0)
 if(group.length)data.target=group[0].g.position
 else{
 if(data.auto)api.throttle(0)
 data.auto=started=false;tracking=data.target=null
 }
 }else data.index=sector(pos)
 }
 if(data.mode==='roam'&&!active&&!tracking&&clock>=incidentAt){
 incident=incident%6+1;incidentAt=clock+48
 speak('Distress signal in '+districts[incident-1].name+'. Tap the map to respond.')
 }
 }
 const t=data.target,k=data.kind
 const scanning=data.scan>0
 $('scanner').hidden=!scanning;$('scan').classList.toggle('on',scanning)
 $('radio').hidden=radioTime<=0||!!$('alert').textContent
 $('objective').hidden=data.mode==='rush'
 $('waypoint').hidden=!t
 const name=targetLabel()
 if(data.mode!=='rush'){
 const label='<em>'+selected().name.toUpperCase()+' · '+(data.auto?'CANCEL NAV':t?'NAV':'MAP')+'</em>'+name
 if(label!==$('objective').innerHTML)$('objective').innerHTML=label
 }
 if(t){
 const q=t.clone().project(cam)
 const front=q.z<=1&&q.z>=-1&&Math.abs(q.x)<.88&&Math.abs(q.y)<.73
 const angle=Math.atan2(t.x-pos.x,pos.z-t.z)+yaw
 const delta=t.y-pos.y
 const marker=$('waypoint')
 marker.style.left=(front?50+q.x*50:50+Math.sin(angle)*32)+'%'
 marker.style.top=(front?50-q.y*50:50-Math.cos(angle)*22)+'%'
 const nearLock=front&&lock&&Math.abs(q.x-lock.screen.x)<.25&&Math.abs(q.y-lock.screen.y)<.38
 marker.querySelector('span').hidden=!!nearLock
 if(nearLock&&Math.abs(q.x-lock.screen.x)<.09)marker.hidden=true
 marker.querySelector('b').textContent=front?'◇':'↑'
 marker.querySelector('b').style.transform='rotate('+(front?0:angle)+'rad)'
 marker.querySelector('span').textContent=Math.round(t.distanceTo(pos))+' m'+(Math.abs(delta)>10?(delta>0?' ▲':' ▼'):'')
 if(t.distanceTo(pos)<7)marker.hidden=true
 if(started&&k!=='convoy'&&k!=='rescue'&&group.some(f=>f.visible))marker.hidden=true
 }
 for(let i=0;i<6;i++){
 const g=cacheMarks[i]
 g.visible=data.mode!=='rush'&&!profile.caches.includes(i)
 g.rotation.y=time
 if(scanning&&g.visible&&pos.distanceTo(g.position)<120)api.message('Archive · '+Math.round(pos.distanceTo(g.position))+' m · Scan within 65 m')
 }
 env.update({mode:data.mode,time,pos,target:t,kind:k,scanning:data.scan,restored:profile.cleared,anchors})
 }
 function consoleTab(tab){
 const box=$('opsBody')
 for(const id of ['chart','bay','guide'])$(id).classList.toggle('selected',id===tab)
 if(tab==='guide'){
 box.innerHTML=`<h2>Pilot handbook</h2>
 <p><b>Flight</b> · Steer, set speed and focus on the left. Attack on the right. Tap the speed readout to brake. In hover, push forward to follow your view, pull back to reverse or move sideways. Drag to look. In tilt mode, hold the left stick to steer and release it to resume tilt. Push the touch stick up to climb and down to dive. Pause to adjust gamepad and keyboard pitch. Tilt uses its own calibration. Drag or use the right stick to look around. Release the right stick in flight to hold your view. Up always looks up. Tap Focus, press T or click R3 to track an enemy. Tap a different enemy to switch. Focus tracks with the camera. Fly where the cyan radar arrow points, even while firing. Tap Free to bring the camera back behind you. Destroying the target or losing sight of it switches to another clear target.</p>
 <p><b>Ground</b> · Land from altitude to send a shockwave through nearby enemies. Nudge the stick to walk or push to its edge to run. Steer left or right to turn as in flight. Push forward to run or pull back to reverse. Looking around keeps your heading. Tap Jump to hop, Launch to hover or raise the throttle to fly out of a run. Tap Abort to stop a descent.</p>
 <p><b>Operations</b> · Tap the objective for assisted flight. Steering cancels it. Scan to see threats behind buildings. Hold Punch for a hook and spinning kick. Tap Chain after a melee kill to jump to the next opponent within 82 m. After two missile hits (four on a commander), tap Rush within 91 m. Tap Return during the last 0.65 seconds of a homing warning to send the missile back. Dodge a commander pulse when the wave reaches you. Every third locked shot launches a four-missile salvo. A perfect dodge readies a salvo immediately. Within 42 m of an airborne fighter, tap Grab for a slam or hold, drag and release to throw. Dodge cancels. On keyboard hold G and steer with WASD. Dodge just before impact for double damage.</p>
 <p><b>Keyboard</b> · WASD steer or move, ↑ ↓ throttle, Shift hover, Space boost, L land, J jump, Q dodge, E punch, G grab, F fire, R Nova, C scan, M map.</p>
 <button id="voice">IRIS voice · ${profile.voice?'On':'Off'}</button>`
 $('voice').onclick=()=>{profile.voice=!profile.voice;save();consoleTab('guide');if(profile.voice)speak('Voice guidance online.');else window.speechSynthesis?.cancel()}
 $('voice').disabled=!window.speechSynthesis
 }else if(tab==='bay'){
 box.innerHTML=`<small>LEVEL ${level()} · ${profile.xp%100}/100 XP · ${profile.credits} CR</small>
 <h2>Armor bay</h2><p>${data.mode==='rush'?'Survival uses standard equipment. Changes apply in Campaign and Free Roam.':'Complete objectives and scan archives to earn credits. Each level unlocks a new suit.'}</p>
 <div class="hardware">${suits.map(([name,info],i)=>`<button data-suit="${i}" class="${profile.suit===i?'selected':''}" ${level()<=i?'disabled':''}>${name}<span>${level()<=i?'Level '+(i+1)+' · ':''}${info}</span></button>`).join('')}</div>
 <small>Power routing</small><div class="hardware">${power.map((name,i)=>`<button data-power="${i}" class="${profile.power===i?'selected':''}">${name}<span>${['Standard output','Faster dodge and thrust','+35% damage, less armor','More armor, less damage'][i]}</span></button>`).join('')}</div>
 <small>Upgrade modules</small><div class="hardware">${parts.map(([name,info],i)=>{
 const n=profile.parts[i],price=60*(n+1)
 return `<button data-part="${i}" ${n===3||profile.credits<price?'disabled':''}>${name} · ${n}/3<span>${info} · ${n===3?'MAX':price+' CR'}</span></button>`
 }).join('')}</div><p>${storage?'Progress saves on this device.':'Storage unavailable. Progress will last for this session.'}</p>`
 box.querySelectorAll('[data-suit],[data-power],[data-part]').forEach(button=>button.onclick=()=>{
 const d=button.dataset
 if(d.suit!=null)profile.suit=+d.suit
 if(d.power!=null)profile.power=+d.power
 if(d.part!=null){
 const n=profile.parts[d.part],price=60*(n+1)
 if(n>=3||profile.credits<price)return
 profile.credits-=price;profile.parts[d.part]++
 }
 const scroll=box.scrollTop
 save();apply();consoleTab('bay');box.scrollTop=scroll;cue('tick')
 })
 }else{
 const d=districts[chosen],roam=data.mode==='roam',busy=active&&data.index===chosen
 const optional=incident===chosen+1
 box.innerHTML=`<div class="split"><div><div id="mapGrid">${grid.map(i=>`<button data-zone="${i}" class="${i===chosen?'active ':''}${profile.cleared.includes(i)?'done':''}">${districts[i].name}<span>${roam&&wings.at(i)?'PATROL':i===incident-1?'! SOS':profile.cleared.includes(i)?'ONLINE':'OFFLINE'} ${i===data.index&&active?'◆':''}</span></button>`).join('')}<div id="pilotDot" style="left:${T.MathUtils.clamp(50+pos.x/8,1,99)}%;top:${T.MathUtils.clamp(50+pos.z/12,1,99)}%"></div></div>
 <p>● Pilot · ◆ Assignment · ${profile.caches.length}/6 archives</p></div>
 <div><small>${modes[data.mode]} / ${d.name}</small><h2>${d.title}</h2>
 <p>${d.brief}</p>
 ${busy?'<p><b>'+targetLabel()+'</b> · '+Math.round(data.target.distanceTo(pos))+' m</p>':''}
 ${roam?`<div class="hardware">${wings.at(chosen)?'<button data-job="intercept">Intercept · 55 CR</button>':''}<button data-job="district">Start contract</button><button data-job="event">${optional?'SOS · ':''}${tasks[patrols[chosen]==='raid'?'patrol':patrols[chosen]]}</button>
 <button data-job="cache" ${profile.caches.includes(chosen)?'disabled':''}>${profile.caches.includes(chosen)?'Archive found':'Track archive'}</button>
 ${active?'<button data-job="cancel">End contract</button>':''}</div>`:data.mode==='rush'?'<p>Survival · Fight until your armor fails.</p>':profile.chapter===6?'<button data-job="replay">Replay campaign · keep gear</button>':busy?'<p>Tap the gold objective to engage navigation.</p>':'<p>Campaign chapters unlock in order.</p>'}
 <p>Level ${level()} · ${profile.credits} CR · ${profile.cleared.length}/6 restored</p></div></div>`
 box.querySelectorAll('[data-zone]').forEach(b=>b.onclick=()=>{chosen=+b.dataset.zone;consoleTab('chart')})
 box.querySelectorAll('[data-job]').forEach(b=>b.onclick=()=>{
 const job=b.dataset.job
 if(job==='replay'){
 profile.chapter=profile.step=0;save();close();api.restart();return
 }
 if(job==='intercept'){
 tracking=wings.at(chosen);data.index=chosen;group=tracking.units.filter(f=>f.h>0)
 data.target=group[0].g.position;started=true;data.auto=false
 close();guide();return
 }
 if(job==='cancel'){
 protection.reset();api.clear();data.target=null;active=data.auto=false;data.kind='';incidentAt=clock+25
 }else{
 const type=patrols[chosen]
 startJob(chosen,job==='district'?d.steps:job==='cache'?['cache']:type==='rescue'?['rescue','extract']:[type==='raid'?'patrol':type])
 }
 incident=0;close()
 })
 }
 }
 function open(){
 if(data.sky)return
 if(data.mode==='practice')return
 if(!api.playing()||data.paused)return
 api.release();data.paused=true;chosen=active?data.index:incident?incident-1:sector(pos)
 $('console').hidden=false;$('hud').inert=true;consoleTab('chart')
 }
 function close(){
 data.paused=false;$('console').hidden=true;$('hud').inert=false
 }
 function guide(){
 if(data.mode==='practice'){api.release();api.restart();return}
 if(!data.target){open();return}
 if(data.auto){data.auto=false;api.throttle(0);return}
 if(protection.attacker&&pos.distanceTo(protection.attacker.g.position)<105&&pos.distanceTo(data.target)<90){
 api.focus(protection.attacker);api.throttle(0);return
 }
 if(started&&group.some(f=>f.h>0)&&data.kind!=='convoy'){
 const live=group.filter(f=>f.h>0).sort((a,b)=>pos.distanceTo(a.g.position)-pos.distanceTo(b.g.position))
 if(!['breach','street','ground'].includes(data.kind)&&pos.distanceTo(live[0].g.position)<108){
 api.focus(live[0]);api.throttle(0);return
 }
 }
 if(pilot.ground||pilot.landing)pilot.launch()
 data.auto=true;api.release();api.unlock()
 }
 $('objective').onclick=guide
 $('atlas').onclick=open;$('back').onclick=close
 for(const id of ['chart','bay','guide'])$(id).onclick=()=>{consoleTab(id);$('opsBody').scrollTop=0}
 $('scan').onclick=scan
 const landTarget=()=>active&&['street','ground','breach'].includes(data.kind)&&Math.hypot(pos.x-selected().x,pos.z-selected().z)<39?new V(selected().x,streetHeight,selected().z):null
 $('stance').onclick=()=>{if(data.sky)api.robot();data.auto=false;api.unlock();pilot.land(landTarget())}
 $('jump').onclick=pilot.jumpUp
 let lastGame=data.mode==='campaign'?'campaign':'sky',lastDrill=data.drill||'movement'
 function selectMode(mode,drill=null){
 if((data.sky?'sky':data.mode)===mode&&data.drill===drill)return
 if(drill)lastDrill=drill
 else lastGame=mode
 data.sky=mode==='sky'
 data.mode=data.sky?'rush':mode;data.drill=drill
 const url=new URL(location.href)
 if(mode==='campaign')url.searchParams.set('mode','campaign')
 else url.searchParams.delete('mode')
 if(drill)url.searchParams.set('practice',drill)
 else url.searchParams.delete('practice')
 // Local files and embedded previews may restrict history changes.
 if(url.protocol==='http:'||url.protocol==='https:')history.replaceState(history.state,'',url)
 api.restart();$('title').textContent='VERTEX'
 }
 $('fullGame').onclick=()=>selectMode(lastGame)
 $('practice').onclick=()=>selectMode('practice',lastDrill)
 for(const b of document.querySelectorAll('#modes [data-mode]'))b.onclick=()=>selectMode(b.dataset.mode)
 for(const b of document.querySelectorAll('#modes [data-drill]'))b.onclick=()=>selectMode('practice',b.dataset.drill)
 function nav(dt,yaw,pitch){
 if(!data.auto||!data.target)return null
 const k=data.kind,landing=['street','breach','ground'].includes(k)
 const t=landing?new V(selected().x,streetHeight,selected().z):data.target
 const dx=t.x-pos.x,dz=t.z-pos.z,flat=Math.hypot(dx,dz)

 const stop=landing?15:k==='race'||k==='extract'?8:k==='rescue'?48:k==='cache'?35:k==='convoy'?44:68
 const delta=t.y-pos.y
 if((landing&&flat<stop)||(!landing&&pos.distanceTo(t)<stop)){
 data.auto=false;api.throttle(0)
 if(landing){if(!pilot.ground)pilot.land(t);else if(group.length)api.focus(group.find(f=>f.h>0))}
 else if(started&&group.find(f=>f.h>0))api.focus(group.find(f=>f.h>0))
 return {yaw,pitch:0}
 }
 const altitude=flat>70&&k!=='race'?Math.max(178,t.y):t.y
 const vertical=altitude-pos.y
 const climb=flat>70&&pos.y<156&&k!=='race'
 const heading=Math.atan2(-dx,-dz)
 const dif=heading-yaw
 yaw+=Math.atan2(Math.sin(dif),Math.cos(dif))*(1-Math.exp(-dt*6))
 pitch=climb?1.37:Math.atan2(vertical,Math.max(.2,flat))
 if(flat<8&&Math.abs(delta)>4)pitch=Math.sign(delta)*Math.PI/2
 api.throttle(climb?155:Math.min(210,Math.max(36,(pos.distanceTo(t)-stop)*4)))
 return {yaw,pitch}
 }
 return Object.assign(data,{init,update,describe,open,close,scanNow:scan,nav,startJob,anchors,role,sector,save})
}
