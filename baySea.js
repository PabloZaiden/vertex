import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'

// Periodic wind ripples. Integer frequencies keep the normals seamless at every mip.
function windMap(){
 const size=256,data=new Uint8Array(size*size*4),slopes=new Float32Array(size*size*2)
 for(let i=0;i<48;i++){
 const band=3*Math.pow(21,i/48),angle=1.15+.85*Math.sin(i*27.4)
 const a=Math.round(Math.cos(angle)*band),b=Math.round(Math.sin(angle)*band)
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
 const j=(y*size+x)*2,w=Math.cos(2*Math.PI*(x*a+y*b)/size+i*i)*10/band
 slopes[j]+=a*w;slopes[j+1]+=b*w
 }
 }
 for(let i=0;i<size*size;i++){
 data[i*4]=T.MathUtils.clamp(128+slopes[i*2],0,255)
 data[i*4+1]=T.MathUtils.clamp(128+slopes[i*2+1],0,255)
 data[i*4+3]=255
 }
 const tex=new T.DataTexture(data,size,size)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true
 return tex
}

const skySample=`
uniform sampler2D panorama;
uniform float clock;
vec3 air(vec3 d){
 float h=asin(clamp(d.y,-1.,1.));
 // Each hemisphere has its own longitude. The discontinuity of either
 // longitude lies behind the other hemisphere, outside the crossfade.
 vec2 dir=d.xz/max(length(d.xz),.0001);
 float front=atan(dir.x,-dir.y+.00001);
 float back=atan(-dir.x,dir.y+.00001);
 float drift=sin(clock*.019+h*3.)*.003*smoothstep(.05,.55,h);
 float side=max(0.,abs(front)-.77);
 float u=.46+sign(front)*.318*(min(abs(front),.77)+side/(1.+.96*side))+drift;
 float v=.057+h*.69;
 vec2 nearUV=vec2(u,v);
 vec2 farUV=vec2(.60+.144*back-drift,.072+h*.61+.07*dir.x);
 float fade=smoothstep(-.53,.53,dir.y);
 vec3 sky=mix(texture2D(panorama,clamp(nearUV,.006,.994)).rgb,
              texture2D(panorama,clamp(farUV,.006,.994)).rgb,fade);
 // A planar cap keeps the cloud texture finite at the zenith.
 vec2 overhead=vec2(.57,.73)+vec2(.19*d.x+drift,.39*d.z);
 sky=mix(sky,texture2D(panorama,clamp(overhead,.006,.994)).rgb,smoothstep(.78,1.27,h));
 return sky*(1.05+.55*sky.r);
}`
export function skyAndSea(scene,panorama,grain,pos){
 const time={value:0},sky={value:panorama}
 const dome=new T.Mesh(new T.SphereGeometry(7200,48,32),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{clock:time,panorama:sky},
 vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position.z=gl_Position.w;}`,
 fragmentShader:skySample+`varying vec3 ray;void main(){
 vec3 d=normalize(ray);
 float sun=max(0.,dot(d,normalize(vec3(-.89,.29,-1.))));
 vec3 c=air(d)+vec3(1.,.46,.11)*(.25*pow(sun,38.)+5.*pow(sun,2100.));
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`
 }))
 dome.frustumCulled=false;dome.renderOrder=-100;scene.add(dome)
 const shader={
 uniforms:{...Reflector.ReflectorShader.uniforms,clock:time,grain:{value:null},wind:{value:null},pilot:{value:null},heading:{value:new T.Vector2()},power:{value:0}},
 vertexShader:`
 uniform mat4 textureMatrix;
 uniform float clock;
 varying vec3 p,n;
 varying vec4 mirror;
 varying float crest;
 void swell(vec2 dir,float k,float a,float speed){
 // Fade each wavelength before the expanding grid undersamples it.
 float cell=uv.x;
 a*=1.-smoothstep(.85,2.45,k*cell);
 float phase=dot(dir,p.xz)*k+clock*speed;
 p.y+=a*sin(phase);
 n.xz-=dir*k*a*cos(phase);
 crest+=sin(phase)*k*a;
 }
 void main(){
 vec3 v=position;
 p=(modelMatrix*vec4(v,1.)).xyz;
 n=vec3(0.,1.,0.);crest=0.;
 swell(vec2(.77,.64),.38,.29,1.86);
 swell(vec2(-.55,.835),.71,.155,2.65);
 swell(vec2(.15,.99),1.33,.075,3.56);
 swell(vec2(.92,.39),2.75,.032,5.);
 mirror=textureMatrix*vec4(v,1.);
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`,
 fragmentShader:`
 uniform sampler2D tDiffuse,grain,wind;
 uniform float clock,power;
 uniform vec3 pilot;
 uniform vec2 heading;
 varying vec3 p,n;
 varying vec4 mirror;
 varying float crest;
 void main(){
 vec3 eye=cameraPosition-p,V=normalize(eye);
 float d=length(eye);
 vec2 uv=p.xz*vec2(.046,.093);
 vec3 a=texture2D(grain,uv+clock*vec2(.021,-.015)).rgb;
 vec3 b=texture2D(grain,uv.yx*2.7+clock*vec2(-.036,.052)).rgb;
 vec2 slope=vec2(a.r-b.r,a.g+b.g-1.);
 vec2 rel=p.xz-pilot.xz;
 float aft=-dot(rel,heading);
 float side=abs(dot(rel,vec2(-heading.y,heading.x)));
 float wash=power*smoothstep(-3.,.5,aft)*(1.-smoothstep(2.,27.,aft))*(1.-smoothstep(.1,1.7+.1*max(0.,aft),abs(side-.34*aft-1.05)));
 vec2 chop=(texture2D(grain,uv*.23+clock*.007).rg-texture2D(grain,uv.yx*.31-clock*.011).rg);
 vec2 ripple=mix(n.xz,chop*.49,smoothstep(12.,105.,d))+slope*(.59+wash);
 vec2 small=texture2D(wind,p.xz*.076+clock*vec2(.016,.053)).rg-.5;
 // Break up tiling in the aerial view with a slower, oblique swell.
 vec2 swellUV=mat2(.28,.96,-.96,.28)*p.xz*.0026;
 vec2 swellSlope=texture2D(wind,swellUV+clock*vec2(.002,-.003)).rg-.5;
 vec2 broad=mat2(.8,.6,-.6,.8)*p.xz+6.*swellSlope;
 vec2 large=texture2D(wind,broad*.013-clock*vec2(.004,.019)).rg-.5;
 ripple+=small*.72+large*.55+swellSlope*mix(.04,.23,smoothstep(15.,220.,d));
 for(int i=0;i<3;i++){
 float trail=mod(float(i)*535.+clock*4.,2200.)-1267.-p.z;
 float width=abs(p.x-136.-float(i)*112.);
 float chopWake=sin(trail*1.4+clock*3.+width*.62+large.y*14.);
 float foam=(1.-smoothstep(.1,3.+max(0.,trail)*.045,abs(width-10.-trail*.13+large.x*8.+chopWake)))*(.28+.17*chopWake);
 foam+=.33*(1.-smoothstep(1.,10.,width))*(1.-smoothstep(88.,170.,trail));
 foam*=clamp(1.+small.y*4.+large.x*2.,.13,1.5);
 wash+=foam*smoothstep(-9.,11.,trail)*(1.-smoothstep(40.,210.,trail));
 }
 vec3 N=normalize(vec3(ripple.x,1.,ripple.y));
 float fresnel=.046+.59*pow(1.-max(.045,dot(N,V)),4.);
 vec2 st=mirror.xy/mirror.w+N.xz*vec2(.089,.26)*min(1.,68./d+.19);
 vec3 refl=texture2D(tDiffuse,clamp(st,.002,.998)).rgb;
 vec3 sun=normalize(vec3(-.89,.29,-1.));
 float sunline=pow(max(0.,dot(reflect(-V,N),sun)),155.);
 float shadow=1.-.79*(1.-smoothstep(11.,29.,abs(p.z-177.)))*(1.-smoothstep(640.,710.,abs(p.x-158.)));
 vec3 deep=mix(vec3(.003,.023,.029),vec3(.013,.119,.12),clamp(.33+crest*.62+a.r*.22,0.,1.));
 vec3 c=mix(deep*shadow,refl,fresnel)+vec3(5.,2.5,.73)*sunline*shadow;
 float shore=length((abs(p.xz-vec2(0.,-21.))-vec2(344.,0.))/vec2(104.,91.));
 float froth=abs(shore-.94+large.x*.08+.018*sin(clock*2.+p.x*.3));
 wash+=.45*(1.-smoothstep(.02,.18,froth))*clamp(.5+small.x*4.,0.,1.);
 wash+=.54*(1.-smoothstep(2.,15.,length(vec2(abs(p.x)-277.,p.z-62.))))*(1.+small.x);
 float white=(1.-smoothstep(30.,150.,d))*smoothstep(.25,.46,crest+.29*(a.r+b.r-.76));
 c=mix(c,vec3(.68,.83,.84)*shadow,clamp(white+wash*(.44+a.r+small.y),0.,1.));
 gl_FragColor=vec4(mix(c,vec3(.32,.393,.44),smoothstep(350.,3600.,d)),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }` }
 const geo=new T.PlaneGeometry(2,2,320,320),attr=geo.attributes.position
 // Exponential spacing keeps wave crests resolved beyond the aircraft.
 const warp=v=>12*Math.sinh(v*6.77)
 for(let i=0;i<attr.count;i++){
 const x=attr.getX(i),y=attr.getY(i)
 geo.attributes.uv.setX(i,12*6.77/160*Math.cosh(6.77*Math.max(Math.abs(x),Math.abs(y))))
 attr.setXY(i,warp(x),warp(y))
 }
 const water=new Reflector(geo,{textureWidth:960,textureHeight:540,multisample:0,shader})
 water.rotation.x=-Math.PI/2;water.frustumCulled=false;water.renderOrder=1
 const uniforms=water.material.uniforms
 uniforms.wind.value=windMap();uniforms.grain.value=grain;uniforms.pilot.value=pos
 scene.add(water)
 const spray=downwash(scene,pos)
 // Reproject the last reflection during steady flight. Keep the original
 // world-to-mirror projection even though the grid follows the camera.
 const reflect=water.onBeforeRender,origin=new T.Vector3(),orientation=new T.Quaternion()
 const projection=new T.Matrix4(),inverse=new T.Matrix4()
 let probe,reflectedAt=-Infinity,zoom,aspect
 const maxTravel=6,maxTurn=Math.cos(T.MathUtils.degToRad(3)/2)
 // Finish the offscreen pass before opening the multisampled scene target.
 // Switching targets mid-draw can force tile stores and reloads on mobile.
 water.onBeforeRender=()=>{}
 update.mirrorCamera=water.camera
 update.prepare=(renderer,camera)=>{
 if(!water.visible)return
 camera.updateMatrixWorld()
 water.updateMatrixWorld()
 const age=time.value-reflectedAt
 const travelSq=camera.position.distanceToSquared(origin)
 const refresh=travelSq<.04?.15:.075
 if(age>=0&&age<refresh&&travelSq<maxTravel*maxTravel&&
 Math.abs(orientation.dot(camera.quaternion))>maxTurn&&Math.abs(zoom-camera.fov)<.25&&aspect===camera.aspect){
 uniforms.textureMatrix.value.multiplyMatrices(projection,water.matrixWorld)
 return
 }
 const done=probe?.mirror()
 reflect.call(water,renderer,scene,camera)
 done?.()
 projection.multiplyMatrices(uniforms.textureMatrix.value,inverse.copy(water.matrixWorld).invert())
 origin.copy(camera.position);orientation.copy(camera.quaternion)
 zoom=camera.fov;aspect=camera.aspect
 reflectedAt=time.value
 }
 const vertical=new T.Vector3()
 function update(t,camera,yaw,speed,meter){
 probe=meter
 // If all four corner rays point above the waves, skip the entire mirror pass.
 const m=camera.projectionMatrix.elements
 const y=vertical.set(0,1,0).applyQuaternion(camera.quaternion).y
 vertical.set(1,0,0).applyQuaternion(camera.quaternion)
 const span=Math.abs(vertical.y/m[0])+Math.abs(y/m[5])
 water.visible=camera.position.y<=.56||vertical.set(0,0,-1).applyQuaternion(camera.quaternion).y<span
 if(!water.visible)reflectedAt=-Infinity
 water.position.set(camera.position.x,0,camera.position.z)
 uniforms.clock.value=time.value=t
 uniforms.heading.value.set(-Math.sin(yaw),-Math.cos(yaw))
 uniforms.power.value=T.MathUtils.smoothstep(speed,7,47)*(1-T.MathUtils.smoothstep(pos.y,4,16))
 spray(t,yaw,uniforms.power.value)
 }
 update.invalidate=()=>{reflectedAt=-Infinity}
 return update
}

// Ballistic droplets stay behind when the pilot banks away from the surface.
function downwash(scene,pos){
 const count=5200,geo=new T.BufferGeometry()
 const points=new T.BufferAttribute(new Float32Array(count*3),3)
 const alpha=new T.BufferAttribute(new Float32Array(count),1)
 geo.setAttribute('position',points);geo.setAttribute('density',alpha)
 const mist=new T.Points(geo,new T.ShaderMaterial({
 transparent:true,depthWrite:false,
 vertexShader:`attribute float density; varying float opacity;
 void main(){
 vec4 eye=modelViewMatrix*vec4(position,1.);
 opacity=density;
 gl_PointSize=clamp(102./max(1.,-eye.z),1.,24.);
 gl_Position=projectionMatrix*eye;
 }`,
 fragmentShader:`varying float opacity;
 void main(){
 vec2 r=gl_PointCoord*2.-1.;
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
 float spray=max(0.,1.-dot(r,r));
 float veil=spray*spray*(.12+grain*grain);
 gl_FragColor=vec4(.75,.88,.93,opacity*veil);
 }`
 }))
 mist.frustumCulled=false;scene.add(mist)
 const drops=Array.from({length:count},()=>({age:2}))
 let last=0,index=0
 return (t,yaw,power)=>{
 const dt=Math.max(0,t-last)
 if(t<last)for(const d of drops)d.age=2
 last=t
 const x=Math.cos(yaw),z=-Math.sin(yaw)
 for(let i=0;i<Math.floor(power*dt*6300);i++){
 const d=drops[index++%count],s=index%2?1:-1
 const lateral=s*(4+Math.random()*12),aft=2+Math.random()*6
 d.age=Math.random()*dt-dt;d.x=pos.x+x*s+z*1.45;d.z=pos.z+z*s-x*1.45
 d.vx=x*lateral-z*aft;d.vz=z*lateral+x*aft;d.vy=5+Math.random()*12
 }
 drops.forEach((d,i)=>{
 const a=d.age+=dt
 if(a>1){alpha.setX(i,0);return}
 const h=.25+a*(d.vy-8*a)
 points.setXYZ(i,d.x+d.vx*a,h,d.z+d.vz*a)
 alpha.setX(i,h>0?.41*(1-a)*Math.min(1,a*12):0)
 })
 points.needsUpdate=alpha.needsUpdate=true
 }
}
