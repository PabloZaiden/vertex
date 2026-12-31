import * as T from 'three'

// Each substation owns its coils, bus bars and grounding cage. The rotor
// batches use a fixed transform per shaft and a single clock in seconds.
export function meridian({scene,solid,sites,put,strut,ring,rig,release,finish}){
 const white=0xe2ebe8,iron=0x425363,brass=0xed8022
 for(const [x,z] of [[-172,0],[180,-416],[-158,-791]]){
 // Two service decks carried by a ring of braced piles.
 put('column','quay',0x9e9d91,x,9,z,94,2,94)
 put('column','metal',iron,x,7.6,z,92,1,92)
 solid.push({x,z,w:85,d:85,h:10,base:7})
 for(let i=0;i<16;i++){
 const a=i*Math.PI/8
 const p=(r,h,b=a)=>[x+r*Math.cos(b),h,z+r*Math.sin(b)]
 const next=a+Math.PI/8
 const [px,,pz]=p(39,0)
 solid.push({x:px,z:pz,w:5,d:5,h:8,base:-4})
 put('column','concrete',0x7d888e,px,2,pz,5,12,5)
 for(const [h,c] of [[1,iron],[3,brass],[6,iron]])put('column','metal',c,px,h,pz,5.3,h===3?2:.6,5.3)
 strut(p(39,1),p(39,7,next),.77,white)
 strut(p(39,7),p(39,1,next),.77,iron)
 strut(p(15,6),p(46,6),1.5,iron)
 for(const h of [8,9.85,11.4])strut(p(47,h),p(47,h,next),h<9?.68:.22,brass)
 for(let j=0;j<6;j++){
 const b=a+j*Math.PI/48
 strut(p(46.5,10,b),p(46.5,11.5,b),.16,iron)
 }
 if(i%2===0){
 for(const h of [2,6])strut(p(39,h),p(47,h),.5,iron)
 for(const d of [-.021,.021])strut(p(47,1,a+d),p(47,12,a+d),.26,brass)
 for(let h=1;h<12;h+=.55)strut(p(47,h,a-.021),p(47,h,a+.021),.16,white)
 put('block','light',0xffffff,...p(47,12),.7,.5,.7)
 }
 }
 // Quad service cabins on the outer deck stay standing when coils fall.
 for(let j=0;j<4;j++){
 const a=j*Math.PI/2+.39,q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-a)
 const part=(r,y,d,w,h,l,mat,color)=>put('block',mat,color,x+r*Math.cos(a)-d*Math.sin(a),y,z+r*Math.sin(a)+d*Math.cos(a),w,h,l,q)
 part(39,12.8,0,6,5.6,7,'service',0xd18b42)
 part(39,15.7,0,6.6,.42,7.6,'paving',white)
 part(39,16.6,0,3,1.4,4,'metal',0x81929c)
 for(const d of [-2,0,2]){
 part(42.13,13.65,d,.34,1.6,1.81,'metal',iron)
 part(42.34,13.65,d,.13,1.22,1.53,'glass',white)
 part(42.42,14.45,d,.2,.13,1.85,'light',white)
 }
 }
 const unit=rig(x,z,74,'Grid')
 unit.base=10
 sites.push(unit)
 for(let j=0;j<24;j++){
 const angle=j*Math.PI/12
 const loc=(r,h,b=angle)=>[x+r*Math.cos(b),h,z+r*Math.sin(b)]
 for(const h of [11,13.3,14])strut(loc(44,h),loc(44,h,angle+Math.PI/12),h===11?.58:.23,brass)
 strut(loc(44,10),loc(44,14),.34,iron)
 if(j%3===0){
 put('column','metal',0x939ca0,...loc(35,16),8,12,8)
 put('dome','metal',white,...loc(35,22),8,5,8)
 for(const y of [12,15,22])ring(...loc(35,y),4.15,brass)
 strut(loc(35,23),loc(24,31),1.6,white)
 }else{
 strut(loc(35,11),loc(35,18),.63,iron)
 strut(loc(35,18),loc(25,18),1.1,white)
 put('block','light',0xffffff,...loc(35,18),.8,1.6,.8)
 }
 }
 put('column','metal',0x667986,x,16,z,55,12,55)
 for(const y of [12,17,21])ring(x,y,z,27.7,brass)
 for(let j=0;j<48;j++){
 const a=j*Math.PI/24
 const p=(r,h)=>[x+r*Math.cos(a),h,z+r*Math.sin(a)]
 strut(p(28,10),p(28,21),.55,white)
 strut(p(28,20),p(32,11),.64,iron)
 if(j%2===0)put('column','light',0xffffff,...p(28.4,18.75),.45,1.64,.45)
 }
 for(const h of [19,22,52,54,63]){
 ring(x,h,z,24,brass)
 ring(x,h+1,z,24,iron)
 }
 for(let i=0;i<12;i++){
 const a=i*Math.PI/6
 const p=(r,h,b=a)=>[x+r*Math.cos(b),h,z+r*Math.sin(b)]
 const next=a+Math.PI/6
 strut(p(24,12),p(24,63),1.2,iron)
 strut(p(25,10),p(35,10),2,brass)
 strut(p(24,22),p(24,52,next),.6,white)
 strut(p(24,53),p(4,71),1,brass)
 for(let k=0;k<4;k++){
 const b=a+k*Math.PI/24
 strut(p(26,18,b),p(26,24,b),.33,white)
 for(const h of [22,24])strut(p(26,h,b),p(26,h,b+Math.PI/24),.21,brass)
 }
 if(i%2)continue
 put('column','light',0xffffff,...p(15,37),10,30,10)
 for(let k=0;k<15;k++)put('column','metal',k%4?iron:brass,...p(15,23+k*2),11,1.24,11)
 put('dome','metal',white,...p(15,53),11,6,11)
 }
 put('column','metal',iron,x,46,z,13,54,13)
 put('column','light',0xffffff,x,71,z,14,4,14)
 release()
 }
 const shafts=[]
 for(const side of [-1,1])for(let j=0;j<10;j++){
 const x=side*(178+44*Math.sin(j*3.74)),z=64-j*166-(side<0?130:0)
 if(sites.some(s=>Math.hypot(x-s.x,z-s.z)<98))continue
 const h=106+11*Math.cos(j*7+side)
 shafts.push([x,h,z+11])
 solid.push({x,z,w:10,d:10,h:h+6,base:-4})
 put('column','concrete',iron,x,4,z,16,15,16)
 put('column','metal',white,x,h/2,z,7,h,7)
 for(const y of [11,15,19,h-8])put('column','metal',brass,x,y,z,7.3,2,7.3)
 for(const y of [10,12,20,22])ring(x,y,z,8,brass)
 for(let i=0;i<20;i++){
 const a=i*Math.PI/10
 strut([x+8*Math.cos(a),10,z+8*Math.sin(a)],[x+8*Math.cos(a),22,z+8*Math.sin(a)],.26,iron)
 }
 put('block','metal',white,x,h,z,9,9,19)
 put('block','service',iron,x,h,z-9.6,7,6,.6)
 put('column','light',0xffffff,x,h+5,z,1,1,1)
 put('dome','metal',white,x,h,z+10,11,11,11,new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2))
 }
 const profile=new T.Shape()
 profile.moveTo(-1.1,3);profile.bezierCurveTo(-6,16,-3,45,-1.38,54);profile.lineTo(-1,60)
 profile.lineTo(.18,60);profile.lineTo(.7,54);profile.quadraticCurveTo(3,28,1.2,3);profile.closePath()
 const geo=new T.ExtrudeGeometry(profile,{depth:.74,bevelSize:.21,bevelThickness:.2,bevelSegments:2})
 const vertices=geo.attributes.position
 const paint=new T.BufferAttribute(new Float32Array(vertices.count*3),3)
 const tint=new T.Color()
 for(let i=0;i<vertices.count;i++){
 const y=vertices.getY(i)
 tint.setHex(y>53?0xf08422:0xffffff)
 paint.setXYZ(i,tint.r,tint.g,tint.b)
 }
 geo.setAttribute('color',paint)
 const enamel=finish.metal.clone()
 enamel.vertexColors=true
 const blades=new T.InstancedMesh(geo,enamel,shafts.length*3)
 const obj=new T.Object3D()
 for(let i=0;i<blades.count;i++)blades.setColorAt(i,new T.Color(white))
 blades.frustumCulled=false
 scene.add(blades)
 let previous
 function turn(t){
 if(t===previous)return
 previous=t
 let i=0
 for(const [x,y,z] of shafts){
 obj.position.set(x,y,z)
 const start=t*(.64+.08*Math.cos(x))+x
 for(let k=0;k<3;k++){
 obj.rotation.z=start+k*2*Math.PI/3
 obj.updateMatrix();blades.setMatrixAt(i++,obj.matrix)
 }
 }
 blades.instanceMatrix.needsUpdate=true
 }
 turn(0)
 return turn
}
