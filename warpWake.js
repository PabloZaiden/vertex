import * as T from 'three'
import {suitScale} from './locomotion.js'

// Wing pivot plus tip, in world units. The hit sweep and luminous shell share this radius.
export const warpRadius=(.65+4.56)*suitScale*2.5
const sides=32,rows=180,stride=sides+1
export function warpWake(scene){
 const geo=new T.BufferGeometry(),index=[]
 const position=new T.BufferAttribute(new Float32Array(rows*stride*3),3).setUsage(T.DynamicDrawUsage)
 const param=new T.BufferAttribute(new Float32Array(rows*stride*3),3).setUsage(T.DynamicDrawUsage)
 for(let i=0;i<rows-1;i++)for(let j=0;j<sides;j++){
 const k=i*stride+j
 index.push(k,k+1,k+stride,k+1,k+stride+1,k+stride)
 }
 geo.setIndex(index);geo.setAttribute('position',position);geo.setAttribute('param',param)
 const uniforms={now:{value:0}}
 const material=new T.ShaderMaterial({
 transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms,
 vertexShader:`attribute vec3 param;
 uniform float now;
 varying vec4 flow;
 void main(){
 float age=max(0.,now-param.z);
 vec4 p=modelViewMatrix*vec4(position,1.);
 flow=vec4(param.xy,age,length(p.xyz));
 gl_Position=projectionMatrix*p;
 }`,
 fragmentShader:`varying vec4 flow;
 void main(){
 float a=flow.x,d=flow.y,t=flow.z;
 float fade=(1.-smoothstep(.18,2.15,t))*smoothstep(4.,13.,flow.w);
 float swirl=sin(3.*a+.086*d-4.*t)+.35*sin(8.*a-.13*d+6.*t);
 float coil=pow(.5+.5*cos(6.*a-.22*d+swirl+7.*t),9.);
 float filaments=pow(.5+.5*cos(23.*a+.18*d+swirl*3.-5.*t),14.);
 float wave=fract(d/31.-t*1.4+.035*swirl);
 float shock=exp(-26.*abs(wave-.5));
 float flux=.025+.33*coil+.23*filaments+.63*shock;
 vec3 tint=mix(vec3(.07,.74,1.),vec3(.52,.22,1.),.5+.5*sin(a*2.+.05*d+t*3.));
 gl_FragColor=vec4(tint+vec3(.55,.65,.6)*shock,flux*fade);
 }`
 })
 material.forceSinglePass=true
 const wake=new T.Mesh(geo,material)
 wake.name='Warp wake';wake.visible=false;wake.frustumCulled=false;scene.add(wake)
 const center=new T.Vector3(),axis=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3(),p=new T.Vector3()
 let count=0,length=0,last=0
 function reset(){count=length=0;wake.visible=false;geo.setDrawRange(0,0)}
 function ring(c,d,time){
 if(count>=rows)return
 for(let j=0;j<=sides;j++){
 const a=j*Math.PI*2/sides,k=count*stride+j
 const r=warpRadius*(1+.033*Math.sin(4*a+.24*d))
 p.copy(c).addScaledVector(right,r*Math.cos(a)).addScaledVector(up,r*Math.sin(a))
 position.setXYZ(k,p.x,p.y,p.z);param.setXYZ(k,a,d,time)
 }
 count++
 }
 function sweep(from,to,time){
 const distance=from.distanceTo(to)
 if(distance<.001)return
 axis.subVectors(to,from).normalize()
 if(!count)right.set(1,0,0)
 right.addScaledVector(axis,-right.dot(axis))
 if(right.lengthSq()<.001)right.set(0,1,0)
 right.normalize();up.crossVectors(axis,right).normalize()
 if(!count)ring(from,0,time)
 // Replace the moving end cap until another 3.5 m of travel is complete.
 if(count>1)count--
 const end=length+distance
 while(last+3.5<end){
 last+=3.5
 ring(center.copy(from).addScaledVector(axis,last-length),last,time)
 }
 length=end;ring(to,length,time)
 geo.setDrawRange(0,(count-1)*sides*6)
 position.needsUpdate=param.needsUpdate=true
 wake.visible=true
 }
 function update(time){
 uniforms.now.value=time
 if(count&&time-param.getZ(count*stride-1)>2.15)reset()
 }
 return {reset,sweep,update}
}
