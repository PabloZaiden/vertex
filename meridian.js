import * as T from 'three'

// Each substation owns its coils, bus bars and grounding cage. The rotor
// batches use a fixed transform per shaft and a single clock in seconds.
export function meridian({scene,solid,sites,put,strut,ring,rig,release,finish}){
 const white=0xe2ebe8,iron=0x425363,brass=0xffb511
 const gun=0x65727a,gold=0xffbb27
 const pipe=(a,b,d)=>strut(a,b,d,gun)
 for(const [x,z] of [[-172,0],[180,-416],[-158,-791]]){
 // Two service decks carried by a ring of braced piles.
 put('column','paving',0xb6b5ab,x,9,z,94,2,94)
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
 put('block','lamp',0xffffff,...p(47,12),.7,.5,.7)
 }
 }
 // Quad service cabins on the outer deck stay standing when coils fall.
 for(let j=0;j<4;j++){
 const a=j*Math.PI/2+.39,q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-a)
 const part=(r,y,d,w,h,l,mat,color)=>put('block',mat,color,x+r*Math.cos(a)-d*Math.sin(a),y,z+r*Math.sin(a)+d*Math.cos(a),w,h,l,q)
 part(39,12.8,0,6,5.6,7,'paint',0xe09c32)
 for(const side of [-1,1]){
 part(39,12.78,side*3.54,5.6,4.7,.14,'metal',gun)
 for(let i=0;i<8;i++)part(39,11.2+i*.42,side*3.65,4.62,.18,.22,'paint',iron)
 }
 for(const h of [10.3,15.27])part(39,h,0,6.2,.27,7.3,'paint',gun)
 part(39,15.7,0,6.6,.42,7.6,'paving',white)
 part(39,16.6,0,3,1.4,4,'metal',0x81929c)
 for(const d of [-2,0,2]){
 part(42.13,13.65,d,.34,1.6,1.81,'metal',iron)
 part(42.34,13.65,d,.13,1.22,1.53,'glass',white)
 part(42.42,14.45,d,.2,.13,1.85,'light',white)
 }
 }
 // Isolated landing and stairs below the working deck.
 const landing=(d,y,r)=>[x+d,y,z+r]
 for(const side of [-1,1]){
 const pt=(k,h)=>landing(17+9*k,10.3-7*k+h,45+side*1.23-3.7*k)
 for(const y of [-.18,.72,1.33])strut(pt(0,y),pt(1,y),y<0?.34:.13,gold)
 for(let j=0;j<=6;j++)strut(pt(j/6,0),pt(j/6,1.33),.13,gold)
 }
 const stairYaw=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),.39)
 for(let i=0;i<25;i++)put('block','metal',white,...landing(17+i*.375,10.3-7*i/24,45-3.7*i/24),.51,.16,2.6,stairYaw)
 put('block','metal',iron,...landing(27.5,3.1,40.6),5,.5,4,stairYaw)
 for(const side of [-1,1])pipe(landing(27+side*1.6,-4,40),landing(27+side*1.6,3,40),.66)
 // Rim equipment, bollards, illuminated inspection posts and deck stripes.
 for(let j=0;j<64;j++){
 const a=j*Math.PI/32
 const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-a)
 const at=(r,h,t=a)=>[x+r*Math.cos(t),h,z+r*Math.sin(t)]
 for(const y of [10.87,11.62])strut(at(46.5,y),at(46.5,y,a+Math.PI/32),.13,gold)
 put('block','paint',gold,...at(37,10.04),.18,.06,3.7,q)
 if(j%4===0){
 put('block','paint',j%12?gun:gold,...at(43,11.46),3.1,2.9,4.25,q)
 put('block','metal',white,...at(43,13),3.25,.24,4.48,q)
 for(const h of [11,11.4,11.8,12.2])put('block','metal',iron,...at(44.62,h),.29,.16,3,q)
 }else if(j%4===2){
 pipe(at(44,10),at(44,16),.21)
 put('column','lamp',0xffffff,...at(44,16.2),.66,.52,.66)
 }
 }
 const unit=rig(x,z,41,'Grid')
 unit.w=unit.d=58;unit.base=10
 sites.push(unit)
 // Independent ceramic stacks, with compression bands and four insulated risers.
 for(let i=0;i<10;i++){
 const theta=i*Math.PI/5
 const u=Math.cos(theta),v=Math.sin(theta),cx=x+23*u,cz=z+23*v
 const p=(r,h,d=0)=>[cx+r*u-d*v,h,cz+r*v+d*u]
 const can=(y,r,h,c,m='metal')=>put('column',m,c,cx,y,cz,r*2,h,r*2)
 can(12,5.25,4,gun)
 can(22,3.84,16,0xbfffff,'light')
 for(let j=0;j<=13;j++)can(14+j*1.2,4,.61,iron)
 for(const y of [10.35,13.6,14.3,29.7,30.5,33]){
 can(y,5,.46,gun)
 ring(cx,y+.26,cz,4.96,white)
 }
 can(31.6,4.5,2.6,iron)
 put('dome','metal',gun,cx,33,cz,8,3.1,8)
 for(let k=0;k<8;k++){
 const a=k*Math.PI/4
 const stud=h=>p(4.5*Math.cos(a),h,4.5*Math.sin(a))
 pipe(stud(10),stud(13.8),.64)
 pipe(stud(30),stud(33),.48)
 if(k%2===1)pipe(stud(13),stud(31),.46)
 put('column','paint',gold,...stud(33.15),.39,.36,.39)
 }
 // Ribbed breaker cabinets, return lines and a raised valve manifold.
 const yaw=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-theta)
 const panel=(r,h,d,w,b,l,c,m='paint')=>put('block',m,c,...p(r,h,d),w,b,l,yaw)
 panel(9,10.27,0,4.7,.53,7.1,iron,'metal')
 panel(9,12.06,-1.27,3.6,3.2,3.84,i%3?gun:gold)
 panel(10.85,12.12,-1.27,.18,2.49,3.1,iron)
 for(let k=0;k<8;k++)panel(11,11.19+k*.25,-1.27,.17,.073,2.76,gun)
 panel(10.98,13.34,-1.27,.11,.14,1.7,white,'lamp')
 for(const side of [-1,1]){
 const d=side*3.45
 strut(p(4.1,26,d*.53),p(5.84,24.8,d),.56,brass)
 strut(p(5.84,24.8,d),p(5.84,12.4,d),.56,brass)
 for(const y of [13,16,21,24])put('column','metal',gun,...p(5.84,y,d),.91,.44,.91)
 pipe(p(5.84,12.4,d),p(8,11,d),.52)
 }
 put('column','paint',gold,...p(9,11.56,1.92),1.53,2.45,1.53)
 for(const h of [10.4,12.45,12.83])ring(...p(9,h,1.92),.79,iron)
 // Twin bus lines fold back to the central transformer.
 for(const d of [-1,1]){
 const h=36+i%3*1.3
 pipe(p(0,33,d),p(0,h-1,d),1.38)
 pipe(p(0,h-1,d),p(-1,h,d),1.38)
 pipe(p(-1,h,d),p(-15,h,d),1.38)
 pipe(p(-15,h,d),p(-16,h-1,d),1.38)
 pipe(p(-16,h-1,d),p(-16,24,d),1.38)
 for(const r of [-2,-8,-14])pipe(p(r,h,d),p(r-.45,h,d),1.87)
 pipe(p(4,12,d),p(9,12,d),1.12)
 pipe(p(9,12,d),p(10,10,d),1.12)
 }
 }
 put('column','service',gun,x,20,z,20,20,20)
 for(const y of [13,24,30,31])ring(x,y,z,10,gold)
 // Control house, radar dome, open antenna truss and warning lights.
 const bx=x-18,bz=z-16
 for(const side of [-1,1])for(const end of [-1,1]){
 const tx=bx+5*side,tz=bz+5*end
 pipe([tx,10,tz],[tx,33,tz],1)
 pipe([tx,11,tz],[tx-10*side,24,tz],.65)
 }
 put('block','service',0x9aa4aa,bx,30,bz,13,10,13)
 for(const y of [25,35])put('block','metal',iron,bx,y,bz,15,.65,15)
 for(const s of [-1,1])for(let j=-2;j<=2;j++){
 put('block',j%2?'lamp':'glass',white,bx+6.53*s,31,bz+j*2,.16,1.65,1.52)
 put('block',j%2?'glass':'lamp',white,bx+j*2,31,bz+6.53*s,1.52,1.65,.16)
 }
 put('dome','paint',white,bx,35,bz,8,9,8)
 const mast=(s,t,y)=>[x-8+s*(1.95-y*.026),y,z-7+t*(1.95-y*.026)]
 for(const s of [-1,1])for(const t of [-1,1]){
 strut(mast(s,t,15),mast(s,t,51),.45,gold)
 for(let y=15;y<51;y+=4){
 pipe(mast(s,t,y),mast(-s,t,y+4),.25)
 pipe(mast(s,t,y),mast(s,-t,y+4),.25)
 }
 }
 for(const y of [39,48]){
 put('block','metal',gun,x-8,y,z-7,5,.4,5)
 put('column','lamp',gold,x-6,y+.6,z-7,.9,1,.9)
 }
 pipe(mast(0,0,48),mast(0,0,57),.26)
 put('column','lamp',gold,...mast(0,0,57),.6,.85,.6)
 release()
 }
 const shafts=[]
 for(const side of [-1,1])for(let j=0;j<10;j++){
 const first=side===1&&j===0
 const x=first?60:side*(178+44*Math.sin(j*3.74)),z=first?-95:64-j*166-(side<0?130:0)
 if(sites.some(s=>Math.hypot(x-s.x,z-s.z)<98))continue
 const h=first?82:106+11*Math.cos(j*7+side)
 shafts.push([x,h,z+11])
 solid.push({x,z,w:10,d:10,h:h+6,base:-4})
 put('column','concrete',0x85847a,x,6,z,11,20,11)
 put('column','paint',gold,x,13,z,11.18,3,11.18)
 put('column','metal',gun,x,16,z,15,.72,15)
 for(let i=0;i<24;i++){
 const a=i*Math.PI/12
 const p=(h,t=a)=>[x+7.4*Math.cos(t),h,z+7.4*Math.sin(t)]
 strut(p(16),p(18),.11,gold)
 for(const y of [17,18])strut(p(y),p(y,a+Math.PI/12),.13,gold)
 if(i%6===0)put('column','lamp',white,...p(18.4),.54,.78,.54)
 }
 put('mast','paint',white,x,h/2,z,9,h,9)
 for(const y of [24,27])put('column','paint',gold,x,y,z,9-3*y/h+.25,3,9-3*y/h+.25)
 for(const d of [-.63,.63])pipe([x+d,0,z+5.6],[x+d,16,z+5.6],.15)
 for(let i=0;i<31;i++)pipe([x-.63,i*.5,z+5.7],[x+.63,i*.5,z+5.7],.14)
 put('block','paint',0x9daab0,x,h,z,9,9,19)
 for(const s of [-1,1]){
 for(let i=0;i<7;i++)put('block','metal',gun,x+4.54*s,h-2+i*.58,z-4,.22,.28,6)
 pipe([x+s*4,h+6,z-9],[x+s*4,h+6,z+6],.19)
 for(let j=-9;j<=6;j+=3)strut([x+s*4,h+4,z+j],[x+s*4,h+6,z+j],.18,gold)
 }
 put('block','metal',gun,x,h,z-9.6,7,6,.6)
 put('column','lamp',0xffffff,x,h+5,z,1,1,1)
 put('dome','paint',white,x,h,z+10,11,11,11,new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2))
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
 const enamel=finish.paint.clone()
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
 const start=t*(.64+.08*Math.cos(x))+(x===60?-.22:x)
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
