import * as T from 'three'
import {wrecks} from './bayWrecks.js'
import {ground} from './bayLand.js'
const V=T.Vector3,clamp=T.MathUtils.clamp
// Sweep against the same bounds for ordnance, visibility, throws and Warp.
function entry(o,p,q,r,limit,contact){
 if(o.falling)return limit
 if(o.kind==='Pier'){
 // Two sloping legs leave the lane between them open.
 const t=clamp((o.x-p.x)/(q.x-p.x||1e-9),0,1)
 const y=p.y+(q.y-p.y)*t,z=p.z+(q.z-p.z)*t
 const offset=y<54?22:y<112?22-(y-54)*.33:3+(y-112)*.24
 if(Math.abs(Math.abs(z)-offset)>5.5+r&&Math.abs(y-46)>2+r)return limit
 }
 const w=o.w*.5+r,d=o.d*.5+r
 if(Math.min(p.y,q.y)>o.h+r||Math.max(p.y,q.y)<(o.base??-6)-r||
 Math.min(p.x,q.x)>o.x+w||Math.max(p.x,q.x)<o.x-w||
 Math.min(p.z,q.z)>o.z+d||Math.max(p.z,q.z)<o.z-d)return limit
 const dx=q.x-p.x||1e-9,dy=q.y-p.y||1e-9,dz=q.z-p.z||1e-9
 const a=(o.x-w-p.x)/dx,b=(o.x+w-p.x)/dx
 const c=((o.base??-6)-r-p.y)/dy,e=(o.h+r-p.y)/dy
 const g=(o.z-d-p.z)/dz,h=(o.z+d-p.z)/dz
 const x=Math.min(a,b),y=Math.min(c,e),z=Math.min(g,h),t=Math.max(0,x,y,z)
 if(t>=limit||t>Math.min(Math.max(a,b),Math.max(c,e),Math.max(g,h)))return limit
 if(contact){
 contact.building=o.kind?o:null
 contact.normal?.set(t===x?-Math.sign(dx):0,t===y?-Math.sign(dy):0,t===z?-Math.sign(dz):0)
 }
 return t
}
export function bayDamage(scene,city,{burst,shake},pos,invalidate,cam){
 const ruins=wrecks(scene,cam)
 const all=city.solid,live=new Set(),changed=new Set(),bins=new Map(),ships=[]
 const index=(x,z)=>x*1000+z
 // Static bounds are immutable. Only the three vessels need a separate pass.
 for(const o of all){
 if(o.ship){ships.push(o);continue}
 for(let i=Math.floor((o.x-o.w/2)/96);i<=Math.floor((o.x+o.w/2)/96);i++)
 for(let j=Math.floor((o.z-o.d/2)/96);j<=Math.floor((o.z+o.d/2)/96);j++){
 const k=index(i,j)
 if(!bins.has(k))bins.set(k,[])
 bins.get(k).push(o)
 }
 }
 const tmp=new V()
 function clip(p,q,r=0,contact,limit=1){
 const minX=Math.floor((Math.min(p.x,q.x)-r)/96),maxX=Math.floor((Math.max(p.x,q.x)+r)/96)
 const minZ=Math.floor((Math.min(p.z,q.z)-r)/96),maxZ=Math.floor((Math.max(p.z,q.z)+r)/96)
 for(let i=minX;i<=maxX;i++)for(let j=minZ;j<=maxZ;j++){
 const list=bins.get(index(i,j))
 if(list)for(const o of list)limit=entry(o,p,q,r,limit,contact)
 }
 for(const o of ships)limit=entry(o,p,q,r,limit,contact)
 const length=p.distanceTo(q),steps=Math.max(1,Math.ceil(length/10))
 for(let i=1;i<=steps&&i<=limit*steps+1;i++){
 tmp.lerpVectors(p,q,i/steps)
 if(tmp.y>Math.max(0,ground(tmp.x,tmp.z))+r)continue
 let lo=(i-1)/steps,hi=i/steps
 for(let n=0;n<7;n++){
 const mid=(lo+hi)/2
 tmp.lerpVectors(p,q,mid)
 if(tmp.y>Math.max(0,ground(tmp.x,tmp.z))+r)lo=mid
 else hi=mid
 }
 if(hi<limit){
 limit=hi
 if(contact){contact.building=null;contact.normal?.set(0,1,0)}
 }
 break
 }
 return limit
 }
 // Reuse a fixed pool of concrete, steel and glass shards across cascades.
 const count=420,chunk=new T.InstancedMesh(new T.DodecahedronGeometry(1),new T.MeshStandardMaterial({metalness:.36,roughness:.64}),count)
 chunk.frustumCulled=false;chunk.visible=false;scene.add(chunk)
 const pieces=[],obj=new T.Object3D(),color=new T.Color()
 let cursor=0
 for(let i=0;i<count;i++){
 pieces.push({p:new V(),v:new V(),age:10})
 chunk.setColorAt(i,color.set([0x323638,0x958578,0x748899,0x433d38,0x222629][i%5]))
 }
 const matrix=new T.Matrix4(),shift=new T.Matrix4(),part=new T.Matrix4()
 // Fold each roof bay around its own ridge, keeping its ribs and vents
 // together. Cache the nine transforms rather than recomputing per member.
 const panels=Array.from({length:9},()=>new T.Matrix4())
 const hinge=new T.Matrix4()
 function foldRoof(o,u){
 for(let i=0;i<9;i++){
 const z=o.z+(i-4)*9
 const age=clamp((u-Math.abs(z-o.breach)*.005)*1.65,0,1)
 const side=Math.sin(i*2.18+o.z*.1)>0?1:-1
 const a=side*age*age*(.45+.32*Math.sin(i*8))
 panels[i].makeRotationX(a).multiply(hinge.makeRotationZ(age*.26*Math.sin(i*4)))
 panels[i].setPosition(o.x+age*3*Math.cos(i*7),24+age*(2.3+1.9*Math.sin(i*3)),z+side*age*2)
 panels[i].multiply(hinge.makeTranslation(-o.x,-24,-z)).premultiply(matrix)
 }
 }
 function transform(o,u,restore=false){
 const drop=o.kind==='Span'||o.kind==='Skybridge'
 const sea=o.ship||o.kind==='Span'
 const bottom=sea?0:drop?17:o.base
 const extent=o.top-bottom
 if(o.ship){
 o.ship.rotation.set(u*.18,Math.PI,-u*.74)
 o.ship.position.y=-u*u*35
 o.ship.visible=u<1
 }else{
 const tall=o.kind==='Spire'||o.kind==='Tower'||o.kind==='Array'||o.kind==='Cooler'||o.kind==='Grid'
 const tilt=tall?.31:o.kind==='Gantry'?1.28:drop?.42:.11
 const sign=o.fallSign
 matrix.makeRotationZ(sign*tilt*u).setPosition(o.x,bottom-u*u*(extent+(drop?16:0)),o.z)
 matrix.multiply(shift.makeTranslation(-o.x,-bottom,-o.z))
 if(o.kind==='Depot'&&!restore)foldRoof(o,u)
 for(const {mesh,i,m} of o.parts){
 if(restore)part.copy(m)
 else if(u>=1)part.makeTranslation(0,-800,0)
 else{
 const roof=o.kind==='Depot'&&m.elements[13]>=23
 const section=roof?clamp(4+Math.round((m.elements[14]-o.z)/9),0,8):0
 part.multiplyMatrices(roof?panels[section]:matrix,m)
 // Secondary members shear off as their load-bearing frame drops.
 if(tall){
 // Delay each upper floor until the compression wave reaches it.
 const height=clamp((m.elements[13]-bottom)/extent,0,1)
 const fall=clamp((u-height*.21)/(1-height*.21),0,1)
 part.elements[13]+=(u*u-fall*fall)*extent
 part.elements[12]+=sign*height*height*extent*.12*fall
 }
 if(!roof&&i%5===0&&mesh.instanceColor){
 const k=Math.min(1,u*2),a=i*2.4
 part.elements[12]+=Math.sin(a)*k*4
 part.elements[14]+=Math.cos(a)*k*4
 part.elements[13]-=u*u*12
 part.multiply(shift.makeRotationX(Math.sin(i)*u))
 }
 }
 mesh.setMatrixAt(i,part)
 mesh.instanceMatrix.needsUpdate=true
 }
 }
 o.h=restore?o.top:Math.max(bottom,o.top-u*u*extent)
 invalidate()
 }
 function scatter(p,n,size){
 for(let i=0;i<n;i++){
 const s=pieces[cursor++%count]
 s.p.copy(p);s.age=0;s.size=size*(.28+Math.random()*.8)
 s.v.set(Math.random()-.5,Math.random()*.9+.13,Math.random()-.5).multiplyScalar(10+Math.random()*22)
 s.bounces=0
 s.floor=Math.max(0,ground(p.x,p.z))
 }
 chunk.visible=true
 }
 function hit(o,p,power){
 if(!o?.kind||o.falling)return
 changed.add(o)
 const before=o.life
 o.life=Math.max(0,o.life-power)
 if(o.unit)o.unit.h=o.life
 if(power>=1||Math.floor(o.life)!==Math.floor(before)){
 const material=o.kind==='Pier'?'stone':o.kind==='Spire'||o.kind==='Tower'?'facade':'metal'
 burst(p,false,false,false,material);scatter(p,6,.44)
 }
 if(o.life>0){
 if(Math.ceil(3*before/o.max)!==Math.ceil(3*o.life/o.max)){
 o.scar=p.clone();ruins.fire(p,4);o.smoke=0;live.add(o)
 burst(p,true);scatter(p,14,.84)
 }
 return
 }
 o.breach=clamp(p.z,o.z-o.d*.5,o.z+o.d*.5)
 o.fallSign=Math.sign(o.x-p.x)||(o.x<0?-1:1)
 o.falling=true;o.elapsed=0;o.stage=0
 o.duration=o.ship?5:Math.max(.8,Math.sqrt(2*(o.top-(o.kind==='Span'?0:o.base))/18))
 live.add(o)
 burst(p,true);scatter(p,30,1.2)
 shake(.3*clamp(1-p.distanceTo(pos)/260,0,1))
 if(o.kind==='Pier'){
 for(const span of all)if(span.kind==='Span'&&Math.abs(o.x-span.x)<62&&!span.falling)
 hit(span,new V(span.x,span.h,0),span.max)
 }
 if(o.cooler&&!o.cooler.falling){
 const c=o.cooler;c.sabotaged=true
 hit(c,new V(c.x,c.h,c.z),c.max)
 }
 if(o.kind==='Spire'){
 const link=all.find(t=>t.kind==='Skybridge')
 if(link&&!link.falling)hit(link,new V(link.x,link.h,link.z),link.max)
 }
 }
 function tick(dt){
 if(city.impact)city.impact.z+=dt
 ruins.tick(dt)
 for(const o of live){
 if(!o.falling){
 o.smoke-=dt
 if(o.smoke<=0&&pos.distanceTo(o.scar)<420){burst(o.scar,false,false,true);o.smoke=1.6}
 continue
 }
 o.elapsed+=dt
 const u=Math.min(1,o.elapsed/o.duration)
 transform(o,u)
 const n=o.kind==='Cargo'?1:o.ship?8:5
 while(o.stage<n&&o.stage/n<u){
 const k=o.stage++,height=o.h-(o.base||0)
 const p=new V(o.x-o.fallSign*Math.min(11,height*u*.11)+Math.sin(k*9)*o.w*.31,o.h-Math.max(0,height)*.14,o.z+Math.cos(k*7)*o.d*.36)
 if(o.kind==='Depot'){
 p.z=o.breach+(o.z-Math.sign(o.breach-o.z||1)*34-o.breach)*k/(n-1)
 ruins.fire(new V(p.x,o.base,p.z),3.8)
 }
 burst(p,k%2===0,false,k%3!==0);scatter(p,10,1)
 }
 if(u===1){
 const p=new V(o.x,o.h,o.z)
 burst(p,true);shake(.27*clamp(1-p.distanceTo(pos)/200,0,1))
 if(city.impact&&(o.ship||o.kind==='Span'||o.kind==='Pier'))city.impact.set(o.x,o.z,0,1)
 ruins.settle(o)
 live.delete(o)
 }
 }
 if(!chunk.visible)return
 let active=0
 for(let i=0;i<count;i++){
 const s=pieces[i]
 if(s.age>7)continue
 s.age+=dt
 if(s.p.y>s.floor||s.v.y>0){
 s.v.y-=25*dt;s.p.addScaledVector(s.v,dt)
 if(s.p.y<=s.floor){
 const energy=-s.v.y
 s.p.y=s.floor
 if(s.floor===0){
 s.age=Math.max(s.age,6.7);s.v.set(0,0,0)
 }else{
 s.v.multiplyScalar(.53)
 s.v.y=energy>3&&s.bounces++<3?energy*.36:0
 }
 }
 }
 const scale=s.size*clamp(7-s.age,0,1)
 obj.position.copy(s.p);obj.scale.set(scale,scale*.34,scale*.62)
 if(s.v.y)obj.rotation.set(s.age*3,i,s.age*5)
 else obj.rotation.set(0,i,0)
 obj.updateMatrix();chunk.setMatrixAt(active++,obj.matrix)
 }
 chunk.count=active;chunk.visible=!!active;chunk.instanceMatrix.needsUpdate=true
 }
 function reset(){
 for(const o of changed){
 o.sabotaged=false;o.life=o.max;o.falling=false;o.scar=null;o.fallSign=1
 transform(o,0,true)
 }
 if(city.impact)city.impact.w=0
 ruins.reset()
 changed.clear();live.clear();chunk.visible=false;chunk.count=count
 for(const s of pieces)s.age=10
 }
 function warp(line,r,seen){
 for(const o of all)if(o.kind&&!seen.has(o)){
 const t=entry(o,line.start,line.end,r,1)
 if(t<1){seen.add(o);hit(o,line.at(t,new V()),42)}
 }
 }
 function nova(p){
 for(const o of all)if(o.kind&&!o.falling){
 const near=new V(clamp(p.x,o.x-o.w/2,o.x+o.w/2),clamp(p.y,o.base,o.h),clamp(p.z,o.z-o.d/2,o.z+o.d/2))
 const d=near.distanceTo(p)
 if(d<100)hit(o,near,36*(1-d/100))
 }
 }
 function restoreRuin(o){
 changed.add(o)
 Object.assign(o,{life:0,falling:true,elapsed:1,duration:1,fallSign:1,breach:o.z})
 transform(o,1)
 }
 return {tick,hit,clip,warp,nova,reset,restoreRuin}
}
