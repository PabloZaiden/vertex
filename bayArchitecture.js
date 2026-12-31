import {transit} from './bayTransit.js'
import {foliage} from './bayGrove.js'
import {cargoKit} from './bayCargo.js'
import * as T from 'three'
const V=T.Vector3
export function waterfront(scene,kit,rand,finishes,detail){
 const batches=new Map()
 const solid=[],ships=[]
 let owner=null
 function structure(kind,x,z,w,d,h,base,max){
 const o={kind,x,z,w,d,h,base,top:h,max,life:max,parts:[]}
 solid.push(o)
 return o
 }
 function bind(o,mesh,i){
 if(!o)return
 const m=new T.Matrix4()
 mesh.getMatrixAt(i,m)
 o.parts.push({mesh,i,m})
 }
 const spans=Array.from({length:58},(_,i)=>structure('Span',(i-28.5)*24,0,24,31,54,44,14))
 const towers=[structure('Spire',-293,-922,65,62,430,17,90),structure('Spire',-90,-922,65,62,360,17,80)]
 const piers=[-300,300].map(x=>structure('Pier',x,0,16,53,171,0,56))
 const buildings=[]
 const silver=0xb4b7b4,steel=0x394751,red=0xaf3621,ink=0x202d34,white=0xdad7ca
 const unit=new T.BoxGeometry(),rod=new T.CylinderGeometry(.5,.5,1,9)
 const axis=new V(0,1,0),q=new T.Quaternion(),v=new V()
 function add(geo,c,m,lit=false){
 const key=lit?'lit':geo
 if(!batches.has(key))batches.set(key,{geo,lit,items:[]})
 batches.get(key).items.push([c,m,0,owner])
 }
 function box(c,x,y,z,w,h,d,lit=false){add(unit,c,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z),lit)}
 function beam(c,a,b,w){
 const p=new V(...a),len=v.fromArray(b).sub(p).length()
 q.setFromUnitVectors(axis,v.normalize())
 add(rod,c,new T.Matrix4().compose(p.addScaledVector(v,len/2),q,new V(w,len,w)))
 }
 const pane=finishes.glass
 const assigned=new Map()
 function surface(material){
 const geo=unit.clone()
 assigned.set(geo,material)
 return (x,y,z,w,h,d,color=0xffffff)=>add(geo,color,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z))
 }
 const street=surface(finishes.road)
 const service=surface(finishes.service),stone=surface(finishes.concrete),pave=surface(finishes.paving)
 function repeat(name,transforms){
 const model=kit.getObjectByName(name)
 model.traverse(o=>{
 if(!o.isMesh)return
 const mat=o.material
 if(mat.name==='Lamp'){mat.emissive.set(0xffa152);mat.emissiveIntensity=2.6}
 if(mat.name!=='Lamp'&&mat.name!=='Glass'){
 finishes.finish(mat,mat.name==='Road'?'road':mat.name==='Concrete'?'concrete':'metal')
 }
 const group=new T.InstancedMesh(o.geometry,mat.name==='Glass'?pane:mat,transforms.length)
 transforms.forEach((m,i)=>{
 group.setMatrixAt(i,m)
 bind(name==='Span'?spans[i]:name==='Spire'?towers[i]:name==='Pier'?piers[i]:null,group,i)
 })
 group.castShadow=group.receiveShadow=true;scene.add(group)
 })
 }
 repeat('Span',Array.from({length:58},(_,i)=>new T.Matrix4().makeTranslation((i-28.5)*24,0,0)))
 repeat('Pier',[-300,300].map(x=>new T.Matrix4().makeTranslation(x,0,0)))
 // Maintenance galleries are attached to each destructible pier.
 for(const pier of piers){
 owner=pier
 const x=pier.x
 for(const sign of [-1,1]){
 for(const [y,r,w] of [[15,23,17],[55,21.67,15],[164,15.55,12]]){
 const z=sign*r
 box(steel,x,y,z,w,.48,12)
 for(const side of [-1,1]){
 const outer=z+5.85*side
 for(const dh of [.91,1.57])beam(0xf5a32e,[x-w/2,y+dh,outer],[x+w/2,y+dh,outer],.13)
 for(let j=-3;j<=3;j++)box(silver,x+j*w/6,y+.93,outer,.11,1.48,.11)
 box(red,x+side*w*.5,y+1.57,z,.14,.14,11.6)
 box(0xffbc67,x+side*w*.46,y+1.77,outer,.53,.42,.55,true)
 beam(ink,[x+side*w*.41,y-2.7,z],[x+side*w*.41,y-.18,outer],.4)
 }
 }
 // Seaward service ladder and vertical power trunk.
 for(const side of [-1,1]){
 const a=x+side*1.04
 beam(steel,[a,16,sign*28.4],[a,41,sign*27.72],.16)
 box(0xf29838,x+side*4.7,12.7,sign*28.5,.41,4.4,.43)
 }
 for(let j=0;j<45;j++)box(silver,x,16+j*.55,sign*(28.4-.015*j),2.15,.105,.15)
 }
 }
 owner=null
 for(const sign of [-1,1]){
 const y=x=>Math.abs(x)<=300?64+106*(x/300)**2:64+106*((684-Math.abs(x))/384)**2
 for(let x=-684;x<684;x+=6){
 owner=spans[Math.floor((x+696)/24)]
 const z=sign*16
 beam(red,[x,y(x),z],[x+6,y(x+6),z],.94)
 if(!globalThis.vertexBayDevice.lowMemory){
 const dy=(y(x+6)-y(x))/6
 for(const offset of [.65,1.14]){
 beam(0x782a20,[x+offset,y(x)+dy*offset,z],[x+offset+.23,y(x)+dy*(offset+.23),z],1.16)
 }
 if(!(x%12)){
 for(const h of [54,55.4,y(x)-1.4])beam(steel,[x,h,z],[x,h+.46,z],.92)
 }
 }
 if(!(x%12)){
 beam(steel,[x,53,z],[x,y(x),z],.64)
 box(red,x,y(x),z,1.22,1.32,1.22)
 if(x%24===0){
 box(steel,x,48.8,z,.94,1.35,1.3)
 box(0xffaa49,x,48.65,z+sign*.71,.78,.43,.21,true)
 box(0xffcf7b,x,46.4,z-sign*4,2.7,.16,.59,true)
 }
 if(!(x%24))box(0xffce80,x,y(x)+.88,z,.96,.5,.96,true)
 }
 }
 }
 owner=null
 const towerSites=[[-293,1],[-90,.83]]
 repeat('Spire',towerSites.map(([x,s])=>new T.Matrix4().makeScale(1,s,1).setPosition(x,17,-922)))

 // Curved sky garden with a glazed deck and two branching buttresses.
 const {geo:canopy,material:leaves}=foliage()
 assigned.set(canopy,leaves)
 const shrub=new T.Object3D()
 function grove(x,y,z,r){
 beam(0x493930,[x,y,z],[x,y+r*1.55,z],r*.15)
 for(let i=0;i<6;i++){
 shrub.position.set(x+(rand()-.5)*r*1.72,y+r*(1+rand()*1.36),z+(rand()-.5)*r*1.6)
 const spread=.84+.22*Math.sin(x*1.73+z*.79)
 shrub.scale.set(r*spread,r*(.49+rand()*.71)*(1.78-spread),r*spread)
 shrub.rotation.set(rand()*2,rand()*5,rand()*2)
 shrub.updateMatrix()
 beam(0x564333,[x,y+r,z],shrub.position.toArray(),r*.074)
 add(canopy,[0x9cbc94,0xc8dab8,0x749574,0xe2d59d][Math.floor(rand()*4)],shrub.matrix.clone())
 }
 }
 for(const [x,s] of towerSites){
 owner=towers.find(o=>o.x===x)
 for(let i=0;i<=12;i+=3){
 const radius=99-i*4.5
 // Follow the exact 32-sided planter profile exported by Blender.
 const rim=radius+2.81,base=17+s*(9*i+4)
 const point=(j,h,r=rim)=>{
 const a=j*Math.PI/16
 return [x+r*Math.cos(a),base+h,-922+r*.81*Math.sin(a)]
 }
 for(let n=0;n<32;n++){
 const a=point(n,0),b=point(n+1,0)
 for(const h of [.58,1.1])beam(0xb9aa94,point(n,h),point(n+1,h),.089)
 beam(0xbfb9a6,point(n,.06),point(n+1,.06),.24)
 beam(0x6f6b61,point(n,-.77),point(n+1,-.77),.23)
 for(let j=0;j<6;j++){
 const px=T.MathUtils.lerp(a[0],b[0],j/6),pz=T.MathUtils.lerp(a[2],b[2],j/6)
 box(steel,px,base+.56,pz,.078,1.14,.078)
 if(j===0)box(0xffd99d,px,base+1.18,pz,.24,.131,.24,true)
 if(j%2===0)box(0xffcb77,px,base-.38,pz,1.58,.39,1.58,true)
 for(let k=0;k<3;k++){
 const t=(j+k/3)/6
 const size=.38+.24*Math.sin(n*53+j*32+k*9)
 const bx=T.MathUtils.lerp(a[0],b[0],t),bz=T.MathUtils.lerp(a[2],b[2],t)
 add(canopy,k===2?0x9fbd6a:0x647b38,new T.Matrix4().makeRotationY(j*7+k).scale(new V(.84,size+.22,.82)).setPosition(T.MathUtils.lerp(bx,x,1/rim),base+size*.48,T.MathUtils.lerp(bz,-922,1/rim)))
 }
 }
 }
 for(let j=0;j<radius*1.1;j++){
 const a=j*2.4
 grove(x+radius*Math.cos(a),17+s*(9*i+3),-922+radius*.81*Math.sin(a),.86+rand()*2.54)
 }
 }
 for(const side of [-1,1])for(let k=0;k<4;k++){
 const a=side*(.3+.17*k)
 for(let h=117;h<409;h+=4){
 const coord=n=>{
 const t=(n-117)/296,r=40.4-17*t-18*Math.max(0,(t-.78)/.22)**2
 return [x+14*t*t+Math.sign(a)*r*Math.cos(a),17+s*n,-922+r*.81*Math.sin(Math.abs(a))]
 }
 beam(k===3?0xcead76:0xada594,coord(h),coord(h+4),k===3?.75:.27)
 }
 }
 }
 owner=structure("Skybridge",-191.5,-922,203,29,282,220,25)
 const path=t=>273-39*t-13*Math.sin(Math.PI*t)
 for(let j=0;j<54;j++){
 const t=j/54,x=-293+t*203,y=path(t),next=path(t+1/54)
 const pitch=Math.atan2(next-y,203/54)
 const slab=(c,h,thick,width)=>add(unit,c,new T.Matrix4().makeRotationZ(pitch).scale(new V(4.05,thick,width)).setPosition(x+1.88,(y+next)/2+h,-922))
 slab(white,0,3.2,29)
 slab(0x284454,5,7,25)
 slab(white,9,1,28)
 slab(0x325d39,10,1.2,26)
 for(const side of [-1,1]){
 const z=-922+side*12.7
 beam(0xb29765,[x,y+1,z],[x+3.76,next+9,z],.47)
 beam(0xe7c497,[x,y+8,z],[x+3.76,next+8,z],.35)
 if(j%2===0)grove(x,y+10,z-side*3,1.7+rand()*1.8)
 if(j<14||j>39){
 const depth=n=>32*Math.pow(1-Math.min(1,Math.min(n,54-n)/14),2)
 beam(white,[x,y-depth(j),z],[x+3.76,next-depth(j+1),z],4.1)
 }
 }
 }
 owner=null
 for(let i=0;i<1100;i++){
 const a=rand()*Math.PI*2,r=309+rand()*37
 grove(-285+r*Math.cos(a),15,-994+r*.98*Math.sin(a),1.6+rand()*3.9)
 }
 // Island promenades and gardens between the terraces.
 for(let j=-6;j<=6;j++){
 const length=2*Math.sqrt(311**2-(j*46+23)**2)
 for(const side of [-1,1]){
 const x=-285+j*46+23
 const z=-994+j*46+23
 if(side>0)street(x,17.03,-994,6,.1,length)
 else street(-285,17.04,z,length,.1,6)
 for(let i=-length/2;i<length/2;i+=12){
 if(side>0)box(white,x,17.11,-994+i,.13,.03,4)
 else box(white,-285+i,17.11,z,4,.03,.13)
 }
 }
 }
 // Crossings, curb cuts and pedestrian signal poles.
 for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
 const x=i*46-262,z=j*46-971
 if(Math.hypot(x+285,z+994)>284||Math.abs(z+922)<110&&x>-455)continue
 for(const s of [-1,1]){
 for(let k=-3;k<=3;k++){
 box(white,x+k*.76,17.14,z+s*5,.41,.025,2)
 box(white,x+s*5,17.14,z+k*.76,2,.025,.41)
 }
 beam(steel,[x+s*4,17,z+s*4],[x+s*4,20.1,z+s*4],.15)
 box(ink,x+s*4,19.72,z+s*4,.34,.83,.42)
 box(0xe8b351,x+s*4,19.91,z+s*4.22,.18,.16,.045,true)
 }
 }
 const glassTowers=[]
 const glazing=surface(pane)
 function building(x,y,z,w,d,h){
 const ground=y>0?17.1:3.5
 const roof=Math.ceil((y+h)/3.8)*3.8
 const edge=rand()>.76?0xc3bcae:rand()>.4?0x505962:0x272f35
 const bronze=rand()>.58?0xb19463:0x878d90
 const hw=w/2,hd=d/2
 owner=structure('Tower',x,z,w,d,roof+.2,ground,Math.round(8+(roof-ground)*.15))
 buildings.push(owner)
 glassTowers.push(new T.Matrix4().makeScale(w,roof-ground,d).setPosition(x,(ground+roof)/2,z))
 // Floor slabs, upright mullions and recessed service floors.
 for(let floor=Math.ceil(ground/3.8);floor<roof/3.8-.1;floor++){
 const band=floor%5===0
 box(edge,x,floor*3.8,z,w+(band?.98:.23),band?.52:.14,d+(band?.98:.23))
 if(band)box(bronze,x,floor*3.8-.27,z,w+.84,.055,d+.84)
 }
 for(const sign of [-1,1]){
 const fx=x+sign*hw,fz=z+sign*hd
 for(let i=Math.ceil((x-hw)/3.2);i*3.2<x+hw;i++)
 box(i%3?edge:bronze,i*3.2,(ground+roof)/2,fz,.105,roof-ground,i%3?.3:.68)
 for(let i=Math.ceil((z-hd)/3.2);i*3.2<z+hd;i++)
 box(i%3?edge:bronze,fx,(ground+roof)/2,i*3.2,i%3?.3:.68,roof-ground,.105)
 for(const s of [-1,1])box(edge,fx,(roof+ground)/2,z+s*hd,.65,roof-ground,.65)
 // Raised parapets, handrails and weathering caps.
 box(edge,fx,roof+.54,z,.24,1.06,d)
 box(edge,x,roof+.54,fz,w,1.06,.24)
 box(bronze,fx,roof+1.1,z,.34,.08,d)
 box(bronze,x,roof+1.1,fz,w,.08,.34)
 }
 stone(x,roof,z,w+.65,.4,d+.65,0x8d9191)
 const style=Math.floor(Math.abs(Math.sin(x*19.7+z*11.9))*3247)%4
 // Projecting corner bays, sun fins and screened plant floors.
 // Stay inside the owner batch so a tower takes its detailing down with it.
 if(!globalThis.vertexBayDevice.lowMemory){
 const side=x<0?1:-1,face=x+side*hw
 if(style===0||style===2){
 const offset=Math.sign(z%3)*d*.17
 const mid=z+offset,span=d*.35
 stone(face+side*.47,(roof+ground)/2,mid,1.04,roof-ground,span,0x817e74)
 for(let i=-3;i<=3;i++){
 const pz=mid+span*i/7
 box(bronze,face+side*1.19,(roof+ground)/2,pz,.51,roof-ground,.122)
 }
 for(let h=19*Math.ceil((ground+4)/19);h<roof;h+=19){
 box(edge,face+side*1.2,h,mid,.84,.35,span+.6)
 }
 }
 if(h>60){
 // Stagger the skyline with a two-storey setback and a framed lantern.
 if(h>100&&style!==1){
 const height=style===3?12:7
 const cx=x+w*.09,cz=z-d*.09
 service(cx,roof+height*.5,cz,w*.54,height,d*.48)
 for(const sign of [-1,1]){
 const front=cz+sign*d*.245
 glazing(cx,roof+height*.56,front,w*.49,height*.53,.38)
 for(let i=-3;i<=3;i++)box(bronze,cx+i*w*.08,roof+height*.52,front,.16,height,.64)
 box(0xffce89,cx,roof+height-.37,front,w*.51,.16,.6,true)
 }
 box(edge,cx,roof+height,cz,w*.59,.61,d*.54)
 }
 const crown=roof+Math.min(12,h*.062)
 const center=(roof+crown)/2
 for(const s of [-1,1]){
 const pz=z+s*d*.29
 for(let k=0;k<6;k++)box(edge,x,roof+(k+.5)*(crown-roof)/6,pz,w*.52,.26,.24)
 for(let k=-2;k<=2;k++)box(bronze,x+k*w*.126,center,pz,.15,crown-roof,.37)
 box(bronze,x,crown,pz,w*.53,.18,.46)
 }
 }
 }
 // Stagger recessed loggias along the two residential elevations.
 if(style===1||style===3){
 for(let level=Math.ceil((ground+5)/3.8);level*3.8<roof-3;level++){
 const y=level*3.8,s=style===1?1:-1,depth=z+s*(hd+1.1)
 const mid=x+(level%6<3?1:-1)*w*.19
 const width=w*.46
 stone(mid,y,depth,width,.24,2.32,0xb7b1a6)
 box(bronze,mid,y+1.23,depth+s*1.06,width,.083,.09)
 box(edge,mid,y+.55,depth+s*1.06,width,.86,.088)
 for(const a of [-1,1]){
 const tip=mid+a*(width*.5-.11)
 box(bronze,tip,y+1.22,depth,.08,.09,2.15)
 box(edge,tip,y+.61,depth+s*1.06,.12,1.23,.12)
 }
 if(!globalThis.vertexBayDevice.lowMemory&&level%3===1){
 const px=mid+width*.27,pz=depth+s*.65
 stone(px,y+.32,pz,2.3,.43,.54,0xafa295)
 for(let j=-1;j<=1;j++)add(canopy,0xb3cb84,new T.Matrix4().makeRotationY(level+j).scale(new V(.53,.62,.47)).setPosition(px+j*.67,y+.73,pz))
 }
 if(level%3)box(bronze,mid-width*.4,y+2,depth,.15,3.8,1.89)
 }
 }
 if(style===1){
 // Sheltered roof garden with trellises and planters.
 pave(x,roof+.24,z,w*.82,.12,d*.82,0xcbb494)
 for(const s of [-1,1]){
 stone(x+w*.31*s,roof+.67,z,2.5,.81,d*.74,0xb3ab9d)
 for(let j=-4;j<=4;j++){
 const px=x+w*.31*s,pz=z+d*.075*j
 beam(0x433329,[px,roof+1,pz],[px,roof+2,pz],.16)
 for(let a=0;a<4;a++)add(canopy,0xc0ce9c,new T.Matrix4().makeRotationY(j+a).scale(new V(1.3,1.35+.4*Math.sin(j),1.25)).setPosition(px+.6*Math.sin(a*4),roof+2.2+.6*Math.cos(a),pz))
 }
 for(const t of [-1,1])box(edge,x+s*2.92,roof+2,z+t*3,.22,3.5,.22)
 box(bronze,x+s*2.92,roof+3.65,z,.24,.25,6.4)
 }
 for(let i=-7;i<=7;i++)box(0x946c44,x,roof+3.83,z+i*.45,6.7,.24,.21)
 }else if(style===2){
 // Sloped photovoltaic rows on galvanized sleepers.
 for(let i=-2;i<=2;i++){
 const pz=z+i*3.25
 for(let j=-1;j<=1;j++)box(steel,x+j*w*.31,roof+.72,pz,.15,1.05,1.5)
 for(let j=-3;j<=3;j++){
 const m=new T.Matrix4().makeRotationX(.27).scale(new V(w*.107,.12,2.97)).setPosition(x+j*w*.11,roof+1.28,pz)
 add(unit,0x192f4a,m)
 box(silver,x+j*w*.11,roof+.91,pz+1.43,w*.109,.13,.09)
 }
 }
 service(x,roof+1.43,z-d*.397,w*.41,2.5,1.92)
 }else if(style===3){
 const width=w*.32
 for(const s of [-1,1]){
 const m=new T.Matrix4().makeRotationZ(-s*.34).scale(new V(width,.16,d*.73)).setPosition(x+s*width*.47,roof+width*.17+.51,z)
 add(unit,0x426275,m)
 for(let k=-4;k<=4;k++){
 const pz=z+k*d*.09
 beam(bronze,[x,roof+.73+width*.335,pz],[x+s*width*.95,roof+.68,pz],.17)
 }
 box(edge,x+s*width*.95,roof+.42,z,.33,.5,d*.74)
 }
 }else{
 const height=h>82?5.2:3.1
 service(x,roof+height*.5,z,w*.37,height,d*.39)
 box(edge,x,roof+height,z,w*.37+.5,.25,d*.39+.5)
 for(const s of [-1,1]){
 for(let i=-1;i<=1;i++){
 const px=x+s*w*.336,pz=z+d*i*.225
 service(px,roof+1.14,pz,2.73,1.85,3.4)
 beam(ink,[px,roof+2,pz],[px,roof+2.19,pz],2.4)
 for(let n=-4;n<=4;n++)box(steel,px+n*.21,roof+2.21,pz,.055,.08,1.82)
 }
 for(const off of [0,.39])beam(bronze,[x+s*w*.23,roof+.54,z-d*.33+off],[x+s*w*.23,roof+.54,z+d*.33+off],.29)
 }
 }
 if(h>85){
 beam(steel,[x,roof,z],[x,roof+17,z],.45)
 box(0xff5120,x,roof+17,z,.64,.8,.64,true)
 }
 // Pedestrian arcade on the seaward elevation.
 const front=z+hd
 pave(x,ground-.03,z,39.6,.25,39.6,0xc2b9a9)
 for(const s of [-1,1]){
 for(const a of [-1,1]){
 stone(x+s*(hw-.37),ground+2.33,z+a*(hd-.37),1.7,4.7,1.7,0xb1ada7)
 }
 box(edge,x+s*3.6,ground+1.99,front+1.8,.34,4,.34)
 box(bronze,x+s*3.6,ground+.35,front+1.8,.51,.62,.5)
 box(ink,x+s*1.36,ground+1.51,front+.41,.13,3.01,.15)
 glazing(x+s*.66,ground+1.52,front+.36,1.24,2.93,.08)
 box(bronze,x+s*.17,ground+1.42,front+.49,.05,.91,.06)
 stone(x+s*hw,ground+.39,z,1,.81,d*.78,0x8b857a)
 for(let k=0;k<4;k++)box(0x80523b,x+s*(hw+.13+k*.11),ground+.84,z,.093,.11,d*.79)
 }
 box(edge,x,ground+3.94,front+1.35,9.5,.49,3.56)
 box(0xffdda6,x,ground+3.68,front+2.77,8.87,.072,.11,true)
 box(bronze,x,ground+3.13,front+.41,3.16,.24,.2)
 for(const side of [-1,1]){
 const tx=x+side*17.4,tz=z-15
 beam(steel,[tx,ground,tz],[tx,ground+5.8,tz],.15)
 box(steel,tx,ground+5.83,tz,1.7,.12,.32)
 box(0xffe2ac,tx,ground+5.74,tz,1.55,.054,.28,true)
 stone(x+side*16,ground+.41,z+16,4.5,.69,1.82,0xa9a49a)
 for(let k=-1;k<=1;k++)grove(x+side*16+k,ground+.61,z+16,.73)
 }
 }
 owner=null
 for(let i=-7;i<=7;i++)for(let j=-7;j<=7;j++){
 const x=i*46-285,z=-994+j*46
 if(Math.hypot(i*46,j*46)>310||Math.abs(z+922)<104&&x>-442)continue
 if(rand()<.21){
 for(let k=0;k<17;k++)grove(x+rand()*34-17,17,z+rand()*34-17,1.2+rand()*3.3)
 continue
 }
 const h=18+rand()**2*(j>2?27:115)
 building(x,14,z,18+rand()*13,21+rand()*10,h)
 owner=null
 }
 for(let i=0;i<145;i++){
 const x=-648+i%29*46,z=-1555-Math.floor(i/29)*45
 const h=20+Math.pow(rand(),2.4)*(i<29?55:245)
 building(x,-4,z,18+rand()*15,21+rand()*11,h)
 owner=null
 }
 box(0x535154,0,0,-1662,1340,7,267)
 solid.push({x:0,z:-1662,w:1340,d:267,h:3.5})
 stone(0,3.53,-1537,1320,.17,4.48,0x625c55)
 for(let x=-640;x<640;x+=4){
 for(const s of [-1,1])box(steel,x,3.72,-1537+s*.75,4,.13,.12)
 for(let j=0;j<5;j++)box(0x51463a,x+j*.8,3.64,-1537,.21,.08,2.64)
 }
 // Waterfront catenary and quayside access barriers.
 for(let x=-632;x<632;x+=16){
 box(steel,x,4.71,-1530,16,.07,.073)
 box(steel,x,4.16,-1530,16,.07,.073)
 for(let j=0;j<8;j++)box(steel,x+j*2,4.09,-1530,.071,1.24,.073)
 box(steel,x,6.73,-1534,.18,6.48,.19)
 beam(steel,[x,8.12,-1534],[x,9.72,-1537],.115)
 box(steel,x,9.75,-1535.88,.12,.16,4)
 box(ink,x,9.43,-1537,16,.067,.068)
 box(0xb49460,x,9.54,-1537,.21,.4,.21)
 }
 const blocks=new T.InstancedMesh(unit,pane,glassTowers.length)
 glassTowers.forEach((m,i)=>{blocks.setMatrixAt(i,m);bind(buildings[i],blocks,i)})
 blocks.castShadow=blocks.receiveShadow=true;scene.add(blocks)
 // Container terminal, articulated gantries and quay.
 // Sheet pile sea wall, service road and twin crane rails.
 const wharf=new T.Mesh(new T.BoxGeometry(235,13,736),finishes.quay)
 wharf.position.set(561,0,-820);wharf.receiveShadow=true;scene.add(wharf)
 solid.push({x:561,z:-820,w:235,d:736,h:6.5})
 stone(443.4,2,-820,1.25,8.6,736,0xada79a)
 stone(561,2,-452,235,8.6,1.25,0xada79a)
 // Southern breakwater. Fenders, ladders and a continuous capped edge.
 for(let j=0;j<29;j++){
 const u=447+j*8
 box(steel,u,3,-451.2,1.35,7,.78)
 box(ink,u,5.92,-450.96,1.68,.76,1.38)
 box(0xe3a134,u,6.57,-452.43,4,.14,.82)
 box(ink,u+4,6.57,-452.43,4,.14,.82)
 box(silver,u+4,7.68,-452.71,8,.11,.11)
 for(let k=0;k<4;k++)box(steel,u+k*2,7.08,-452.71,.13,1.22,.13)
 if(j%4===1){
 for(const s of [-1,1])box(0xf6ae38,u+3+s*.52,3.82,-451.19,.13,7.8,.27)
 for(let i=0;i<17;i++)box(0xe59630,u+3,.42+i*.39,-451,1.12,.093,.15)
 }else if(j%2===0){
 for(let k=-2;k<=2;k++)box(0x171b20,u+k*.61,2.41,-450.06,.56,5.35,1.5)
 box(0xe4a547,u,7,-454,1.65,.98,1.47)
 }
 }
 // Glazed harbour master's office with a projecting observation floor.
 owner=structure('Tower',548,-470,26,18,32,6.5,10)
 stone(548,15,-470,19,17,13,0xaaa493)
 for(const y of [12,17,22,28]){
 const w=y===28?26:21,d=y===28?18:14
 glazing(548,y,-470,w,3.9,d)
 box(steel,548,y-2,-470,w+.9,.52,d+.86)
 for(const s of [-1,1]){
 for(let k=-5;k<=5;k++)box(white,548+k*w*.099,y,-470+s*d*.5,.18,4.21,.42)
 box(0xffbe78,548,y+1.81,-470+s*d*.5,w,.17,.43,true)
 }
 }
 stone(548,24.8,-470,19,3.4,13)
 box(white,548,30.31,-470,28,.83,20)
 beam(steel,[548,30,-470],[548,39,-470],.38)
 for(const y of [33,35,37])beam(white,[546,y,-470],[550,y,-470],.18)
 box(red,548,39,-470,.51,.62,.51,true)
 owner=null
 for(let j=0;j<89;j++){
 const z=-459-j*8.2
 box(steel,443,3,z,1.4,6,1.4)
 box(0x39322d,443,5,z,2,2,2)
 box(0xe3a134,444,6.54,z,1.12,.09,4.09)
 box(0x212228,444,6.54,z-4.1,1.12,.09,4.09)
 box(white,479,6.527,z,.19,.028,4)
 box(0xdfb158,504.7,6.53,z,.16,.04,8.18)
 for(const s of [-1,1]){
 box(steel,451+s*.28,6.515,z,.046,.034,8.2)
 beam(steel,[443,6,z+s*2],[443,6.84,z+s*2],.082)
 }
 box(ink,451,6.515,z,.53,.024,8.19)
 for(let i=0;i<40;i++)box(steel,451,6.539,z-4+i*.205,.52,.025,.063)
 if(j%4){
 for(const y of [7.08,7.58])beam(0xd6ac4b,[443.6,y,z-4.1],[443.6,y,z+4.1],.067)
 for(let k=-2;k<=2;k++)beam(steel,[443.6,6.49,z+k*2.05],[443.6,7.61,z+k*2.05],.088)
 }else{
 box(ink,441.6,2,z,2.5,5,4)
 for(let k=-2;k<=2;k++)box(0x191b1d,440.26,2,z+k*.72,.46,5.23,.56)
 box(0x46433d,446,6.59,z,1.45,.18,1.85)
 for(const a of [-1,1]){
 for(const b of [-1,1])beam(silver,[446+a*.57,6.66,z+b*.74],[446+a*.57,6.76,z+b*.74],.105)
 beam(0xbd8633,[446,6.66,z+a*.41],[446,7.31,z+a*.51],.49)
 beam(0xe6ac40,[446,7.28,z+a*.51],[446,7.42,z+a*.51],.72)
 }
 }
 }
 for(const x of [455,457,495,497,465,492,503,596])box(x===465||x===492?white:steel,x,6.56,-820,.24,.15,735)
 const palette=[0x82392d,0x1e4053,0xb07132,0xa5987d,0x454d50,0x4a635e,0x912c15]
 const cargo=[]
 function container(x,y,z){
 const color=palette[Math.floor(rand()*palette.length)]
 cargo.push([x,y,z,color,owner])
 }
 for(let i=0;i<6;i++){
 const z=-530-108*i
 owner=structure("Gantry",473,z,37,21,84,6.5,12)
 for(let n=0;n<12;n++)box(white,605,6.53,z-48+n*9,.13,.02,4.5)
 for(const s of [-1,1]){
 const b=z+s*9
 beam(red,[456,6,b],[464,56,b],2.4);beam(red,[496,6,b],[480,56,b],2.4)
 beam(red,[458,56,b],[484,56,b],4)
 beam(red,[466,56,b],[469,85,b],1.6)
 for(const x of [378,405,432,514])beam(steel,[469,85,b],[x,59,b],.25)
 for(let j=0;j<18;j++){
 const x=375+j*8
 beam(red,[x,56,b],[x+4,60,b],.44);beam(red,[x+4,60,b],[x+8,56,b],.44)
 box(steel,x,56,z,.5,.5,19)
 }
 box(red,447,56,b,144,1.2,1)
 box(red,447,60,b,144,.65,.86)
 box(white,447,61,b,144,.13,.13)
 for(const x of [456,496]){
 service(x,8.27,b,4.45,2.7,6)
 box(red,x,10.1,b,4.81,.57,6.5)
 box(red,x,12,b,3.8,3.5,4)
 for(const a of [-1,1]){
 box(0xeeae38,x,7.08,b+a*3.08,4.64,.74,.25)
 for(let n=-3;n<=3;n++)add(unit,ink,new T.Matrix4().makeRotationZ(.45).scale(new V(.26,.77,.28)).setPosition(x+n*.61,7.08,b+a*3.09))
 for(const u of [-1,1]){
 beam(ink,[x+u*.67,6.98,b+a*2],[x+u*1.36,6.98,b+a*2],1.19)
 beam(steel,[x+u*.58,6.98,b+a*2],[x+u*1.41,6.98,b+a*2],.48)
 }
 }
 beam(red,[x,12,b],[x,27,z],.84)
 }
 for(const y of [22,42,54]){
 box(red,474,y,b,35,1.15,1.2)
 box(steel,475,y+.7,b+s*.97,34,.19,1.64)
 box(0xc5943a,475,y+1.76,b+s*1.66,34,.068,.068)
 for(let n=0;n<=17;n++)box(steel,458+n*2,y+1.18,b+s*1.66,.078,1.1,.078)
 }
 for(const a of [-1,1])beam(0xdeae61,[454.3,6.53,b+a*.39],[462.3,56.3,b+a*.39],.085)
 for(let j=0;j<144;j++){
 const t=j/144
 beam(steel,[454.3+8*t,6.6+49.7*t,b-.39],[454.3+8*t,6.6+49.7*t,b+.39],.057)
 }
 for(let j=0;j<12;j++){
 const t=j/12
 box(red,455.13+8*t,7+49.7*t,b,1.85,.15,1.04)
 }
 }
 // Radial sheaves and control cables on the gantry head.
 for(const side of [-1,1]){
 const b=z+side*9
 for(const x of [378,405,432,514]){
 beam(ink,[x,59,b-.48],[x,59,b+.48],1.74)
 beam(steel,[x,59,b-.55],[x,59,b+.55],1.2)
 beam(0xefad48,[x,59,b-.61],[x,59,b+.61],.48)
 }
 for(let k=0;k<20;k++){
 const drop=i=>57.4-3.6*Math.sin(i*Math.PI/20)
 beam(ink,[481+k*1.8,drop(k),b+side],[482.8+k*1.8,drop(k+1),b+side],.16)
 }
 }
 const trolley=392+rand()*52,h=15+rand()*24
 box(steel,trolley,55,z,9,3,19)
 box(white,trolley,52,z,4,4,6)
 box(ink,trolley,52,z,4.3,2,6.2)
 for(const a of [-1,1])for(const b of [-1,1])beam(ink,[trolley+4*a,54,z+7*b],[trolley+2*a,h,z+5*b],.16)
 box(0xeea427,trolley,h,z,5,1.6,12)
 for(let k=-5;k<=5;k++)for(const s of [-1,1]){
 box(ink,trolley+s*2.51,h,z+k,.058,1.57,.43)
 box(steel,trolley+k*.33,h-.92,z+s*5,.17,.29,1.49)
 }
 for(const s of [-1,1]){
 box(white,trolley,49.84,z+s*2.57,3.8,.25,1.5)
 for(let k=-2;k<=2;k++)box(white,trolley+k*.9,52,z+s*3.14,.085,2.42,.13)
 }
 box(0xbeb7a6,505,61,z,14,7,19)
 box(steel,505,64,z,15,1,20)
 for(let k=-4;k<5;k++)box(ink,505+k*1.4,61,z,1,3,19.2)
 box(red,469,85,z,2,2,20)
 for(let l=0;l<7;l++)for(let k=0;k<17;k++){
 const n=Math.floor(rand()*5)
 if(n)owner=structure("Cargo",514+l*13,z-41+k*4.9,12.12,2.49,6.5+n*2.66,6.5,3)
 for(let j=0;j<n;j++)container(514+l*13,7.83+j*2.66,z-41+k*4.9)
 }
 // Back of terminal with sawtooth sheds and ventilation ducts.
 owner=structure("Depot",646,z,47,87,25,6.5,16)
 box(steel,646,15,z,46,17,87)
 for(let j=-4;j<=4;j++){
 box(0x7b8385,646,24,z+j*9,47,2,8.6)
 const bayZ=z+j*9
 stone(622.6,9.1,bayZ,1.1,5.4,8.97,0xafa394)
 box(ink,621.92,10.8,bayZ,.39,8.58,6.9)
 for(let rib=0;rib<26;rib++)box(0x61666b,621.7,6.76+rib*.309,bayZ,.24,.285,6.41)
 box(steel,621,15.32,bayZ,3.4,.34,8.71)
 glazing(622.73,18.94,bayZ,.91,3.82,8.45)
 service(621.78,8.27,bayZ+3.88,.68,2.9,1.14)
 for(const sign of [-1,1]){
 box(0xb68c42,621.54,10.61,bayZ+sign*3.36,.33,8.31,.18)
 beam(0xe3ac36,[620.57,6.5,bayZ+sign*3.2],[620.57,7.7,bayZ+sign*3.2],.23)
 box(0xe3ac36,614.9,6.54,bayZ+sign*3,11.6,.04,.11)
 }
 for(let rib=-4;rib<=4;rib++)box(steel,646,25.1,bayZ+rib*.9,47,.18,.12)
 box(0xffc07b,621,21,z+j*9,1,.4,4,true)
 box(0x525055,650,26,z+j*9,7,2,3)
 }
 owner=null
 for(const x of [499,600]){
 box(steel,x,25,z,1,38,1)
 box(ink,x,44,z,7,3,.9)
 box(0xffeab6,x,44,z,6,1.7,1,true)
 }
 }
 const stack=cargoKit(finishes,detail)
 for(let i=0;i<6;i++){
 const center=-530-i*108
 stack(scene,cargo.filter(row=>Math.abs(row[2]-center)<54),false,bind)
 }
 function mobile(list,parts,count){
 const rig=new T.Group()
 for(const [color,x,y,z,w,h,d] of parts){
 const m=new T.Mesh(unit,finishes.finish(new T.MeshStandardMaterial({color}),'hull'))
 m.position.set(x,y,z);m.scale.set(w,h,d);rig.add(m)
 }
 for(let i=0;i<count;i++){const obj=rig.clone();scene.add(obj);list.push(obj)}
 }
 // Tapered body panels, glazing, lamp clusters and separate wheel rims.
 function saloon(paint){
 const rig=new T.Group()
 function bodywork(rows,color,metalness){
 const xyz=[],indices=[]
 for(const [x,w,lo,hi] of rows){
 const n=xyz.length/3
 for(const [y,z] of [[lo,-w],[hi,-w*.88],[hi,w*.88],[lo,w]])xyz.push(x,y,z)
 if(n)for(let i=0;i<4;i++){
 const a=n+i,b=n+(i+1)%4
 indices.push(a-4,b-4,b,a-4,b,a)
 }
 }
 const end=xyz.length/3-4
 indices.push(0,2,1,0,3,2,end,end+1,end+2,end,end+2,end+3)
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geometry.setIndex(indices);geometry.computeVertexNormals()
 rig.add(new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.27,metalness,side:T.DoubleSide})))
 }
 bodywork([[-2.32,.81,.27,.79],[-1.98,.98,.19,.93],[.96,.98,.19,.77],[2.08,.95,.23,.67],[2.31,.78,.34,.49]],paint,.36)
 bodywork([[-1.92,.88,.78,.81],[-.87,.79,.81,1.41],[.34,.8,.76,1.42],[1.39,.89,.65,.77]],0x162535,.73)
 bodywork([[-1,.71,1.34,1.4],[.38,.71,1.4,1.46]],paint,.47)
 for(const s of [-1,1]){
 for(const x of [-1.53,1.54])for(const rim of [0,1]){
 const part=new T.Mesh(new T.CylinderGeometry(rim?.21:.345,rim?.21:.345,rim?.035:.28,22),new T.MeshStandardMaterial({color:rim?0x90949b:0x14161a}))
 part.rotation.x=Math.PI/2;part.position.set(x,.345,s*(rim?1:.86));rig.add(part)
 }
 for(const x of [-2.32,2.22]){
 const lamp=new T.Mesh(unit,new T.MeshBasicMaterial({color:x<0?0xff2310:0xc4edff}))
 lamp.scale.set(.08,.12,.47);lamp.position.set(x,x<0?.71:.57,s*.54);rig.add(lamp)
 }
 }
 rig.traverse(o=>{if(o.isMesh)o.receiveShadow=o.castShadow=true})
 return rig
 }
 // Each moving part is shared by all cars. Only the body and roof vary in color.
 const paints=[white,0x284157,0x721f14,ink,0x949797],fleetSize=36
 const carMatrix=new T.Matrix4(),partMatrix=new T.Matrix4()
 const traffic=saloon(white).children.map((part,index)=>{
 part.updateMatrix()
 const batch=new T.InstancedMesh(part.geometry,part.material,fleetSize)
 batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
 if(index===0||index===2){
 for(let i=0;i<fleetSize;i++)batch.setColorAt(i,new T.Color(paints[i%paints.length]))
 }
 batch.castShadow=batch.receiveShadow=true
 batch.boundingSphere=new T.Sphere(new V(0,55,0),604)
 ;scene.add(batch)
 return {batch,local:part.matrix}
 })
 mobile(ships,[[ink,0,1,6,23,8,92],[red,0,.3,6,23.3,2,92],[white,0,14,30,24,2,13],[ink,0,15.6,30,22,1.4,12],[white,0,16.6,30,24,.6,13],[red,6,15,44,4,9,6],[steel,6,20,44,4,2,6],[white,0,9,32,21,11,16],[steel,0,18,32,.8,16,.8]],3)
 const bow=new T.Shape()
 bow.moveTo(-11.5,40);bow.quadraticCurveTo(-10,55,0,61);bow.quadraticCurveTo(10,55,11.5,40);bow.closePath()
 const prow=new T.ExtrudeGeometry(bow,{depth:8,bevelEnabled:false}).rotateX(-Math.PI/2).translate(0,-3,0)
 // Deck walkways, ventilator cowls, bridge glazing, lifeboats and pipe runs.
 function shipyard(ship){
 const plates=[]
 function piece(c,x,y,z,w,h,d){
 plates.push([c,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z)])
 }
 for(const s of [-1,1]){
 for(const y of [5.52,6.06])piece(white,s*11.28,y,6,.066,.066,91)
 for(let n=0;n<47;n++)piece(white,s*11.28,5.53,n*1.97-39.9,.079,1.12,.079)
 for(let n=0;n<13;n++)piece(steel,s*11.51,3.88,n*7-39,.07,.32,1.17)
 for(let n=0;n<3;n++){
 const level=6.2+n*2.82
 piece(steel,s*10.54,level+1.14,32,.13,1.72,14)
 piece(white,s*10.82,level,32,.88,.19,15.9)
 for(let j=0;j<6;j++)piece(white,s*10.66,level+1.32,25+j*2.35,.29,2.62,.24)
 }
 piece(ink,s*8.32,6.14,45,4,1.04,9)
 piece(0xd64c18,s*8.32,7.37,45,2.98,1.75,7.52)
 piece(white,s*8.32,8.35,45,2.43,.31,5.52)
 for(const b of [-1,1]){
 piece(steel,s*8.32,6.9,45+b*3,3.54,3,.17)
 piece(0x965334,s*(10.28+b*.26),5.23,-8,.28,.32,59)
 }
 for(let i=0;i<14;i++){
 piece(white,i*1.55-10.06,15.54,30+s*6.06,.18,1.57,.19)
 piece(0x233342,i*1.45-9.48,10.8,32+s*8.04,.78,.86,.1)
 }
 for(let i=0;i<11;i++)piece(white,s*11.52,2.16+i*.19,-35,.065,.066,i%2?.47:.85)
 }
 ship.children[3].material=new T.MeshStandardMaterial({color:0x30516a,metalness:.5,roughness:.13})
 const radome=new T.SphereGeometry(.76,18,12)
 for(const s of [-1,1]){
 const antenna=new T.Mesh(radome,new T.MeshStandardMaterial({color:white}))
 antenna.position.set(s*7.64,18.58,31.5);ship.add(antenna)
 piece(steel,s*7.64,17.49,31.5,.84,1.36,.84)
 piece(white,s*4.5,18.72,31,.14,3.92,.14)
 piece(steel,s*4.5,20.66,31,3.18,.19,.32)
 for(const y of [17.43,17.91]){
 piece(white,0,y,30+6.22*s,23.62,.059,.064)
 piece(white,11.81*s,y,30,.06,.059,12.46)
 }
 for(let j=-8;j<=8;j++)piece(steel,1.47*j,17.34,30+6.22*s,.079,1.13,.082)
 for(let j=-4;j<=4;j++)piece(steel,11.81*s,17.34,30+j*1.52,.078,1.13,.082)
 if(s>0)for(const h of [9.1,12.3]){
 piece(white,0,h,23.41,21.5,.19,1.33)
 for(let j=-7;j<=7;j++)piece(steel,j*1.5,h+.53,22.79,.064,1.05,.071)
 for(const k of [.55,1.07])piece(white,0,h+k,22.79,21.25,.051,.064)
 }
 for(let i=0;i<5;i++)piece(0xa6a99c,s*10.14,9.1,23.91-i*.08,.16,7.64,.09)
 }
 for(let i=0;i<17;i++)piece(white,0,16.95+i*.35,31.46,.65,.072,.082)
 for(const u of [-1,1])piece(white,u*.35,19.84,31.46,.066,6.13,.067)
 piece(white,0,20.55,32,8.5,.27,.31)
 piece(steel,0,23.5,32,5,.27,.31)
 for(let n=-2;n<=2;n++)piece(steel,n*1.9,21.89,32,.083,2.6,.083)
 // Forecastle capstans, anchor pockets and bow rail following the hull.
 for(const side of [-1,1]){
 piece(steel,side*6,5.4,-36,1.65,.84,1.92)
 piece(ink,side*6,6,-36,1.26,.57,1.27)
 piece(ink,side*11.51,3,-37,.16,1.4,1.25)
 for(let k=0;k<10;k++){
 const a=k*Math.PI/20
 const x=side*11.4*Math.cos(a),z=-40-19*Math.sin(a)
 piece(white,x,5.55,z,.08,1.12,.08)
 const b=a+Math.PI/20,dx=side*11.4*Math.cos(b)-x,dz=-40-19*Math.sin(b)-z
 plates.push([white,new T.Matrix4().makeRotationY(Math.atan2(dx,dz)).scale(new V(.075,.075,Math.hypot(dx,dz))).setPosition(x+dx/2,6.08,z+dz/2)])
 }
 }
 const deck=new T.InstancedMesh(unit,finishes.hull,plates.length)
 plates.forEach(([color,m],i)=>{deck.setMatrixAt(i,m);deck.setColorAt(i,new T.Color(color))})
 deck.castShadow=deck.receiveShadow=true
 ship.add(deck)
 }
 for(const ship of ships){
 shipyard(ship)
 const freight=[]
 for(let row=0;row<5;row++)for(let lane=-3;lane<=3;lane++){
 const high=1+Math.floor(rand()*3)
 for(let j=0;j<high;j++)freight.push([lane*2.77,6.35+j*2.7,row*12.6-33,palette[Math.floor(rand()*palette.length)]])
 }
 stack(ship,freight,true)
 ship.rotation.y=Math.PI
 ship.add(new T.Mesh(prow,ship.children[0].material))
 }
 const slim=new T.CylinderGeometry(.5,.5,1,4,1,true)
 const simpleLeaves=new T.IcosahedronGeometry(.88,0)
 const green=new T.MeshStandardMaterial({color:0x98a35b,roughness:1})
 const cell=globalThis.vertexBayDevice?.lowMemory?280:160
 for(const {geo,lit,items:all} of batches.values()){
 const material=lit?new T.MeshBasicMaterial({color:new T.Color(1.94,1.73,1.48)}):assigned.get(geo)||finishes.metal
 const cells=new Map()
 for(const item of all){
 const m=item[1].elements,key=Math.floor(m[12]/cell)+','+Math.floor(m[14]/cell)
 if(!cells.has(key))cells.set(key,[])
 cells.get(key).push(item)
 }
 for(const items of cells.values()){
 // Sort once so a range change only adjusts instance count. Long rails
 // and cables retain a larger budget than bolts of the same thickness.
 for(const item of items){
 const e=item[1].elements
 const dims=[0,4,8].map(i=>Math.hypot(e[i],e[i+1],e[i+2])).sort((a,b)=>b-a)
 item[2]=Math.max(95,Math.min(dims[1]*1650,Math.sqrt(dims[0]*dims[1])*610))
 }
 items.sort((a,b)=>b[2]-a[2])
 const group=new T.InstancedMesh(geo,material,items.length)
 items.forEach(([c,m],i)=>{group.setMatrixAt(i,m);group.setColorAt(i,new T.Color(c));bind(items[i][3],group,i)})
 group.receiveShadow=true;group.castShadow=!lit;scene.add(group)
 const tiers=geo===rod?[[145,slim]]:geo===canopy?[[420,simpleLeaves,green]]:[]
 if(!lit)detail(group,tiers,Float32Array.from(items,item=>item[2]))
 }
 }
 const serviceTraffic=transit(scene,unit,finishes.hull,globalThis.vertexBayDevice.lowMemory)
 // Keep the soft water shadow in sync with the 24 m destructible spans.
 const deckMask=new T.DataTexture(new Uint8Array(spans.length).fill(255),spans.length,1,T.RedFormat)
 deckMask.minFilter=deckMask.magFilter=T.LinearFilter
 deckMask.needsUpdate=true
 const vessels=ships.map((ship,i)=>{
 const o=structure('Freighter',136+i*112,-1320+i*535,24,94,20,-4,20)
 o.ship=ship
 return o
 })
 return {solid,piers,vessels,deckMask,impact:new T.Vector4(0,0,4,0),dynamic:[...serviceTraffic.dynamic,...ships,...traffic.map(item=>item.batch)],update(t){
 serviceTraffic.update(t)
 const coverage=deckMask.image.data
 for(let i=0;i<spans.length;i++){
 const span=spans[i]
 const value=span.falling?Math.round(255*Math.max(0,1-span.elapsed/span.duration)):255
 if(value!==coverage[i]){
 coverage[i]=value
 deckMask.needsUpdate=true
 }
 }
 for(let i=0;i<fleetSize;i++){
 const s=i%2?1:-1
 const x=s*((Math.floor(i/6)*200+i%6*97+t*(15+i%3*3))%1200-600)
 if(spans[Math.floor((x+696)/24)].falling){carMatrix.makeScale(0,0,0).setPosition(0,-80,0)}
 else carMatrix.makeRotationY(s<0?Math.PI:0).setPosition(x,54,s*(2+i%3*4))
 for(const {batch,local} of traffic)batch.setMatrixAt(i,partMatrix.multiplyMatrices(carMatrix,local))
 }
 for(const {batch} of traffic)batch.instanceMatrix.needsUpdate=true
 vessels.forEach((o,i)=>{
 if(o.falling)return
 o.z=((i*535+t*4)%2200)-1320
 o.ship.position.set(o.x,Math.sin(t*.92+i)*.23,o.z)
 o.ship.rotation.set(.005*Math.sin(t*.78+i),Math.PI,.013*Math.sin(t*.59+i*3))
 })
 }}
}
