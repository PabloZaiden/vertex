import {breakAway} from './tactics.js'
import {streak} from './streak.js'
import * as T from 'three'
const V=T.Vector3
export const salvoCapacity=20
const steps=10
// Test the moving wing sections only after a broad pass near the hull.
// The optional detail object belongs to this segment, never to the enemy.
export function firstContact(foes,start,end,detail={}){
 const segment=new T.Line3(start,end),point=new V(),center=new V()
 let first=null,nearest=Infinity
 function probe(f,c,r,wing){
 segment.closestPointToPoint(c,true,point)
 const offset=point.distanceToSquared(c)
 if(offset>r*r)return
 const entry=Math.max(0,start.distanceTo(point)-Math.sqrt(r*r-offset))
 if(entry>=nearest)return
 nearest=entry;first=f;detail.wing=wing
 }
 for(const f of foes){
 if(f.h<=0||f.grabbed)continue
 const scale=f.spec.scale
 segment.closestPointToPoint(f.g.position,true,point)
 if(point.distanceToSquared(f.g.position)>(7*scale)**2)continue
 probe(f,f.g.position,2.7*scale,null)
 if(!f.rig)continue
 for(const w of f.rig.wings){
 if(w.cover.parent===w.pin)probe(f,w.cover.localToWorld(center.set(0,0,.54)),.66*scale,w)
 if(w.blade.parent!==w.pin)continue
 w.pin.updateWorldMatrix(true,false)
 for(let y=1.36;y<w.span;y+=.67){
 center.set(0,y,0).applyMatrix4(w.pin.matrixWorld)
 probe(f,center,.56*scale,w)
 }
 }
 }
 if(first)detail.point=end.clone().sub(start).setLength(nearest).add(start)
 return first
}
export function comets({scene,glow,foes,blocked,hitEnemy,burst,strike,impactFX}){
 const template=streak(glow,false)
 const trailMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:`varying vec2 st; void main(){st=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 st;void main(){
 float x=abs(st.x*2.-1.),n=st.y;
 float edge=1.-smoothstep(.05,1.,x);
 vec3 c=mix(vec3(.75,.84,.96),vec3(1.,.54,.12),smoothstep(.58,.97,n));
 c+=vec3(.2,.42,.9)*pow(edge,4.)*n;
 float core=pow(edge,5.)*smoothstep(.32,.96,n);
 gl_FragColor=vec4(c+vec3(.44,.46,.71)*core,edge*n*.86);
 }`})
 // A shared cloud of fading sprites keeps smoke in world space after impact.
 const smokeGeo=new T.BufferGeometry()
 const positions=new T.BufferAttribute(new Float32Array(96*3),3)
 const ages=new T.BufferAttribute(new Float32Array(96).fill(1),1)
 smokeGeo.setAttribute('position',positions);smokeGeo.setAttribute('age',ages)
 const smoke=new T.Points(smokeGeo,new T.ShaderMaterial({
 transparent:true,depthWrite:false,uniforms:{height:{value:400}},
 vertexShader:`attribute float age;uniform float height;varying float t;
 void main(){
 t=age;
 vec4 p=modelViewMatrix*vec4(position,1.);
 gl_Position=projectionMatrix*p;
 gl_PointSize=clamp(height*(.39+age*1.73)/max(1.,-p.z),1.,96.);
 }`,
 fragmentShader:`varying float t;
 void main(){
 vec2 p=gl_PointCoord-.5;
 float r=length(p)*2.;
 float edge=1.-smoothstep(.18,1.,r+.13*sin(16.*p.x+8.*t)*cos(12.*p.y));
 gl_FragColor=vec4(mix(vec3(1.,.87,.7),vec3(.59,.69,.78),t),edge*.6*(1.-t));
 }`
 }))
 smoke.frustumCulled=false;scene.add(smoke)
 let cursor=0
 function puff(p){
 positions.setXYZ(cursor,p.x,p.y,p.z)
 ages.setX(cursor,0)
 cursor=(cursor+1)%ages.count
 }
 const pool=Array.from({length:salvoCapacity},()=>{
 const model=template.clone(),trail=new T.Mesh(new T.PlaneGeometry(1,1,1,steps-1),trailMat)
 trail.frustumCulled=false;model.visible=trail.visible=false
 scene.add(model,trail)
 return {model,shell:model.getObjectByName('shell'),plume:model.getObjectByName('plume'),trail,probe:new V(),offset:new V(),path:Array.from({length:steps},()=>new V()),active:false}
 })
 function launch(start,finish,target,side,power,delay=0,socket=null,marked=0,outlet=null){
 const item=pool.find(o=>!o.active)
 if(!item)return false
 const span=start.distanceTo(finish)
 if(target&&target.slip<=0&&target.stun<=0&&span>20){
 if(target.rig&&!target.disabled)breakAway(target,start,blocked)
 else target.side*=-1
 target.breakTime=target.type>=4?.76:.42
 target.slip=target.type===4?1.55:2.9
 }
 const arc=new V().subVectors(finish,start).cross(new V(0,1,0)).normalize()
 arc.multiplyScalar(side*Math.min(6,.12*span));arc.y=Math.min(5,.09*span)
 // Keep the arc inside a clear street when flying between facades.
 if(!target)arc.setScalar(0)
 const mid=start.clone().lerp(finish,.5).add(arc)
 if(blocked(start,mid)<1||blocked(mid,finish)<1)arc.multiplyScalar(.12)
 Object.assign(item,{active:true,marked,delay,socket,outlet,start,finish,target,arc,power,lost:false,age:0,fade:0,duration:T.MathUtils.clamp(span/112,.19,1.12)})
 item.model.visible=item.trail.visible=false
 return true
 }
 function update(dt,cam){
 smoke.material.uniforms.height.value=scene.userData.viewportHeight||500
 for(let i=0;i<ages.count;i++){
 const age=ages.getX(i)
 if(age>=1)continue
 ages.setX(i,Math.min(1,age+dt*1.65))
 positions.setY(i,positions.getY(i)+dt*(.45+.3*Math.sin(i)))
 positions.setX(i,positions.getX(i)+dt*Math.cos(i*3.5)*.49)
 }
 ages.needsUpdate=positions.needsUpdate=true
 const right=new V().setFromMatrixColumn(cam.matrixWorld,0)
 for(const o of pool){
 if(!o.active)continue
 const {model,trail,path,target}=o
 if(o.delay>0){
 o.delay-=dt
 if(o.delay>0)continue
 }
 if(o.age===0){
 if(o.socket)o.socket.getWorldPosition(o.start)
 o.probe.copy(o.start)
 model.position.copy(o.start)
 o.outlet?.emit(model.position)
 o.offset.subVectors(model.position,o.start)
 path.forEach(v=>v.copy(model.position))
 model.visible=trail.visible=true
 }
 if(model.visible){
 o.age+=dt
 const t=Math.min(1,o.age/o.duration)
 if(target&&target.h>0&&(o.marked>1||t<(o.marked?.93:.69)||target.type!==4&&target.type!==5||target.breakTime<=0&&!o.lost)){
 o.finish.copy(target.g.position)
 }else if(target&&t>=.69)o.lost=true
 const p=o.start.clone().lerp(o.finish,t).addScaledVector(o.arc,4*t*(1-t))
 const contact={}
 const fraction=blocked(o.probe,p,0,contact)
 if(fraction<1)p.lerp(o.probe,1-fraction+.001)
 const impact={}
 const crossed=!target&&firstContact(foes,o.probe,p,impact)
 if(crossed||t===1)impact.direction=p.clone().sub(o.probe).normalize()
 o.probe.copy(p)
 // Blend from the moving wing to the unchanged collision path. Even at
 // close range, finish the blend before contact and leave smoke at the bay.
 const separated=T.MathUtils.smoothstep(o.age,0,Math.min(.18,o.duration*.52))
 if(!crossed&&fraction===1){
 p.lerp(o.start,.71*(1-separated)).addScaledVector(o.offset,1-separated)
 p.y+=.69*Math.sin(Math.PI*separated)
 }
 const clouds=Math.ceil(p.distanceTo(model.position)/.88)
 for(let i=0;i<clouds;i++)puff(model.position.clone().lerp(p,i/clouds))
 model.lookAt(p)
 model.rotateZ((o.arc.x<0?-1:1)*(o.age*5+.42*Math.sin(8*t)))
 o.shell.morphTargetInfluences[0]=1-T.MathUtils.smoothstep(o.age,.028,.135)
 // Let the casing clear the bay before the exhaust reaches full length.
 const lift=Math.sin(Math.PI*separated)
 model.scale.set(.95+.23*separated,.95+.23*separated,1.58+.52*lift)
 const plume=o.plume
 plume.scale.z=.16+1.19*separated+.09*Math.sin(o.age*51)
 plume.position.z=.58*(plume.scale.z-1)
 model.position.copy(p)
 if(crossed||t===1||fraction<1){
 model.visible=false
 impactFX?.(crossed?impact.point:p)
 if(crossed)hitEnemy(crossed,o.power,false,false,impact)
 else if(fraction===1&&target&&target.h>0&&target.g.position.distanceTo(p)<4.2){
 // Preserve homing and salvo balance, but resolve the final approach on the hull.
 const from=p.clone().addScaledVector(impact.direction,-8*target.spec.scale)
 firstContact([target],from,p,impact)
 hitEnemy(target,o.power,false,false,impact)
 }
 else if(contact.building)strike(contact.building,p)
 else burst(p)
 }
 }else{
 o.fade+=dt
 if(o.fade>.28){o.active=trail.visible=false;continue}
 }
 const follow=1-Math.exp(-dt*120)
 for(let i=steps-1;i>0;i--){
 path[i].lerp(path[i-1],follow)
 if(model.position.distanceTo(path[i])>9)path[i].sub(model.position).setLength(9).add(model.position)
 }
 path[0].copy(model.position)
 const buffer=trail.geometry.attributes.position
 for(let i=0;i<steps;i++){
 const v=path[i],w=(.18+i*.042)*Math.max(0,1-o.fade/.28)
 for(const s of [-1,1])buffer.setXYZ(i*2+(s+1)/2,v.x+s*right.x*w,v.y+s*right.y*w,v.z+s*right.z*w)
 }
 buffer.needsUpdate=true
 }
 }
 return {launch,update,available:()=>pool.reduce((n,o)=>n+Number(!o.active),0),clear(){ages.array.fill(1);ages.needsUpdate=true;for(const o of pool)o.active=o.trail.visible=o.model.visible=false}}
}
