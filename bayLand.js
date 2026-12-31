import {sector} from './sectors.js'
import * as T from 'three'
const {sin,cos,abs,max,min,floor,hypot}=Math
const smooth=T.MathUtils.smoothstep
const hash=(x,z)=>{let v=Math.imul(73939133,x)^Math.imul(z,19349663);v=Math.imul(v^(v>>>13),1274126177);return ((v^(v>>>16))>>>0)/4294967296}
function noise(x,z){
 const i=floor(x),j=floor(z),a=smooth(x-i,0,1),b=smooth(z-j,0,1)
 return (1-b)*((1-a)*hash(i,j)+a*hash(i+1,j))+b*((1-a)*hash(i,j+1)+a*hash(i+1,j+1))
}
export function ground(x,z){
 if(sector==='storm'){
 const islet=hypot((x+305)*.72,z+242)-81+32*(noise(x*.035,z*.027)-.5)
 const bank=abs(x+54*sin(z*.008))-485+64*sin(z*.014+x*.002)
 const edge=max(bank,abs(z+570)-1980)+96*(noise(x*.009,z*.009)-.5)
 const peak=noise(x*.002,z*.003)
 const gap=smooth(abs(x+98-.58*(z-145)),120,520)
 return max(-17+(27+26*noise(x*.013,z*.02))*(1-smooth(islet,-73,9)),-19+(.19+.81*gap)*(smooth(edge,-12,103)*(51+105*noise(x*.021,z*.016))+smooth(edge,0,660)*(78+323*peak)))
 }
 if(sector!=='bay'){
 const ice=sector==='ice'
 const wall=ice?abs(x+96*sin(.005*z))-510-96*cos(.009*z):hypot(x*.89,z*.54+190)-699
 // A narrow headland backs the first array. Keep both satellite decks clear.
 const cape=ice?(-x-309-abs(z-44)*.24+19*sin(z*.033)+10*cos(z*.075)):-Infinity
 const ridge=ice?max(wall,cape,abs(z+420)-1490):wall
 if(ridge< -130)return -18
 let crags=0
 for(let k=1;k<=64;k*=2)crags+=(1-abs(noise((x+300)*.002*k,z*.003*k)-.48)*2)/k
 const edge=ridge+(ice&&ridge===cape?32:96)*(crags-1)
 if(ice){
 const apron=smooth(edge,-24,ridge===cape?118:235)
 const spine=noise(x*.0017+5,z*.0024)
 const peak=smooth(edge,52,964)
 // A joint system follows the valley. Short cross fractures break up the talus.
 const strike=z+.31*x+22*sin(.016*x+.009*z)
 const gullies=abs(noise(strike*.026,x*.008)-.5)
 const scree=noise(.072*x,.055*strike)-.5
 const relief=74*(gullies-.18)+scree*19
 return -18+apron*(47+78*crags+relief)+peak*(116+192*crags+184*spine+relief*.75)
 }
 const cone=234*Math.exp(-(((edge-375)/288)**2))
 return -18+smooth(edge,-22,93)*(44+88*crags)+smooth(edge,0,810)*137*crags+cone*smooth(edge,-40,180)
 }
 const shelf=abs(x)-610+110*sin(z*.006)+70*sin(z*.009+x*.005)
 const apron=abs(z)<26?1:1-smooth(abs(z),26,95)
 const fjord=max(shelf,-z-1720+150*cos(x*.005),z-2700)
 const island=1-hypot((x+285)/400,(z+994)/395)
 const cape=1-hypot((abs(x)-344)/104,(z+21)/91)
 if(fjord< -160&&island<-.15&&cape<-.2)return -18
 let h=0,w=1
 for(let i=0;i<7;i++){
 const k=.0018*2.15**i
 h+=w*(1-abs(noise(x*k+7,z*k)*2-1));w*=.54
 }
 const distance=fjord+96*(h-1)-smooth(-z,430,510)*(1-smooth(-z,1175,1250))*smooth(x,140,430)*215
 // Bend distant watersheds without moving the port, road cuts or islands.
 const alpine=smooth(distance,470,1590)*smooth(max(abs(x)-1430,abs(z)-1740),0,640)
 if(alpine){
 const u=x+240*(noise(x*.0019,z*.0027)-.5)
 const v=z+190*(noise(z*.0021,x*.0017)-.5)
 const ridge=1-abs(2*noise(u*.0031,v*.0017)-1)
 const ravine=1-abs(2*noise((u+.41*v)*.009,v*.004)-1)
 h+=alpine*(.53*ridge-.24*ravine-.11)
 }
 const cliffs=smooth(distance,-12,120)*(31+71*h)+smooth(distance,70,1350)*(Math.pow(h,1.45)*116+28)
 const rock=-9+smooth(cape+.21*(h-1),-.04,.29)*(18+32*h*h)
 const lip=smooth(17-abs(abs(x)-277),0,11)*smooth(z,18,31)*(1-smooth(z,48,56))
 const top=max(48*lip-12,-14+cliffs,rock,-12+smooth(island+(h-1)*.09,0,.13)*29)
 return top+(min(top,49)-top)*apron*(1-smooth(abs(x),630,725))
}
// The grid, noise and seed are deterministic. Cache the exact Float32
// data after the first bake. Bump the revision if any of them change.
const terrainKey='vertex-terrain-504-seed42-v3-'+(sector==='ice'?'ice5':sector==='fire'?'fire2':sector==='storm'?'storm5':sector)
export async function readTerrain(){
 if(location.protocol==='file:')return
 try{
 const cache=await caches.open('vertex-land')
 const hit=await cache.match(terrainKey)
 if(hit){
 const bytes=await hit.arrayBuffer()
 if(bytes.byteLength===505*505*9*4)return new Float32Array(bytes)
 }
 }catch{} // Private browsing or storage disabled. Bake normally.
}
async function saveTerrain(position,normal,color){
 if(location.protocol==='file:')return
 try{
 const cache=await caches.open('vertex-land')
 await cache.put(terrainKey,new Response(new Blob([position,normal,color])))
 }catch{} // Storage pressure must not prevent launch.
}
export function terrain(scene,basalt,rand,detail,baked){
 const geo=new T.PlaneGeometry(2,2,504,504).rotateX(-Math.PI/2)
 const p=geo.attributes.position,colors=new T.BufferAttribute(new Float32Array(p.count*3),3)
 const c=new T.Color()
 if(baked){
 const n=p.array.length
 p.array.set(baked.subarray(0,n))
 geo.attributes.normal.array.set(baked.subarray(n,2*n))
 colors.array.set(baked.subarray(2*n))
 // Subsequent scenery shares the same seeded generator.
 for(let i=0;i<p.count;i++)rand()
 }else{
 const stone=new T.Color(sector==='ice'?0x64829c:sector==='fire'?0x483936:0x535152),pine=new T.Color(sector==='ice'?0xb5dbee:sector==='fire'?0x803521:0x244331),snow=new T.Color(0xebe9e0)
 for(let i=0;i<p.count;i++){
 const x=p.getX(i),z=p.getZ(i)
 const a=x*(1300+x**4*3600),b=z*(1850+z**4*3050)
 p.setXYZ(i,a,ground(a,b),b)
 }
 geo.computeVertexNormals()
 for(let i=0;i<p.count;i++){
 const x=p.getX(i),y=p.getY(i),z=p.getZ(i),flat=geo.attributes.normal.getY(i)
 const k=noise(x*.018,z*.018)
 c.copy(stone).lerp(pine,smooth(flat+.21*k,.57,1.03)).multiplyScalar(.4+k*.6+.32*rand())
 // Snow settles in sheltered gullies. Bake skylight occlusion and
 // the distant sun horizon into the shared terrain, before tile splitting.
 const col=i%505,row=floor(i/505)
 // Sample toward the actual key light, accounting for the stretched grid.
 const azimuth=sector==='storm'?-.58:sector==='fire'?.083:sector==='ice'?.28:-.89
 const slope=sector==='storm'?.139:sector==='fire'?.306:sector==='ice'?.315:.29
 let cavity=0,horizon=0
 for(const step of [1,3,8,17,32]){
 if(col<step||row<step||col+step>504||row+step>504)break
 const east=i+step,south=i+505*step,north=i-505*step
 const sunX=x+(z-p.getZ(north))*azimuth
 let left=max(0,col-2*step-1),right=min(504,col+2*step+1)
 while(right-left>1){
 const mid=(left+right)>>1
 if(p.getX(north+mid-col)<sunX)left=mid
 else right=mid
 }
 const uphill=north+left-col
 const span=p.getX(east)-x+p.getZ(south)-z
 const bowl=(p.getY(east)+p.getY(i-step)+p.getY(south)+p.getY(i-505*step)-4*y)/span
 cavity=max(cavity,bowl)
 const f=T.MathUtils.clamp((sunX-p.getX(uphill))/(p.getX(uphill+1)-p.getX(uphill)),0,1)
 const rise=T.MathUtils.lerp(p.getY(uphill),p.getY(uphill+1),f)-y
 horizon=max(horizon,rise/(z-p.getZ(north)))
 }
 c.lerp(snow,smooth((sector==='ice'?380:sector==='fire'?-1300:0)+y+flat*275+k*105+min(.55,cavity)*112,627,762)*smooth(flat,.28,.75))
 const occlusion=1-.36*smooth(cavity,.04,.78)
 const shade=smooth(horizon,slope-.08,slope+.17)*smooth(y,25,128)
 c.multiplyScalar(occlusion)
 c.r*=1-.5*shade;c.g*=1-.37*shade;c.b*=1-.17*shade
 colors.setXYZ(i,c.r,c.g,c.b)
 }
 saveTerrain(p.array,geo.attributes.normal.array,colors.array)
 }
 geo.setAttribute('color',colors)
 basalt.wrapS=basalt.wrapT=T.MirroredRepeatWrapping
 basalt.anisotropy=globalThis.vertexBayDevice?.lowMemory?1:8
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.97})
 mat.onBeforeCompile=s=>{
 s.uniforms.rock={value:basalt}
 s.vertexShader='varying vec3 cliff;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n cliff=position;')
 s.fragmentShader='uniform sampler2D rock;varying vec3 cliff;\n'+s.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 vec3 b=abs(normalize(cross(dFdx(cliff),dFdy(cliff))));
 b=pow(b,vec3(4.)); b/=max(.001,b.x+b.y+b.z);
 vec2 uv=cliff.xz*.029;
 vec3 rocks=texture2D(rock,cliff.zy*.033).rgb*b.x+texture2D(rock,uv).rgb*b.y+texture2D(rock,cliff.xy*.033).rgb*b.z;
 diffuseColor.rgb*=mix(vec3(.045,.043,.04),vec3(3.7),rocks*rocks);
 diffuseColor.rgb*=.54+.46*smoothstep(0.,4.,cliff.y);
 float n=texture2D(rock,uv*vec2(.43,.39)).r;
 float f=texture2D(rock,uv*4.18).r;
 diffuseColor.rgb*=clamp(.21+1.55*n+.68*f,.38,1.6);
 `)
 }
 // Copy border normals from the continuous surface. Closed water
 // covers every triangle below the minimum wave trough.
 const lite=globalThis.vertexBayDevice?.lowMemory
 const step=lite?2:1
 function locate(value,offset,stride){
 let lo=0,hi=504
 while(hi-lo>step){
 const j=lo+step*floor((hi-lo)/(2*step))
 if(p.array[offset+j*stride]<=value)lo=j
 else hi=j
 }
 const base=p.array[offset+lo*stride]
 return lo+step*(value-base)/(p.array[offset+hi*stride]-base)
 }
 // Use the same triangles the selected preset actually renders. Sampling
 // the procedural height alone can leave boulders hovering over a valley.
 function surfaceHeight(x,z){
 const u=locate(x,0,3),v=locate(z,2,1515)
 return interpolate(p,step,u,v)
 }
 const span=72
 for(let z=0;z<504;z+=span)for(let x=0;x<504;x+=span){
 const tile=new T.BufferGeometry(),indices=[],bounds=new T.Box3(),v=new T.Vector3()
 for(let j=z;j<z+span;j+=step)for(let i=x;i<x+span;i+=step){
 const a=j*505+i,b=a+505*step
 if(Math.max(p.getY(a),p.getY(a+step),p.getY(b),p.getY(b+step))< -1)continue
 indices.push(a,b,a+step,b,b+step,a+step)
 }
 if(!indices.length)continue
 // Keep indices local and 16-bit even in the outermost sectors.
 const vertices=[...new Set(indices)],local=new Map()
 vertices.forEach((i,j)=>{
 local.set(i,j)
 bounds.expandByPoint(v.fromBufferAttribute(p,i))
 })
 for(const key of ['position','normal','color']){
 const attr=new T.BufferAttribute(new Float32Array(vertices.length*3),3)
 vertices.forEach((i,j)=>attr.copyAt(j,geo.attributes[key],i))
 tile.setAttribute(key,attr)
 }
 tile.boundingSphere=bounds.getBoundingSphere(new T.Sphere())
 tile.setIndex(new T.BufferAttribute(Uint16Array.from(indices,i=>local.get(i)),1))
 const land=new T.Mesh(tile,mat);land.receiveShadow=true;land.castShadow=true;scene.add(land)
 }
 // Radial tiers of textured boughs share a central trunk.
 const leaves=[],tex=[]
 for(let i=0;i<24;i++){
 const a=i*2.4,t=i/24,r=(1-t)*(.76+.48*rand()),h=t*.87-.41
 for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
 const length=r*(v*1.18-.15),side=r*(u-.5)*1.3
 leaves.push(length*cos(a)-side*sin(a),h+.12-v*(.08+.065*hash(i,15))+side*.12,length*sin(a)+side*cos(a))
 tex.push(u,v)
 }
 }
 const crown=new T.BufferGeometry()
 crown.setAttribute('position',new T.Float32BufferAttribute(leaves,3))
 crown.setAttribute('uv',new T.Float32BufferAttribute(tex,2));crown.computeVertexNormals()
 // Light the volume of the tree rather than each flat needle card.
 const cn=crown.attributes.normal
 for(let i=0;i<cn.count;i++){
 const k=3*i
 cn.setXYZ(i,leaves[k],.36+.36*leaves[k+1],leaves[k+2])
 }
 crown.normalizeNormals()
 const twig=document.createElement('canvas')
 twig.width=twig.height=384
 const brush=twig.getContext('2d')
 function stroke(x,y,a,b,w,c){
 brush.strokeStyle=c;brush.lineWidth=w
 brush.beginPath();brush.moveTo(x,y);brush.lineTo(a,b);brush.stroke()
 }
 stroke(192,377,192,18,8,'#887044')
 for(let i=0;i<44;i++){
 const t=i/44,x=192+(i%2?1:-1)*(136+sin(i*42)*37)*(1-t**2),y=356-219*t
 stroke(192,y,x,y-104,5,'#707844')
 for(let j=0;j<80;j++){
 const u=j/80,px=192+(x-192)*u,py=y-u*104
 stroke(px,py,px+sin(j*5+i)*26,py-17-14*sin(j*7),3.8,j%2?'#bac792':'#ebf1bc')
 }
 }
 const map=new T.CanvasTexture(twig);map.colorSpace=T.SRGBColorSpace
 const trees=new T.InstancedMesh(crown,new T.MeshStandardMaterial({map,alphaTest:.44,roughness:1,side:T.DoubleSide}),47500)
 const trunks=new T.InstancedMesh(new T.CylinderGeometry(.004,.023,1,6),new T.MeshStandardMaterial({color:0x50402b}),trees.count)
 const m=new T.Matrix4()
 let j=0
 for(let i=0;sector!=='fire'&&i<170000&&j<trees.count;i++){
 const x=(i%2?1:-1)*(i<8000?225+rand()*230:465+rand()*960),z=i<8000?rand()*210-128:rand()*2850-1730
 if(x>420&&x<685&&z< -433&&z> -1220)continue
 const h=ground(x,z)
 if(sector==='ice'&&(h>118||h<14||noise(x*.011,z*.01)<.56))continue
 if(h<8||h>520||abs(z)<25&&h<80||abs(ground(x+5,z)-h)>6)continue
 if(abs(abs(x)-277)<13&&z>29&&z<75)continue
 const s=sector==='ice'?2+rand()*6:4+rand()*11,base=surfaceHeight(x,z)
 trunks.setMatrixAt(j,m.makeScale(s,s,s).setPosition(x,base+s*.37,z))
 const girth=s*(.2+.19*hash(i,7))
 m.makeRotationY(6.283*hash(i,9))
 m.elements[0]*=girth;m.elements[2]*=girth
 m.elements[8]*=girth;m.elements[10]*=girth;m.elements[5]=s
 trees.setMatrixAt(j,m.setPosition(x,base+s*.4,z))
 trees.setColorAt(j++,c.setHex(sector==='ice'?0x536266:rand()<.26+.69*noise(x*.013,z*.013)?0x284530:0x63713b).multiplyScalar(.42+.62*rand()))
 }
 trees.count=trunks.count=j;trees.castShadow=trees.receiveShadow=true
 const reduced=crown.clone(),ids=[]
 for(let i=0;i<24;i+=3)for(let v=0;v<6;v++)ids.push(i*6+v)
 reduced.setIndex(ids)
 // At long range a crossed silhouette retains the foliage coverage.
 const far=new T.BufferGeometry(),xyz=[],uv=[]
 for(const a of [0,Math.PI/2])for(const [x,y] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
 xyz.push((x-.5)*Math.cos(a)*1.8,y-.44,(x-.5)*Math.sin(a)*1.8)
 uv.push(x,y)
 }
 far.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 far.setAttribute('uv',new T.Float32BufferAttribute(uv,2));far.computeVertexNormals()
 const silhouette=document.createElement('canvas');silhouette.width=128;silhouette.height=256
 const ctx=silhouette.getContext('2d')
 ctx.fillStyle='#867353';ctx.fillRect(62,11,4,245)
 for(let i=0;i<38;i++){
 const t=i/38,w=7+56*t
 ctx.fillStyle=i%2?'#bec29d':'#85966e'
 ctx.beginPath();ctx.moveTo(64,220*t)
 ctx.lineTo(64-w,240*t+12);ctx.lineTo(64,230*t+8);ctx.lineTo(64+w,248*t+8);ctx.fill()
 }
 const distant=new T.MeshBasicMaterial({map:new T.CanvasTexture(silhouette),side:T.DoubleSide,alphaTest:.35})
 if(lite){
 trees.geometry=far;trees.material=distant
 districts(scene,trees,detail,[])
 }else{
 districts(scene,trees,detail,[[1050,reduced],[1750,far,distant]])
 districts(scene,trunks,detail,[[740,null]])
 }
 function fracture(level){
 const boulder=new T.IcosahedronGeometry(1,level)
 const points=boulder.attributes.position
 for(let i=0;i<points.count;i++){
 const x=points.getX(i),y=points.getY(i),z=points.getZ(i)
 // Clip radial directions to irregular planes rather than a sphere.
 const face=max(abs(x+.23*y),abs(z-.21*x),abs(y+.19*z),.77*abs(x+z),.67*abs(x-y-z))
 const seam=sin(15*y+2*x+z*3)
 const r=(.73+.27*noise(3*x+z,4*y-z)+.048*seam-.062*max(0,-seam)**4)/face
 points.setXYZ(i,x*r+.17*y,y*r,z*r)
 }
 boulder.computeVertexNormals()
 return boulder
 }
 const basaltFace=new T.MeshStandardMaterial({map:basalt,bumpMap:basalt,bumpScale:.093})
 basaltFace.name='Coastal basalt'
 const rocks=new T.InstancedMesh(fracture(lite?1:2),basaltFace,13500)
 const object=new T.Object3D()
 j=0
 for(let i=0;i<42000&&j<rocks.count;i++){
 const a=rand()*6.283,r=rand()
 let x,z
 if(i<5500){x=(i%2?1:-1)*(344+105*cos(a)*r);z=-21+94*sin(a)*r}
 else if(i<10100){x=-285+cos(a)*(340+r*72);z=-994+sin(a)*(335+r*72)}
 else{x=(i%2?1:-1)*(395+rand()*580);z=rand()*2750-1630}
 const h=ground(x,z)
 if(abs(abs(x)-277)<11&&z>32&&z<70)continue
 if(h< -6||h>242||abs(z)<24&&h>29||x>420&&x<685&&z< -430&&z> -1220)continue
 const scale=sector==='ice'?.8+rand()**2*(x< -300&&x> -480&&abs(z)<230?5.6:4.7):1+rand()**2*8
 object.scale.set(scale,scale*(1+rand()*1.35),scale*.81)
 // A common bedding plane within a cliff, fractured differently at each site.
 const fault=noise(.009*x,.009*z)
 // Vary slab thickness and orientation without changing the seeded forest.
 object.scale.y*=.48+.65*hash(i,7)
 object.scale.x*=.58+1.42*hash(i,3)
 object.scale.z*=.41+hash(i,4)
 object.rotation.set(rand()*.4+.6*hash(i,8),fault*4+rand()*.6+Math.PI*floor(hash(i,6)*2),-.65+fault*.92+.34*rand())
 object.position.set(x,surfaceHeight(x,z)-scale*(sector==='ice'?.94:.54),z);object.updateMatrix()
 rocks.setMatrixAt(j,object.matrix)
 rocks.setColorAt(j++,c.setHex(sector==='ice'?0x8393a3:0x7c8384).multiplyScalar(.31+rand()*.65))
 }
 rocks.count=j;rocks.castShadow=rocks.receiveShadow=true;districts(scene,rocks,detail,[[200,fracture(1)],[470,fracture(0)],[1150,new T.OctahedronGeometry(1.08)]],96)

 return coastMap(p,step)
}

function interpolate(p,step,u,v){
 const left=step*floor(u/step),top=step*floor(v/step)
 const a=(u-left)/step,b=(v-top)/step,k=top*505+left
 const right=k+step,below=k+505*step
 return a+b<=1?p.getY(right)*a+p.getY(below)*b+p.getY(k)*(1-a-b)
 :p.getY(right)*(1-b)+p.getY(below)*(1-a)+p.getY(below+step)*(a+b-1)
}

// Resample the actual stretched terrain grid, including its diagonal split.
// Red stores shallow depth and green the distance to the closest dry cell.
function coastMap(p,strideCells){
 const width=512,height=1152,step=4
 function axis(offset,stride,extent,count){
 const out=[]
 let j=0
 for(let i=0;i<count;i++){
 const v=(i+.5)*step-extent
 while(p.array[offset+(j+1)*stride]<v)j++
 const lo=p.array[offset+j*stride]
 out.push([j,(v-lo)/(p.array[offset+(j+1)*stride]-lo)])
 }
 return out
 }
 const xs=axis(0,3,1024,width),zs=axis(2,1515,1856,height)
 const data=new Uint8Array(width*height*2)
 for(let j=0;j<height;j++){
 const [row,b]=zs[j]
 for(let i=0;i<width;i++){
 const [col,a]=xs[i]
 const h=interpolate(p,strideCells,col+a,row+b)
 const n=2*(j*width+i)
 data[n]=min(255,max(0,255+h*14))
 data[n+1]=h>=0?0:255
 }
 }
 // Two chamfer passes, lengths in quarter metres.
 for(const dir of [1,-1])for(let j=1;j<height-1;j++){
 const row=dir===1?j:height-1-j
 for(let i=1;i<width-1;i++){
 const n=2*(row*width+(dir===1?i:width-1-i))+1,r=n-dir*2*width
 data[n]=min(data[n],data[n-2*dir]+16,data[r]+16,data[r-2]+23,data[r+2]+23)
 }
 }
 const tex=new T.DataTexture(data,width,height,T.RGFormat)
 tex.minFilter=tex.magFilter=T.LinearFilter
 tex.needsUpdate=true
 return tex
}

// Local bounds let each camera and the moving shadow pass see only the
// relevant pieces of the coastline. Choose detail per district.
function districts(scene,mesh,detail,tiers,cell=192){
 // Each district owns instance buffers plus bindings per shadow and LOD.
 // Keep all placements, but group more of them on memory-limited devices.
 if(globalThis.vertexBayDevice?.lowMemory)cell*=2.5
 const groups=new Map(),matrix=new T.Matrix4(),tint=new T.Color()
 for(let i=0;i<mesh.count;i++){
 mesh.getMatrixAt(i,matrix)
 const key=Math.floor(matrix.elements[12]/cell)+','+Math.floor(matrix.elements[14]/cell)
 if(!groups.has(key))groups.set(key,[])
 groups.get(key).push(i)
 }
 for(const ids of groups.values()){
 const patch=new T.InstancedMesh(mesh.geometry,mesh.material,ids.length)
 ids.forEach((id,n)=>{
 mesh.getMatrixAt(id,matrix);patch.setMatrixAt(n,matrix)
 if(mesh.instanceColor){mesh.getColorAt(id,tint);patch.setColorAt(n,tint)}
 })
 patch.castShadow=mesh.castShadow
 patch.receiveShadow=mesh.receiveShadow
 scene.add(patch)
 detail(patch,tiers,null,mesh.material.bumpMap?'rocks':'forest')
 }
}
