import * as T from 'three'

// Reuse a single draw for all hot fragments and drifting soot. Each puff
// samples a different part of a seamless, multiscale noise texture.
export function aftermath(scene){
 const count=112,geo=new T.BufferGeometry(),points=new Float32Array(count*3),life=new Float32Array(count*3)
 geo.setAttribute('position',new T.BufferAttribute(points,3))
 geo.setAttribute('plume',new T.BufferAttribute(life,3))
 let seed=103
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 const noise=new T.DataTexture(Uint8Array.from({length:128*128},()=>random()*255),128,128,T.RedFormat)
 noise.minFilter=noise.magFilter=T.LinearFilter
 noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.needsUpdate=true
 const mat=new T.ShaderMaterial({
 transparent:true,depthWrite:false,
 uniforms:{grain:{value:noise},height:{value:400}},
 vertexShader:`
 attribute vec3 plume;
 uniform float height;
 varying vec3 param;
 void main(){
 param=plume;
 vec4 p=modelViewMatrix*vec4(position,1.);
 gl_Position=projectionMatrix*p;
 gl_PointSize=clamp(height*plume.y*(.4+sqrt(plume.x)*1.9)/max(1.,-p.z),1.,240.);
 }`,
 fragmentShader:`
 uniform sampler2D grain;
 varying vec3 param;
 void main(){
 vec2 p=gl_PointCoord-.5;
 float age=param.x;
 vec2 uv=p*.057+param.z+vec2(0.,age*.053);
 float v=texture2D(grain,uv).r*.55+texture2D(grain,uv*2.43).r*.29+texture2D(grain,uv*6.1).r*.16;
 float shape=1.-length(p)*2.5+(v-.5)*.82;
 float heat=clamp(shape*.65+v*.79+.52-age*3.5,0.,1.);
 vec3 smoke=mix(vec3(.018,.016,.024),vec3(.27,.24,.21),clamp(v-p.y-.18,0.,1.));
 vec3 fire=vec3(7.,2.9,.64)*pow(vec3(heat),vec3(2.,4.,9.));
 gl_FragColor=vec4(smoke+fire,smoothstep(.02,.36,shape)*(1.-age)*.89);
 }`})
 const cloud=new T.Points(geo,mat)
 cloud.frustumCulled=false;geo.setDrawRange(0,0);scene.add(cloud)
 const pool=Array.from({length:count},()=>({age:1,p:new T.Vector3(),v:new T.Vector3()}))
 let cursor=0
 function ignite(origin,big){
 for(let n=0;n<(big?15:4);n++){
 const a=pool[cursor++%count]
 a.p.copy(origin)
 a.v.set(random()-.5,random()*.71,random()-.5).multiplyScalar(big?16:6)
 a.size=(big?4.5:1.6)*(.62+random()*.6);a.phase=random()
 a.age=0;a.duration=(big?2.3:.78)*(.62+random()*.6)
 }
 }
 function trail(origin,burning){
 const a=pool[cursor++%count]
 a.p.copy(origin)
 a.v.set(random()-.5,1+random(),random()-.5)
 a.size=(burning?2.75:1.85)*(.8+random()*.4)
 a.phase=random();a.age=burning?.056:.315;a.duration=burning?1.42:1.12
 }
 function update(dt){
 let i=0
 for(const a of pool){
 if(a.age>=1)continue
 a.age=Math.min(1,a.age+dt/a.duration)
 a.v.multiplyScalar(Math.exp(-dt*2.9));a.v.y+=dt*5;a.v.x+=dt*2
 a.p.addScaledVector(a.v,dt)
 a.p.toArray(points,i);life[i++]=a.age;life[i++]=a.size;life[i++]=a.phase
 }
 mat.uniforms.height.value=scene.userData.viewportHeight||400
 geo.setDrawRange(0,i/3)
 if(i)geo.attributes.position.needsUpdate=geo.attributes.plume.needsUpdate=true
 }
 return {ignite,trail,update,clear(){for(const a of pool)a.age=1;geo.setDrawRange(0,0)}}
}
