import * as T from 'three'

// Local parts share one draw per vehicle type. The carrier straddles the
// load, leaving the lanes under the cranes open for the trolley and rigging.
export function transit(scene,unit,material,lite){
 const steel=0x37434c,ink=0x17232a,glass=0x244556,yellow=0xe3a43d,ivory=0xdad8ce
 function vehicle(name,parts,shape=unit){
 const mesh=new T.InstancedMesh(shape,material,parts.length)
 mesh.name=name
 const matrix=new T.Matrix4()
 parts.forEach(([c,x,y,z,w,h,d],i)=>{
 mesh.setMatrixAt(i,matrix.makeScale(w,h,d).setPosition(x,y,z))
 mesh.setColorAt(i,new T.Color(c))
 })
 mesh.castShadow=mesh.receiveShadow=true
 scene.add(mesh)
 return mesh
 }
 const tyres=[]
 const frame=[[steel,0,8,0,6,.57,14],[yellow,0,6,0,3,.48,12.3],
 [ivory,0,9.2,4,3.6,2.1,2.7],[glass,0,9.37,4,3.74,1.3,2.8],
 [steel,0,10.35,4,3.96,.22,3.2],[0x923d24,0,4.44,0,2.5,2.6,12]]
 for(const s of [-1,1]){
 frame.push([yellow,2.57*s,1.76,0,.81,.82,14])
 for(const j of [-1,1]){
 frame.push([yellow,2.57*s,4.75,j*5,.72,6.36,.96],[ink,s,6.95,j*5.6,.09,1.68,.097])
 for(const k of [-1,1]){
 const z=j*5+k*.95
 tyres.push([ink,s*2.57,.72,z,.85,1.44,1.44],[steel,s*3,.72,z,.14,.84,.84],[yellow,s*3.08,.72,z,.081,.42,.42])
 for(let n=0;n<8;n++){
 const a=n*Math.PI/4
 tyres.push([ivory,s*3.08,.72+.315*Math.cos(a),z+.315*Math.sin(a),.06,.065,.065])
 }
 }
 }
 // Cab posts, ladder, handrails and corner lamps.
 frame.push([steel,s*1.76,9.39,5.4,.12,1.57,.11],[steel,s*.59,9.39,5.4,.09,1.57,.11],
 [yellow,s*2.84,8.82,0,.075,.075,13.9],[steel,s*2.56,4.89,-5.58,.91,5.6,.11])
 for(let k=-4;k<=4;k++)frame.push([yellow,s*2.84,8.48,k*1.7,.073,.84,.073])
 for(let k=-1;k<=1;k+=2)frame.push([ivory,s*2.56,1.89,k*7.02,.48,.19,.06],[steel,s*2.57+k*.3,4.87,5.67,.069,5.92,.065])
 for(let k=0;k<20;k++)frame.push([steel,s*2.57,2.19+k*.289,5.67,.65,.049,.069])
 for(let k=-19;k<=19;k++)frame.push([0xb85334,s*1.26,4.44,k*.3,.062,2.45,.105])
 }
 for(const s of [-1,1]){
 for(let k=-3;k<=3;k++)frame.push([steel,k*.345,4.44,s*6.06,.056,2.51,.07])
 for(let k=-1;k<=1;k+=2)frame.push([yellow,k*.86,4.42,s*6.13,.052,2.38,.05],[steel,k*.73,4.13,s*6.14,.31,.084,.04])
 }
 const carrier=vehicle('Quay shuttle',frame)
 const rim=new T.CylinderGeometry(.5,.5,1,lite?12:20).rotateZ(Math.PI/2)
 carrier.add(vehicle('Axles',tyres,rim))
 // Commuter line on the mainland waterfront.
 const coaches=[]
 for(let i=-1;i<=1;i++){
 const x=i*19
 coaches.push([steel,x,.58,0,17.9,.68,2.7],[ivory,x,2,0,18.65,2.6,3],
 [steel,x,3.34,0,18.3,.26,2.86],[glass,x,2.38,0,18.75,1.21,3.07],
 [0xd65732,x,1.44,0,18.71,.29,3.08],[steel,x,3.61,0,7,.4,2])
 for(let k=-5;k<=5;k++)coaches.push([ivory,x+k*1.59,2.37,0,.14,1.25,3.12])
 for(const s of [-1,1])coaches.push([ink,x+s*6,.4,0,2.72,.76,2.89],[steel,x+s*5.5,1.99,0,1.52,2.55,3.16],[glass,x+s*5.5,2.36,0,1.16,1,3.21])
 }
 for(const s of [-1,1]){
 for(const k of [-1,1])coaches.push([ivory,s*28.39,1.24,k*.97,.16,.29,.48],[steel,s*28.32,2.46,k*1.34,.24,1.43,.16])
 coaches.push([ink,s*9.5,2,0,.42,2.51,2.7],[steel,s*28.32,2.46,0,.14,1.21,.085])
 }
 const train=vehicle('Harbour line',coaches)
 const dynamic=[carrier,train]
 if(!lite){
 const second=carrier.clone()
 scene.add(second)
 dynamic.push(second)
 }
 function update(t){
 carrier.position.set(472,6.50,-811+295*Math.sin(t*.032))
 train.position.set(597*Math.sin(t*.035),3.78,-1537)
 if(dynamic[2])dynamic[2].position.set(485,6.50,-811-295*Math.sin(t*.032))
 }
 update(0)
 return {dynamic,update}
}
