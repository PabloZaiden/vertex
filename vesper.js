import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Vesper's deck is the local XZ plane. Bake the fixed plating once and
// retain independent pivots only for hardware which moves or breaks away.
export function buildVesper(glow,foundry=false){
 const root=new T.Group(),nodes=[]
 const [charcoal,blue,edge,ceramic,amber,ice]=foundry?
 [0x211b24,0x813628,0xae8262,0x49363a,0xffc650,0xff6728]:
 [0x162134,0x3d526d,0x8394a5,0xd2d7d6,0xff8532,0x75eeff]
 const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.48,metalness:.48})
 const lamps=new T.MeshBasicMaterial({vertexColors:true})
 const batches=[[],[]]
 function paint(geo,color,x,y,z,lit=false){
 const g=geo.index?geo.toNonIndexed():geo
 g.translate(x,y,z)
 const rgb=new T.Color(color),attr=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3)
 for(let i=0;i<attr.count;i++)attr.setXYZ(i,rgb.r,rgb.g,rgb.b)
 g.setAttribute('color',attr);g.deleteAttribute('uv')
 batches[+lit].push(g)
 }
 function box(c,x,y,z,w,h,d,lit=false,turn=0){
 paint(new T.BoxGeometry(w,h,d).rotateY(turn),c,x,y,z,lit)
 }
 function cylinder(c,x,y,z,r,h,lit=false,along=false){
 const g=new T.CylinderGeometry(r*.91,r,h,20)
 if(along)g.rotateX(Math.PI/2)
 paint(g,c,x,y,z,lit)
 }
 function slab(c,x,y,z,w,h,d,bevel){
 const a=w/2,b=d/2,k=bevel
 const outline=new T.Shape([[-a+k,-b],[a-k,-b],[a,-b+k],[a,b-k],[a-k,b],[-a+k,b],[-a,b-k],[-a,-b+k]].map(([u,v])=>new T.Vector2(u,v)))
 const g=new T.ExtrudeGeometry(outline,{depth:h,bevelSize:.13,bevelThickness:.14,bevelSegments:1})
 paint(g.rotateX(-Math.PI/2),c,x,y-h,z)
 }
 function flush(parent){
 batches.forEach((batch,i)=>{
 if(!batch.length)return
 const merged=mergeGeometries(batch)
 parent.add(new T.Mesh(merged,i?lamps:metal))
 batch.length=0
 })
 }
 slab(charcoal,0,-3,0,35,11,117,8)
 slab(blue,0,-8,-5,26,11,103,10)
 slab(edge,0,-.5,0,32,3,112,5)
 slab(charcoal,0,-.14,0,30,.6,110,4)
 for(let i=-6;i<=6;i++){
 const z=i*8
 box(0x334252,0,-.02,z,21,.06,7.84)
 for(const s of [-1,1]){
 box(ceramic,s*9,.04,z,.19,.05,7.7)
 box(ice,s*10,.06,z,.24,.06,1.6,true)
 box(edge,s*12.7,.05,z,3,.14,7.58)
 for(let j=0;j<6;j++)box(charcoal,s*12.7,.13,z+j*.67-1.7,2.2,.07,.33)
 }
 box(amber,0,.04,z,.23,.06,3.4)
 }
 for(const s of [-1,1]){
 for(const z of [-34,0,34]){
 slab(blue,s*19,-2,z,23,6,17,3)
 slab(ceramic,s*20,-1.7,z,17,.42,10,2)
 }
 slab(charcoal,s*24,-.4,1,13,12,95,5)
 for(let i=0;i<9;i++){
 const z=i*10-39
 slab(i%3?blue:edge,s*24,.12,z,12,1.36,9.5,1.3)
 box(amber,s*28,.32,z,.55,.11,8.9)
 box(edge,s*30.2,-5,z,1.4,6.6,7.7)
 for(let j=0;j<4;j++)box(ice,s*30.95,-4,z+1.6*j-2.4,.12,.44,1,true)
 }
 for(let i=0;i<20;i++){
 box(0x182637,s*17,-5,-50+i*5,1.7,6,2.7)
 box(0xffd396,s*17.9,-4,-50+i*5,.22,.5,1.44,true)
 }
 if(foundry){
 // Banks of heat exchangers on the outer sponsons.
 for(let j=0;j<5;j++){
 const z=3-j*5
 slab(charcoal,s*28,3.5,z,5,4,4,1)
 for(let k=0;k<3;k++)box(ice,s*28,3.68,z+k-.95,3,.08,.46,true)
 paint(new T.BoxGeometry(.6,6+j*.93,3.2).rotateZ(-s*.36),edge,s*30,4,z)
 }
 }
 // Raised command island and a split glazed bridge.
 slab(blue,s*8,6,-37,10,8,22,3)
 slab(charcoal,s*8,9,-37,9,4,16,2)
 box(ice,s*8,8,-28.95,5,.7,.2,true)
 slab(ceramic,s*8,10,-37,10,1,17,2)
 for(let j=0;j<3;j++)cylinder(edge,s*(6+j*2),11,-37+j,.16,7+j*3)
 box(0xff4226,s*10,17.5,-35,.42,.42,.42,true)
 for(let i=0;i<4;i++)box(amber,s*4,.08,45-i*1.28,5,.06,.48,false,s*.47)
 }
 paint(new T.RingGeometry(6.6,6.88,56).rotateX(-Math.PI/2),ice,0,.1,24,true)
 for(const x of [-1.7,1.7])box(ceramic,x,.09,24,.72,.06,6)
 box(ceramic,0,.09,24,3.4,.06,.72)
 flush(root)
 const fins=[]
 const engines=new T.Group()
 root.add(engines)
 for(const s of [-1,1]){
 for(let i=0;i<3;i++){
 const fin=new T.BoxGeometry(2.2,7-i,17-i*2).rotateX(-.42).rotateZ(-s*.74)
 paint(fin,i===1?edge:blue,s*(31+i),-2,31-i*19)
 box(amber,s*33,1,30-i*19,.45,.45,9,true)
 const wing=new T.Group()
 flush(wing)
 const pivot=new T.Vector3(s*31,-2,31-i*19)
 for(const mesh of wing.children)mesh.geometry.translate(-pivot.x,-pivot.y,-pivot.z)
 wing.position.copy(pivot);root.add(wing)
 fins.push({wing,pivot,side:s,index:i,time:0})
 }
 }
 for(const x of [-10,0,10]){
 cylinder(charcoal,x,-7,56,4.3,6,false,true)
 cylinder(edge,x,-7,59,3.86,.8,false,true)
 cylinder(charcoal,x,-7,59.55,3.5,.65,false,true)
 for(let i=0;i<16;i++){
 const a=i*Math.PI/8
 paint(new T.BoxGeometry(.68,.86,3.1).rotateZ(a),i%4?blue:edge,x+3.99*Math.cos(a),-7+3.99*Math.sin(a),58.4)
 }
 for(const r of [1.7,2.5,3.25])paint(new T.TorusGeometry(r,.13,5,32),ice,x,-7,59.93,true)
 glow(engines,x,-7,60.5,16,0x31caff)
 glow(engines,x,-7,60.2,7,0xeaffff)
 }
 flush(root)
 function node(kind,name,x,y,z,hp,color){
 const g=new T.Group()
 const pivot=new T.Group()
 g.add(pivot)
 const mount=new T.Group();root.add(mount);mount.position.set(x,y,z)
 cylinder(charcoal,0,-2,0,4,1)
 cylinder(edge,0,-1.45,0,3.52,.46)
 cylinder(charcoal,0,-.99,0,3.17,.65)
 flush(mount)
 if(kind==='drive'){
 for(let i=0;i<5;i++)cylinder(i%2?blue:edge,0,0,i-2,4-i*.12,.86,false,true)
 cylinder(ice,0,0,2.5,3.1,.66,true,true)
 cylinder(0xffffff,0,0,2.9,1.94,.5,true,true)
 }else if(kind==='turret'){
 slab(blue,0,1,0,5,3,6,.9)
 for(const s of [-1,1]){
 box(edge,s*1.4,.5,3,.94,1.4,6)
 box(charcoal,s*1.4,.5,6,.72,.8,3)
 box(color,s*1.4,.5,7.55,.48,.48,.1,true)
 }
 }else if(kind==='bay'){
 slab(charcoal,0,1,0,11,4,12,1.3)
 for(const s of [-1,1]){
 box(edge,s*4,1.7,0,2,2,11)
 box(color,s*2.8,1.7,0,.24,.18,10,true)
 }
 for(let j=-3;j<=3;j++)box(color,0,1.2,j*1.4,4,.13,.14,true)
 }else{
 const r=kind==='core'?5:3
 paint(new T.IcosahedronGeometry(r*.74,1),color,0,0,0,true)
 for(let i=0;i<3;i++){
 const a=i*Math.PI/3
 paint(new T.TorusGeometry(r,.3,6,36).rotateY(a),edge,0,0,0)
 paint(new T.TorusGeometry(r+.29,.105,6,36).rotateY(a),color,0,0,0,true)
 }
 }
 flush(pivot)
 const beacon=glow(g,0,kind==='drive'?0:1,kind==='drive'?3:0,8,color)
 const scar=glow(mount,0,-1,0,5,0xff5620)
 nodes.push({kind,name,mount,g,pivot,hp,beacon,scar})
 }
 for(const s of [-1,1]){
 const side=s<0?'PORT ':'STBD '
 node('drive',side+'DRIVE',s*24,1,47,14,ice)
 node('relay',side+'SHIELD',s*24,4,22,18,0x52e8ff)
 node('bay',side+'BAY',s*24,2,-5,12,amber)
 node('turret',side+'TURRET',s*24,3,-33,10,0xff4b32)
 }
 node('core',foundry?'CINDER CORE':'VESPER CORE',0,5,-16,65,0xff6921)
 const shield=new T.Mesh(new T.SphereGeometry(14,32,24),new T.ShaderMaterial({
 transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 uniforms:{time:{value:0}},
 vertexShader:`varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);
 n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}`,
 fragmentShader:`varying vec3 n,v;uniform float time;void main(){
 float rim=1.-abs(dot(normalize(n),normalize(v)));
 float line=pow(.5+.5*cos(n.y*56.-time*4.),12.);
 gl_FragColor=vec4(.14,.73,1.,.05+.68*rim*rim+.17*line);}`
 }))
 shield.position.set(0,5,-16);root.add(shield)
 return {root,nodes,shield,engines,fins}
}
