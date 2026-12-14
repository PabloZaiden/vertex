import * as T from 'three'

// Every tower owns the instance ranges of its floors, roof and antenna.
export function cityDamage({scene,buildings,facades,blocks,wallMesh,roofMesh,heights,halo,burst,cue}){
 const changed=new Set(),falling=new Set()
 const matrix=new T.Matrix4(),ctx=heights.image.getContext('2d')
 const original=ctx.getImageData(0,0,1024,1024)
 const rubble=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial({color:0x39404a}),buildings.length*10)
 rubble.count=0;rubble.frustumCulled=false;scene.add(rubble)
 const dustMat=new T.SpriteMaterial({map:halo,color:0xb2a79c,transparent:true,opacity:.91,depthWrite:false})
 function move(b,offset){
 for(const [mesh,rows,start,end] of [[wallMesh,facades,b.wall,b.wallEnd],[roofMesh,blocks,b.roof,b.roofEnd]]){
 for(let i=start;i<end;i++){
 const [x,y,z,w,h,d]=rows[i]
 mesh.setMatrixAt(i,matrix.makeScale(w,h,d).setPosition(x,y-offset,z))
 }
 mesh.instanceMatrix.needsUpdate=true
 }
 for(const t of b.parts)t.h=t.initial-offset
 }
 function darken(b,multiplier){
 for(let i=b.wall;i<b.wallEnd;i++)wallMesh.setColorAt(i,new T.Color(facades[i][6]).multiplyScalar(multiplier))
 wallMesh.instanceColor.needsUpdate=true
 }
 function strike(b,point,silent=false,collapse=false){
 if(!b||b.falling)return
 changed.add(b)
 b.life=collapse?0:b.life-1
 burst(point,true,false,silent)
 if(b.life>0){darken(b,.23);return}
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
 if(old<.67&&b.age>=.67)burst(new T.Vector3(b.x,b.height*.67,b.z),true)
 if(old<1.5&&b.age>=1.5){
 for(let i=0;i<10;i++){
 matrix.makeRotationY(i*1.96).scale(new T.Vector3(4+i%4,.75+i%3,4))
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
 b.life=b.max;b.falling=false;move(b,0);darken(b,1)
 }
 if(changed.size){ctx.putImageData(original,0,0);heights.needsUpdate=true}
 changed.clear();falling.clear();rubble.count=0
 }
 return {strike,update,reset}
}
