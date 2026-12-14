import * as T from 'three'
const V=T.Vector3,axis=new V(0,1,0)
const saturate=n=>T.MathUtils.clamp(n,0,1)

// Animation states are evaluated after the flight and ground poses, so a
// strike can be cancelled into a dodge without resetting the other joints.
export function choreography({body,arms,legs,knees,helmet,emitters,scene,ports}){
 const bones=[body,helmet,...arms,...legs,...knees,...emitters.map(e=>e.elbow)]
 const pose=bones.map(()=>new T.Quaternion())
 let follow=0,parry=0,rhythm=0
 const visible=new T.Color(0x6eeaff)
 const arc=new T.Mesh(new T.RingGeometry(.95,1,60,1,.16,Math.PI*1.53),new T.MeshBasicMaterial({color:visible,transparent:true,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false}))
 scene.add(arc);arc.visible=false
 const streak=new T.BufferGeometry(),buffer=new T.BufferAttribute(new Float32Array(72),3)
 streak.setAttribute('position',buffer)
 const faces=[]
 for(let i=0;i<22;i+=2)faces.push(i,i+1,i+2,i+1,i+3,i+2)
 streak.setIndex(faces)
 const uv=[]
 for(let i=0;i<12;i++)uv.push(0,i/11,1,i/11)
 streak.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const ribbon=new T.Mesh(streak,new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
 uniforms:{opacity:{value:0}},
 vertexShader:`varying vec2 v;
 void main(){v=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 v;uniform float opacity;
 void main(){
 float x=abs(2.*v.x-1.);
 float core=exp(-x*x*144.);
 float halo=pow(1.-x,2.);
 float line=exp(-pow(abs(x-.42)*36.,2.));
 gl_FragColor=vec4(mix(vec3(.03,.55,1.),vec3(.79,1.,1.),core),opacity*(.54*halo+.63*core+.17*line)*(1.-v.y));
 }`
 }))
 ribbon.visible=ribbon.frustumCulled=false
 scene.add(ribbon)
 const trail=Array.from({length:12},()=>new V())
 let previous=null,fade=0
 const edge=new V(),dir=new V(),last=new V()
 function trace(dt,dash,index,cam){
 if(dash){
 const bone=index===3?knees[1]:emitters[dash.side===1?1:0].elbow
 edge.set(0,-.79,0);bone.localToWorld(edge)
 if(previous!==dash)for(const p of trail)p.copy(edge)
 previous=dash
 fade=1
 for(let i=11;i>0;i--)trail[i].lerp(trail[i-1],1-Math.exp(-dt*90))
 trail[0].copy(edge)
 }else{
 fade=Math.max(0,fade-dt*6)
 previous=null
 }
 ribbon.visible=fade>0
 if(!ribbon.visible)return
 for(let i=0;i<trail.length;i++){
 const p=trail[i],w=.32*fade*(1-i/12)
 dir.subVectors(trail[Math.max(0,i-1)],trail[Math.min(11,i+1)])
 dir.cross(last.subVectors(cam.position,p)).normalize().multiplyScalar(w)
 buffer.setXYZ(i*2,p.x+dir.x,p.y+dir.y,p.z+dir.z)
 buffer.setXYZ(i*2+1,p.x-dir.x,p.y-dir.y,p.z-dir.z)
 }
 buffer.needsUpdate=true
 ribbon.material.uniforms.opacity.value=fade
 }
 function strike(d,n,index,angle){
 // Shoulder loads first, fist overtakes the torso, then hips unwind.
 const s=d.side,prep=Math.sin(Math.PI*saturate(n*1.9)),drive=T.MathUtils.smoothstep(n,.28,.93)
 const swing=Math.sin(n*Math.PI),hook=index===2
 body.rotation.set(angle-.25-.98*swing+.24*prep,s*(.66*prep-.78*drive),s*(.35*swing-.13*drive),'YXZ')
 helmet.rotation.set(.47*swing,-body.rotation.y*.51,-body.rotation.z*.43)
 for(let i=0;i<2;i++){
 const sign=i?1:-1,punch=s===sign
 arms[i].rotation.set(punch?-.74*prep+drive*1.97:.56-prep*.87,.17*s*prep,sign*(.18+(hook&&punch?1.22:.32)*swing))
 emitters[i].elbow.rotation.x=punch?.34+1.29*prep-.26*drive:1.21
 legs[i].rotation.set(punch?-.53*swing:.81*swing,0,.24*sign)
 knees[i].rotation.x=punch?-.29:-.97*swing
 }
 if(index===3){
 body.rotation.y=Math.PI*2*T.MathUtils.smoothstep(n,0,.96)
 body.rotation.x=angle-.36+.93*drive
 legs[1].rotation.x=1.99*drive+.78*prep
 knees[1].rotation.x=-1.48*prep
 legs[0].rotation.x=-.48
 arms[0].rotation.z=-1.1*swing;arms[1].rotation.z=1.1*swing
 }
 }
 function finish(){
 bones.forEach((b,i)=>pose[i].copy(b.quaternion))
 follow=.21
 }
 function deflect(){parry=.49}
 function base(dt,neutral,speed,cam,pos){
 rhythm+=dt
 follow=Math.max(0,follow-dt);parry=Math.max(0,parry-dt)
 if(!neutral){follow=parry=0}
 if(follow>0){
 const amount=T.MathUtils.smoothstep(follow,0,.21)
 bones.forEach((b,i)=>b.quaternion.slerp(pose[i],amount))
 }
 for(let i=0;i<ports.length;i++)ports[i].rotation.z=(i?1:-1)*(.06+.25*saturate(speed/58)+.041*Math.sin(rhythm*3))
 arc.visible=parry>0
 if(!arc.visible)return
 const n=1-parry/.49,k=Math.sin(Math.PI*Math.pow(n,.71))
 body.rotation.y+=1.11*k
 arms[0].rotation.x+=k*1.54;arms[0].rotation.z-=.71*k
 arms[1].rotation.z+=.83*k
 legs[1].rotation.x+=.68*k
 arc.position.copy(pos).addScaledVector(dir.subVectors(pos,cam.position).normalize(),1.53)
 arc.quaternion.copy(cam.quaternion);arc.rotateZ(5*n)
 arc.scale.setScalar(.35+n*3.18);arc.material.opacity=.84*(1-n)
 }
 return {trace,strike,finish,base,deflect,reset(){parry=fade=follow=0;arc.visible=ribbon.visible=false;previous=null}}
}

