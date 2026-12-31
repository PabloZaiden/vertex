import {sector,route} from './sectors.js'
const $=id=>document.getElementById(id)
const drills={
 capital:'Break cyan relays. Sidestep Lance, dodge Surge or interrupt with Robot Rush.',
 squad:'Break the pincer. Hunt Eclipse to disrupt command and strike while the survivors regroup.',
 flight:'Explore without enemies. Cycle through Jet, Hybrid and Robot. Land on a street or rooftop and launch again.',
 combat:'Robot · Hold Drive to mark up to 8 fighters and release to strike. Rush is free. Grab within 42 m to throw.',
 defense:'Face waves of one, two and three missiles. Tap Anti on amber or Dodge when the diamond turns red.'
}
export function operations(api){
 const {foes,pos,locomotion:pilot}=api
 const query=new URLSearchParams(location.search),param=query.get('practice')
 const lite=$('lite')
 const initialLite=globalThis.vertexBayDevice.lowMemory
 lite.checked=initialLite
 if(globalThis.vertexBayDevice.autoLite)$('liteLabel').textContent='Lite (auto)'
 lite.onchange=()=>{
 $('liteLabel').textContent='Lite'
 try{localStorage.vertexLite=lite.checked?'1':'0'}catch{}
 const url=new URL(location.href)
 url.searchParams.set('quality',lite.checked?'lite':'balanced')
 if(url.protocol!=='file:')history.replaceState(history.state,'',url)
 }
 let savedFree=false
 try{savedFree=localStorage.vertexFreeFlight==='1'}catch{}
 const drill=query.get('explore')==='bay'?'bay':Object.hasOwn(drills,param)?param:savedFree&&!query.has('launch')?'flight':null
 const data={drill,paused:false}
 const emptyBay=query.get('free')==='1'||query.has('start')
 const free=$('freeFlight')
 free.onchange=()=>{
 try{localStorage.vertexFreeFlight=free.checked?'1':'0'}catch{}
 // A refresh before launch must not restore a stale mode from a deep link.
 const url=new URL(location.href)
 if(url.protocol==='file:')return
 if(data.drill==='bay'){
 url.searchParams.delete('start')
 if(free.checked)url.searchParams.set('free','1')
 else url.searchParams.delete('free')
 }else if(free.checked)url.searchParams.set('practice','flight')
 else url.searchParams.delete('practice')
 history.replaceState(history.state,'',url)
 }
 function isFree(){return data.drill==='bay'?emptyBay:data.drill==='flight'}
 let round=0,nextAttack=0
 function describe(){
 free.checked=isFree()
 const bay=data.drill==='bay'
 $('fullGame').setAttribute('aria-pressed',!bay)
 for(const [id,name] of [['explore','bay'],['ice','ice'],['fireSector','fire'],['storm','storm']])$(id).setAttribute('aria-pressed',bay&&name===sector)
 $('drills').hidden=bay
 if(bay){
 const empty=emptyBay
 $('record').textContent=route.place.toUpperCase()+'  /  '+(empty?'EXPLORE':route.title.toUpperCase())
 $('info').textContent=empty?'Explore the coast. Use Camera to fly freely and View to cycle shots.':route.brief
 $('tip').textContent='B Camera · P View · U HUD · WASD Move · Drag to look'
 return
 }
 for(const button of document.querySelectorAll('[data-drill]'))button.setAttribute('aria-pressed',button.dataset.drill===data.drill)
 $('record').textContent=data.drill?'PRACTICE   /   '+data.drill.toUpperCase():'SKYBREAK   /   TRANSFORM'
 $('info').textContent=drills[data.drill]||'Hold Missiles to mark, release to fire. Anti uses one shared missile per threat. Focus tracks within 1,200 m in any direction.'
 $('tip').textContent='G Form · F Burn/Gun · H Warp/Nova/Drive · J Grab · V EMP · E Missiles/Rush · R Anti · Q Dodge'
 }
 function init(){
 $('objective').classList.toggle('command',data.drill==='capital')
 $('objective').hidden=!data.drill
 $('objective').textContent='Restart drill'
 round=0;nextAttack=2
 if(data.drill==='capital'){
 api.spawn([[4,-57,186,25,0,12],[5,58,191,13,0,13],[0,45,183,-24,0,14]],1)
 }
 if(data.drill==='squad'){
 api.spawn([[0,-17,160,95],[5,34,170,80],[4,-48,175,68],[1,60,176,48],[3,0,179,39]].map((row,i)=>[...row,0,i+1]),1)
 }
 if(data.drill==='combat'||data.drill==='defense'){
 const combat=data.drill==='combat'
 const targets=combat?[[0,0,164,122],[1,-34,170,65],[4,36,161,54]]:[[0,0,164,58],[1,-53,172,72],[4,53,162,72]]
 for(const f of api.spawn(targets.map((row,i)=>[...row,0,i+1]),1))f.practice=combat
 }
 describe()
 }
 function update(time){
 if(data.drill==='bay')return

 if(!data.drill)return
 $('mission').textContent='PRACTICE  /  '+data.drill.toUpperCase()
 if(data.drill==='flight')return
 if(data.drill==='capital'){
 $('mission').textContent=api.carrier.won?'VESPER DOWN':pilot.ground&&Number.isFinite(api.carrier.deck(pos))?'ON DECK':'CAPITAL ASSAULT'
 $('objective').textContent=api.carrier.won?'Victory · Replay':'↻ VESPER · '+api.carrier.status
 $('objective').style.setProperty('--life',api.carrier.won?'0%':100*api.carrier.health+'%')
 return
 }
 if(!foes.length){$('objective').textContent='Repeat drill';return}
 if(data.drill==='squad'){
 $('mission').textContent=(api.squad.commanded?'ECLIPSE':'WING')+'  /  '+api.squad.phase
 $('objective').textContent=foes.length+' / 5  ·  Restart'
 return
 }
 if(data.drill==='combat'){
 $('objective').textContent=foes.length+' / 3  ·  Restart'
 return
 }
 if(time>=nextAttack){
 const ready=foes.filter(f=>f.active&&!f.disabled&&!f.grabbed&&!f.stun&&api.blocked(pos,f.g.position)===1)
 if(!ready.length)return
 const count=Math.min(ready.length,1+round%3)
 const attackers=ready.slice(0,count)
 const wind=Math.min(...attackers.map(f=>f.spec.delay))
 for(const f of attackers)f.wind=wind
 round++;nextAttack=time+6
 $('objective').textContent='Volley '+round+'  ·  Restart'
 }
 }
 $('scan').onclick=()=>api.transform(1)
 $('prevForm').onclick=()=>api.transform(-1)
 $('objective').onclick=()=>{api.release();api.restart()}
 $('stance').onclick=()=>{if(api.robot())pilot.land()}

 function select(drill=null,destination=sector){
 const changeQuality=lite.checked!==initialLite
 const changeBay=drill==='bay'&&(free.checked!==emptyBay||destination!==sector)
 if(data.drill===drill&&!changeBay&&!changeQuality){free.checked=isFree();return true}
 data.drill=drill
 const url=new URL(location.href)
 url.searchParams.delete('free');url.searchParams.delete('start')
 url.searchParams.delete('explore')
 url.searchParams.delete('sector')
 if(drill==='bay'&&destination!=='bay')url.searchParams.set('sector',destination)
 if(drill==='bay'){url.searchParams.delete('practice');url.searchParams.set('explore','bay')}
 else if(drill)url.searchParams.set('practice',drill)
 else url.searchParams.delete('practice')
 if(drill==='bay'&&free.checked)url.searchParams.set('free','1')
 if(changeQuality)url.searchParams.set('quality',lite.checked?'lite':'balanced')
 if(changeQuality||changeBay||(drill==='bay')!== (new URL(location.href).searchParams.get('explore')==='bay')){
 if(!document.body.classList.contains('debug'))url.searchParams.set('launch','1')
 location.assign(url);return false
 }
 if(['http:','https:'].includes(url.protocol))history.replaceState(history.state,'',url)
 api.restart();$('title').textContent='VERTEX';return true
 }
 function choose(mode,destination){
 const debug=document.body.classList.contains('debug')
 if(select(mode,destination)&&!debug)api.start($('useGyro').checked)
 }
 const cityMode=()=>free.checked?'flight':null
 $('explore').onclick=()=>choose('bay','bay')
 $('ice').onclick=()=>choose('bay','ice')
 $('storm').onclick=()=>choose('bay','storm')
 $('fireSector').onclick=()=>choose('bay','fire')
 $('fullGame').onclick=()=>choose(cityMode())
 // Debug also offers direct launch through the input-device buttons.
 function applyFlightMode(){
 if(free.checked===isFree())return lite.checked===initialLite||select(data.drill)
 return select(data.drill==='bay'?'bay':cityMode())
 }
 for(const b of document.querySelectorAll('[data-drill]'))b.onclick=()=>select(b.dataset.drill)
 return Object.assign(data,{init,update,describe,applyFlightMode,transform:api.transform})
}
