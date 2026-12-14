import * as T from 'three'
import {streak} from './streak.js'

// A shared spherical volume with different radial profiles for the
// targeting field, ion front and cooling fireball. No screen-sized passes.
const vertexShader=`
uniform float kind,age;
varying vec3 dir;
varying vec3 eye;
void main(){
 dir=normalize(position);
 vec3 p=position;
 if(kind==1.){
 vec3 a=dir*6.+age*3.;
 float swell=sin(a.x+cos(a.z))*sin(a.y)*cos(a.z)+.38*cos(a.x*3.)*sin(a.z*2.);
 p*=.93+.25*swell;
 }
 #ifdef USE_INSTANCING
 p=(instanceMatrix*vec4(p,1.)).xyz;
 #endif
 eye=cameraPosition-(modelMatrix*vec4(p,1.)).xyz;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`
const fragmentShader=`
uniform vec3 tint;
uniform float age,kind,clock;
varying vec3 dir,eye;
float hash(vec3 p){
 p=fract(p*.1031);p+=dot(p,p.yxz+33.33);
 return fract((p.x+p.y)*p.z);
}
float noise(vec3 p){
 vec3 a=floor(p),b=fract(p);
 b=b*b*(3.-2.*b);
 vec3 x=vec3(1,0,0),y=x.zxy,z=x.yzx;
 return mix(mix(mix(hash(a),hash(a+x),b.x),mix(hash(a+y),hash(a+x+y),b.x),b.y),
 mix(mix(hash(a+z),hash(a+x+z),b.x),mix(hash(a+y+z),hash(a+x+y+z),b.x),b.y),b.z);
}
void main(){
 vec3 d=normalize(dir);
 float edge=1.-abs(dot(d,normalize(eye)));
 float rim=pow(edge,3.);
 if(kind<.5){
 float grid=abs(fract(d.y*10.-clock*.35)-.5);
 gl_FragColor=vec4(tint,.027+.43*rim+.075*(1.-smoothstep(.0,.025,grid)));
 return;
 }
 vec3 q=d*(3.+age*4.);q.y-=age*3.;
 float n=noise(q)*.57+noise(q*2.13+age)*.29+noise(q*4.31)*.14;
 if(kind<1.5){
 n+=.17*(noise(q*8.)-.5);
 float h=smoothstep(.25,.84,n+.20-age*.89-.22*rim);
 vec3 c=mix(vec3(.055,.039,.053),vec3(1.42,.24,.016),h*h);
 c+=vec3(.56,.87,.67)*pow(h,8.);
 c+=vec3(.96,.23,.03)*pow(rim,.64)*smoothstep(.3,.8,n)*(1.-age);
 float a=(1.-smoothstep(.5,.99,age+.58*(.55-n)))*(1.-.4*rim);
 gl_FragColor=vec4(c,a);
 }else{
 float arc=exp(-105.*abs(d.y+.18*(n-.5)));
 float fracture=exp(-85.*abs(n-.53))*(1.-smoothstep(.08,.54,abs(d.y)));
 float band=pow(.5+.5*cos(39.*d.y+12.*n-age*24.),10.);
 float opacity=kind>2.5 ? (.15*rim*n+.85*arc+.09*band) : (rim*(.38+n)+arc+.14*band);
 if(kind<2.5){
 opacity+=.71*fracture;
 }
 gl_FragColor=vec4(tint+arc*.6+vec3(.04,.65,.91)*fracture,opacity*(1.-age));
 }
}`
export function coreFX(scene,glow){
 const geo=new T.SphereGeometry(1,48,32)
 function shell(kind){
 const m=new T.Mesh(geo,new T.ShaderMaterial({vertexShader,fragmentShader,transparent:true,
 depthWrite:false,side:T.DoubleSide,blending:kind===1?T.NormalBlending:T.AdditiveBlending,
 uniforms:{kind:{value:kind},tint:{value:new T.Color()},age:{value:0},clock:{value:0}}}))
 m.material.forceSinglePass=true;m.visible=false;scene.add(m);return m
 }
 const preview=shell(0),fire=shell(1),front=shell(2)
 preview.scale.setScalar(100)
 // Instanced billows rise at different rates inside the pressure front.
 const clouds=new T.InstancedMesh(new T.IcosahedronGeometry(1,3),fire.material,22)
 clouds.frustumCulled=false;scene.add(clouds)
 const bolt=streak(glow,false)
 bolt.scale.set(1.68,1.68,2.7);scene.add(bolt)
 const halo=glow(bolt,0,0,-.7,4,0xff7231)
 const light=new T.PointLight(0xffae62,0,145);scene.add(light)
 const spokes=new T.BufferGeometry(),coords=new T.BufferAttribute(new Float32Array(128*6),3)
 spokes.setAttribute('position',coords)
 const lines=new T.LineSegments(spokes,new T.LineBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 lines.frustumCulled=false;scene.add(lines)
 const directions=Array.from({length:128},()=>new T.Vector3().randomDirection().multiplyScalar(.3+.7*Math.random()))
 const sparks=new T.InstancedMesh(new T.OctahedronGeometry(.12),new T.MeshBasicMaterial({color:0x93ddff}),256)
 sparks.frustumCulled=false;scene.add(sparks)
 const matrix=new T.Matrix4(),sparkSize=new T.Vector3(1,1,3)
 let age=0,type=''
 function reset(){
 clouds.visible=preview.visible=fire.visible=front.visible=bolt.visible=lines.visible=false
 light.intensity=sparks.count=0;type=''
 }
 function wave(kind,p){
 type=kind;age=0
 const nova=kind==='nova',color=nova?0xff9d39:kind==='emp'?0x746aff:0x3ecfff
 clouds.visible=fire.visible=nova;clouds.position.copy(p);front.material.uniforms.kind.value=nova?3:2;front.visible=lines.visible=true
 for(const mesh of [light,fire,front,lines])mesh.position.copy(p)
 front.material.uniforms.tint.value.set(color)
 light.color.set(color);lines.material.color.set(nova?0xffcd72:0x8aedff)
 }
 function update(dt,t,foes){
 preview.material.uniforms.clock.value=t
 halo.scale.setScalar(4+.52*Math.sin(t*71))
 let count=0
 for(const f of foes)if(f.disabled>0&&count<=244){
 const p=f.g.position
 for(let i=0;i<12;i++){
 const a=t*8+i*2.4,r=1.4+.76*Math.sin(37*t+i)
 matrix.makeRotationY(a).scale(sparkSize).setPosition(p.x+r*Math.cos(a),p.y+Math.sin(a*3.7),p.z+r*Math.sin(a))
 sparks.setMatrixAt(count++,matrix)
 }
 }
 sparks.count=count
 if(count)sparks.instanceMatrix.needsUpdate=true
 if(!type)return
 age+=dt
 const nova=type==='nova',u=Math.min(1,age/(nova?.87:.72)),v=Math.min(1,age/2.1)
 const radius=nova?100:type==='emp'?120:30
 front.scale.setScalar(radius*(1-(1-u)**3))
 front.material.uniforms.age.value=u
 front.visible=lines.visible=u<1
 light.intensity=(nova?5400:950)*Math.exp(-age*7)
 if(nova){
 fire.material.uniforms.age.value=v
 const r=3+46*Math.pow(v,.39)
 fire.scale.setScalar(r*.78)
 for(let i=0;i<22;i++){
 const a=i*2.4,l=r*(.56+.48*Math.sin(i*4.2)**2)
 const size=r*(.24+.31*Math.cos(i)**2)
 matrix.makeScale(size,size*(1+.62*v),size)
 matrix.setPosition(Math.sin(a)*l,(i%6-2)*r*.24+v*(18+i),Math.cos(a)*l)
 clouds.setMatrixAt(i,matrix)
 }
 clouds.instanceMatrix.needsUpdate=true
 fire.position.y+=dt*7
 }
 lines.material.opacity=.93*(1-u)**2
 for(let i=0;i<directions.length&&u<1;i++){
 const d=directions[i],r=radius*(1-(1-u)**2)
 for(let j=0;j<2;j++){
 const l=r*(j?1:.83+.15*u)
 coords.setXYZ(i*2+j,d.x*l,d.y*l-9*u*u,d.z*l)
 }
 }
 coords.needsUpdate=true
 if(nova?v>=1:u>=1){clouds.visible=fire.visible=false;light.intensity=0;type=''}
 }
 reset()
 return {preview,bolt,reset,update,wave}
}
