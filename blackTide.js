import * as T from 'three'
import {hudText} from './hudValues.js'
const V=T.Vector3
export function blackTide(scene,city,{foes,carrier,spawn,message,cue,reward,score},pos,cam){
 const hud=document.getElementById('hud'),mission=document.getElementById('mission')
 const marker=document.createElement('div'),banner=document.createElement('div')
 marker.id='raidPin';banner.id='raidOrders'
 marker.hidden=banner.hidden=true
 hud.append(marker,banner)
 const ship=city.solid.filter(o=>o.ship)[1]
 const sites=[ship,...city.solid.filter(o=>o.kind==='Depot').slice(0,2)]
 const names=['MUNITIONS SHIP','FUEL DEPOT','ARSENAL']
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
 let phase=0,until=0,started=0
 function reset(){
 phase=0;until=0
 marker.hidden=banner.hidden=true
 for(const f of terminals){
 f.site.unit=null;f.g.visible=false;f.mark.remove()
 }
 }
 function announce(stage,order,time){
 phase=stage;started=time;until=time+3.2
 banner.textContent=order;banner.hidden=false
 banner.classList.toggle('won',stage===4)
 cue(stage===4?'confirm':'locked')
 }
 function tick(time){
 if(!phase){
 announce(1,'01   /   DESTROY INTERCEPTORS',time)
 spawn([[4,-39,38,290,12,101],[5,30,50,272,18,102],[0,4,27,233,12,103]])
 }
 if(phase===1&&!foes.length){
 announce(2,'02   /   DESTROY THE SUPPLY LINE',time)
 for(const f of terminals){
 const o=f.site
 if(o.falling)continue
 o.unit=f;f.h=o.life;f.disabled=0;f.open=0
 f.g.visible=f.hull.visible=true
 scene.add(f.g);document.getElementById('contacts').append(f.mark)
 foes.push(f)
 }
 spawn([[4,388,85,-459,30,104],[1,477,109,-521,20,105],[5,430,86,-544,42,106]])
 }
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
 if(sites.every(o=>o.falling)){
 announce(3,'03   /   BREAK BOTH SHIELDS',time)
 carrier.start(216,-846)
 spawn([[3,222,180,-691,16,110],[4,152,145,-735,22,111]])
 }
 }
 if(phase===3&&carrier.status.startsWith('III ·'))hudText(banner,'03   /   DESTROY THE CORE')
 if(phase===3&&carrier.status==='REACTOR FAILURE')hudText(banner,'03   /   CLEAR THE BLAST')
 if(phase===3&&carrier.won){
 announce(4,'BLACK TIDE   /   MISSION COMPLETE',time)
 reward()
 }
 if(phase===4){
 const {kills,points}=score()
 hudText(mission,'VICTORY · '+kills+' KILLS · '+points+' PTS')
 if(time-started>3)hudText(banner,'FREE FLIGHT   /   PAUSE TO REPLAY')
 }else{
 const task=phase===1?'INTERCEPT  ·  '+foes.length:phase===2?'SUPPLY  ·  '+sites.filter(o=>o.falling).length+'/3':'VESPER  ·  '+carrier.status
 hudText(mission,'BLACK TIDE  /  '+task)
 }
 banner.hidden=time>until+(phase===4?4:0)
 let best=Infinity,target
 for(const f of foes){
 if(f.h<=0||phase===2&&!f.site||phase===3&&!['relay','core'].includes(f.module))continue
 const d=f.g.position.distanceTo(pos)
 if(d<best){best=d;target=f}
 }
 marker.hidden=!target||target.visible&&(!target.module||best<100)
 if(marker.hidden)return
 const p=target.g.position.clone().project(cam)
 const behind=p.z>1
 let x=p.x,y=-p.y
 if(behind){x=-x;y=-y;if(Math.abs(x)+Math.abs(y)<.02)y=1}
 const scale=Math.max(Math.abs(x)/.72,Math.abs(y)/.59,behind?.001:1)
 marker.style.left=(50+50*x/scale)+'%';marker.style.top=Math.min(Math.abs(x/scale)>.35?39:65,Math.max(21,46+50*y/scale))+'%'
 const arrow=behind||scale>1?'→↘↓↙←↖↑↗'[(Math.round(Math.atan2(y,x)*4/Math.PI)+8)%8]:'◇'
 hudText(marker,arrow+'  '+target.spec.name+'  '+Math.round(best)+' m')
 }
 return {reset,tick,get phase(){return phase}}
}
