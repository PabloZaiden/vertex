import * as T from 'three'
import {districts,grid,sector,suits,parts,power,tasks,loadPilot} from './districts.js'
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
 const {scene,glass,pos,cam,foes,locomotion:pilot,materials,beep}=api
 const env=scenery(api),profile=loadPilot()
 const data={mode:'campaign',kind:'',index:0,stage:0,scan:0,target:null,auto:false,ready:false,profile,paused:false}
 let chosen=0,route=[],progress=0,phaseTime=0,clock=0,group=[],started=false,gate=0,radioTime=0,incident=0,incidentAt=0,active=false,story=false,storage=true
 const anchors=districts.map(d=>{
 const candidates=api.buildings.filter(b=>b.parts.length===1&&b.height>34&&sector(b)===districts.indexOf(d))
 const lot=candidates.sort((a,b)=>Math.hypot(a.x-d.roof[0],a.z-d.roof[1])-Math.hypot(b.x-d.roof[0],b.z-d.roof[1]))[0]
 return new V(lot.x+2,lot.height+2.42,lot.z-6)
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
 for(const button of document.querySelectorAll('[data-mode]'))button.setAttribute('aria-pressed',button.dataset.mode===data.mode)
 const d=districts[profile.chapter]
 const campaign=data.mode==='campaign'
 $('record').textContent=data.mode==='rush'?'BEST  '+api.best():campaign?(d?'CHAPTER 0'+(profile.chapter+1)+' / 06   ·   '+d.title.toUpperCase():'CAMPAIGN COMPLETE'):'OPEN CITY  /  '+profile.caches.length+' OF 6 CACHES'
 $('info').textContent=data.mode==='rush'?'Survive escalating waves. Chain punches and dodge incoming missiles to charge Nova.':campaign?(d?.brief||'North Bay is back online. Replay the campaign or explore in Free Roam.'):'Choose a district on the map. Respond to calls, hunt for caches or fly your own route.'
 $('tip').textContent=data.mode==='rush'?'Drag to aim · Set your speed with the throttle.':'Tap the radar for the map, armor and pilot guide.'
 }
 function init(){
 data.scan=radioTime=clock=incident=0;incidentAt=28;data.auto=false
 data.target=null;data.kind='';data.ready=false;data.paused=false;data.guide=null
 active=false;group=[];story=false
 $('radio').hidden=$('objective').hidden=$('waypoint').hidden=$('scanner').hidden=$('escapeHint').hidden=true
 $('hud').classList.toggle('ops',data.mode!=='rush')
 $('scan').classList.remove('on')
 apply()
 if(data.mode==='campaign'&&profile.chapter<6){
 startJob(profile.chapter,districts[profile.chapter].steps,profile.step,true)
 }else if(data.mode==='campaign')data.kind='complete'
 else if(data.mode==='roam')speak('Free flight. Tap the radar for contracts. Scan near floating cores to collect them.')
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
 api.clear();data.index=index;data.stage=step;route=steps;story=main;active=true
 enter()
 }
 function enter(){
 group=[];progress=phaseTime=gate=0;started=false;data.auto=false
 const i=data.index,d=selected(),k=data.kind=route[data.stage],roof=anchors[i]
 data.target=roof.clone()
 if(k==='street'||k==='ground')data.target.set(d.x,2.36,d.z)
 if(k==='boss'||k==='saboteurs'||k==='patrol')data.target.set(d.x,k==='boss'&&i===3?8:143,d.z)
 if(k==='rescue')data.target.set(d.x,135,d.z-45)
 if(k==='cache')data.target.copy(cachePoints[i])
 if(k==='convoy')data.target.set(d.x,.6,d.z+83)
 if(k==='race'||k==='trace')gatePoint()
 if(k==='pursuit')data.target.set(d.x,157,d.z)
 if(k==='land'||k==='extract'||k==='defend'||k==='scan'){
 // A destroyed relay can still be restored at the original street site.
 data.target.y=pilot.floor(roof)+2.14
 }
 const hints={
 scan:'Power relay detected. Press Scan within 150 m to decode its signal.',
 land:'Tap Land near the amber beacon to descend onto the roof.',
 defend:'Stay within 42 m of the relay while it reboots. Clear its guards.',
 pursuit:'The courier is escaping. Follow the amber marker and intercept it.',
 rescue:'Slow to a hover within 30 m of the helicopter for three seconds.',
 extract:'Pilot aboard. Use Land to deliver the pilot to the extraction roof.',
 ground:'Clear the patrol. On foot, use the stick to move and drag to aim.',
 street:'Land at the street beacon. Use Jump or Launch to clear obstacles.',
 convoy:'Keep the truck within 90 m. It will stop if you fall behind.',
 race:'Fly through the four amber rings before time runs out.',
 trace:'Scan three signal sources to triangulate the enemy position.',
 saboteurs:'Destroy the jamming squad. Scan exposes targets through buildings.',
 boss:bossTips[i],patrol:'Civilians are pinned down. Clear the hostile patrol.',
 cache:'Scan the floating core within 65 m to recover its data.'
 }
 speak(hints[k]);beep(320,620,.26)
 }
 function gatePoint(){
 const d=selected()
 data.target.set(d.x+(gate%2?44:-44),145+(gate%2)*22,d.z+132-gate*88)
 }
 function complete(){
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
 data.scan=4;beep(210,1170,.67)
 for(let i=0;i<6;i++)if(data.mode!=='rush'&&pos.distanceTo(cachePoints[i])<65)collect(i)
 if(!active)return
 const d=pos.distanceTo(data.target)
 if(data.kind==='scan'&&d<=150)complete()
 else if(data.kind==='trace'&&d<=85){
 if(++gate>=3)complete()
 else{gatePoint();data.auto=false;speak('Signal acquired. Follow the next marker.')}
 }else if(data.kind==='scan'||data.kind==='trace')api.message('Move closer to scan')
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
 if(i===1||i===5)boss.rotor.visible=false
 if(i===5)boss.spec.pace=39
 if(i===2)boss.escorts=group.slice(1)
 speak(bossTips[i])
 }else if(k==='ground'){
 group=deploy([2,0,2],t,0)
 group.forEach((f,n)=>{
 f.g.position.set(t.x,2.65*f.spec.scale,t.z-(n+1)*16)
 f.home.y=f.g.position.y;f.sentry=true;f.spec.name='ENFORCER'
 })
 }else if(k==='pursuit'){
 group=deploy([5],t,0);group[0].spec.name='COURIER'
 group[0].courier=true
 }else if(k==='defend'){
 group=deploy(i===0?[0,5]:[2,4,1],t,47)
 }else group=deploy(k==='convoy'?[0,4]:[4,2,5],t,45)
 }
 function mission(dt){
 if(!active)return
 const k=data.kind,t=data.target,d=pos.distanceTo(t),i=data.index
 phaseTime+=dt
 if(['land','street','extract'].includes(k)){
 t.y=pilot.floor(t)+2.14
 if(pilot.ground&&d<13)complete()
 return
 }
 if(k==='rescue'){
 t.y=135+Math.sin(phaseTime)*2
 progress=d<30&&api.speed()<6?progress+dt:0
 if(progress>=3)complete()
 return
 }
 if(k==='race'){
 if(d<19){
 if(!gate)phaseTime=0
 if(++gate===4){complete();return}
 gatePoint();beep(410,750,.16)
 }
 if(gate&&phaseTime>36){gate=0;gatePoint();speak('Time expired. Restart at the first gate.')}
 return
 }
 if(k==='scan'||k==='trace'||k==='cache')return
 if(!started&&d<(k==='ground'?48:k==='defend'?60:175)){
 started=true;phaseTime=0;startFight(k,t)
 }
 if(!started)return
 const live=group.filter(f=>f.h>0)
 if(k==='convoy'){
 if(d<90&&progress<166){
 const delta=Math.min(166-progress,dt*10);progress+=delta;t.z-=delta
 }
 if(progress>=166&&!live.length)complete()
 }else if(k==='defend'){
 if(d<42)progress+=dt
 if(progress>=12&&!live.length)complete()
 }else if(!live.length)complete()
 else if(k==='pursuit'||k==='boss'||k==='saboteurs'||k==='patrol'||k==='ground'){
 t.copy(live[0].g.position)
 if(k==='pursuit'){
 const f=live[0],d=selected()
 f.path=new V(d.x+105*Math.sin(phaseTime*.39),160+13*Math.cos(phaseTime),d.z+92*Math.cos(phaseTime*.39))
 }
 }
 }
 function targetLabel(){
 const k=data.kind
 if(!active)return k==='complete'?'City restored':incident?'Distress call · open map':'Open map for contracts'
 if(k==='boss')return selected().boss
 if(k==='race'||k==='trace')return tasks[k]+' '+gate+'/'+(k==='race'?4:3)+(gate&&k==='race'?' · '+Math.ceil(36-phaseTime)+'s':'')
 if(k==='defend')return progress<12?'Hold relay · '+Math.floor(progress)+'/12s':'Clear the guards'
 if(k==='rescue')return 'Hover · '+Math.floor(progress)+'/3s'
 if(k==='convoy')return progress<166?'Escort · '+Math.floor(progress/1.66)+'%':'Clear the ambush'
 return tasks[k]
 }
 function update(dt,time,yaw){
 clock+=dt
 data.scan=Math.max(0,data.scan-dt);radioTime-=dt
 if(data.mode!=='rush'){
 mission(dt)
 if(data.mode==='roam'&&!active&&clock>=incidentAt){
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
 marker.querySelector('b').textContent=front?'◇':'↑'
 marker.querySelector('b').style.transform='rotate('+(front?0:angle)+'rad)'
 marker.querySelector('span').textContent=Math.round(t.distanceTo(pos))+' m'+(Math.abs(delta)>10?(delta>0?' ▲':' ▼'):'')
 if(t.distanceTo(pos)<7)marker.hidden=true
 if(started&&['boss','ground','patrol','saboteurs','pursuit'].includes(k)&&group.some(f=>f.visible))marker.hidden=true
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
 <p><b>Flight</b> · Set the right throttle. At zero, the stick or tilt moves you sideways and forward. Drag to turn and aim. Tap an enemy to lock on, then strafe around it.</p>
 <p><b>Ground</b> · Land below your position or near a marked roof. Walk with the stick or tilt, drag to look around. Jump or launch back into the air. Move the throttle to take off.</p>
 <p><b>Operations</b> · Tap the objective for assisted flight. Steering cancels it. Scan to see threats behind buildings. Hold Punch to chain hits. Within 42 m of an airborne fighter, use Slam to grab it and drive it down. Dodge just before impact for double damage.</p>
 <p><b>Keyboard</b> · WASD steer or move, ↑ ↓ throttle, Shift hover, Space boost, L land, J jump, Q dodge, E punch, G slam, F fire, R Nova, C scan, M map.</p>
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
 save();apply();consoleTab('bay');box.scrollTop=scroll;beep(420,710,.17)
 })
 }else{
 const d=districts[chosen],roam=data.mode==='roam',busy=active&&data.index===chosen
 const optional=incident===chosen+1
 box.innerHTML=`<div class="split"><div><div id="mapGrid">${grid.map(i=>`<button data-zone="${i}" class="${i===chosen?'active ':''}${profile.cleared.includes(i)?'done':''}">${districts[i].name}<span>${i===incident-1?'! SOS':profile.cleared.includes(i)?'ONLINE':'OFFLINE'} ${i===data.index&&active?'◆':''}</span></button>`).join('')}<div id="pilotDot" style="left:${T.MathUtils.clamp(50+pos.x/8,1,99)}%;top:${T.MathUtils.clamp(50+pos.z/12,1,99)}%"></div></div>
 <p>● Pilot · ◆ Assignment · ${profile.caches.length}/6 archives</p></div>
 <div><small>${modes[data.mode]} / ${d.name}</small><h2>${d.title}</h2>
 <p>${d.brief}</p>
 ${busy?'<p><b>'+targetLabel()+'</b> · '+Math.round(data.target.distanceTo(pos))+' m</p>':''}
 ${roam?`<div class="hardware"><button data-job="district">Start contract</button><button data-job="event">${optional?'SOS · ':''}${tasks[patrols[chosen]==='raid'?'patrol':patrols[chosen]]}</button>
 <button data-job="cache" ${profile.caches.includes(chosen)?'disabled':''}>${profile.caches.includes(chosen)?'Archive found':'Track archive'}</button>
 ${active?'<button data-job="cancel">End contract</button>':''}</div>`:data.mode==='rush'?'<p>Survival · Fight until your armor fails.</p>':busy?'<p>Tap the gold objective to engage navigation.</p>':'<p>Campaign chapters unlock in order.</p>'}
 <p>Level ${level()} · ${profile.credits} CR · ${profile.cleared.length}/6 restored</p></div></div>`
 box.querySelectorAll('[data-zone]').forEach(b=>b.onclick=()=>{chosen=+b.dataset.zone;consoleTab('chart')})
 box.querySelectorAll('[data-job]').forEach(b=>b.onclick=()=>{
 const job=b.dataset.job
 if(job==='cancel'){
 api.clear();data.target=null;active=data.auto=false;data.kind='';incidentAt=clock+25
 }else{
 const type=patrols[chosen]
 startJob(chosen,job==='district'?d.steps:job==='cache'?['cache']:type==='rescue'?['rescue','extract']:[type==='raid'?'patrol':type])
 }
 incident=0;close()
 })
 }
 }
 function open(){
 if(!api.playing()||data.paused)return
 api.release();data.paused=true;chosen=active?data.index:incident?incident-1:sector(pos)
 $('console').hidden=false;$('hud').inert=true;consoleTab('chart')
 }
 function close(){
 data.paused=false;$('console').hidden=true;$('hud').inert=false
 }
 function guide(){
 if(!data.target){open();return}
 if(data.auto){data.auto=false;api.throttle(0);return}
 if(started&&group.some(f=>f.h>0)&&['defend','boss','saboteurs','ground','patrol','pursuit'].includes(data.kind)){
 const live=group.filter(f=>f.h>0).sort((a,b)=>pos.distanceTo(a.g.position)-pos.distanceTo(b.g.position))
 if(pos.distanceTo(live[0].g.position)<125){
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
 const landTarget=()=>active&&['street','land','extract','defend'].includes(data.kind)&&Math.hypot(pos.x-data.target.x,pos.z-data.target.z)<39?data.target:null
 $('stance').onclick=()=>{data.auto=false;api.unlock();pilot.land(landTarget())}
 $('jump').onclick=pilot.jumpUp
 for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>{
 if(data.mode===b.dataset.mode)return
 data.mode=b.dataset.mode
 api.restart();$('title').textContent='VERTEX';describe()
 }
 function nav(dt,yaw,pitch){
 const t=data.target
 if(!data.auto||!t)return null
 const dx=t.x-pos.x,dz=t.z-pos.z,flat=Math.hypot(dx,dz)
 const k=data.kind,landing=['land','extract','street'].includes(k)
 const stop=landing?15:k==='race'?8:k==='rescue'?18:k==='trace'?42:k==='scan'?86:k==='cache'?35:k==='convoy'?44:68
 const delta=t.y-pos.y
 if((landing&&flat<stop)||(!landing&&pos.distanceTo(t)<stop)){
 data.auto=false;api.throttle(0)
 if(landing)pilot.land(t)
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
