import * as T from 'three'
const V=T.Vector3

// Only one raider can breach the escort at a time. It must physically reach
// the hull, so an interception, knockback or disruption buys time.
export function escort({scene,pos,burst,beep,blocked}){
 const line=new T.LineDashedMaterial({color:0xff8142,dashSize:1.5,gapSize:1.35,transparent:true,opacity:.9,depthWrite:false})
 const tether=new T.Line(new T.BufferGeometry().setFromPoints([new V(),new V()]),line)
 const ring=new T.Mesh(new T.TorusGeometry(1,.046,6,44),new T.MeshBasicMaterial({color:0xff8546,transparent:true,depthWrite:false}))
 scene.add(ring,tether)
 const state={hp:100,engaged:false,attacker:null,remaining:0}
 let sequence=0,delay=0
 function reset(){
 if(state.attacker)state.attacker.raid=null
 Object.assign(state,{hp:100,engaged:false,attacker:null,remaining:0})
 sequence=0;delay=.6
 ring.visible=tether.visible=false
 }
 function endAttack(wait){
 if(state.attacker)state.attacker.raid=null
 state.attacker=null;tether.visible=ring.visible=false
 delay=wait
 }
 function update(dt,target,live,ground){
 if(!state.engaged&&pos.distanceTo(target)<113)state.engaged=true
 if(!state.engaged)return
 delay-=dt
 if(!state.attacker&&live.length&&delay<=0){
 const f=live[sequence++%live.length]
 state.attacker=f;f.raid=new V();f.wind=0;f.ready=false
 state.remaining=ground?4.4:5.1
 beep(230,570,.22)
 }
 const f=state.attacker
 if(!f)return
 if(f.h<=0||f.grabbed||f.stun>0||f.open>0){endAttack(1.25);return}
 const p=f.g.position
 f.raid.copy(target)
 f.raid.y+=ground?8:3
 f.raid.z+=ground?-4:1.5
 if(!ground)f.raid.x+=f.side*4
 const distance=p.distanceTo(target)
 tether.visible=ring.visible=distance<95
 const a=tether.geometry.attributes.position
 a.setXYZ(0,p.x,p.y,p.z);a.setXYZ(1,target.x,target.y,target.z)
 a.needsUpdate=true
 tether.frustumCulled=false
 // The same line-distance attribute is updated without reallocating geometry.
 tether.geometry.attributes.lineDistance.setX(1,distance)
 tether.geometry.attributes.lineDistance.needsUpdate=true
 ring.position.copy(target);ring.position.y+=1
 ring.lookAt(pos);ring.scale.setScalar(3+state.remaining*1.24)
 if(distance<27&&blocked(p,target)===1){
 state.remaining-=dt
 ring.material.opacity=.63+.35*Math.sin(13*state.remaining)
 if(state.remaining<=0){
 state.hp=Math.max(0,state.hp-34);burst(target.clone(),false)
 beep(180,49,.31,'triangle')
 f.velocity.set(f.side*10,23,8);f.stun=.65
 endAttack(1.32)
 }
 }
 }
 tether.computeLineDistances()
 reset()
 return Object.assign(state,{reset,update})
}

