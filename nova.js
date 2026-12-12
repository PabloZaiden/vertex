import * as T from 'three'
const V=T.Vector3
// Three moving wavefronts and filaments in world space, anchored at the suit.
export function createNova(scene,glow){
 const root=new T.Group()
 root.visible=false;scene.add(root)
 const flare=glow(root,0,0,0,8,0x77eaff)
 const key=new T.PointLight(0x58dfff,0,62)
 root.add(key)
 const rings=[0,1,2].map(i=>{
 const mat=new T.ShaderMaterial({
 uniforms:{age:{value:0},energy:{value:0}},transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 p;uniform float age;uniform float energy;
 void main(){
 float a=atan(p.y,p.x);
 float wave=length(p.xy)+.013*sin(a*18.+age*16.)+.007*sin(a*47.-age*13.);
 float k=abs(wave-.907);
 float f=exp(-k*18.)+.72*exp(-k*142.);
 vec3 rgb=mix(vec3(.14,.28,1.),vec3(.65,1.,1.),exp(-k*83.));
 gl_FragColor=vec4(rgb,energy*f);
 }`})
 const ring=new T.Mesh(new T.RingGeometry(.42,1.05,144,4),mat)
 ring.rotation.x=1.57+i*.32;ring.rotation.y=i*.53;root.add(ring);return ring
 })
 const sparks=new T.BufferGeometry(),verts=new T.BufferAttribute(new Float32Array(360*6),3)
 sparks.setAttribute('position',verts)
 const strands=new T.LineSegments(sparks,new T.LineBasicMaterial({color:0x8affff,blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
 strands.frustumCulled=false;root.add(strands)
 const directions=Array.from({length:360},(_,i)=>{
 const y=i/180-1,a=i*2.4,l=Math.sqrt(1-y*y)
 return new V(l*Math.cos(a),y,l*Math.sin(a))
 })
 const bolts=new T.BufferGeometry()
 const arcs=new T.BufferAttribute(new Float32Array(12*18*6),3);bolts.setAttribute('position',arcs)
 const lightning=new T.LineSegments(bolts,new T.LineBasicMaterial({color:0x96eaff,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 lightning.frustumCulled=false;root.add(lightning)
 function update(t,origin,foes){
 root.visible=t<1.65
 if(!root.visible)return 0
 root.position.copy(origin)
 const charge=Math.min(1,t/.44),age=Math.max(0,t-.44)
 const radius=Math.min(145,age*176)
 const flash=Math.exp(-age*6)*charge**3
 flare.scale.setScalar(1.4+flash*14)
 key.intensity=flash*260
 key.position.set(0,1,2)
 rings.forEach((r,i)=>{
 const progress=age-i*.053
 r.rotation.z=t*(1+i)
 r.scale.setScalar(progress<=0?(1-charge)*4+1.4+i*.45:1.4+progress*188)
 r.material.uniforms.energy.value=progress<=0?.68*charge:Math.max(0,1-progress)*1.3
 r.material.uniforms.age.value=t
 })
 strands.material.opacity=age>0?Math.max(0,1-age):charge
 directions.forEach((d,i)=>{
 const phase=1+(i%23)/23
 const length=age>0?.84+age*48*phase:1.3+(1-charge)*phase*13
 const end=length+(age>0?age*11*phase:.74)
 verts.setXYZ(2*i,d.x*length,d.y*length,d.z*length)
 verts.setXYZ(2*i+1,d.x*end,d.y*end,d.z*end)
 })
 verts.needsUpdate=true
 let j=0
 for(const f of foes){
 const v=f.g.position.clone().sub(origin)
 if(v.length()>145||age<=0)continue
 const last=new V()
 for(let i=1;i<=18;i++){
 const p=v.clone().multiplyScalar(i/18)
 if(i<18)p.add(new V(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(2.2))
 arcs.setXYZ(j++,last.x,last.y,last.z);arcs.setXYZ(j++,p.x,p.y,p.z)
 last.copy(p)
 }
 }
 bolts.setDrawRange(0,j);arcs.needsUpdate=true;lightning.material.opacity=Math.max(0,1-age)
 return radius
 }
 return {update,hide(){root.visible=false}}
}
