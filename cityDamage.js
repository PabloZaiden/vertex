import * as T from 'three'

// Every tower owns the instance ranges of its floors, roof and antenna.
export function cityDamage({scene,buildings,facades,blocks,wallMesh,roofMesh,heights,halo,burst,cue}){
 const changed=new Set(),falling=new Set()
 const matrix=new T.Matrix4(),ctx=heights.image.getContext('2d')
 const original=ctx.getImageData(0,0,1024,1024)
 const rubble=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial({color:0x39404a}),buildings.length*10)
 rubble.count=0;rubble.frustumCulled=false;scene.add(rubble)
 const dustMat=new T.SpriteMaterial({map:halo,color:0xb2a79c,transparent:true,opacity:.91,depthWrite:false})
 const pivot=new T.Matrix4(),local=new T.Matrix4(),axis=new T.Vector3()
 function move(b,offset){
 const u=offset/(b.height+6)
 if(u>0){
 // Crush the struck face first. Rotate around the base, not the world origin.
 axis.set(b.leanZ,0,-b.leanX)
 pivot.makeRotationAxis(axis,Math.min(.17,10/b.height)*Math.sqrt(u))
 pivot.setPosition(b.x,-offset,b.z)
 }
 for(const [mesh,rows,start,end] of [[wallMesh,facades,b.wall,b.wallEnd],[roofMesh,blocks,b.roof,b.roofEnd]]){
 for(let i=start;i<end;i++){
 const [x,y,z,w,h,d]=rows[i]
 matrix.makeScale(w,h,d).setPosition(x,y,z)
 if(u>0){
 const shear=rows===blocks&&i%4===0?Math.min(1,u*4):0
 matrix.setPosition(x-b.x+shear*Math.cos(i)*5,y-shear*7,z-b.z+shear*Math.sin(i)*5)
 if(shear)matrix.premultiply(local.makeRotationY(shear*Math.sin(i)*.47))
 matrix.premultiply(pivot)
 }
 mesh.setMatrixAt(i,matrix)
 }
 mesh.instanceMatrix.needsUpdate=true
 }
 for(const t of b.parts){
 t.baseX??=t.x;t.baseZ??=t.z
 if(!u){t.x=t.baseX;t.z=t.baseZ;t.h=t.initial;continue}
 axis.set(t.baseX-b.x,t.initial,t.baseZ-b.z).applyMatrix4(pivot)
 t.x=(axis.x+t.baseX)*.5;t.z=(axis.z+t.baseZ)*.5;t.h=axis.y
 }
 }
 function darken(b,multiplier){
 for(let i=b.wall;i<b.wallEnd;i++)wallMesh.setColorAt(i,new T.Color(facades[i][6]).multiplyScalar(multiplier))
 wallMesh.instanceColor.needsUpdate=true
 }
 function round(b,p){
 if(b.falling)return
 changed.add(b)
 b.rounds=(b.rounds||0)+1
 if(b.rounds%4===0)burst(p,false,false,false,'facade')
 if(b.rounds>=24){b.rounds=0;strike(b,p)}
 }
 function strike(b,point,silent=false,collapse=false){
 if(!b||b.falling)return
 changed.add(b)
 b.life=collapse?0:b.life-1
 burst(point,true,false,silent)
 if(b.life>0){darken(b,.25+.59*b.life/b.max);return}
 axis.set(point.x-b.x,0,point.z-b.z)
 if(!axis.lengthSq())axis.set(1,0,0)
 axis.normalize()
 b.leanX=axis.x;b.leanZ=axis.z
 b.falling=true;b.age=0;falling.add(b)
 b.dust=Array.from({length:12},(_,i)=>{
 const sprite=new T.Sprite(dustMat);scene.add(sprite)
 sprite.scale.setScalar(0)
 return {sprite,angle:i*2.399}
 })
 cue('collapse')
 ctx.fillStyle='black';ctx.fillRect(512+b.x-19,512-(b.z+19)*.8,38,31)
 heights.needsUpdate=true
 }
 function update(dt){
 for(const b of falling){
 const old=b.age;b.age+=dt
 const n=Math.min(1,b.age/1.65)
 if(old<1.65)move(b,(b.height+6)*n*n)
 for(let k=0;k<3;k++){
 const at=.28+k*.39
 if(old<at&&b.age>=at){
 const side=k%2?-1:1
 burst(new T.Vector3(b.x+side*b.leanX*10,b.height*(.86-.26*k),b.z+side*b.leanZ*10),k===1,false,k!==1)
 }
 }
 if(old<1.5&&b.age>=1.5){
 for(let i=0;i<10;i++){
 matrix.makeRotationY(i*1.96).multiply(local.makeRotationX(.36*Math.sin(i*7))).scale(new T.Vector3(4+i%4,.75+i%3,4))
 matrix.setPosition(b.x+Math.cos(i*2.4)*i*1.35,1,b.z+Math.sin(i*2.4)*i*1.35)
 rubble.setMatrixAt(rubble.count++,matrix)
 }
 rubble.instanceMatrix.needsUpdate=true
 }
 for(const {sprite,angle} of b.dust){
 const r=10+b.age*5
 sprite.position.set(b.x+Math.sin(angle)*r,3+Math.abs(Math.cos(angle*3))*b.age*5,b.z+Math.cos(angle)*r)
 sprite.scale.setScalar(Math.max(0,Math.sin(Math.PI*b.age/3.1))*48)
 }
 if(b.age>=3.1){b.dust.forEach(d=>scene.remove(d.sprite));b.dust=[];falling.delete(b)}
 }
 }
 function reset(){
 for(const b of changed){
 b.dust?.forEach(d=>scene.remove(d.sprite))
 b.rounds=0;b.life=b.max;b.falling=false;move(b,0);darken(b,1)
 }
 if(changed.size){ctx.putImageData(original,0,0);heights.needsUpdate=true}
 changed.clear();falling.clear();rubble.count=0
 }
 return {round,strike,update,reset}
}