// A commander can discharge an expanding wave. The center is fixed once
// telegraphed. Its collision test sweeps the leading edge even at low FPS.
export function pulseAttack({scene,pos,beep,hurt,blocked,avoid,reward}){
 const mesh=new T.Mesh(new T.SphereGeometry(1,52,24),new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
 uniforms:{strength:{value:0},phase:{value:0}},
 vertexShader:`varying vec3 dir;varying vec3 eye;
 void main(){
 dir=normal;vec4 p=modelMatrix*vec4(position,1.);
 eye=cameraPosition-p.xyz;
 gl_Position=projectionMatrix*viewMatrix*p;
 }`,
 fragmentShader:`varying vec3 dir;varying vec3 eye;uniform float strength,phase;
 void main(){
 vec3 n=normalize(dir);
 float edge=pow(1.-abs(dot(n,normalize(eye))),4.);
 float ribs=pow(abs(sin(n.y*32.+phase)),32.);
 float seam=pow(abs(sin(atan(n.x,n.z)*10.-phase)),28.);
 gl_FragColor=vec4(1.,.24,.062,(.036+edge*.61+.16*ribs+.092*seam)*strength);
 }`
 }))
 scene.add(mesh)
 let cooldown=0,age=0,radius=0,speed=0,passed=false
 const state={source:null,eta:0}
 function reset(){
 cooldown=3.8;state.source=null;mesh.visible=false;state.eta=0
 }
 function update(dt,foes,busy){
 const boss=foes.find(f=>f.commander!=null&&f.h>0)
 if(!boss){reset();return}
 if(!state.source){
 if(pos.distanceTo(boss.g.position)>117)return
 cooldown-=dt
 if(cooldown>0||busy||boss.wind>0||boss.stun>0||boss.open>0)return
 state.source=boss;age=radius=0;passed=false;speed=boss.enraged?61:48
 mesh.position.copy(boss.g.position);mesh.visible=true
 beep(96,795,1.25,'triangle')
 }
 age+=dt
 if(age<1.28&&(boss.open>0||boss.stun>0)){reset();return}
 radius=Math.max(0,age-1.28)*speed
 mesh.scale.setScalar(age<1.28?3.7+age*4:Math.max(1,radius))
 mesh.material.uniforms.strength.value=1-T.MathUtils.smoothstep(radius,106,142)
 mesh.material.uniforms.phase.value=age*4
 const distance=mesh.position.distanceTo(pos)
 state.eta=passed?0:Math.max(0,1.28-age+distance/speed)
 if(!passed&&radius>=distance&&age>=1.28){
 passed=true
 if(blocked(mesh.position,pos)===1){
 if(avoid()){reward(boss);beep(540,1220,.21)}
 else hurt(boss.enraged?19:14)
 }
 }
 if(radius>142){reset();cooldown=boss.enraged?2.7:4.6}
 }
 reset()
 return Object.assign(state,{update,reset})
}

// Two roaming formations. They keep flying their own routes until one is
// engaged. Breaking contact lets the pilot escape and hunt the other wing.
export function airPatrols(api,districts,reward){
 const wings=[]
 let serial=0,reinforce=0
 const alive=f=>f.h>0
 function reset(){wings.length=0;reinforce=0;serial=0}
 function at(index){return wings.find(w=>w.index===index)}
 function spawn(){
 const routes=[2,4,3,5,1,0]
 for(let i=0;i<routes.length;i++){
 const index=routes[serial++%routes.length],d=districts[index]
 if(at(index)||Math.hypot(d.x-api.pos.x,d.z-api.pos.z)<265)continue
 const phase=serial*2.37,x=d.x+Math.sin(phase)*88,z=d.z+Math.cos(phase)*75
 const w={index,phase,fighting:false,units:[]}
 const types=[[4,0],[5,1],[6,5],[2,0],[1,4],[6,2]][index]
 w.units=api.spawn(types.map((type,j)=>[type,x+j*16,162+j*8,z-j*18,0,900+index*2+j]),index+1)
 w.units.forEach((f,j)=>{f.patrol=w;f.station=f.home.clone();f.slot=j})
 wings.push(w)
 return
 }
 }
 function update(dt){
 for(let i=wings.length-1;i>=0;i--){
 const w=wings[i]
 if(!w.units.some(alive)){
 wings.splice(i,1);reward(35,55);reinforce=16
 continue
 }
 w.phase+=dt*.19
 let nearest=Infinity,hit=false
 for(const f of w.units){
 if(f.h<(f.priorHP??f.spec.hp))hit=true
 f.priorHP=f.h
 if(!alive(f))continue
 nearest=Math.min(nearest,api.pos.distanceTo(f.g.position))
 const d=districts[w.index],angle=w.phase-f.slot*.26
 f.station.set(d.x+Math.sin(angle)*(88+f.slot*14),162+8*f.slot+Math.sin(angle*2)*12,d.z+Math.cos(angle)*(75+f.slot*12))
 }
 if(w.fighting)w.fighting=nearest<184
 else if((hit||nearest<(w.units[0].stealth?61:96))&&!wings.some(other=>other.fighting))w.fighting=true
 }
 reinforce-=dt
 if(reinforce<=0)while(wings.length<2){
 const before=wings.length
 spawn()
 if(before===wings.length)break
 }
 }
 return {at,reset,update}
}
