import * as T from 'three'
const V=T.Vector3

export function pulseFront(){
 return new T.Mesh(new T.SphereGeometry(1,52,24),new T.ShaderMaterial({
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
}

// A commander can discharge an expanding wave. The center is fixed once
// telegraphed. Its collision test sweeps the leading edge even at low FPS.
export function pulseAttack({scene,pos,cue,hurt,blocked,avoid,reward}){
 const mesh=pulseFront()
 scene.add(mesh)
 let cooldown=0,age=0,radius=0,speed=0,passed=false
 const state={source:null,eta:0}
 function reset(){
 cooldown=3.8;state.source=null;mesh.visible=false;state.eta=0
 }
 function update(dt,foes,busy){
 const boss=foes.find(f=>f.type===3&&f.h>0)
 if(!boss||boss.disabled>0){reset();return}
 if(!state.source){
 if(pos.distanceTo(boss.g.position)>117)return
 cooldown-=dt
 if(cooldown>0||busy||boss.wind>0||boss.stun>0||boss.open>0)return
 state.source=boss;age=radius=0;passed=false;speed=boss.enraged?61:48
 mesh.position.copy(boss.g.position);mesh.visible=true
 cue('charge')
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
 if(avoid()){reward(boss);cue('confirm')}
 else hurt(boss.enraged?19:14)
 }
 }
 if(radius>142){reset();cooldown=boss.enraged?2.7:4.6}
 }
 reset()
 return Object.assign(state,{update,reset})
}
