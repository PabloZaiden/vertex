import {meridian} from './meridian.js'
import * as T from 'three'
import {sector,polarArrays} from './sectors.js'

// Batch by material and shape, retaining per-structure transforms for destruction.
export function installations(scene,finish,rand,kit){
 const ice=sector==='ice',pilings=[],solid=[],sites=[],batches=new Map()
 const dark=0x263540,chrome=0xb9cbd0,accent=ice?0xd64b23:0xffa426
 const shapes={block:new T.BoxGeometry(),column:new T.CylinderGeometry(.5,.5,1,24),
 pipe:new T.CylinderGeometry(.5,.5,1,8),ring:new T.TorusGeometry(1,.022,6,64),
 dome:new T.SphereGeometry(.5,24,12,0,Math.PI*2,0,Math.PI/2),
 dish:new T.LatheGeometry(Array.from({length:17},(_,i)=>new T.Vector2(i/16,(i/16)**2*.37)),64),
 stack:new T.LatheGeometry(Array.from({length:33},(_,i)=>new T.Vector2(.61+.86*(i/32-.71)**2,i/32)),48)}
 kit.traverse(o=>{if(o.isMesh)shapes[o.name]=o.geometry})
 if(sector==='storm'){
 shapes.mast=new T.CylinderGeometry(.33,.5,1,32)
 finish.paint=new T.MeshStandardMaterial({roughness:.38,metalness:.16})
 finish.paint.name='Marine enamel'
 finish.lamp=new T.MeshBasicMaterial({color:0xffab38})
 finish.lamp.color.multiplyScalar(6)
 }
 const signal=new T.MeshBasicMaterial({color:ice?0xffbb72:0xff9b31})
 signal.color.multiplyScalar(4)
 const shell=finish.finish(finish.metal.clone(),ice?'metal':'concrete')
 if(ice){shell.roughness=.79;shell.metalness=.07}
 shell.side=T.DoubleSide
 let owner=null
 const obj=new T.Object3D(),up=new T.Vector3(0,1,0)
 function put(shape,material,c,x,y,z,w,h,d,q){
 const key=shape+material
 if(!batches.has(key))batches.set(key,{shape,material,items:[]})
 obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.quaternion.identity()
 if(q)obj.quaternion.copy(q)
 obj.updateMatrix()
 batches.get(key).items.push({owner,c,m:obj.matrix.clone()})
 }
 function strut(a,b,d,c=dark){
 const p=new T.Vector3(...a),dir=new T.Vector3(...b).sub(p),l=dir.length()
 p.addScaledVector(dir,.5)
 put('pipe','metal',c,p.x,p.y,p.z,d,l,d,new T.Quaternion().setFromUnitVectors(up,dir.normalize()))
 }
 const horizontal=new T.Quaternion().setFromEuler(new T.Euler(Math.PI/2,0,0))
 function ring(x,y,z,r,c,lit=false){put('ring',lit?'light':'metal',c,x,y,z,r,r,r,horizontal)}
 function rig(x,z,h,kind){
 owner={kind,x,z,w:ice?56:49,d:ice?56:49,h,top:h,base:0,life:26,max:26,parts:[]}
 solid.push(owner)
 }
 const yellow=0xffab26,orange=0xe56424
 function moduleBlock(x,z,y,w,d,h){
 put('block','metal',0xb7451b,x,y+h/2,z,w,h,d)
 for(const [part,c] of [['PolarTrim',0x98a5aa],['PolarSeams',0x342e27]])
 put(part,'metal',c,x,y,z,w/17,h/6,d/14)
 put('block','paving',0x929697,x,y+h,z,w+.8,.44,d+.8)
 for(const s of [-1,1]){
 for(let j=-2;j<=2;j++){
 const a=x+w*j*.18
 put('block','metal',dark,a,y+h*.62,z+s*d*.5,w*.139,h*.37,.5)
 put('block','glass',chrome,a,y+h*.62,z+s*(d*.5+.24),w*.12,h*.32,.13)
 if(j===1||j===-2)put('block','light',0xffffff,a,y+h*.772,z+s*(d*.5+.33),w*.107,.093,.08)
 }
 put('block','service',chrome,x+w*.5*s,y+h*.41,z,.44,.78*h,3)
 put('block','light',0xffffff,x+(w*.5+.5)*s,y+h*.83,z,.4,.17,2.2)
 }
 }
 function deck(x,z,r){
 put('block','quay',chrome,x,9,z,r*2,2,r*2)
 solid.push({x,z,w:r*2,d:r*2,h:10,base:-5})
 const n=Math.ceil(r/9)
 for(const side of [-1,1])for(const axis of [0,1]){
 const p=(a,h,b=r)=>axis?[x+b*side,h,z+a]:[x+a,h,z+b*side]
 for(const y of [10.65,11.33])strut(p(-r,y),p(r,y),.14,yellow)
 for(let j=0;j<=n*5;j++)strut(p(-r+2*r*j/(n*5),10),p(-r+2*r*j/(n*5),11.4),.13,yellow)
 // Assign the four corner piles to the two transverse runs.
 for(let j=axis?1:0;j<=(axis?n-1:n);j++){
 const a=-r+2*r*j/n
 const [px,,pz]=p(a,0)
 pilings.push({x:px,z:pz,w:2.84,d:2.84,base:-5})
 strut(p(a,-5),p(a,10),2.7,dark)
 strut(p(a,-1),p(a,3),2.84,0x8b3722)
 for(const y of [3,7])strut(p(a,y),p(a,y+.42),3.12,chrome)
 }
 for(let j=0;j<n;j++){
 const a=-r+2*r*j/n,b=a+2*r/n
 strut(p(a,7),p(b,7),1.6,dark)
 const mid=(a+b)/2
 put('Fender','metal',0x232729,...p(mid,2,r+1.23),1,1,1)
 for(const delta of [-1.15,1.15]){
 strut(p(mid+delta,1,r+.98),p(mid+delta,8.7,r+.98),.32,chrome)
 strut(p(mid+delta,8.7,r+.98),p(mid+delta,9.4),.42,yellow)
 }
 for(const y of [8.2,9.72])strut(p(a,y,r+.15),p(b,y,r+.15),.28,chrome)
 strut(p(a,0),p(b,8),.78,chrome)
 strut(p(a,8),p(b,0),.78,dark)
 strut(p(a,2.4),p(b,2.4),.58,dark)
 strut(p(a,8.4,r+1),p(b,8.4,r+1),.38,chrome)
 for(const t of [.25,.5,.75]){
 const k=a+t*(b-a)
 strut(p(k,7),p(k,8.4,r+1),.25,dark)
 }
 put('block','light',0xffffff,...p(a,11.55),.5,.23,.5)
 }
 }
 }
 function polarBase(x,z,i){
 deck(x,z,48)
 // Snow-capped compressor banks with insulated feeds on the windward deck.
 for(const side of [-1,1]){
 const a=x+side*32,b=z+side*28
 for(let j=0;j<3;j++){
 const u=a+(j-1)*3.23
 put('block','metal',0xbc5329,u,11.92,b,3,3.81,5)
 put('block','paving',0xc5d4db,u,13.94,b,3.22,.32,5.4)
 for(const sign of [-1,1]){
 put('block','metal',dark,u,12,b+sign*2.54,2.54,2.86,.09)
 for(let k=0;k<7;k++)put('block','metal',chrome,u,10.98+k*.32,b+sign*2.66,2.28,.11,.26)
 put('block','light',0xffffff,u,13.56,b+sign*2.62,.68,.15,.24)
 }
 strut([u,12,b-side*2.56],[u,12,b-side*6],.58,orange)
 strut([u,12,b-side*6],[u,10,b-side*6],.62,chrome)
 }
 }
 // Raised cable galleries and perimeter floodlights.
 for(const side of [-1,1]){
 for(let j=-3;j<=3;j++){
 const u=x+j*13,v=z+side*47
 strut([u,10,v],[u,14.7,v],.19,dark)
 strut([u,14.6,v],[u,14.6,v-side*1.45],.16,chrome)
 put('block','metal',dark,u,14.57,v-side*1.4,1.48,.46,.9)
 put('block','light',0xffffff,u,14.32,v-side*1.4,1.32,.12,.78)
 }
 for(const k of [-1,1]){
 const u=x+side*27,v=z+k*13
 for(const dx of [-2,2]){
 strut([u+dx,10,v],[u+dx,15,v],.28,chrome)
 strut([u+dx,13,v],[u,15,v],.22,dark)
 }
 strut([u-2,15,v],[u+2,15,v],.3,chrome)
 }
 for(let j=-1;j<=1;j++){
 const a=x+side*27+j*.94
 strut([a,15.52,z-13],[a,15.52,z+13],.79,j?0x929fa3:orange)
 for(const k of [-1,1])strut([a,10,z+k*13],[a,15.52,z+k*13],.78,dark)
 for(let k=-12;k<=12;k+=6)strut([a,15.52,z+k],[a,15.52,z+k+.32],.92,dark)
 }
 }
 const rot=new T.Quaternion().setFromAxisAngle(up,i===1?Math.PI:.42)
 for(const [part,c] of [['CraneSteps',chrome],['Boom',orange],['Rigging',dark],['CraneBody',0xe49821],['CabGlass',chrome]]){
 put(part,part==='CabGlass'?'glass':'metal',c,x+37,10,z+34,1,1,1,rot)
 }
 solid.push({x:x+37,z:z+34,w:10,d:9,h:19,base:10})
 for(const side of [-1,1]){
 const a=x+side*35,b=z-side*21
 moduleBlock(a,b,10,17,14,6)
 if(side>0)moduleBlock(a,b,16,14,12,5)
 solid.push({x:a,z:b,w:17,d:14,h:side>0?21:16,base:10})
 for(let j=0;j<4;j++){
 strut([a+4+j,11,z-12],[a+4+j,11,z+11],.69,j===0?orange:chrome)
 for(let k=-10;k<11;k+=5)strut([a+4+j,11,z+k],[a+4+j,11,z+k+.4],.78,dark)
 }
 // The hydraulic runs bend down through the apron into the pump room.
 for(let j=0;j<4;j++){
 const u=a+4+j
 for(const k of [-12,11]){
 strut([u,11,z+k],[u,9,z+k],.69,chrome)
 put('column','metal',dark,u,10.2,z+k,.92,.38,.92)
 }
 }
 // Bollards, load markings, vent fans, roof aerials and ribbed lockers.
 for(let j=0;j<8;j++){
 const u=x+side*45
 put('block','metal',yellow,u,10.04,z-34+9*j,.23,.04,5)
 put('block','metal',yellow,x-34+9*j,10.04,z+side*45,5,.04,.23)
 }
 for(const k of [-1,1]){
 put('block','metal',dark,a+k*5,side>0?21.5:16.5,b,3,1,4)
 for(let l=-3;l<=3;l++)put('block','metal',chrome,a+k*5+l*.34,side>0?22:17,b,.13,.23,3.5)
 }
 strut([a-4,16,b-5],[a-4,29,b-5],.2,chrome)
 for(let j=0;j<3;j++)strut([a-5,25+j,b-5],[a-3,25+j,b-5],.12,dark)
 put('column','light',0xffffff,a-4,29,b-5,.39,.43,.39)
 for(const k of [-1,1])for(let j=0;j<4;j++){
 const u=x+side*(17+j*4),v=z+k*41
 put('block','metal',dark,u,10.21,v,3.8,.42,3.4)
 put('block','metal',j%3?0x667378:orange,u,11.4,v,3.38,2.3,3.04)
 for(const dx of [-1.1,1.1])put('block','metal',dark,u+dx,11.47,v,.15,2.39,3.17)
 }
 for(let j=0;j<6;j++)put('block','service',chrome,x+j*4-10,11.4,z+side*38,3.6,2.8,6)
 }
 }
 function annex(x,z,a,b,i,s){
 deck(a,b,30)
 house(a,b,20+i*3)
 const h=20+i*3
 if(s===1){
 put('Radome','metal',0xececea,a,h+8,b,1,1,1)
 ring(a,h+2,b,5.4,dark)
 owner.top=owner.h=h+16
 }else{
 moduleBlock(a,b,h,17,10,5)
 for(let j=0;j<3;j++){
 const y=h+12+j*4
 strut([a+j*5,h,b],[a+j*5,y,b],.37,chrome)
 put('column','light',0xffffff,a+j*5,y,b,.65,.52,.65)
 }
 owner.h=owner.top=h+5
 }
 owner=null
 const p=(t,y,u)=>[x+(a-x)*t+u,y,z+(b-z)*t]
 for(const u of [-3,3]){
 for(const y of [7,9.7,11.3])strut(p(.55,y,u),p(.76,y,u),y===11.3?.15:.53,y===11.3?yellow:dark)
 for(let j=0;j<8;j++){
 const t=.55+j*.026
 strut(p(t,7,u),p(t+.026,9.7,u),.26,chrome)
 strut(p(t,9.7,u),p(t,11.3,u),.16,yellow)
 }
 }
 for(let j=0;j<=20;j++){
 const [u,y,v]=p(.55+j*.011,9.6,0)
 put('block','paving',chrome,u,y,v,6,.8,1)
 if(j%4===0)solid.push({x:u,z:v,w:6,d:4,h:10,base:7})
 }
 }
 function platform(x,z){
 put('column','concrete',0x898783,x,4,z,96,12,96)
 for(const y of [2,9,11])ring(x,y,z,48,dark)
 for(let i=0;i<32;i++){
 const a=i*Math.PI/16,u=Math.cos(a),v=Math.sin(a)
 put('pipe','metal',i%4?dark:accent,x+47*u,6,z+47*v,2.6,15,2.6)
 put('pipe','metal',chrome,x+46*u,11,z+46*v,.3,2,.3)
 if(i%4===0)put('column','light',0xffffff,x+47*u,14,z+47*v,.7,.8,.7)
 }
 solid.push({x,z,w:85,d:85,h:10,base:-5})
 }
 function house(x,z,h){
 owner={kind:'Tower',x,z,w:32,d:24,base:10,top:h,h,life:13,max:13,parts:[]}
 solid.push(owner)
 put('block','service',chrome,x,h/2+5,z,32,h-10,24)
 for(let y=13;y<h-1;y+=4){
 put('block','glass',0x97bedf,x,y,z,32.3,2.5,24.3)
 put('block','metal',dark,x,y+1.4,z,33,.38,25)
 }
 for(let i=-4;i<=4;i++)put('block','metal',i%4?chrome:accent,x+i*3.92,h/2+5,z,.35,h-9,24.8)
 for(let i=-2;i<=2;i++){
 put('block','service',dark,x+i*5,h+1,z,4,2,9)
 put('column','metal',chrome,x+i*5,h+2,z,3,.6,3)
 }
 if(!ice)owner=null
 }
 function station(x,z,i){
 if(ice)polarBase(x,z,i)
 else platform(x,z)
 rig(x,z,ice?104:131+i*8,ice?'Array':'Cooler')
 sites.push(owner)
 const H=owner.h
 if(ice){
 put('column','service',dark,x,18,z,24,17,24)
 for(let j=0;j<16;j++){
 const a=j*Math.PI/8
 const p=(r,y,t=a)=>[x+r*Math.sin(t),y,z+r*Math.cos(t)]
 strut(p(24,10),p(21,27),2.3,chrome)
 strut(p(24,10),p(21,27,a+Math.PI/8),1.3,dark)
 strut(p(24,10),p(24,12),2.9,dark)
 strut(p(21,25),p(21,27),2.7,dark)
 strut(p(24,10),p(21,27,a-Math.PI/8),.94,chrome)
 for(const y of [26,27.15,27.78])strut(p(25,y),p(25,y,a+Math.PI/8),y===26?.85:.14,y===26?chrome:yellow)
 strut(p(25,26),p(25,27.8),.16,yellow)
 put('block','light',0xffffff,...p(25,25.58),.73,.29,.73)
 }
 }else put('column','concrete',chrome,x,18,z,52,17,52)
 for(let j=0;j<24;j++){
 const p=(r,y,k=j)=>[x+r*Math.cos(k*Math.PI/12),y,z+r*Math.sin(k*Math.PI/12)]
 strut(p(25,24),p(ice?10:21,ice?47:40,j+2),1.4,chrome)
 strut(p(25,24),p(ice?10:21,ice?47:40,j-2),.85,dark)
 if(!ice&&j%3===0){
 strut(p(31,10),p(31,39),1.45,chrome)
 strut(p(31,39),p(23,39),1.45,chrome)
 for(const y of [16,32,38])strut(p(31,y),p(31,y+.54),1.9,dark)
 }
 }
 for(const y of (ice?[25,27]:[14,22,25,27]))ring(x,y,z,26,y===22?0xffffff:dark,y===22)
 if(ice){
 put('Drive','metal',chrome,x,56,z,1,1,1)
 // Curved maintenance stairs follow the outside of the bearing supports.
 const stair=(k,r,h)=>{
 const angle=(k-40)*.016
 return [x+r*Math.sin(angle),10+k*.21+h,z+r*Math.cos(angle)]
 }
 for(let k=0;k<=84;k++){
 const landing=k%21===0
 const rot=new T.Quaternion().setFromAxisAngle(up,(k-40)*.016)
 put('block','metal',landing?yellow:chrome,...stair(k,26.45,0),.48,.14,landing?2.86:1.94,rot)
 if(k%3===0)for(const r of [25.54,27.36]){
 strut(stair(k,r,-.2),stair(k,r,1.26),.105,yellow)
 if(k<84)for(const h of [-.16,.62,1.26])strut(stair(k,r,h),stair(k+3,r,h),h<0?.3:.105,h<0?dark:yellow)
 }
 if(landing)strut(stair(k,26.8,-.15),stair(k,23,-Math.min(k*.21,2.8)),.48,dark)
 }
 for(let j=0;j<16;j++){
 const a=j*Math.PI/8
 const leg=(r,h)=>[x+r*Math.sin(a),h,z+r*Math.cos(a)]
 for(const h of [12,19,24]){
 put('column','metal',0x6a757c,...leg(24-(h-10)*3/17,h),2.78,.53,2.78)
 }
 put('column','metal',chrome,...leg(24,10.28),3.6,.52,3.6)
 }
 for(const y of [27,37,46]){
 const r=y===27?26:y===37?20:16
 put('column','metal',dark,x,y,z,r*2,1.4,r*2)
  for(const h of [y+1.18,y+1.73])for(let j=0;j<32;j++){
 const at=k=>[x+r*Math.cos(k*Math.PI/16),h,z+r*Math.sin(k*Math.PI/16)]
 strut(at(j),at(j+1),.16,yellow)
 }
 for(let j=0;j<32;j++){
 const u=x+r*Math.cos(j*Math.PI/16),v=z+r*Math.sin(j*Math.PI/16)
 strut([u,y,v],[u,y+1.8,v],.19,yellow)
 if(!(j%4))put('column','light',0xffffff,u,y+2,v,.46,.44,.46)
 }
 }
 // Cable trays and amber service lamps follow the rotating platform.
 for(let j=0;j<16;j++){
 const a=j*Math.PI/8
 const leg=(r,h,d=0)=>[x+r*Math.sin(a+d),h,z+r*Math.cos(a+d)]
 for(const side of [-1,1]){
 strut(leg(22,11,side*.048),leg(18,26,side*.048),.48,chrome)
 strut(leg(19,28,side*.04),leg(13,37,side*.04),.34,accent)
 }
 for(const h of [13,17,21,25]){
 const r=22-(h-11)*4/15
 strut(leg(r,h,-.066),leg(r,h,.066),.24,dark)
 }
 put('block','light',0xffffff,...leg(24,26),.74,.38,.74)
 }
 put('column','service',dark,x,35,z,17,23,17)
 put('column','glass',chrome,x,44,z,29,4,29)
 for(const y of [42,47])ring(x,y,z,15,chrome)
 const tilt=new T.Quaternion().setFromEuler(new T.Euler(.81,1.27*i+1.36,0,'YXZ'))

 put('Backplane','metal',0x55626a,x,68,z,1,1,1,tilt)
 put('dish','shell',0xe3e8e7,x,68,z,37,37,37,tilt)
 const at=(r,y,a)=>new T.Vector3(r*Math.sin(a),y,r*Math.cos(a)).applyQuaternion(tilt).add(new T.Vector3(x,68,z)).toArray()
 for(const a of [-1,1])for(const b of [-1,1])strut([x+6*a,54,z+6*b],at(9,-2,a*Math.PI/2+b*.69),2.5,chrome)
 for(let j=0;j<36;j++){
 const a=j*Math.PI/18
 strut(at(37,13.7,a),at(37,13.7,a+Math.PI/18),.85,chrome)
 for(let k=0;k<5;k++)strut(at(k*7.4,.55*k*k+.1,a),at((k+1)*7.4,.55*(k+1)**2+.1,a),.26,chrome)
 for(let k=1;k<=5;k++){
 const y=.55*k*k
 strut(at(k*7.4,y,a),at(k*7.4,y,a+Math.PI/18),.19,dark)
 strut(at(k*7.4,y-2,a),at(k*7.4,y,a+Math.PI/18),.32,chrome)
 }
 if(j%9===0){
 const brace=(t,side)=>at(33-31*t,10.88+25.12*t,a+side*.035)
 for(const side of [-1,1])strut(brace(0,side),brace(1,side),.39,chrome)
 for(let k=0;k<12;k++)strut(brace(k/12,k%2?1:-1),brace((k+1)/12,k%2?-1:1),.17,chrome)
 }

 }
 for(const [h,d,c] of [[34,5,dark],[36,6,chrome],[38,4,dark]])put('column','metal',c,...at(0,h,0),d,2,d,tilt)
 put('column','light',0xffffff,...at(0,39,0),3,.5,3,tilt)
 }else{
 const height=H-40
 put('stack','shell',0x806653,x,40,z,23,height,23, new T.Quaternion().setFromAxisAngle(up,.04*i))
 // Modular heat exchangers around the lower skirt.
 for(let k=0;k<12;k++){
 const a=k*Math.PI/6
 const pt=(r,h,d=0)=>[x+r*Math.cos(a)-d*Math.sin(a),h,z+r*Math.sin(a)+d*Math.cos(a)]
 const yaw=new T.Quaternion().setFromAxisAngle(up,-a)
 put('block','metal',dark,...pt(31,16),6,12,9.3,yaw)
 for(let j=0;j<7;j++){
 const d=(j-3)*1.16
 strut(pt(34,11,d),pt(34,21,d),.7,j%3?chrome:accent)
 strut(pt(34,21,d),pt(31,24,d),.71,chrome)
 }
 for(const h of [12,16,20,23]){
 put('block','metal',dark,...pt(34.5,h),.68,.39,9.35,yaw)
 put('block','light',0xffffff,...pt(34.88,h),.19,.14,4.68,yaw)
 }
 for(const d of [-4,4]){
 strut(pt(31,23,d),pt(31,30,d),1.11,chrome)
 strut(pt(31,30,d),pt(24,33,d),1.11,chrome)
 put('column','metal',accent,...pt(31,26,d),1.5,.58,1.5)
 }
 }
 // Jacket pipes and stacked heat recovery decks around each cooling tower.
 for(let j=0;j<12;j++){
 const a=j*Math.PI/6
 const p=(r,h,t=a)=>[x+Math.cos(t)*r,h,z+Math.sin(t)*r]
 for(const h of [12,17,22]){
 strut(p(37,h),p(37,h,a+Math.PI/6),1.25,chrome)
 strut(p(39,h),p(39,h,a+Math.PI/6),.72,dark)
 }
 strut(p(37,10),p(37,25),1.1,dark)
 strut(p(37,25),p(27,25),1.1,chrome)
 put('column','light',0xffffff,...p(39,23),.75,.91,.75)
 if(j%3===1){
 put('column','hull',chrome,...p(42,18),9,16,9)
 put('dome','metal',chrome,...p(42,26),9,4,9)
 for(const y of [13,24,26])ring(...p(42,y),4.62,dark)
 }
 }
 put('Intake','metal',0x514944,x,0,z,1,1,1)
 // Recess the furnace behind segmented louvres and a service gallery.
 put('column','light',0xffffff,x,29,z,43,19,43)
 for(let k=0;k<40;k++){
 const pt=(r,h,j=k)=>[x+r*Math.cos(j*Math.PI/20),h,z+r*Math.sin(j*Math.PI/20)]
 strut(pt(24,20),pt(23,40),1.1,dark)
 for(let h=26;h<40;h+=2)put('block','light',0xff8432,...pt(23.3,h,k+.5),.38,.41,2.61,new T.Quaternion().setFromAxisAngle(up,-(k+.5)*Math.PI/20))
 for(let h=23;h<40;h+=2)strut(pt(22.5,h),pt(22.5,h,k+1),.86,0x493a31)
 strut(pt(26,40),pt(26,42),.21,accent)
 for(const h of [41,42])strut(pt(26,h),pt(26,h,k+1),.16,accent)
 if(k%4===0){
 strut(pt(29,10),pt(29,34),1.45,chrome)
 strut(pt(29,34),pt(23,37),1.45,chrome)
 put('column','light',0xffffff,...pt(26,42.3),.58,.45,.58)
 }
 }
 for(let j=0;j<=24;j++){
 const t=j/24,r=23*(.61+.86*(t-.71)**2)
 ring(x,40+height*t,z,r,0x574539)
 if(j%8===0){
 const k=(r+1.95)/24,y=40+height*t
 put('Gallery','metal',0xdd8427,x,y,z,k,1,k)
 put('column','metal',dark,x,y,z,48*k,.62,48*k)
 for(let l=0;l<12;l++){
 const a=l*Math.PI/6
 put('column','light',0xffffff,x+24*k*Math.cos(a),y+2.55,z+24*k*Math.sin(a),.58,.88,.58)
 }
 }
 }
 for(let j=0;j<16;j++){
 const a=j*Math.PI/8
 for(let k=0;k<8;k++){
 const at=t=>{const r=23*(.61+.86*(t-.71)**2);return [x+Math.cos(a)*r,40+height*t,z+Math.sin(a)*r]}
 strut(at(k/8),at((k+1)/8),.68,dark)
 }
 }
 ring(x,H+.6,z,15.68,chrome,true)
 for(const side of [-1,1]){
 const u=x+side*37
 for(let j=0;j<4;j++){
 put('Exchanger','metal',j%2?chrome:dark,u,10+j*9,z,1,1,1)
 strut([u-5,11+j*9,z],[u-5,19+j*9,z],.8,accent)
 }
 }
 }
 owner=null
 }
 const storm=sector==='storm'
 let turn
 if(storm)turn=meridian({scene,solid,sites,put,strut,ring,rig(...args){rig(...args);return owner},release(){owner=null},finish})
 else{
 const locations=ice?polarArrays:[[-270,24],[276,-188],[-311,-572],[267,-821]]
 locations.forEach(([x,z],i)=>{
 station(x,z,i)
 const side=Math.sign(x)
 if(!ice){
 owner=sites[i]
 // Carry the diagonal feeds on a sloped truss, with maintenance catwalks.
 const at=(t,h,d)=>[side*158+(x-side*158)*t,50-29*t+h,z+d]
 const spans=Math.ceil((Math.abs(x)-158)/15)
 for(const edge of [-1,1]){
 for(const [y,r,c] of [[-7,.72,dark],[-2.4,.66,chrome],[.5,.21,accent],[1.65,.14,accent]])strut(at(0,y,edge*10),at(1,y,edge*10),r,c)
 for(let j=0;j<spans;j++){
 const t=j/spans,v=(j+1)/spans,d=edge*10
 strut(at(t,-7,d),at(t,1.65,d),.49,dark)
 strut(at(t,-7,d),at(v,-2.4,d),.45,chrome)
 strut(at(t,-2.4,d),at(v,-7,d),.37,dark)
 strut(at(t,-1.9,d),at(v,-1.9,d),1.04,dark)
 if(j%2===0)put('block','light',0xffffff,...at(t,.6,d),1,.4,.45)
 if(edge===1){
 strut(at(t,-2.5,-10),at(t,-2.5,10),.85,dark)
 strut(at(t,-7,-10),at(t,-7,10),.51,dark)
 for(const k of [-7,0,7])strut(at(t,0,k),at(t+.008,0,k),4.46,accent)
 }
 }
 }
 for(const dz of [-7,0,7])strut([side*158,50,z+dz],[x,21,z+dz],3.9,dz?chrome:accent)
 owner=null
 }
 for(const s of [-1,1]){
 const a=x+side*(ice?67:37),b=z+s*78
 if(ice){annex(x,z,a,b,i,s);continue}
 platform(a,b)
 house(a,b,43+i*8)
 // Pump galleries follow the shore-facing side of the tanks.
 for(let level=0;level<4;level++){
 const h=14+level*6
 const u=a-side*23
 put('block','metal',dark,u,h,b,10,.62,28)
 for(const k of [-1,1]){
 strut([u+4*k,10,b-13],[u+4*k,h+2,b-13],.47,chrome)
 strut([u+4*k,10,b+13],[u+4*k,h+2,b+13],.47,chrome)
 strut([u+4*k,h+1.4,b-13],[u+4*k,h+1.4,b+13],.14,accent)
 put('block','light',0xffffff,u+4*k,h-.7,b,.31,.21,9)
 }
 for(let j=-1;j<2;j++)strut([u+2*j,h+2,b-12],[u+2*j,h+2,b+12],1.43,j?chrome:accent)
 }
 for(const dx of [-12,12]){
 const u=a+dx,v=b+18*s
 const scale=dx<0?1.62:1.26,h=64*scale
 put('Flue','metal',0x9c3721,u,10,v,1,scale,1)
 for(let j=0;j<8;j+=2)put('column','metal',0xd4c7ad,u,10+(8*j+4)*scale,v,7.34-j*.19,7.4*scale,7.34-j*.19)
 put('Gallery','metal',accent,u,h+8,v,.212,.7,.212)
 ring(u,h+10,v,3,accent,true)
 solid.push({x:u,z:v,w:7,d:7,h:h+10,base:10})
 }
 for(let j=-1;j<=1;j++){
 strut([x,13,z+j*3],[a,13,b+j*3],2,j?dark:accent)
 for(const y of [15,16])strut([x,y,z+j*3],[a,y,b+j*3],.18,chrome)
 }
 for(const k of [-1,1]){
 const u=a+k*27
 put('column','hull',chrome,u,19,b,16,18,16)
 put('dome','metal',dark,u,28,b,16,6,16)
 for(const y of [12,23,27])ring(u,y,b,8.1,accent)
 solid.push({x:u,z:b,h:31,w:16,d:16,base:10})
 }
 }
 })
 // The receiver islands sit at the calving edge. Each ice block has a
 // differently fractured, tapered crown and a submerged foot.
 if(ice){
 const frost=new T.MeshStandardMaterial({roughness:.37,metalness:.06,vertexColors:true})
 frost.name='Glacial ice'
 for(let variant=0;variant<4;variant++){
 const geo=shapes['Serac'+variant]
 const lite=globalThis.vertexBayDevice.lowMemory
 const pieces=new T.InstancedMesh(geo,frost,lite?48:84)
 const splinters=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),frost,lite?480:1296)
 let n=0
 for(let j=0;j<pieces.count;j++){
 const k=j*4+variant,wall=j<36,side=k%4!==3?1:-1
 let z=wall?(side>0?310-k*7.6:-210-k*8.3):rand()*2050-1510
 let x=wall?side*(side>0?230:465)-76*Math.sin(z*.005)+rand()*33:(rand()-.5)*570
 if(locations.some(([a,b])=>Math.abs(a-x)<165&&Math.abs(b-z)<160))x=side*(375+rand()*120)
 const w=wall?75+rand()*58:3+rand()**2*14
 const h=wall?26+rand()*26+39*Math.cos(z*.006)**2+14*Math.sin(.024*z)**2:w*.23
 obj.position.set(x,wall?h*.18:-h*.23,z)
 obj.rotation.set(rand()*.29-.145,(side>0?0:Math.PI)+rand()*.65-.325,rand()*.18-.09)
 obj.scale.set(w,h,wall?48+rand()*39:w*.89);obj.updateMatrix()
 pieces.setMatrixAt(j,obj.matrix)
 if(wall){
 solid.push({x,z,w:w*.76,d:obj.scale.z*.74,h:h*.55,base:-8})
 const count=Math.floor(splinters.count/36)
 for(let l=0;l<count;l++){
 const loose=l%4!==0,scale=loose?.6+rand()**3*6:2+rand()*6
 const rise=loose?scale*.37:scale*(.8+rand()*1.9)
 const dx=loose?w*.46+rand()**3*102:w*(.41+rand()*.17)
 obj.position.set(x-side*dx,loose?-.16*rise:rise*.38,z+rand()*57-28)
 obj.rotation.set(.52*rand()-.29,rand()*3,side*(.51*rand()-.11))
 obj.scale.set(scale,rise,scale*(.46+rand()))
 obj.updateMatrix()
 splinters.setMatrixAt(n++,obj.matrix)
 }
 }
 }
 splinters.count=n;splinters.receiveShadow=true
 pieces.castShadow=pieces.receiveShadow=true;scene.add(pieces,splinters)
 }
 }else{
 // Twin elevated steam mains with expansion joints, inspection lights,
 // braced gantries and walkable service decks across the basin.
 for(const sign of [-1,1]){
 const x=sign*158
 for(let j=0;j<24;j++){
 const z=144-j*48,y=53
 owner={kind:'Conduit',x,z,w:15,d:48,h:53,base:44,top:53,life:10,max:10,parts:[]}
 owner.cooler=sites.find(o=>Math.sign(o.x)===sign&&o.z>=z-24&&o.z<z+24)
 solid.push(owner)
 put('block','paving',0x897e73,x,y-8,z,15,2,48)
 for(const side of [-1,1]){
 const a=x+side*3.3
 strut([a,y-3,z-24],[a,y-3,z+24],5.7,side<0?0x97705a:0x808187)
 // Bolted blind flanges seal both ends of each main.
 if(j===0||j===23){
 const end=j===0?1:-1
 const cap=(u,v,d)=>[a+u,y-3+v,z+end*(24+d)]
 strut(cap(0,0,-.62),cap(0,0,.12),6.42,dark)
 strut(cap(0,0,.12),cap(0,0,.24),5.15,chrome)
 strut(cap(0,0,.24),cap(0,0,.4),3.84,0x77554a)
 for(let k=0;k<16;k++){
 const u=2.84*Math.cos(k*Math.PI/8),v=2.84*Math.sin(k*Math.PI/8)
 strut(cap(u,v,.12),cap(u,v,.38),.31,accent)
 }
 }
 for(let i=-21;i<=21;i+=6){
 strut([a,y-3,z+i],[a,y-3,z+i+.72],6.2,dark)
 strut([x+side*7,y-7,z+i],[x+side*7,y-4,z+i],.24,accent)
 }
 strut([x+side*7,y-4,z-24],[x+side*7,y-4,z+24],.25,accent)
 put('block','light',0xffffff,x+side*7.4,y-8,z,.32,.52,owner.cooler?36:4)
 if(owner.cooler)for(const dz of [-10,0,10])strut([a,y-3,z+dz],[a,y-3,z+dz+2],6.56,accent)
 }
 owner=null
 if(j%2===0){
 for(const k of [-1,1]){
 put('column','concrete',chrome,x+k*6,2,z,6,9,6)
 strut([x+k*6,43,z],[x+k*6,56,z],.34,chrome)
 put('column','light',0xffffff,x+k*6,56,z,.88,.75,.88)
 for(let y=9;y<44;y+=11)strut([x-6,y,z],[x+6,y,z],.89,dark)
 }
 for(const side of [-1,1]){
 strut([x+side*6,0,z],[x+side*6,45,z],3.5,dark)
 for(let k=0;k<4;k++)strut([x+side*6,k*11,z],[x-side*6,k*11+11,z],.76,chrome)
 }
 solid.push({x,z,w:15,d:4,h:44,base:-3})
 }
 }
 }
 }
 // Offshore relay masts or refinery flare stacks frame the final engagement.
 for(let j=0;j<(ice?4:10);j++){
 const x=(j%2?1:-1)*(ice?234:361),z=-1090-Math.floor(j/2)*72,h=60+rand()*122
 rig(x,z,h,'Gantry')
 owner.w=owner.d=16
 for(const s of [-1,1])for(const v of [-1,1]){
 strut([x+s*9,0,z+v*9],[x+s*5,h,z+v*5],1.6,dark)
 for(let k=0;k<12;k++){
 const w=9-k/3
 strut([x+s*w,h*k/12,z+v*w],[x-s*(w-.33),h*(k+1)/12,z+v*(w-.33)],.56,chrome)
 }
 }
 put('column','metal',accent,x,h/2,z,7,h,7)
 ring(x,h,z,6,0xffffff,true)
 put('dome','light',0xffffff,x,h,z,5,ice?4:19,5)
 owner=null
 }
 }
 for(const {shape,material,items} of batches.values()){
 const mesh=new T.InstancedMesh(shapes[shape],material==='light'?signal:material==='shell'?shell:finish[material],items.length)
 items.forEach(({owner,c,m},i)=>{
 mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(c))
 owner?.parts.push({mesh,i,m})
 })
 mesh.castShadow=material!=='light';mesh.receiveShadow=true
 scene.add(mesh)
 }
 const deckMask=new T.DataTexture(new Uint8Array(4),1,1)
 deckMask.minFilter=deckMask.magFilter=T.LinearFilter
 deckMask.needsUpdate=true
 return {sites,solid,pilings,deckMask,piers:[],dynamic:[],vessels:[],impact:new T.Vector4(0,0,4,0),update(t){
 turn?.(t)
 signal.color.set(storm?0x21e4eb:ice?0xffbb72:0xff9b31).multiplyScalar(storm?1.45+.095*Math.sin(t*3):(ice?3.6:2.5)+.48*Math.sin(t*3))
 }}
}
