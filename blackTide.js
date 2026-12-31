import {sector,route} from './sectors.js'
import * as T from 'three'
import {hudText} from './hudValues.js'
const V=T.Vector3
export function blackTide(scene,city,{foes,carrier,spawn,message,cue,reward,score},pos,cam,damage){
 const storm=sector==='storm',projected=new V()
 const hud=document.getElementById('hud'),mission=document.getElementById('mission')
 const marker=document.createElement('div'),banner=document.createElement('div')
 marker.id='raidPin';banner.id='raidOrders'
 marker.hidden=banner.hidden=true
 hud.append(marker,banner)
 const ship=city.solid.filter(o=>o.ship)[1]
 const sites=city.sites||[ship,...city.solid.filter(o=>o.kind==='Depot').slice(0,2)]
 const names=city.sites?sites.map((_,i)=>(sector==='ice'?'ARRAY ':storm?'GRID ':'COOLER ')+String.fromCharCode(65+i)):['MUNITIONS SHIP','FUEL DEPOT','ARSENAL']
 const lamps=new T.MeshBasicMaterial({color:0xff4813})
 lamps.color.multiplyScalar(4)
 const housing=new T.MeshStandardMaterial({color:0x28333d,metalness:.72,roughness:.38})
 const terminals=sites.map((site,i)=>{
 const g=new T.Group(),hull=new T.Group()
 scene.add(g);g.add(hull)
 const base=new T.Mesh(new T.CylinderGeometry(1.6,3,5,12),housing)
 base.position.y=-2.5;hull.add(base)
 for(const y of [-1,0,1]){
 const hoop=new T.Mesh(new T.TorusGeometry(1.7,.15,6,20),lamps)
 hoop.rotation.x=Math.PI/2;hoop.position.y=y;hull.add(hoop)
 }
 g.visible=false
 const mark=document.createElement('div')
 return {site,g,hull,mark,module:'supply',spec:{name:names[i],scale:1.5,hp:site.max},id:950+i,
 type:8,active:true,wind:0,velocity:new V(),screen:new V()}
 })
 let phase=0,until=0
 let sabotage=false,reinforcements=0
 let ambushed=false,flight=0,sweep=0,detected=false,serial=125
 function reset(){
 sabotage=false;reinforcements=0
 ambushed=false;flight=0;sweep=0;detected=false;serial=125
 phase=0;until=0
 marker.hidden=banner.hidden=true
 for(const f of terminals){
 f.site.unit=null;f.g.visible=false;f.mark.remove()
 }
 }
 function announce(stage,order,time){
 banner.classList.toggle('briefing',stage!==phase&&stage<4)
 phase=stage;until=time+3.2
 banner.textContent=order;banner.hidden=false
 banner.classList.toggle('won',stage===4)
 cue(stage===4?'confirm':'locked')
 }
 function approach(time){
 announce(2,sector==='ice'?'02   /   SILENCE THE ARRAY':sector==='fire'?'02   /   BREAK ALL FOUR PIPES TO DISABLE HANGARS':storm?'02   /   SEVER THE GRID':'02   /   DESTROY THE SUPPLY LINE',time)
 for(const f of terminals){
 const o=f.site
 if(o.falling)continue
 o.unit=f;f.h=o.life;f.disabled=0;f.open=0
 f.g.visible=f.hull.visible=true
 scene.add(f.g);document.getElementById('contacts').append(f.mark)
 foes.push(f)
 }
 sweep=time+9
 if(city.sites){
 const {x,z}=sites[0]
 spawn([[4,x,120,z+80,24,104],[1,x+45,119,z,28,105],[5,x,88,z-81,33,106]])
 }else spawn([[4,388,85,-459,30,104],[1,477,109,-521,20,105],[5,430,86,-544,42,106]])
 }
 function finale(time){
 const [x,z]=route.boss
 if(storm){
 announce(3,'03   /   DESTROY THE ECHOES TO EXPOSE WARDEN',time)
 spawn([[3,x,129,z,35,110],[5,x+78,110,z+75,20,111],[5,x-78,110,z+75,20,112]])
 for(const f of foes){
 if(f.id===110){f.warden=true;f.spec.name='WARDEN';f.h=f.spec.hp=78;f.spec.scale*=1.45;f.hull.scale.setScalar(f.spec.scale)}
 if(f.id===111||f.id===112){f.echo=true;f.spec.name='ECHO'}
 }
 return
 }
 const hunt=sector==='ice'
 announce(3,hunt?'03   /   HUNT THE COMMAND FLIGHT':'03   /   BREAK BOTH SHIELDS',time)
 if(!hunt)carrier.start(x,z,{sabotage})
 if(sabotage)message('COOLANT LOST  /  HANGARS OFFLINE')
 // The commander is mandatory even if a patrol followed the pilot here.
 if(hunt){
 spawn([[3,x+6,180,z+155,16,110]])
 const chief=foes.find(f=>f.id===110)
 if(chief){chief.spec.name='BOREAL';chief.h=chief.spec.hp=54;chief.command=true}
 sweep=time+7
 }
 else reinforce([[3,x+6,180,z+155,16,110]])
 reinforce([[4,x-64,145,z+111,22,111]])
 if(hunt)reinforce([[5,x+84,139,z,30,112],[5,x-96,190,z+22,38,113]])
 }
 function resume(stage,disabled=false){
 sabotage=disabled===true&&sector==='fire'
 if(stage===2)approach(0)
 if(stage===3){
 sites.forEach(damage.restoreRuin)
 finale(0)
 }
 }
 function reinforce(wave){
 let room=score().hp<35?2:5
 for(const f of foes)if(!f.module&&f.h>0)room--
 if(room<=0)return 0
 wave.length=Math.min(room,wave.length)
 spawn(wave)
 return wave.length
 }
 function tick(time){
 if(!phase){
 announce(1,'01   /   DESTROY INTERCEPTORS',time)
 if(storm)spawn([[4,-80,81,223,18,101],[4,80,81,223,18,102],[1,0,120,124,20,103]])
 else if(sector==='ice')spawn([[5,-114,72,263,33,101],[5,115,65,259,35,102],[4,-10,37,177,17,103]])
 else if(sector==='fire')spawn([[0,15,64,245,24,101],[4,-85,85,194,28,102],[4,85,85,194,28,103],[5,0,28,109,13,119]])
 else spawn([[4,-39,38,290,12,101],[5,30,50,272,18,102],[0,4,27,233,12,103]])
 }
 if(phase===1&&!foes.length)approach(time)
 if(phase===2){
 for(const f of terminals){
 const o=f.site
 if(!o.unit)continue
 f.g.position.set(o.x,o.h+4,o.z)
 f.hull.rotation.y=time
 if(o.falling){
 o.unit=null;f.g.visible=false;f.mark.remove()
 foes.splice(foes.indexOf(f),1);reward();message(f.spec.name+'  /  DESTROYED')
 }
 }
 let broken=0
 for(const site of sites)if(site.falling)broken++
 if(sector==='ice'&&broken<sites.length&&time>=sweep){
 sweep=time+12
 if(pos.y>55){
 detected=true
 announce(2,'RADAR CONTACT   /   FLY BELOW 55 M',time)
 if(reinforcements<3){
 const n=reinforce([[5,pos.x+47,pos.y+32,pos.z-145,20,++serial],[4,pos.x-65,pos.y+32,pos.z-141,25,++serial]])
 if(n)reinforcements++
 }
 }else message('SWEEP EVADED')
 }
 if(!ambushed&&sector!=='ice'&&broken>=2&&broken<sites.length){
 ambushed=true
 if(reinforce([[5,pos.x+52,pos.y+45,pos.z+90,20,107],[4,pos.x-52,pos.y+66,pos.z+86,26,108]]))announce(2,'AMBUSH   /   CHECK SIX',time)
 }
 if(broken===sites.length){
 sabotage=sector==='fire'&&sites.every(o=>o.sabotaged)
 if(sabotage)reward()
 if(sector==='ice'&&!detected){reward();message('GHOST   /   +500')}
 finale(time)
 }
 }
 if(phase===3&&storm&&!flight&&!foes.some(f=>f.echo&&f.h>0)){
 for(const f of foes)if(f.warden){f.enraged=true;f.spec.pace*=1.35;f.spec.delay*=.8}
 flight=1;announce(3,'WARDEN  /  SHIELD DOWN',time);cue('emp')
 }
 if(phase===3&&sector==='ice'&&!flight&&time>=sweep){
 sweep=time+7
 const chief=foes.find(f=>f.command&&f.h>0)
 if(chief&&chief.active){
 if(pos.y<=55){
 chief.stun=2.6;chief.open=2.6;chief.wind=0
 announce(3,'SIGNAL LOST   /   BOREAL EXPOSED',time);cue('emp')
 }else{
 chief.wait=0;chief.priority=6
 announce(3,'TRACKED   /   DIVE BELOW 55 M',time)
 }
 }
 }
 if(phase===3&&sector==='ice'&&!foes.length&&flight===0){
 flight++
 announce(3,'03   /   SIGNAL SPLIT   /   LAST TRANSMITTERS',time)
 spawn([[4,72,146,-1510,50,114],[5,-64,156,-1495,50,115],[5,40,198,-1430,65,116]])
 }
 if(phase===3&&carrier.status.startsWith('III ·'))hudText(banner,'03   /   DESTROY THE CORE')
 if(phase===3&&carrier.status==='REACTOR FAILURE')hudText(banner,'03   /   CLEAR THE BLAST')
 if(phase===3&&(sector==='ice'?flight===1&&!foes.length:storm?!foes.some(f=>f.warden&&f.h>0):carrier.won)){
 announce(4,route.title.toUpperCase()+'   /   MISSION COMPLETE',time)
 reward()
 }
 if(phase===4){
 const {kills,points}=score()
 hudText(mission,'VICTORY · '+kills+' KILLS · '+points+' PTS')

 }else{
 const task=phase===1?'INTERCEPT  ·  '+foes.length:phase===2?(sector==='ice'?'ARRAY':sector==='fire'?'COOLING':storm?'GRID':'SUPPLY')+'  ·  '+sites.filter(o=>o.falling).length+'/'+sites.length:sector==='ice'?'HUNT  ·  '+foes.length:storm?(flight?'WARDEN  ·  '+Math.ceil(100*(foes.find(f=>f.warden)?.h||0)/78)+'%':'ECHOES  ·  '+foes.filter(f=>f.echo).length):(sector==='fire'?'CINDER':'VESPER')+'  ·  '+carrier.status
 const scan=sector==='ice'&&(phase===2||phase===3&&foes.some(f=>f.command&&f.active))?' · '+(pos.y<=55?'LOW':'HIGH')+' '+Math.ceil(sweep-time)+'s':''
 hudText(mission,route.title.toUpperCase()+'  /  '+task+scan)
 }
 banner.hidden=time>until+(phase===4?4:0)
 let best=Infinity,target
 for(const f of foes){
 if(f.h<=0||phase===2&&!f.site||phase===3&&storm&&(flight?!f.warden:!f.echo)||phase===3&&!storm&&sector!=='ice'&&!['relay','core'].includes(f.module))continue
 const d=f.g.position.distanceTo(pos)
 if(d<best){best=d;target=f}
 }
 marker.hidden=!target||target.visible&&(!target.module||best<100)
 if(marker.hidden)return
 const p=projected.copy(target.g.position).project(cam)
 const behind=p.z>1
 let x=p.x,y=-p.y
 if(behind){x=-x;y=-y;if(Math.abs(x)+Math.abs(y)<.02)y=1}
 const scale=Math.max(Math.abs(x)/.72,Math.abs(y)/.59,behind?.001:1)
 marker.style.left=(50+50*x/scale)+'%';marker.style.top=Math.min(Math.abs(x/scale)>.35?39:65,Math.max(21,46+50*y/scale))+'%'
 const arrow=behind||scale>1?'→↘↓↙←↖↑↗'[(Math.round(Math.atan2(y,x)*4/Math.PI)+8)%8]:'◇'
 hudText(marker,arrow+'  '+target.spec.name+'  '+Math.round(best)+' m')
 }
 return {reset,resume,tick,get sabotage(){return sabotage},get phase(){return phase}}
}
