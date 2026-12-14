import * as T from 'three'
const V=T.Vector3
// Procedural game assets shared by all hostile flights.
export function hostiles({reflectHit,pilotPosition,deck,scene,glow,shots,cue,burst,blocked,combinePanels}){
 const prefab=new T.Group()
 const shell=new T.MeshStandardMaterial({color:0x465270,metalness:.72,roughness:.27})
 const hot=new T.MeshBasicMaterial({color:0xff9635})
 const white=new T.MeshStandardMaterial({color:0xe2d6c1})
 function add(shape,material,z){
 const mesh=new T.Mesh(shape,material)
 mesh.position.z=z;mesh.rotation.x=Math.PI/2;prefab.add(mesh);return mesh
 }
 add(new T.CapsuleGeometry(.235,1.58,4,10),white,0)
 add(new T.ConeGeometry(.242,.71,10),shell,1.06)
 add(new T.CylinderGeometry(.26,.26,.25,10),hot,.45)
 add(new T.CylinderGeometry(.29,.29,.57,10),shell,-.83)
 for(let i=0;i<4;i++){
 const a=Math.PI*.5*i+.785
 const blade=add(new T.BoxGeometry(.57,.81,.065),shell,-.81)
 blade.rotation.set(Math.PI/2,0,a,'ZXY')
 blade.position.x=.38*Math.cos(a);blade.position.y=.38*Math.sin(a)
 }
 add(new T.ConeGeometry(.22,1.28,12),hot,-1.67).rotation.x=-Math.PI/2
 glow(prefab,0,0,-1.2,2.8,0xff6122)
 combinePanels(prefab)
 const ribbon=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 v;void main(){float t=v.y;float w=1.-abs(v.x*2.-1.);gl_FragColor=vec4(mix(vec3(.74,.7,.63),vec3(1.,.39,.06),pow(t,6.)),t*w*.88);}`})
 const pool=Array.from({length:3},()=>{
 const g=new T.Group(),model=prefab.clone(),tail=new T.Mesh(new T.PlaneGeometry(1,1,1,19),ribbon)
 tail.frustumCulled=false;g.add(model)
 scene.add(tail);tail.visible=false
 return {g,tail,history:Array.from({length:20},()=>new V())}
 })
 const danger=new T.Group();danger.visible=false;scene.add(danger)
 const warning=new T.MeshBasicMaterial({color:0xff561e,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide})
 const disk=new T.Mesh(new T.RingGeometry(5.84,6,64),warning)
 const timer=new T.Mesh(new T.RingGeometry(5.43,5.69,64),warning)
 danger.rotation.x=-Math.PI/2;danger.add(disk,timer)
 for(let i=0;i<16;i++){
 const angle=i*Math.PI/8
 const tick=new T.Mesh(new T.PlaneGeometry(.12,i%4?.31:1.32),warning)
 tick.rotation.z=angle;tick.position.set(-Math.sin(angle)*5.07,Math.cos(angle)*5.07,0)
 danger.add(tick)
 }
 function fire(f,swarm=false){
 if(shots.length>=(swarm?3:1))return false
 const s=pool.find(item=>!shots.includes(item))
 if(!s)return false
 const start=f.g.position.clone()
 s.zone=null
 if(!swarm&&(f.type===6||f.type===2||f.commander===3)){
 const floor=deck(pilotPosition,pilotPosition.y)
 if(pilotPosition.y-floor<9){
 s.zone=pilotPosition.clone().setY(floor+.17)
 danger.position.copy(s.zone);danger.visible=true
 }
 }
 const sign=f.side||1
 const bend=new V(sign*9,7+4*(f.id%3),sign*7).applyQuaternion(f.g.quaternion)
 Object.assign(s,{flare:null,source:f,returning:false,victim:null,start,bend,damage:f.spec.damage,t:3,life:3,evaded:false})
 s.g.position.copy(start);s.g.quaternion.copy(f.g.quaternion)
 s.tail.visible=true;scene.add(s.g)
 s.history.forEach(v=>v.copy(start));shots.push(s)
 cue('locked')
 return true
 }
 function drop(s){
 danger.visible=false;scene.remove(s.g);s.tail.visible=false;shots.splice(shots.indexOf(s),1)
 }
 function returnShot(victim){
 const s=shots[0]
 s.returning=true;s.evaded=true;s.victim=victim
 s.start=s.g.position.clone()
 s.bend.set(0,2,0);s.life=s.t=.46
 }
 function avoid(){
 let perfect=false
 for(const s of shots){
 if(s.evaded)continue
 if(s.t<=.65)perfect=true
 danger.visible=false;s.evaded=true
 s.escape=new V(0,0,1).applyQuaternion(s.g.quaternion)
 s.t=Math.min(.58,s.t)
 }
 return perfect
 }
 function update(dt,pos,cam,hurt){
 const right=new V().setFromMatrixColumn(cam.matrixWorld,0)
 for(const s of [...shots]){
 const prev=s.g.position.clone()
 s.t-=dt
 if(s.flare&&!s.evaded){
 s.flare.elapsed+=dt
 if(s.flare.elapsed>=s.flare.duration&&s.t>0){
 burst(prev);drop(s);cue('confirm');continue
 }
 }
 const n=Math.min(1,1-s.t/s.life)
 if(s.zone){
 warning.opacity=.68+.29*Math.sin(n*n*47)
 timer.scale.setScalar(1-n)
 }
 const point=s.returning?s.start.clone().lerp(s.victim?.g.position||s.source.g.position,n).addScaledVector(s.bend,Math.sin(Math.PI*n)):s.evaded?prev.clone().addScaledVector(s.escape,72*dt):s.start.clone().lerp(s.zone||pos,n).addScaledVector(s.bend,Math.sin(Math.PI*n))
 if(!s.evaded&&s.t<=.7&&s.t+dt>.7)cue('alert')
 const limit=blocked(prev,point)
 if(limit<1){burst(prev.lerp(point,limit));drop(s);continue}
 if(point.distanceToSquared(prev)>.000001)s.g.lookAt(point)
 s.g.position.copy(point)
 if(s.t<=0){
 if(s.returning&&s.victim?.h>0)reflectHit(s.victim)
 else if(s.zone&&!s.evaded){
 burst(point,true)
 if(point.distanceTo(pos)<6.35)hurt(s.damage)
 }else if(!s.evaded)hurt(s.damage)
 else burst(point)
 drop(s);continue
 }
 const attr=s.tail.geometry.attributes.position
 const path=s.history
 for(let i=path.length-1;i>0;i--)path[i].lerp(path[i-1],1-Math.exp(-dt*50))
 path[0].copy(point)
 for(let i=0;i<path.length;i++){
 const v=path[i],w=.14+.042*i
 for(const sign of [-1,1])attr.setXYZ(i*2+(sign+1)/2,v.x+sign*w*right.x,v.y+sign*w*right.y,v.z+sign*w*right.z)
 }
 attr.needsUpdate=true
 }
 }
 return {model:pool[0].g,fire,returnShot,avoid,update,clear(){for(const s of [...shots])drop(s)}}
}
