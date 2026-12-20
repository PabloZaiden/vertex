import * as T from 'three'
import {buildVesper} from './vesper.js'
const V=T.Vector3
export function capital({scene,foes,pos,glow,burst,cue,message,spawn,shoot,blocked}){
 let model,active=false,fall=0,won=false,age=0,travel=0,volley=0,launch=0,sortie=0
 const origin=new V(),point=new V()
 const alive=kind=>model.nodes.filter(n=>n.kind===kind&&n.unit?.h>0)
 const pending=kind=>alive(kind).length
 function reset(){
 if(model){
 model.root.visible=false
 for(const n of model.nodes){
 if(n.unit)remove(n)
 n.scar.visible=false
 }
 }
 active=won=false;fall=age=travel=volley=launch=sortie=0
 }
 function remove(n){
 const f=n.unit
 f.h=0;f.mark.remove();scene.remove(f.g)
 const index=foes.indexOf(f)
 if(index>=0)foes.splice(index,1)
 n.unit=null
 }
 function install(n){
 const {g,pivot:hull,kind,name,hp}=n
 const mark=document.createElement('div')
 mark.className='contact';mark.hidden=true;document.getElementById('contacts').append(mark)
 const f={module:kind,type:8,id:800+model.nodes.indexOf(n),spec:{name,hp,scale:kind==='core'?1.85:1.32,damage:14,delay:1},
 h:hp,g,hull,mark,wind:0,wait:0,stun:0,open:0,disabled:0,active:true,velocity:new V(),screen:new V()}
 n.unit=f;hull.visible=true;g.visible=true;hull.rotation.set(0,0,0)
 g.position.addVectors(origin,n.mount.position)
 scene.add(g);foes.push(f)
 }
 function prepare(){
 if(!model){model=buildVesper(glow);scene.add(model.root);model.root.visible=false}
 return model.nodes.map(n=>n.g)
 }
 function start(x,z){
 prepare()
 reset();active=true;launch=9;volley=2.4
 origin.set(x,169,z)
 model.root.position.copy(origin);model.root.rotation.set(0,0,0)
 model.root.visible=model.shield.visible=true
 for(const n of model.nodes)if(n.kind!=='core')install(n)

 }
 function destroyed(f){
 const n=model.nodes.find(o=>o.unit===f)
 n.unit=null;n.scar.visible=true
 if(f.module==='core'){
 for(const o of model.nodes)if(o.unit)remove(o)
 fall=4;cue('novaBlast');message('VESPER  /  REACTOR FAILURE')
 return
 }
 if(f.module==='relay'&&!pending('relay')){
 model.shield.visible=false
 install(model.nodes.find(o=>o.kind==='core'))
 cue('emp');message('SHIELD DOWN  /  CORE EXPOSED')
 }else message(f.spec.name+'  /  OFFLINE')
 }
 function deck(p){
 if(!active||fall)return -Infinity
 const x=Math.abs(p.x-origin.x),z=Math.abs(p.z-origin.z)
 return x<15&&z<55&&x+z<66?origin.y:-Infinity
 }
 // Sweep against the solid keel. Leave the flight deck clear for footsteps.
 function clip(p,q,pad,contact){
 if(!active||fall||Math.min(p.y,q.y)>origin.y||Math.max(p.y,q.y)<origin.y-14)return 1
 const dx=q.x-p.x||1e-8,dy=q.y-p.y||1e-8,dz=q.z-p.z||1e-8
 const x=origin.x-p.x,y=origin.y-p.y,z=origin.z-p.z
 const w=15+pad,d=51+pad
 const a=(x-w)/dx,b=(x+w)/dx,c=(y-14)/dy,e=y/dy,g=(z-d)/dz,h=(z+d)/dz
 const start=Math.max(0,Math.min(a,b),Math.min(c,e),Math.min(g,h))
 if(start>=1||start>Math.min(Math.max(a,b),Math.max(c,e),Math.max(g,h)))return 1
 if(contact){
 contact.building=null
 if(contact.normal){
 if(start===Math.min(c,e))contact.normal.set(0,-Math.sign(dy),0)
 else if(start===Math.min(a,b))contact.normal.set(-Math.sign(dx),0,0)
 else contact.normal.set(0,0,-Math.sign(dz))
 }
 }
 return start
 }
 function separate(p,was){
 if(!active||fall||p.y>=origin.y||p.y<=origin.y-14||was.y>=origin.y)return
 const x=p.x-origin.x,z=p.z-origin.z,a=15.5-Math.abs(x),b=52-Math.abs(z)
 if(a<=0||b<=0)return
 if(was.y<=origin.y-14)p.y=origin.y-14.1
 else if(a<b)p.x+=Math.sign(x||1)*a
 else p.z+=Math.sign(z||1)*b
 }
 function update(dt,pilot){
 if(!active)return
 age+=dt
 const {root,nodes,shield}=model
 if(fall){
 if(pilot.ground&&Math.abs(pos.x-origin.x)<15&&Math.abs(pos.z-origin.z)<55&&Math.abs(pos.y-origin.y)<3)pilot.launch()
 const before=fall
 fall=Math.max(0,fall-dt)
 root.rotation.z+=dt*.14;root.rotation.x-=dt*.12
 root.position.y-=dt*(4-fall)*19
 if(Math.floor(before*4)!==Math.floor(fall*4)){
 const n=nodes[Math.floor(fall*4)%nodes.length]
 burst(root.localToWorld(point.copy(n.mount.position)),true,false,Math.floor(fall*4)%3!==0)
 }
 if(!fall){root.visible=active=false;won=true;cue('confirm');message('VESPER DOWN')}
 return
 }
 const riding=(pilot.ground||pilot.landing)&&Number.isFinite(deck(pos))&&pos.y>=origin.y
 const oldZ=origin.z
 const drives=pending('drive'),before=Math.sin(travel)
 travel+=dt*.046*drives
 origin.z+=115*(before-Math.sin(travel))
 model.engines.children.forEach((light,i)=>light.scale.setScalar((i%2?4:9)*drives*(1+.07*Math.sin(23*age+i))))
 const delta=origin.z-oldZ
 if(riding)pos.z+=delta
 root.position.copy(origin);shield.material.uniforms.time.value=age
 launch-=dt;volley-=dt
 for(const n of nodes){
 const f=n.unit
 if(!f)continue
 f.g.position.addVectors(origin,n.mount.position)
 f.disabled=Math.max(0,f.disabled-dt)
 const d=f.g.position.distanceTo(pos)
 n.beacon.visible=!f.disabled
 n.beacon.scale.setScalar((f.wind>0?15:7)+Math.sin(age*(f.wind?24:4)))
 if(f.disabled){f.wind=0;continue}
 if(n.kind==='turret'){
 f.wait-=dt
 n.pivot.rotation.y=Math.atan2(pos.x-f.g.position.x,pos.z-f.g.position.z)
 if(f.wind>0){
 f.wind=Math.max(0,f.wind-dt)
 if(!f.wind&&d<205&&blocked(f.g.position,pos)===1)shoot(f)
 }else if(volley<=0&&f.wait<=0&&d<185&&!f.locking&&blocked(f.g.position,pos)===1){
 f.wait=5;f.wind=1.05;volley=3.4;cue('enemy1')
 }
 }else if(n.kind==='drive')n.pivot.rotation.z+=dt*1.9
 else if(n.kind==='bay'){
 if(launch<=0&&(pending('bay')===1||n===alive('bay')[sortie%2])&&d<290&&foes.filter(o=>!o.module).length<5){
 const p=f.g.position
 spawn([[sortie%2?4:5,p.x,p.y+6,p.z,0,900+sortie++]])
 launch=pending('bay')===2?9:16;cue('boost');message('VESPER  /  FIGHTER LAUNCH')
 }
 }else{
 n.pivot.rotation.y+=dt*1.5;n.pivot.rotation.x=Math.sin(age)*.63
 }
 }
 }
 return {prepare,reset,start,update,destroyed,deck,clip,separate,
 get active(){return active},get won(){return won},
 get status(){return fall?'REACTOR FAILURE':pending('relay')?'SHIELDS '+pending('relay')+'/2':'CORE EXPOSED'},
 get health(){return fall?0:pending('relay')?alive('relay').reduce((a,n)=>a+n.unit.h,0)/36:alive('core')[0].unit.h/65}}
}
