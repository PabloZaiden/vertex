import {scenery} from './scenery.js'
const $=id=>document.getElementById(id)
const drills={
 capital:'Break both blue shields, then the core. Land on the striped deck in Robot.',
 squad:'Break the pincer. Hunt Eclipse to disrupt command and strike while the survivors regroup.',
 flight:'Explore without enemies. Cycle through Jet, Hybrid and Robot. Land on a street or rooftop and launch again.',
 combat:'Robot uses Rush to close in for free. Hold Grab to target a second rival, drag to aim manually and release to throw.',
 defense:'Face waves of one, two and three missiles. Tap Anti on amber or Dodge when the diamond turns red.'
}
export function operations(api){
 const {foes,pos,locomotion:pilot}=api,env=scenery(api)
 const param=new URLSearchParams(location.search).get('practice')
 const drill=Object.hasOwn(drills,param)?param:null
 const data={drill,attack:1,melee:1,resist:1,agility:1,range:115,scan:0,paused:false}
 let lastDrill=drill||'flight',round=0,nextAttack=0
 function describe(){
 $('fullGame').setAttribute('aria-pressed',!data.drill)
 $('practice').setAttribute('aria-pressed',!!data.drill)
 $('drills').hidden=!data.drill
 for(const button of document.querySelectorAll('[data-drill]'))button.setAttribute('aria-pressed',button.dataset.drill===data.drill)
 $('record').textContent=data.drill?'PRACTICE   /   '+data.drill.toUpperCase():'SKYBREAK   /   TRANSFORM'
 $('info').textContent=drills[data.drill]||'Hold Missiles to mark, release to fire. Anti uses one shared missile per threat. Focus tracks within 1,200 m in any direction.'
 $('tip').textContent='G Form · F Burn/Gun · H Warp/Nova/Grab · V EMP · E Missiles/Rush · R Anti · Q Dodge'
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
 env.update({time,pos})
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

 function select(drill=null){
 if(data.drill===drill)return
 if(drill)lastDrill=drill
 data.drill=drill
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
 return Object.assign(data,{init,update,describe,scanNow:api.transform})
}
