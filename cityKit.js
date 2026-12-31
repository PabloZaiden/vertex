import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// Rigid assemblies share geometry across blocks. Filter before uploading
// instance transforms so a collapsed tower never leaves its trim floating.
export function cityKit(scene,buildings,cam){
 const iron=0x283139,zinc=0x808990,coal=0x151d24,copper=0x916243,stone=0x908877
 let parts=[]
 function add(g,x,y,z,color,angle=0){
 const mesh=g.index?g.toNonIndexed():g
 mesh.deleteAttribute('uv');mesh.rotateZ(angle);mesh.translate(x,y,z)
 const tint=new T.Color(color),attr=mesh.getAttribute('position')
 const data=new Float32Array(attr.count*3)
 for(let i=0;i<data.length;i+=3)tint.toArray(data,i)
 mesh.setAttribute('color',new T.BufferAttribute(data,3));parts.push(mesh)
 }
 function box(x,y,z,w,h,d,c,a){add(new T.BoxGeometry(w,h,d),x,y,z,c,a)}
 function drum(x,y,z,r,h,c,t=r){add(new T.CylinderGeometry(t,r,h,16),x,y,z,c)}
 const entries=[]
 const paint=new T.MeshStandardMaterial({vertexColors:true,metalness:.26,roughness:.54})
 function register(range,capacity){
 const mesh=new T.InstancedMesh(mergeGeometries(parts),paint,capacity)
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 parts=[];mesh.frustumCulled=false;mesh.count=0;scene.add(mesh)
 const candidates=[]
 entries.push({mesh,range,candidates,capacity,nearby:[]})
 return (owner,x,y,z,angle=0)=>candidates.push({owner,x,y,z,dist:0,m:new T.Matrix4().makeRotationY(angle).setPosition(x,y,z)})
 }
 // Riveted rooftop cisterns.
 for(const s of [-1,1]){
 for(const t of [-1,1])box(s*1.51,1.74,t*1.51,.22,3.5,.22,iron)
 for(const q of [-1,1])box(0,1.77,s*1.51,.101,4.53,.11,zinc,q*.736)
 }
 box(0,3.51,0,4.7,.22,4.7,iron)
 drum(0,5.87,0,2.22,4.62,copper)
 for(let i=0;i<8;i++)drum(0,3.75+i*.608,0,2.246,.066,coal)
 drum(0,8.86,0,2.54,1.48,0x515257,.14)
 drum(0,9.7,0,.19,.52,zinc)
 for(const s of [-1,1])box(s*.4,4.32,2.32,.069,8.46,.062,iron)
 for(let i=0;i<19;i++)box(0,.38+i*.43,2.32,.86,.063,.06,zinc)
 const tank=register(276,44)
 // Mechanical plant with twin condenser vents and a return duct.
 box(0,.84,0,5,1.65,2.4,zinc)
 box(0,.2,0,5.18,.29,2.54,iron)
 for(const x of [-1.24,1.24]){
 drum(x,1.73,0,.98,.18,coal)
 for(let i=0;i<9;i++)box(x-.8+i*.2,1.84,0,.048,.055,1.68,zinc)
 }
 for(let i=0;i<6;i++)box(0,.49+i*.18,1.21,4.64,.11,.041,iron)
 box(3.41,.62,0,1.94,.94,1.09,iron)
 box(4.1,.59,1.55,.88,.92,4.17,zinc)
 const vent=register(134,55)
 // Exterior stair and open ironwork.
 box(0,0,.92,5.8,.13,1.77,coal)
 for(let i=-8;i<=8;i++)box(i*.348,.61,1.72,.038,1.2,.045,iron)
 box(0,1.23,1.72,5.93,.081,.082,iron)
 for(const s of [-1,1]){
 box(s*2.86,.6,1.01,.054,1.23,.054,iron)
 box(s*2.86,1.23,.89,.059,.08,1.77,iron)
 box(0,1.73,.87+s*.39,.12,5.35,.089,coal,-.85)
 }
 for(let i=0;i<12;i++)box(-1.86+i*.32,.14+i*.29,.87,.36,.064,.94,iron)
 const escape=register(95,65)
 // Recessed sidewalk stalls, striped canvas, street furniture and planters.
 box(0,2.71,1,5.7,.14,2.03,0x28463d)
 box(0,2.5,1.98,5.78,.46,.085,0x234237)
 for(let i=0;i<15;i++)box(-2.78+i*.395,2.51,2.032,.088,.42,.031,0xb8af9e)
 for(const s of [-1,1]){
 box(s*2.79,1.38,1.87,.069,2.73,.071,iron)
 box(s*1.42,.38,1.78,2.17,.67,.62,stone)
 for(let i=0;i<6;i++)add(new T.IcosahedronGeometry(.354+(i%2)*.069,0),s*1.42-.87+i*.343,.89,1.79,i%2?0x2a4625:0x3c5427)
 }
 const stall=register(87,30)
 drum(0,.51,0,.24,1.04,0x992014)
 drum(0,1.07,0,.283,.19,0xbe4927,.082)
 drum(0,.09,0,.301,.17,iron)
 for(const s of [-1,1])box(s*.258,.67,0,.2,.19,.23,0xca7833)
 box(1.31,.58,.12,.48,1.17,.47,iron)
 box(1.31,1.21,.12,.54,.12,.51,coal)
 const hydrant=register(79,35)
 // The avenues terminate at a continuous fenced promenade. Reuse one
 // 44 m module per block and leave the waterside open at ferry berths.
 for(let i=0;i<11;i++){
 box(-20+i*4,.43,0,.107,1.24,.107,iron)
 box(-20+i*4,.27,-2.52,.31,.69,.31,coal)
 }
 for(let h of [.42,.96])box(0,h,0,44,.086,.078,zinc)
 box(0,-.13,0,44,.58,1.13,stone)
 box(0,.079,-2.33,44,.074,3.84,0xa5a198)
 for(const x of [-10,10]){
 drum(x,2.42,-.81,.072,4.74,coal)
 box(x,4.87,-1.31,.082,.089,1.12,iron)
 box(x,4.78,-1.87,.37,.15,.62,0xffedb3)
 box(x,.57,-6.44,8,.97,2.27,0x6e7171)
 for(let j=0;j<8;j++)add(new T.IcosahedronGeometry(.82,1),x-3.5+j,1.2,-6.44,j%2?0x49562a:0x354226)
 drum(x,2.41,-6.4,.17,4.8,0x483222)
 for(let j=0;j<7;j++)add(new T.IcosahedronGeometry(1.32,1),x+Math.cos(j*2.4)*.98,4.7+Math.sin(j*3.58),-6.4+Math.sin(j*2.4),j%2?0x495628:0x354422)
 }
 const walk=register(310,56)
 for(const side of [-1,1]){
 for(let j=-14;j<=14;j++)walk(null,side*417.4,0,44*j,side*Math.PI/2)
 for(let j=-9;j<=9;j++)walk(null,44*j,0,side*637.4,side>0?0:Math.PI)
 }
 box(0,.32,0,12,1.27,40,0x5c554b)
 for(const s of [-1,1]){
 box(s*5.98,.86,0,.37,.42,40,zinc)
 for(let k=-4;k<=4;k++)drum(s*6.08,.52,k*4.63,.38,2.75,coal)
 box(s*3.84,2.33,1,.28,2.69,11.72,0x766654)
 box(s*4.08,3.49,1,.63,.27,12.36,iron)
 }
 box(0,3.88,1,9.04,.69,12.73,0x685e53)
 for(let j=-2;j<=2;j++)box(0,4.26,1+2.43*j,7.4,.16,1.93,0x2f4554)
 const pier=register(367,18)
 for(const s of [-1,1]){
 for(let j=-3;j<=3;j++)pier(null,s*437.9,.02,j*158+12,s*Math.PI/2)
 for(let j=-2;j<=2;j++)pier(null,j*169,.02,s*657.9,s>0?0:Math.PI)
 }
 // Projecting bays share the destruction transform of their facade.
 // Dark reveals and the bronze lip read from the street and from above.
 box(0,0,.83,7.9,.24,1.81,stone)
 box(0,-.17,.74,7.52,.13,1.64,coal)
 box(0,.08,1.72,8,.11,.12,copper)
 for(const x of [-3.8,0,3.8]){
 box(x,.64,1.59,.09,1.15,.09,iron)
 box(x,-.43,.46,.15,.55,.87,iron)
 }
 for(const h of [.34,.77,1.19])box(0,h,1.59,7.68,.055,.065,h>1?zinc:iron)
 for(const side of [-1,1]){
 box(side*3.8,1.19,.8,.085,.074,1.61,zinc)
 box(side*3.72,1.69,.25,.27,3.38,.64,stone)
 for(let j=0;j<5;j++)box(side*3.72,1.24+j*.37,.61,.35,.072,.75,copper)
 }
 box(-1.93,.34,1.16,3.12,.47,.52,iron)
 for(let j=0;j<9;j++)add(new T.IcosahedronGeometry(.23+.074*(j%3)),j*.33-3.26,.65,1.16,j%3?0x496437:0x839249)
 const balcony=register(173,144)
 // Street-level recessed entry, glazed awning, projecting amber sign.
 for(const side of [-1,1]){
 box(side*2.1,1.79,.32,.39,3.62,.68,iron)
 box(side*2.1,.41,.39,.52,.81,.76,stone)
 box(side*.92,1.52,.17,1.74,3.03,.21,0x142636)
 box(side*.12,1.42,.33,.061,.78,.083,copper)
 box(side*1.96,2.48,.69,.14,1.46,.09,0xffbe74)
 }
 box(0,3.52,1.06,5.57,.17,2.24,coal)
 box(0,3.47,2.19,5.57,.085,.04,0xffbe74)
 for(let j=-3;j<=3;j++)box(j*.81,3.39,1.08,.061,.11,2.16,copper)
 box(2.36,4.46,.91,.25,1.99,1.47,iron)
 for(let j=0;j<3;j++)box(2.36,3.94+j*.47,1.67,.19,.32,.04,0xf2ab52)
 const lobby=register(128,70)
 for(const [i,b] of buildings.entries()){
 const {x,z,w,d,h}=b.parts[0]
 if(!b.landmark){
 if(i%4===1) tank(b,x-5,h+.29,z+4)
 vent(b,x+3,h+.28,z+5,Math.PI)
 }
 for(let j=0;j<4;j++){
 const a=Math.PI*j/2,dx=Math.sin(a),dz=Math.cos(a)
 const depth=(j%2?w:d)/2
 if((i+j)%2===0)lobby(b,x+dx*depth,.21,z+dz*depth,a)
 if(!b.landmark&&(i+j)%3===1){
 const offset=i%2?4.6:-4.6
 for(let level=6.93;level<h-4;level+=3.47)
 balcony(b,x+dx*depth+dz*offset,level,z+dz*depth-dx*offset,a)
 }
 if((i+j)%3===0){
 for(let level=0;level<Math.min(5,Math.floor((h-5)/3.47));level++){
 escape(b,x+dx*depth,4.88+level*3.47,z+dz*depth,a)
 }
 }
 if((i+j)%2===1)stall(b,x+dx*depth+dz*7,.2,z+dz*depth-dx*7,a)
 }
 hydrant(null,x+16.41,.23,z-12.7,-Math.PI/2)
 }
 const closest=(a,b)=>a.dist-b.dist
 const frustum=new T.Frustum(),vp=new T.Matrix4(),sphere=new T.Sphere(new T.Vector3(),23)
 return ()=>{
 frustum.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
 for(const {mesh,candidates,range,capacity,nearby} of entries){
 nearby.length=0
 for(const item of candidates){
 const {owner,x,y,z}=item
 if(owner?.falling||Math.abs(x-cam.position.x)>range||Math.abs(z-cam.position.z)>range)continue
 sphere.center.set(x,y,z)
 item.dist=sphere.center.distanceToSquared(cam.position)
 if(item.dist<=range*range&&frustum.intersectsSphere(sphere))nearby.push(item)
 }
 if(nearby.length>capacity)nearby.sort(closest)
 mesh.count=Math.min(nearby.length,capacity)
 for(let i=0;i<mesh.count;i++)mesh.setMatrixAt(i,nearby[i].m)
 if(mesh.count)mesh.instanceMatrix.needsUpdate=true
 }
 }
}
