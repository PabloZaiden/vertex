import * as T from 'three'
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

export function skyAndSea(scene,panorama,grain,pos,mobile){
 const time={value:0},sky={value:panorama}
 const dome=new T.Mesh(new T.SphereGeometry(7200,48,32),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{clock:time,panorama:sky},
 }))
 dome.frustumCulled=false;dome.renderOrder=-100;scene.add(dome)
 const uniforms={clock:time,grain:{value:grain},wind:{value:windMap()},pilot:{value:pos},heading:{value:new T.Vector2()},power:{value:0}}
 const segments=globalThis.vertexBayDevice?.lowMemory?112:320
 const geo=new T.PlaneGeometry(2,2,segments,segments),attr=geo.attributes.position
 // Exponential spacing keeps wave crests resolved beyond the aircraft.
 const warp=v=>12*Math.sinh(v*6.77)
 for(let i=0;i<attr.count;i++){
 const x=attr.getX(i),y=attr.getY(i)
 geo.attributes.uv.setX(i,24*6.77/segments*Math.cosh(6.77*Math.max(Math.abs(x),Math.abs(y))))
 attr.setXY(i,warp(x),warp(y))
 }
 const water=new T.Mesh(geo,new T.ShaderMaterial({uniforms}))
 water.rotation.x=-Math.PI/2;water.frustumCulled=false;water.renderOrder=1
 scene.add(water)
 const spray=downwash(scene,pos)
 update.screen={chop:uniforms.wind,panorama:sky,clock:time}
 const vertical=new T.Vector3()
 function update(t,camera,yaw,speed,meter){
 const m=camera.projectionMatrix.elements
 const y=vertical.set(0,1,0).applyQuaternion(camera.quaternion).y
 vertical.set(1,0,0).applyQuaternion(camera.quaternion)
 const span=Math.abs(vertical.y/m[0])+Math.abs(y/m[5])
 water.visible=camera.position.y<=.56||vertical.set(0,0,-1).applyQuaternion(camera.quaternion).y<span
 water.position.set(camera.position.x,0,camera.position.z)
 uniforms.clock.value=time.value=t
 uniforms.heading.value.set(-Math.sin(yaw),-Math.cos(yaw))
 uniforms.power.value=T.MathUtils.smoothstep(speed,7,47)*(1-T.MathUtils.smoothstep(pos.y,4,16))
 spray(t,yaw,uniforms.power.value)
 }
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