// Detached joints retain the actual enemy mesh and material. The pool only
// owns transforms, so cleaning it never disposes shared template geometry.
export function wreckage(scene,floor){
 const pieces=[]
 function release(){
 const p=pieces.shift()
 scene.remove(p.part)
 }
 function shed(part,velocity,side){
 if(pieces.length>=24)release()
 scene.attach(part)
 const v=velocity.clone().multiplyScalar(.47).add(new V(side*9,5,-3).applyQuaternion(part.quaternion))
 pieces.push({part,v,age:0,scale:part.scale.clone(),ground:floor(part.position,part.position.y)+.4})
 }
 function scatter(f,force){
 f.g.updateMatrixWorld(true)
 const parts=[...f.wings,...f.legs]
 if(f.rotor?.visible)parts.push(f.rotor)
 for(let i=0;i<parts.length;i++){
 const part=parts[i]
 if(!part.visible)continue
 if(pieces.length>=24)release()
 scene.attach(part)
 const v=force.clone().multiplyScalar(6).add(new V(8+i,6+i*2,0).applyAxisAngle(axis,i*2.4+f.id))
 pieces.push({part,v,age:0,scale:part.scale.clone(),ground:floor(part.position,part.position.y)+.4})
 }
 }
 function update(dt){
 for(const p of pieces){
 const {v,part,ground}=p
 p.age+=dt;v.y-=dt*33
 part.position.addScaledVector(v,dt)
 if(part.position.y<ground&&v.y<0){
 part.position.y=ground;v.multiplyScalar(.45);v.y*=-1
 }
 part.rotateX(4*dt);part.rotateZ(dt*v.x*.65)
 part.scale.copy(p.scale).multiplyScalar(1-T.MathUtils.smoothstep(p.age,.6,1.3))
 }
 while(pieces.length&&pieces[0].age>=1.3)release()
 }
 return {shed,scatter,update,clear(){while(pieces.length)release()}}
}
