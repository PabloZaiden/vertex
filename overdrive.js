import * as T from 'three'

// Real seconds drive the pilot's attack while the world runs in slow motion.
export function overdrive({scene,pos,foes,blocked,energy,hitEnemy,cue,message,glow,rumble=()=>{}}){
 const locks=[],dir=new T.Vector3(),axis=new T.Vector3(0,0,1)
 let state='idle',age=0,elapsed=0,next=0,scale=1,current=null,duration=0,hits=0
 const start=new T.Vector3(),end=new T.Vector3()
 const aura=new T.Group()
 scene.add(aura)
 const halo=glow(aura,0,0,0,4,0xff2846)
 const ring=new T.RingGeometry(.94,1,48)
 const light=color=>new T.MeshBasicMaterial({color,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending})
 const bands=Array.from({length:3},(_,i)=>{
 const mesh=new T.Mesh(ring,light(i===1?0xffed99:0xff3447))
 aura.add(mesh);return mesh
 })
 const beam=new T.CylinderGeometry(.015,.38,1,8).rotateX(Math.PI/2)
 // Curved, tapered filaments sweep inward along the suit.
 const filament=new T.CylinderGeometry(.008,.21,1,6,10)
 const vertices=filament.attributes.position
 for(let i=0;i<vertices.count;i++){
 const t=vertices.getY(i)+.5
 vertices.setX(i,vertices.getX(i)+.35*Math.sin(t*Math.PI)-.42*t*t)
 vertices.setZ(i,vertices.getZ(i)*.4+.22*t*t)
 }
 filament.rotateX(Math.PI/2)
 const jets=Array.from({length:16},(_,i)=>{
 const mesh=new T.Mesh(filament,light(i%3?0xff253e:0xffbf64))
 aura.add(mesh);return mesh
 })
 // Keep each leg in world space so the bends survive the next dash.
 const traces=Array.from({length:8},()=>{
 const line=new T.Mesh(beam,light(0xff284c)),flash=new T.Mesh(ring,light(0xffcc73))
 scene.add(line,flash)
 return {line,flash,age:1}
 })
 function reset(){
 state='idle';current=null;locks.length=0;age=elapsed=hits=0;aura.visible=false
 for(const t of traces){t.age=1;t.line.visible=t.flash.visible=false}
 }
 reset()
 const live=f=>f.h>0&&!f.grabbed&&!f.site&&!f.module&&!f.sentry&&foes.includes(f)
 const clear=f=>live(f)&&blocked(pos,f.g.position,.55)===1
 const eligible=f=>f.visible&&pos.distanceTo(f.g.position)<=240&&clear(f)
 function begin(){
 if(state!=='idle')return
 if(energy.value<100){message('100 CORE REQUIRED');return}
 dir.set(0,0,0);state='charge';age=elapsed=hits=0;next=.12;cue('charge')
 }
 function cancel(){
 if(state==='charge'){state='idle';locks.length=0;aura.visible=false}
 }
 function release(){
 if(state!=='charge')return
 for(let i=locks.length-1;i>=0;i--)if(!eligible(locks[i]))locks.splice(i,1)
 if(!locks.length){cancel();message('OVERDRIVE  /  NO LOCK');return}
 if(!energy.spend(100)){cancel();return}
 state='ignite';age=0;cue('ignite');rumble(.9,165)
 }
 function advance(){
 current=null
 while(locks.length){
 const f=locks.shift()
 if(!clear(f))continue
 current=f;start.copy(pos)
 duration=.12+Math.min(.21,pos.distanceTo(f.g.position)/760)
 state='dash';age=0;cue('reach');return
 }
 state='recover';age=0
 }
 function update(delta){
 const dt=delta/scale
 for(const t of traces){
 if(t.age>=1)continue
 t.age+=dt
 const k=Math.max(0,1-t.age/.46)
 t.line.material.opacity=k*k*.76;t.flash.material.opacity=k
 t.flash.scale.setScalar(.4+5*(1-k))
 t.line.visible=t.flash.visible=k>0
 }
 aura.visible=state!=='idle'
 if(!aura.visible)return
 elapsed+=dt;age+=dt
 if(state==='charge'){
 for(let i=locks.length-1;i>=0;i--)if(!eligible(locks[i]))locks.splice(i,1)
 if(age>=next&&locks.length<8){
 const f=foes.filter(f=>!locks.includes(f)&&eligible(f)).sort((a,b)=>a.screen.lengthSq()-b.screen.lengthSq())[0]
 if(f){locks.push(f);next=age+.21;cue('mark',locks.length*2);rumble(.12+power()*.5,95)}
 }
 }else if(state==='recover'){
 if(age>=.24){state='idle';aura.visible=false;return}
 }else if(state==='ignite'||state==='impact'){
 if(age>=(state==='ignite'?.21:.085))advance()
 }else if(state==='dash'){
 if(!clear(current)){traces[hits].line.visible=false;advance();return}
 const p=current.g.position
 dir.subVectors(p,start)
 const distance=dir.length()
 dir.normalize()
 end.copy(p).addScaledVector(dir,-Math.min(1.65,distance))
 const u=Math.min(1,age/duration)
 pos.lerpVectors(start,end,u*u*(3-2*u))
 const t=traces[hits]
 t.line.position.lerpVectors(start,pos,.5)
 t.line.scale.set(1,1,start.distanceTo(pos))
 t.line.quaternion.setFromUnitVectors(axis,dir)
 t.line.visible=true;t.line.material.opacity=.85
 if(u===1){
 t.age=0;t.flash.position.copy(p);t.flash.quaternion.copy(t.line.quaternion)
 state='impact';age=0;hits++;cue('smash',hits);rumble(1,72)
 hitEnemy(current,24);current=null
 }
 }
 const k=power(),pulse=elapsed*(9+6*k)
 aura.position.copy(pos)
 if(state==='dash'||state==='impact')aura.quaternion.setFromUnitVectors(axis,dir)
 else aura.rotation.set(-Math.PI/2,0,0)
 halo.scale.setScalar(k*(4+.45*Math.sin(pulse*2)))
 bands.forEach((b,i)=>{
 const u=(pulse*.12+i/3)%1
 b.position.z=(u-.5)*2
 b.scale.setScalar((state==='charge'?1.8-u:1+u*1.6)*k)
 b.material.opacity=Math.sin(u*Math.PI)*.7
 })
 jets.forEach((j,i)=>{
 const a=i*2.4+pulse*.21,r=.74+.16*Math.cos(i*5+pulse)
 const len=k*(1.7+.66*Math.sin(i*7+pulse*2))*(state==='dash'?3:1)
 j.position.set(Math.cos(a)*r,Math.sin(a)*r,(state==='charge'?1:-1)*len*.37)
 j.rotation.set(state==='charge'?0:Math.PI,0,a,'ZXY')
 j.scale.set(1,1,len);j.material.opacity=.6*k
 })
 }
 function power(){
 return state==='charge'?.18+.82*T.MathUtils.smoothstep(age,0,1.65):state==='recover'?1-T.MathUtils.smoothstep(age,0,.24):state==='idle'?0:1
 }
 return {begin,release,cancel,reset,update,locks,dir,power,
 clock(){
 // Full locks stay armed, but holding the button cannot freeze combat indefinitely.
 const slow=.34*(1-T.MathUtils.smoothstep(age,0,.65))+.14
 scale=state==='charge'?T.MathUtils.lerp(slow,1,T.MathUtils.smoothstep(age,2,2.7)):state==='idle'?1:.56
 return scale
 },
 get active(){return state!=='idle'},get charging(){return state==='charge'},
 get running(){return state!=='idle'&&state!=='charge'},
 get phase(){return elapsed},get strike(){return state==='impact'?1:state==='dash'?T.MathUtils.smoothstep(age/duration,.55,1):0},
 get hand(){return (hits-(state==='impact'?1:0))%2}}
}
