import * as T from 'three'
const V=T.Vector3,axis=new V(0,1,0)
// Detached joints retain the actual enemy mesh and material. The pool only
// owns transforms, so cleaning it never disposes shared template geometry.
export function wreckage(scene,floor){
 const pieces=[]
 function release(){
 const p=pieces.shift()
 scene.remove(p.part)
 }
 function shed(part,velocity,side){
 if(pieces.length>=24)release()
 scene.attach(part)
 const v=velocity.clone().multiplyScalar(.47).add(new V(side*9,5,-3).applyQuaternion(part.quaternion))
 pieces.push({part,v,age:0,scale:part.scale.clone(),ground:floor(part.position,part.position.y)+.4})
 }
 function scatter(f,force){
 f.g.updateMatrixWorld(true)
 const parts=[...f.wings,...f.legs]
 if(f.rotor?.visible)parts.push(f.rotor)
 for(let i=0;i<parts.length;i++){
 const part=parts[i]
 if(!part.visible)continue
 if(pieces.length>=24)release()
 scene.attach(part)
 const v=force.clone().multiplyScalar(6).add(new V(8+i,6+i*2,0).applyAxisAngle(axis,i*2.4+f.id))
 pieces.push({part,v,age:0,scale:part.scale.clone(),ground:floor(part.position,part.position.y)+.4})
 }
 }
 function update(dt){
 for(const p of pieces){
 const {v,part,ground}=p
 p.age+=dt;v.y-=dt*33
 part.position.addScaledVector(v,dt)
 if(part.position.y<ground&&v.y<0){
 part.position.y=ground;v.multiplyScalar(.45);v.y*=-1
 }
 part.rotateX(4*dt);part.rotateZ(dt*v.x*.65)
 part.scale.copy(p.scale).multiplyScalar(1-T.MathUtils.smoothstep(p.age,.6,1.3))
 }
 while(pieces.length&&pieces[0].age>=1.3)release()
 }
 return {shed,scatter,update,clear(){while(pieces.length)release()}}
}
