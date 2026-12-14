import * as T from 'three'

// Pressure fronts, lightning and hot fragments share a bounded ribbon batch.
// Positions stay in world space so the pilot can fly through a fading front.
const V=T.Vector3,tau=2*Math.PI,limit=1600
export function discharge(scene){
 const geo=new T.BufferGeometry(),indices=[]
 const xyz=new T.BufferAttribute(new Float32Array(limit*12),3).setUsage(T.DynamicDrawUsage)
 const ink=new T.BufferAttribute(new Float32Array(limit*16),4).setUsage(T.DynamicDrawUsage)
 const edge=new T.BufferAttribute(new Float32Array(limit*4),1)
 for(let i=0;i<limit;i++){
 const k=i*4
 indices.push(k,k+1,k+2,k+2,k+1,k+3)
 edge.array.set([-1,1,-1,1],k)
 }
 geo.setIndex(indices);geo.setAttribute('position',xyz);geo.setAttribute('ink',ink);geo.setAttribute('edge',edge)
 const mesh=new T.Mesh(geo,new T.ShaderMaterial({
 transparent:true,side:T.DoubleSide,depthWrite:false,premultipliedAlpha:true,
 vertexShader:`attribute vec4 ink;attribute float edge; varying vec4 light; varying float v;
 void main(){
 vec4 p=viewMatrix*vec4(position,1.);
 light=ink;light.a*=smoothstep(.7,3.,-p.z);v=edge;
 gl_Position=projectionMatrix*p;
 }`,
 fragmentShader:`varying vec4 light; varying float v;
 void main(){
 float g=max(0.,1.-abs(v));
 float wire=pow(g,6.);
 float power=light.a*(.52*g*g+.83*wire);
 gl_FragColor=vec4((light.rgb+.5*wire)*power,min(.86,.72*power));
 }`
 }))
 mesh.material.forceSinglePass=true;mesh.frustumCulled=false;mesh.visible=false
 mesh.name='Combat discharge';scene.add(mesh)
 const hot=new T.Color(0xff852b),ice=new T.Color(0x3cdfff),violet=new T.Color(0x975aff),red=new T.Color(0xff3615)
 const a=new V(),b=new V(),side=new V(),ray=new V(),eye=new V(),end=new V()
 const cameraX=new V(),cameraY=new V(),cameraZ=new V()
 const impacts=Array.from({length:14},()=>({at:new V(),age:1}))
 const origin=new V(),right=new V(),up=new V(),back=new V()
 let n=0,cursor=0,kind='',age=0,clock=0
 function strip(p,q,w,c,alpha,taper=1){
 if(n>=limit||alpha<.005)return
 side.subVectors(q,p).cross(ray.subVectors(eye,p)).normalize().multiplyScalar(w)
 const k=n++*4
 for(let i=0;i<4;i++){
 const m=i<2?p:q,s=(i%2?1:-1)*(i<2?1:taper)
 xyz.setXYZ(k+i,m.x+side.x*s,m.y+side.y*s,m.z+side.z*s)
 ink.setXYZW(k+i,c.r,c.g,c.b,alpha)
 }
 }
 function impact(p,player=false){
 const f=impacts[cursor++%impacts.length]
 f.at.copy(p);f.age=0;f.player=player;f.phase=clock*13
 }
 function wave(name,p,rotation){
 kind=name;origin.copy(p);age=0
 right.set(1,0,0);up.set(0,1,0);back.set(0,0,1)
 if(rotation)for(const v of [right,up,back])v.applyQuaternion(rotation)
 }
 function ring(p,r,width,color,alpha,tilt,offset=0,phase=0){
 for(let i=0;i<=72;i++){
 const t=i*tau/72,x=Math.cos(t)*r,y=Math.sin(t)*r
 b.copy(p).addScaledVector(right,x).addScaledVector(up,y*Math.sin(tilt)).addScaledVector(back,offset+y*Math.cos(tilt))
 if(i)strip(a,b,width,color,alpha*(.67+.33*Math.sin(5*t+phase)))
 a.copy(b)
 }
 }
 function bolt(p,q,seed,alpha){
 const range=p.distanceTo(q),width=.17+range*.009
 a.copy(p)
 for(let i=1;i<=26;i++){
 const u=i/26,h=seed+i*29.7+Math.floor(clock*18)*7.8
 const jag=width*Math.sin(Math.PI*u)
 b.lerpVectors(p,q,u)
 b.x+=jag*(Math.sin(h)+1.6*Math.cos(h*.21))
 b.y+=jag*(Math.cos(3*h)+1.7*Math.sin(h*.19))
 b.z+=jag*Math.sin(5*h)
 strip(a,b,width*2,violet,.46*alpha)
 strip(a,b,width*.57,ice,alpha)
 a.copy(b)
 }
 }
 function update(dt,cam,pos,foes,dodge,sign,pass){
 eye.copy(cam.position);clock+=dt;age+=dt;n=0
 for(const f of impacts){
 if(f.age>=.48)continue
 f.age+=dt
 const t=Math.min(1,f.age/.48),r=(1-(1-t)**3)*(f.player?5:9)
 for(let i=0;i<32;i++){
 const z=1-(i+.5)/16,theta=i*2.4+f.phase
 const l=r*(.48+.52*Math.sin(i*31)**2),h=Math.sqrt(1-z*z)
 ray.set(h*Math.sin(theta),z,h*Math.cos(theta))
 a.copy(f.at).addScaledVector(ray,l);a.y-=2*t*t
 b.copy(f.at).addScaledVector(ray,l*(.42+.54*t));b.y-=1.4*t*t
 strip(a,b,(f.player?.15:.32)*(1-.74*t),i%4?hot:red,1.6*(1-t),.08)
 }
 }
 if(kind==='nova'&&age<1.35){
 const t=age/1.35,r=3+95*(1-(1-t)**3)
 // Heavy burning fragments peel away from the fireball.
 for(let i=0;i<74;i++){
 const y=(i+.5)/37-1,angle=i*2.4,l=Math.sqrt(1-y*y)
 ray.set(l*Math.sin(angle),y,l*Math.cos(angle))
 const d=(.58+.52*Math.cos(i*9)**2)*r
 a.copy(origin).addScaledVector(ray,d);a.y-=26*t*t
 b.copy(origin).addScaledVector(ray,d*(.48+.44*t));b.y-=12*t*t
 strip(a,b,1.1*(1-t),i%3?hot:red,1.45*(1-t),.05)
 }
 for(let j=0;j<3;j++)ring(origin,r*(1-.11*j),j?2.4:5,j===1?red:hot,(1-t)*(j?.7:1.4),.19-.065*j,0,age*9)
 }else if(kind==='emp'&&age<1.12){
 const t=age/1.12
 for(let j=0;j<3;j++){
 const u=Math.max(0,t-.095*j)
 if(u)ring(origin,120*(1-(1-u)**2),2.4,j===1?violet:ice,1-t,.28*Math.cos(j*2+age*5),0,j)
 }
 for(const f of foes)if(f.disabled>0&&f.h>0&&origin.distanceToSquared(f.g.position)<135**2){
 end.copy(f.g.position)
 bolt(origin,end,f.id,1-t)
 }
 }else if(kind==='warp'&&age<.88){
 for(let i=0;i<4;i++){
 const u=age/.88-i*.07
 if(u>0)ring(origin,3+22*Math.sqrt(u),1.1,i%2?ice:violet,1-u,Math.PI/2,-u*95,i+age*15)
 }
 }
 if(dodge>0){
 const t=1-dodge,alpha=Math.sin(Math.PI*t)
 cameraX.setFromMatrixColumn(cam.matrixWorld,0);cameraY.setFromMatrixColumn(cam.matrixWorld,1);cameraZ.setFromMatrixColumn(cam.matrixWorld,2)
 // Twin pressure curls and fine filaments follow the direction of the roll.
 const size=Math.min(3.1,eye.distanceTo(pos)*Math.tan(cam.fov*Math.PI/360)*.56)
 const spin=-sign*tau*(t*t*(3-2*t)+.09*t)
 for(let j=0;j<6;j++)for(let i=0;i<=48;i++){
 const lane=j>>1,u=i/48,theta=spin+sign*(u*4.2+.19*lane)+(j%2)*Math.PI
 const r=size*(.77+.52*u+.105*lane+.06*Math.sin(9*u+lane))
 b.copy(pos).addScaledVector(cameraX,r*Math.cos(theta)).addScaledVector(cameraY,r*Math.sin(theta)).addScaledVector(cameraZ,size*(.41*u-.19))
 if(i)strip(a,b,size*(lane?.036:.17)*(1-.66*u),j%2?ice:violet,alpha*(1-u)*(lane?1.12:1.42))
 a.copy(b)
 }
 for(let i=0;i<52;i++){
 const u=(t*1.23+i*.618)%1,theta=spin*.5+sign*(u*2.2+i*2.4)
 const r=size*(.86+u*(.8+.5*Math.sin(i)))
 a.copy(pos).addScaledVector(cameraX,r*Math.cos(theta)).addScaledVector(cameraY,r*Math.sin(theta)).addScaledVector(cameraZ,size*u*.55)
 b.copy(a).addScaledVector(cameraX,sign*r*.17*Math.sin(theta)).addScaledVector(cameraY,-sign*r*.17*Math.cos(theta))
 strip(a,b,.046*size,i%3?ice:violet,alpha*(1-u),.02)
 }
 // Preserve the unbroken line of the escaped missile as it crosses the camera.
 if(pass){
 const k=alpha*Math.exp(-((pass.t-.42)**2)/.014)
 const p=pass.g.position
 b.copy(p).addScaledVector(ray.copy(pass.escape).normalize(),-14)
 strip(p,b,.42,hot,k,.03)
 strip(p,b,.12,ice,k,.04)
 }
 }
 mesh.visible=n>0
 if(n){
 geo.setDrawRange(0,n*6)
 for(const attr of [ink,xyz]){
 attr.clearUpdateRanges();attr.addUpdateRange(0,n*4*attr.itemSize);attr.needsUpdate=true
 }
 }
 }
 function reset(){kind='';mesh.visible=false;for(const f of impacts)f.age=1}
 return {impact,wave,update,reset}
}
