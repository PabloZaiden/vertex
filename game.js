import {music,preloadScore} from './score.js'
import {difficulty} from './career.js'
import {campaign} from './campaign.js'
import {sector,route} from './sectors.js'
import {textureBudget} from './gpu/textureBudget.js'
import {hudText,hudHidden} from './hudValues.js'
import {capital} from './capital.js'
import {squadron} from './squadron.js'
import {core,grabCost} from './forms.js'
import {abilities} from './abilities.js'
const energy=core()
let cameraScale=1.6
const warpFrom=new T.Vector3()
import {controller} from './controller.js'
import {mount} from './interface.js'
import {operations} from './operations.js'
import {locomotion,suitScale,feet} from './locomotion.js'
mount()
import {streets} from './streets.js'
import {hostiles} from './hostiles.js'
import {radar} from './radar.js'
import {cityDamage} from './cityDamage.js'
import {display} from './display.js'
import {comets} from './comets.js'
import {rollDuration,envelope,applyRoll} from './maneuver.js'
import {buildFleet,flyEnemy,attackDirector} from './fleet.js'
import {orbit as makeOrbit} from './orbit.js'
import {exhaust,flightCamera} from './flight.js'
import {mergeGeometries,mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import * as T from 'three'
const $=id=>document.getElementById(id),app=$('app'),V=T.Vector3,scene=new T.Scene(),cam=new T.PerspectiveCamera(65,1,.12,1100)
if(self!==top)app.className='emb'
const nativeBay=globalThis.vertexBayDevice
const r=nativeBay.renderer
app.prepend(r.domElement)
display(app,text=>{message(text);notice=7})
let lastWidth,lastHeight,lastRatio
function resize(){
 const w=app.clientWidth,h=app.clientHeight
 if(!w||!h)return
 // Bound the canvas and all dependent HDR/depth targets before allocation.
 const pixels=nativeBay.lowMemory?520000:nativeBay.budget?.pixels??Infinity
 const budget=Math.sqrt(pixels/(w*h))
 const ratio=nativeBay?.nativeResolution?Math.min(budget,devicePixelRatio,r.backend.device.limits.maxTextureDimension2D/Math.max(w,h)):Math.min(2.25,Math.max(1.35,devicePixelRatio),Math.sqrt(2250000/(w*h)))
 if(lastWidth===w&&lastHeight===h&&lastRatio===ratio)return
 lastWidth=w;lastHeight=h;lastRatio=ratio
 r.setDrawingBufferSize(w,h,ratio)
 r.domElement.style.width=w+'px';r.domElement.style.height=h+'px'
 scene.userData.viewportHeight=r.domElement.height
 cam.aspect=w/h;cam.updateProjectionMatrix()
}
new ResizeObserver(resize).observe(app)
import {angles,phoneAngle,controls} from './motion.mjs'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {atmosphere} from './atmosphere.js'
r.toneMapping=T.ACESFilmicToneMapping
r.toneMappingExposure=1.08
scene.fog=new T.FogExp2(0x9eafbb,.00315)
import {architecture} from './elevation.js'
import slab from './assets/concrete_floor_01.webp'
import pavement from './assets/asphalt_02.webp'
function surface(url){
 const map=new T.TextureLoader().load(url,textureBudget())
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.anisotropy=4
 return map
}
import coating from './assets/patina.webp'
const patina=surface(coating)
const cement=surface(slab),asphalt=surface(pavement)
const environment=new URLSearchParams(location.search).get('explore')==='bay'?null:atmosphere(r,scene)
scene.add(new T.HemisphereLight(0xcadbf5,0x405168,.38))
r.shadowMap.enabled=!nativeBay.lowMemory
r.shadowMap.type=T.PCFShadowMap
const sun=new T.DirectionalLight(0xffca88,4.8);sun.position.set(3,2,-10);scene.add(sun,sun.target)
sun.castShadow=!nativeBay.lowMemory
Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:.5,far:124})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.00024;sun.shadow.normalBias=.022
function trackLight(){
 sun.target.position.copy(pos)
 sun.position.copy(pos).addScaledVector(lightOffset,54)
 sun.updateMatrixWorld();sun.target.updateMatrixWorld()
}
const lightOffset=new V(.29,.33,-1)
const rim=new T.DirectionalLight(0xb4dfff,2.4);rim.position.set(-6,3,-1);scene.add(rim)
let seed=65
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const cube=new T.BoxGeometry(),blocks=[],buildings=[],towers=[],facades=[]
function block(x,y,z,w,h,d,c){blocks.push([x,y,z,w,h,d,c])}
function batch(rows,material){
 const mesh=new T.InstancedMesh(cube,material,rows.length),m=new T.Matrix4()
 rows.forEach(([x,y,z,w,h,d,c],i)=>{mesh.setMatrixAt(i,m.makeScale(w,h,d).setPosition(x,y,z));mesh.setColorAt(i,new T.Color(c))})
 scene.add(mesh);return mesh
}
function texture(size,draw){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=size
 draw(canvas.getContext('2d'));const t=new T.CanvasTexture(canvas);t.wrapS=t.wrapT=T.RepeatWrapping;return t
}
// Keep the city seed stable across the migration from procedural windows.
for(let i=0;i<1024;i++)rand()
const trees=[]
const glass=architecture(surface,environment)
import {harbor} from './harbor.js'
const waterClock=harbor(scene,environment,texture)
block(0,-.5,0,836,1,1276,0x151b29)
for(let i=-9;i<9;i++)for(let j=-14;j<14;j++){
 const x=i*44+22,z=j*44+22
 block(x,.1,z,35,.2,35,0x50515b)
 const sx=x-16.7,sz=z-16.7
 block(sx,3.12,sz,.16,6,.16,0x303845)
 block(sx-1,6.12,sz,2.18,.12,.16,0x586270)
 block(sx-2,6,sz,.67,.17,.4,0xffedb6)
 block(sx,4.36,sz-1.62,.11,.12,3.3,0x2a3841)
 block(sx,3.87,sz-3.16,.42,1.17,.35,0x292f34)
 block(sx,4.18,sz-2.97,.24,.24,.045,0xff3826)
 if(i>=1&&i<=3&&j>=-4&&j<=0){
 // Keep a clear crosswalk through every grove and a continuous stone curb.
 block(x,.3,z,42,.3,42,0x365630)
 block(x,.47,z,42,.08,3.85,0x999287)
 block(x,.46,z,3.85,.08,42,0x999287)
 for(const s of [-1,1]){
 block(x+20*s,.45,z,2,.17,42,0x777677)
 block(x,.45,z+20*s,38,.17,2,0x777677)
 for(const t of [-1,1]){
 const a=x+3*s,b=z+15*t
 block(a,.89,b,.77,.15,3.22,0x93552d)
 block(a+s*.35,1.21,b,.12,.59,3.22,0x985b36)
 for(const leg of [-1,1])block(a,.63,b+leg*1.13,.58,.44,.11,0x34322a)
 block(x+s*2.56,1.76,z+t*3,.13,2.76,.13,0x222933)
 block(x+s*2.56,3.21,z+t*3,.46,.31,.46,0xffcf86)
 block(x+s*2.56,3.41,z+t*3,.62,.11,.62,0x252b35)
 }
 }
 for(let k=0;k<24;k++){
 const tx=rand()*31-15,y=2+rand()*4,tz=rand()*31-15
 trees.push([x+Math.sign(tx)*(3.7+Math.abs(tx)*.78),y,z+Math.sign(tz)*(3.7+Math.abs(tz)*.78)])
 }
 continue}
 let h=15+rand()**2*105,w=22+rand()*9,d=21+rand()*10
 if(Math.abs(x)<70&&z>25)h*=.48
 let landmark=(i===-2&&j===0)||(i===2&&j===1)||rand()<.042
 if(landmark)h=104+rand()*30
 if(i===0&&j>=0)h=Math.min(h,59)
 const color=[0x55729b,0x73869c,0x757c89,0x956a66,0x476080][Math.floor(rand()*5)]
 function tier(y,height,width,depth){
 facades.push([x,y+height/2,z,width,height,depth,color])
 block(x,y+height,z,width+.4,.55,depth+.4,0x556078)
 }
 const b={x,z,landmark,wall:facades.length,roof:blocks.length,first:towers.length}
 tier(0,h,w,d)
 towers.push({x,z,w,d,h})
 if(landmark){
 for(let k=1;k<5;k++){tier(h,8,w*(1-k*.18),d*(1-k*.18));h+=8;towers.push({x,z,w:w*(1-k*.18),d:d*(1-k*.18),h})}
 block(x,h+8,z,.6,16,.6,0x324055);block(x,h+16,z,.9,.9,.9,0xff4929);h+=16
 }else{
 const variant=Math.abs(i*7+j*19)%4
 const plantX=x+(variant-1.5)*3
 towers.push({x:plantX,z,w:7.34,d:5.34,h:h+2.37})
 block(plantX,h+1.29,z,7,2.35,5,0x515860)
 block(plantX,h+2.54,z,7.34,.22,5.34,0x919592)
 block(plantX+1.41,h+1.34,z+2.52,1.18,2.04,.12,0x232a33)
 for(let k=0;k<3;k++)block(plantX-1.42,h+.8+k*.4,z+2.53,2.19,.22,.12,0x1c2631)
 if(variant===1){
 for(const dx of [-1,1])block(x+dx*1.7,h+1.61,z-6,.19,3,.19,0x263444)
 block(x,h+3.1,z-6,6,.17,1.73,0x252a30)
 block(x,h+5.7,z-6,.15,5.4,.15,0x52616d)
 for(let k=0;k<3;k++)block(x,h+7.8-.6*k,z-6,2.7-k*.45,.072,.09,0xadb5b5)
 }else if(variant===2){
 for(let k=0;k<4;k++)block(x-4+k*2.35,h+.64,z-6,2.08,.31,4.5,0x1d3551)
 }else{
 block(x+6,h+.65,z+1,.94,.78,12,0x84888a)
 block(x+3,h+.65,z+6,5,.78,.94,0x84888a)
 }
 for(let k=0;k<3;k++)block(x-6,h+.7,z+k*3-4,2,1.35,2,0x707783)
 }
 if(landmark)towers.push({x,z,w:1,d:1,h})
 // Stop the main cornice at the first setback, below the spire.
 const topHeight=h
 h=towers[b.first].h
 const stone=color===0x956a66||color===0x757c89
 const tint=stone?0x8c7769:0x475766
 const edge=stone?0xd0b292:0x8897a1
 // Pilasters, ledges, entrance canopies and cornices share the tower's
 // destructible instance range, including all details at sidewalk level.
 for(const s of [-1,1]){
 for(const t of [-1,1])block(x+s*w*.5,h/2,z+t*d*.5,.64,h,.64,tint)
 block(x+s*w*.5,h+.56,z,.27,.84,d,edge)
 block(x,h+.56,z+s*d*.5,w,.84,.27,edge)
 if(stone){
 for(let i=-1;i<=1;i++){
 block(x+s*w*.5,h*.5,z+i*d*.25,.43,h,.67,tint)
 block(x+i*w*.25,h*.5,z+s*d*.5,.67,h,.43,tint)
 }
 }
 block(x+s*(w*.5+.61),3.58,z,1.8,.31,7.6,stone?0x5d2921:0x253545)
 block(x,3.58,z+s*(d*.5+.61),7.6,.31,1.8,stone?0x5d2921:0x253545)
 }
 block(x,4.67,z,w+.88,.38,d+.88,edge)
 block(x,3.81,z,w+.44,.21,d+.44,tint)
 for(let s of [-1,1]){
 for(let h of [-2.92,2.92]){
 block(x+s*(w*.5+.7),1.91,z+h,.23,3.47,.24,0x243041)
 block(x+h,1.91,z+s*(d*.5+.7),.24,3.47,.23,0x243041)
 }
 }
 if(stone)for(let y=11;y<h-2;y+=11)block(x,y,z,w+.61,.27,d+.61,tint)
 else{
 block(x,h-1,z,w+.22,.17,d+.22,0xb3c7c9)
 block(x,h-1.48,z,w+.22,.18,d+.22,0x526677)
 }
 b.wallEnd=facades.length;b.roofEnd=blocks.length;b.height=topHeight
 b.life=b.max=landmark?3:2
 b.parts=towers.slice(b.first)
 for(const t of b.parts){t.owner=b;t.initial=t.h}
 buildings.push(b)
}
// A height field keeps the street-facing windows shaded under taller towers.
const heights=texture(1024,c=>{
 c.fillStyle='black';c.fillRect(0,0,1024,1024)
 for(const {x,z,w,d,h} of towers){
 const value=Math.floor(h)
 c.fillStyle='rgb('+value+','+value+','+value+')'
 c.fillRect(512+x-w/2,512-(z+d/2)*.8,w,d*.8)
 }
})
heights.magFilter=heights.minFilter=T.LinearFilter
glass.uniforms.heights={value:heights}
const roof=new T.MeshLambertMaterial()
roof.onBeforeCompile=shader=>{
 shader.uniforms.cement={value:cement}
 shader.uniforms.heights={value:heights}
 shader.vertexShader='varying vec3 positionWS;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n positionWS=(instanceMatrix*vec4(transformed,1.)).xyz;')
 shader.fragmentShader='uniform sampler2D cement,heights; varying vec3 positionWS;\n'+shader.fragmentShader.replace('#include <fog_fragment>','').replace('#include <tonemapping_fragment>',`
 vec3 v=positionWS-cameraPosition;
 // Street furniture can cross the chase camera at intersections.
 if(dot(v,v)<16. && positionWS.y>.4 && positionWS.y<7.)discard;
 vec3 haze=mix(vec3(.26,.35,.44),vec3(.95,.45,.18),pow(max(0.,dot(normalize(v),normalize(vec3(.29,.14,-1.)))),7.));
 if(abs(positionWS.y-.2)<.005){
 vec2 slabs=fract(positionWS.xz*.55);
 float grout=step(.966,max(slabs.x,slabs.y));
 float dirt=fract(sin(dot(floor(positionWS.xz*26.),vec2(17.127,2.287)))*3422.);
 float curb=step(17.22,max(abs(mod(positionWS.x,44.)-22.),abs(mod(positionWS.z,44.)-22.)));
 gl_FragColor.rgb=vec3(.11,.117,.125)*(.75+dirt*.23-.36*grout+.62*curb);
 }
 float shade=0.;
 for(int i=1;i<=6;i++){
 float t=float(i)*8.;
 float y=texture2D(heights,(positionWS.xz+vec2(.29,-1.)*t)*vec2(1.,.8)/1024.+.5).r*255.;
 shade=max(shade,smoothstep(0.,3.,y-positionWS.y-t*.2));
 }
 gl_FragColor.rgb*=mix(vec3(1.),vec3(.39,.49,.64),shade);
 vec3 grain=texture2D(cement,(positionWS.xz+positionWS.y*.48)/7.).rgb;
 gl_FragColor.rgb*=clamp(grain*2.55,.42,1.68);
 gl_FragColor.rgb=mix(gl_FragColor.rgb,haze,1.-exp(-dot(v,v)*.000009));
 #include <tonemapping_fragment>
`)

}
const wallMesh=batch(facades,glass),roofMesh=batch(blocks,roof)
roofMesh.receiveShadow=true
// A narrower core leaves branches visible through the gaps between crowns.
import {foliage as broadleaf} from './bayGrove.js'
const branches=broadleaf()
const trunks=new T.CylinderGeometry(.11,.26,1,7).toNonIndexed()
const canopy=new T.InstancedMesh(trunks,new T.MeshStandardMaterial({color:0x534339}),trees.length)
trees.forEach(([x,y,z],i)=>{
 canopy.setMatrixAt(i,new T.Matrix4().makeScale(1,y,1).setPosition(x,y*.5,z))
 canopy.setColorAt(i,new T.Color().setScalar(.55+rand()*.25+rand()*.17+rand()*.12))
})
scene.add(canopy)
const clusters=new T.InstancedMesh(branches.geo,branches.material,trees.length*9)
trees.forEach(([x,y,z],i)=>{
 for(let k=0;k<9;k++){
 const a=k*2.4+i,r=1.48+y*.24
 const index=i*9+k
 clusters.setMatrixAt(index,new T.Matrix4().makeScale(r,r*1.14,r).setPosition(x+Math.cos(a)*r*(k>6?.21:1.02),y*(k>6?1.24:.95+.18*Math.sin(a*4)),z+Math.sin(a)*r*(k>6?.21:1.02)))
 clusters.setColorAt(index,new T.Color().setHSL(.2+.026*Math.sin(i),.31,.65+.14*Math.cos(a)))
 }
})
scene.add(clusters)
import {visibility} from './visibility.js'
const cull=visibility(scene,cam)
import {cityKit} from './cityKit.js'
const dress=cityKit(scene,buildings,cam),updateVisibility=scene.onBeforeRender
scene.onBeforeRender=()=>{trackLight();updateVisibility();dress()}
cull(wallMesh,'wall');cull(roofMesh,'detail')
cull(canopy,'tree');cull(clusters,'leaves')
const traffic=streets(scene,texture,asphalt,heights,cam)
const metal=0x222831,white=0x95a7b9,orange=0xcc5818,cyan=0xb9f6ff,red=0xff2344
function group(parent=scene){let g=new T.Group();parent.add(g);return g}
const materials=new Map(),round=new RoundedBoxGeometry(1,1,1,2,.19),gem=new T.SphereGeometry(.5,20,14),ring=new T.TorusGeometry(.44,.06,8,36)
function part(g,c,x,y,z,w,h,d,shape=round){
 if(!materials.has(c))materials.set(c,[cyan,red].includes(c)?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,metalness:c===metal?.64:.89,roughness:c===metal?.4:.235}))
 let m=new T.Mesh(shape,materials.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
}
const halo=texture(128,c=>{
 const grad=c.createRadialGradient(64,64,0,64,64,64)
 for(let [n,a] of [[0,1],[.12,.85],[.3,.32],[.6,.08],[1,0]])grad.addColorStop(n,'rgba(255,255,255,'+a+')')
 c.fillStyle=grad;c.fillRect(0,0,128,128)
})
const lights=new Map()
function glow(parent,x,y,z,size,color=0x17cfff){
 if(!lights.has(color))lights.set(color,new T.SpriteMaterial({map:halo,color,blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
 let s=new T.Sprite(lights.get(color));s.position.set(x,y,z);s.scale.setScalar(size);parent.add(s);return s
}
// Variable cross sections form the curved shells of the suit.
function plate(g,c,x,y,z,w,h,d,taper=.65){
 const a=[],idx=[],geo=new T.BufferGeometry()
 const levels=[[-.5,taper*.77],[-.42,taper],[-.03,.94],[.26,1],[.43,.87],[.5,.57]]
 levels.forEach(([height,radius],j)=>{
 for(let i=0;i<16;i++){
 let angle=i*Math.PI/8,k=j*16+i,next=j*16+(i+1)%16
 a.push(.5*radius*Math.cos(angle),height,.5*radius*Math.sin(angle))
 if(j)idx.push(k,next,k-16,next,next-16,k-16)
 }})
 for(let i=1;i<15;i++)idx.push(0,i,i+1,80,81+i,80+i)
 geo.setAttribute('position',new T.Float32BufferAttribute(a,3));geo.setIndex(idx);geo.computeVertexNormals()
 return part(g,c,x,y,z,w,h,d,geo)
}
const hero=group(),body=group(hero),helmet=group(body),boots=[],knees=[],jets=[],arms=[],legs=[]
hero.scale.setScalar(suitScale)
const plumeShape=new T.CylinderGeometry(.098,.011,1.28,20,16,true)
const plumeMaterial=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`
 varying float power;
 void main(){
 power=uv.y;
 vec3 p=position;
 p.xz*=.95+.18*sin(26.*power);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,fragmentShader:`
 varying float power;
 void main(){
 float shock=pow(.5+.5*cos(power*26.),3.);
 vec3 c=mix(vec3(.035,.23,1.),vec3(3.,4.,5.),power*power);
 gl_FragColor=vec4(c,power*(.57+.43*shock));
 }`})
const ports=[]
const steel=0x435260,graphite=0x161b21
// Bevelled panels are defined in the plane of each articulated bone.
function shell(parent,s,c,profile,z,depth,bevel=.012){
 const pts=profile.map(([x,y])=>new T.Vector2(s*x,y))
 const geometry=new T.ExtrudeGeometry(new T.Shape(pts),{depth,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2,steps:1})
 // Keep local origins on the plates so the elbow can adopt the gauntlet.
 geometry.computeBoundingBox()
 const center=geometry.boundingBox.getCenter(new V())
 geometry.translate(-center.x,-center.y,-center.z)
 return part(parent,c,center.x,center.y,z+center.z,1,1,1,geometry)
}
const lacquer=0x37536b,garnet=0x17283b,brass=0xf47a35
for(const color of [lacquer,garnet,brass]){
 materials.set(color,new T.MeshPhysicalMaterial({color,metalness:color===brass?.87:.64,roughness:.244,clearcoat:color===brass?.24:.88,clearcoatRoughness:.145}))
}
plate(body,graphite,0,.02,0,.9,1.25,.49)
plate(body,lacquer,0,-.48,0,.71,.38,.48,.89)
plate(body,metal,0,.65,0,.32,.32,.32)
plate(helmet,garnet,0,.92,-.06,.445,.54,.51,.76)
plate(helmet,graphite,0,.91,-.12,.457,.26,.51,.93)
part(helmet,cyan,0,.919,-.38,.29,.017,.018)
for(let j=0;j<8;j++){
 const y=-.386+j*.107
 part(body,j%2?steel:metal,0,y,.256,.19,.079,.09)
 part(body,graphite,0,y,.308,.077,.052,.027)
}
for(const s of [-1,1]){
 // Helmet crown, occipital shell and seals.
 shell(helmet,s,lacquer,[[.012,1.185],[.133,1.154],[.208,1.041],[.184,.921],[.08,.844],[.012,.881]],.105,.075,.008)
 shell(helmet,s,garnet,[[.013,.866],[.083,.83],[.185,.893],[.149,.744],[.052,.716],[.013,.76]],.102,.062,.007)
 part(helmet,brass,s*.207,.91,-.007,.053,.145,.16,gem)
 part(helmet,graphite,s*.175,.775,.085,.063,.15,.154).rotation.z=-s*.27
 part(helmet,brass,s*.079,1.035,.191,.028,.23,.025).rotation.z=s*.13
 for(let j=0;j<3;j++)part(helmet,brass,s*.089,.734+j*.035,.18,.117,.009,.019).rotation.z=s*.16
 part(helmet,steel,s*.213,.91,-.007,.165,.165,.062,ring).rotation.y=Math.PI/2
 part(helmet,graphite,s*.229,.91,-.007,.023,.122,.122,gem)
 part(helmet,steel,s*.241,.91,-.007,.016,.077,.077,gem)
 // Shoulder-launched pods and overlapping ceramic fairings.
 const port=group(body);port.position.set(s*.56,.671,.04);ports.push(port)
 shell(port,s,garnet,[[-.16,-.24],[-.18,.04],[-.08,.17],[.11,.11],[.18,.01],[.12,-.26]],-.19,.32,.023)
 shell(port,s,lacquer,[[-.18,.035],[-.1,.165],[.11,.113],[.2,.015],[.17,-.072],[-.02,.04]],-.19,.36,.009)
 part(port,graphite,0,-.021,.179,.286,.197,.035)
 for(let k=0;k<4;k++){
 part(port,k===3?brass:steel,0,.04-k*.045,.205,.236,.017,.039).rotation.z=-s*.2
 }
 for(let j=0;j<3;j++){
 const h=.1-j*.148
 shell(body,s,j===2?garnet:lacquer,[[.125,h],[.415,h+.18],[.402,h+.047],[.168,h-.079]],.27,.064,.008)
 }
 // Shoulder blades and layered lower back.
 plate(body,garnet,s*.242,.264,.017,.54,.786,.5,.47).rotation.z=-s*.37
 shell(body,s,garnet,[[.024,.571],[.225,.615],[.492,.45],[.379,.119],[.144,-.07],[.034,.067]],.167,.103)
 shell(body,s,lacquer,[[.052,.54],[.215,.587],[.471,.443],[.359,.385],[.107,.406]],.256,.067)
 shell(body,s,garnet,[[.09,.375],[.362,.344],[.475,.411],[.372,.192],[.129,.077]],.244,.081)
 shell(body,s,brass,[[.127,.043],[.364,.157],[.319,.061],[.126,-.046]],.259,.035,.006)
 for(let j=0;j<4;j++){
 const y=-.028-j*.103
 shell(body,s,j===3?steel:metal,[[.117,y-.065],[.31,y+.025],[.274,y-.056],[.109,y-.144]],.164,.066,.007)
 }
 for(let j=0;j<5;j++){
 part(body,graphite,s*(.208+j*.031),.244+j*.016,.34,.018,.115,.017).rotation.z=-s*.38
 }
 part(body,brass,s*.314,.542,.259,.068,.46,.11).rotation.z=-s*1.033
 part(body,graphite,s*.418,.408,.271,.139,.425,.144).rotation.z=-s*.53
 part(body,cyan,s*.413,.411,.352,.025,.289,.015).rotation.z=-s*.53
 glow(body,s*.415,.395,.383,.32)
 // Inset turbine housings with concentric machined rims.
 for(const [r,z,c] of [[.176,.342,graphite],[.144,.354,steel],[.102,.368,brass],[.067,.377,cyan]]){
 part(body,c,s*.157,.48,z,r,r,.072,ring)
 }
 part(body,graphite,s*.157,.48,.347,.147,.147,.036,gem)
 part(body,cyan,s*.157,.48,.383,.041,.041,.016,gem)
 for(let k=0;k<6;k++){
 const a=k*Math.PI/3
 part(body,steel,s*.157+Math.cos(a)*.065,.48+Math.sin(a)*.065,.368,.022,.009,.008).rotation.z=a+.4
 }
 for(let k=0;k<4;k++){
 const y=-.083-k*.103
 part(body,steel,s*.085,y,.319,.043,.056,.023)
 part(body,brass,s*.085,y,.334,.02,.02,.01,gem)
 }
 const arm=group(body);arms.push(arm);arm.position.set(s*.536,.4,0)
 part(arm,graphite,0,0,0,.388,.4,.404,gem)
 plate(arm,garnet,s*.035,.02,0,.402,.37,.487,.86)
 shell(arm,s,lacquer,[[-.131,.103],[.025,.202],[.162,.135],[.243,-.042],[.163,-.134],[-.073,-.039]],.107,.086)
 shell(arm,s,brass,[[-.085,-.075],[.148,-.166],[.168,-.226],[.005,-.188]],.104,.058,.007)
 for(let k=0;k<3;k++){
 const y=.09-.049*k
 part(arm,graphite,s*(.068+k*.018),y,.206,.119,.025,.018).rotation.z=-s*.35
 part(arm,steel,s*(.068+k*.018),y-.009,.216,.113,.007,.008).rotation.z=-s*.35
 }
 plate(arm,lacquer,0,-.314,0,.291,.51,.315)
 plate(arm,brass,0,-.321,.055,.218,.321,.273)
 for(let j=0;j<3;j++)part(arm,graphite,0,-.469-j*.034,0,.25,.025,.274)
 part(arm,graphite,0,-.6,0,.268,.278,.28,gem)
 plate(arm,lacquer,0,-.886,0,.292,.548,.32)
 shell(arm,s,lacquer,[[-.112,-.714],[.093,-.646],[.151,-.793],[.079,-1.079],[-.04,-1.023]],.081,.066)
 shell(arm,s,graphite,[[-.034,-.732],[.065,-.708],[.097,-.825],[.043,-1.013]],.14,.028,.005)
 part(arm,cyan,s*.051,-.808,.177,.015,.131,.013).rotation.z=s*.2
 plate(arm,graphite,0,-1.205,-.018,.236,.248,.238)
 plate(arm,lacquer,s*.047,-1.214,.004,.182,.204,.225)
 part(arm,steel,-s*.094,-1.253,-.096,.079,.158,.087).rotation.x=.49
 for(let j=0;j<4;j++)part(arm,garnet,s*(j-1.5)*.046,-1.328,-.043,.047,.137,.166)
 const leg=group(body);legs.push(leg);leg.position.set(s*.188,-.506,0)
 plate(leg,graphite,0,-.318,0,.375,.79,.416)
 plate(leg,lacquer,0,-.32,.021,.376,.623,.417)
 shell(leg,s,garnet,[[-.129,-.11],[.035,-.055],[.161,-.206],[.097,-.56],[-.018,-.635],[-.137,-.38]],.106,.083)
 shell(leg,s,brass,[[-.114,-.148],[.037,-.11],[.077,-.333],[.018,-.539],[-.093,-.362]],.176,.033)
 part(leg,brass,s*.141,-.31,.122,.036,.243,.084).rotation.z=-s*.16
 for(let j=0;j<4;j++)part(leg,graphite,0,-.628-j*.043,0,.263,.036,.298)
 part(leg,metal,0,-.732,0,.29,.326,.321,gem)
 plate(leg,garnet,0,-1.142,.018,.338,.771,.391)
 shell(leg,s,lacquer,[[-.117,-.835],[.112,-.817],[.178,-.993],[.086,-1.381],[-.012,-1.48],[-.111,-1.246]],.111,.072)
 shell(leg,s,graphite,[[-.098,-.898],[.076,-.908],[.106,-1.052],[.017,-1.389],[-.073,-1.153]],.174,.051)
 for(let j=0;j<6;j++)part(leg,j===4?orange:steel,s*.007,-.958-j*.052,.231,.147-j*.012,.021,.019).rotation.z=s*.19
 const boot=group(leg);boots.push(boot);boot.position.y=-1.51
 plate(boot,garnet,0,.052,.012,.262,.265,.301,.85)
 plate(boot,lacquer,0,-.007,-.103,.276,.177,.469,.88)
 part(boot,graphite,0,-.091,-.085,.268,.071,.473)
 part(boot,steel,0,-.043,.134,.173,.049,.028)
 for(const limb of [leg,arm]){
 const jet=group(limb===leg?boot:arm);jets.push(jet);jet.position.set(0,limb===leg?-.12:-1.36,.035)
 if(limb===arm)jet.scale.setScalar(.58)
 part(jet,cyan,0,0,0,.19,.09,.21,gem)
 const plume=new T.Mesh(plumeShape,plumeMaterial)
 plume.position.y=-.64;jet.add(plume)
 glow(jet,0,-.12,0,1.24);glow(jet,0,-.49,0,.61,0x007fff)
 }
}
import {forge,brushed,tailorSuit} from './carapace.js'
forge({body,legs,arms,helmet,part,red:lacquer,wine:garnet,gold:brass,dark:graphite,steel,light:cyan})
for(const color of [lacquer,garnet,brass])brushed(materials.get(color),patina)
helmet.position.y=.674
for(const m of helmet.children)m.position.y-=.674
for(const leg of legs){
 const knee=group(leg)
 knees.push(knee);knee.position.y=-.733
 for(const m of [...leg.children])if(m!==knee&&m.position.y<-.78)knee.attach(m)
 for(const side of [-1,1]){
 part(leg,steel,.142*side,-.733,0,.189,.189,.082,ring).rotation.y=Math.PI/2
 part(leg,brass,.151*side,-.733,0,.017,.074,.074,gem)
 }
}
part(body,metal,0,.289,.328,.185,.509,.089)
part(body,cyan,0,.306,.382,.046,.301,.022)
glow(body,0,.307,.402,.52)
function pose(bank,boost){
 body.position.x=body.position.z=0
 for(const boot of boots)boot.rotation.set(0,0,0)
 body.rotation.set(pitch-.29-Math.sqrt(boost)*1.21,0,-bank*.62,'YXZ')
 helmet.rotation.set(boost*.83+.05*Math.sin(time*1.8),bank*.33,bank*.17)
 arms.forEach((a,i)=>{
 const s=i?1:-1
 a.rotation.set(.14+Math.sin(time*2.3+i)*.067-boost*.25,0,s*(.22+.22*boost+bank*s*.16))
 const cycle=Math.sin(time*2.85+i*Math.PI)
 knees[i].rotation.x=-(.35+.21*cycle+.1*s)*(1.-.89*boost)-.14*Math.abs(bank)
 legs[i].rotation.set(.09+s*.125+.15*cycle-.24*boost,0,s*.11+bank*.08)
 })
 jets.forEach((j,i)=>j.scale.y=(i%2?.51:1)*(.38+boost*1.12+rand()*.16))
}
const fill=new T.DirectionalLight(0xe4f4ff,1.85);fill.position.set(2,5,5);hero.add(fill,fill.target)
let shoulder=0,footCam=0,precision=0
const pos=hero.position,foes=[],shots=[],fx=[]
let yaw,pitch,speed,hp,kills,time,playing=false,damage,notice=0,tilt=false,base,ax=0,ay=0,jx=0,jy=0,drag,keys={}
const throttle=$('throttle')
let cruise
function setCruise(kmh){
 const minimum=Number(throttle.min)
 kmh=Math.max(minimum,Math.min(kmh,Number(throttle.max)))
 if(kmh>0&&grab.active)gripControl.cancel()
 if(cruise!=null&&throttle.valueAsNumber===kmh&&cruise===kmh/3.6)return
 throttle.value=kmh
 const target=throttle.valueAsNumber
 cruise=target/3.6
 $('setSpeed').textContent=target+' km/h'
 $('lever').style.setProperty('--level',100*(target-minimum)/(Number(throttle.max)-minimum)+'%')
 $('lever').style.setProperty('--glow',target===Number(throttle.max)?'#ffbc72':'var(--ice)')
}
$('setSpeed').onpointerdown=e=>{
 e.preventDefault();e.stopPropagation();setCruise(0)
}
throttle.oninput=()=>{setCruise(throttle.value)}
function reset(){
 challenge=threat.value
 campaignUI.reset()
 throttle.max=270;setCruise(50)
 gyroHeld=false;tiltPitch=null;footCam=precision=shoulder=0;pos.set(0,78,145);yaw=pitch=kills=time=damage=0;speed=13;hp=100
 shock.visible=false;flyby=null;shockTime=focusTime=dodgeTime=0;debris.clear();fleetFX.clear();fragments.reset()
 carrier.reset();squad.reset();pulse.reset();director.reset();hostile.clear();pilot.reset();grab.reset()
 for(const m of fragmentsFX)m.count=0
 for(let a of [foes,fx]){a.forEach(o=>o.g.removeFromParent());a.length=0}
 $('contacts').replaceChildren()
 wave=survival=0
 flash.intensity=0
 orbit.reset();bank=0;turnTime=0;$('reverse').classList.remove('on')
 previous=buildingAim=null
 roll=recovery=shake=freeze=combo=chain=points=armor=streak=notice=0
 $('again').hidden=true
 energy.reset(!!ops.drill);abilitiesFX.reset();drive.reset();trails(0,0);feedback.reset();dischargeFX.reset();kick=0;missiles.clear();smokeFX.clear();city.reset()
 bay.select(ops.drill==='bay')
 cam.near=bay.active?.32:.12;cam.far=bay.active?9000:1100;cam.updateProjectionMatrix()
 ops.init()
 const training=ops.drill==='combat'||ops.drill==='defense'||ops.drill==='squad'
 sky.reset(training?1:0);cameraScale=training?1.22:1.6
 pos.set(ops.drill==='capital'?-51:0,ops.drill==='capital'?216:164,148)
 setCruise(ops.drill==='capital'?90:training?0:175);speed=cruise
 if(bay.active){
 bay.reset()
 if(nativeBay&&new URL(location.href).searchParams.get('start')==='towers')pos.set(-191.5,185,-660)
 else pos.set(0,bay.raid?28:2.1,435)
 setCruise(145);speed=cruise
 }
 if(ops.drill==='capital')carrier.start(0,0)
 if(!ops.drill)reinforcements()
 else{wave=1;nextWave=Infinity}
}function message(t){$('msg').textContent=t;notice=2.7}
let gyroHeld=false,tiltPitch=null,sample,angle,lastReading=0,driveX=0,driveY=0,sound
import {turbine} from './turbine.js'
let engine
function audioStart(){
 try{sound??=new AudioContext();sound.resume();engine??=turbine(sound,sector);soundtrack.attach(sound);campaignUI.prepare()}catch{}
}
function cue(name,side){
 if(name==='cannon'||name==='salvo'||name==='warp'||name==='ignite')squad.hear(pos)
 engine?.cue(name,side)
}
for(const id of ['invX','invY','sense','swap','useGyro']){
 const el=$(id)
 try{let value=localStorage.getItem(id)
 if(value!==null){if(id==='sense')el.value=value;else el.checked=value==='true'}}catch{}
 el.oninput=()=>{try{localStorage.setItem(id,id==='sense'?el.value:el.checked)}catch{};read()}
}
function read(){
 if(!sample||!base)return
 const range=49-Number($('sense').value)
 const values=controls(sample,base,range,$('swap').checked,$('invX').checked,$('invY').checked)
 ax=values[0];ay=values[1]
}
import {touchStick} from './touchStick.js'
const resetStick=touchStick($('pad'),$('stick'),(id,x,y)=>{
 drag=id;jx=x;jy=y
},()=>{
 if(tilt&&cruise>0){
 tiltPitch=pitch;base=sample;ax=ay=0
 }
 drag=null;jx=jy=driveX=driveY=0
})
const pointers=new Map()
function release(){
 resetStick();pointers.clear();abilitiesFX.cancel();drive.cancel()
 sky.cancel()
 pad.clear()
 gripControl.cancel()
 orbit.release()
 keys={};driveX=driveY=0
}
let raw,rotationTimer
function recenter(){
 tiltPitch=null;base=sample=null;ax=ay=0;lastReading=performance.now()
}
function centerPhone(){
 angle=phoneAngle(...raw,screen.orientation?.angle,window.orientation,innerWidth>innerHeight)
 base=sample=angles(...raw,angle)
 read()
}
window.addEventListener('deviceorientation',e=>{
 if(!tilt||!Number.isFinite(e.beta)||!Number.isFinite(e.gamma))return
 raw=[e.beta,e.gamma]
 lastReading=performance.now()
 if(!base)return centerPhone()
 sample=angles(...raw,angle)
 read()
})
function rotated(){
 if(!tilt)return
 clearTimeout(rotationTimer)
 rotationTimer=setTimeout(()=>{
 if(!tilt)return
 recenter()
 },400)
}
screen.orientation?.addEventListener?.('change',rotated)
window.addEventListener('orientationchange',rotated)
const ranges=['Near','Medium','Far']
const cameraButton=$('camRange')
let rangeIndex=1
try{
 const saved=ranges.indexOf(localStorage.getItem('vertex.cameraDistance'))
 if(saved>=0)rangeIndex=saved
}catch{}
let rangeBlend=rangeIndex-1
function labelRange(){
 cameraButton.querySelector('span').textContent=rangeIndex===1?'Mid':ranges[rangeIndex]
 cameraButton.setAttribute('aria-label','Camera distance · '+ranges[rangeIndex])
}
function cycleRange(){
 if(!playing||bay.free)return
 rangeIndex=(rangeIndex+1)%ranges.length
 labelRange()
 try{localStorage.setItem('vertex.cameraDistance',ranges[rangeIndex])}catch{}
 message('Camera · '+ranges[rangeIndex])
}
labelRange()
cameraButton.onclick=cycleRange
$('center').onclick=recenter
function fly(sensor){
 release();tilt=sensor
 if(!sensor)ax=ay=0
 if(sensor)read()
 $('center').hidden=!tilt
 $('menu').hidden=true;$('hud').hidden=false;playing=true
}
async function start(sensor){
 if(!ops.applyFlightMode())return
 audioStart()
 if(!time&&!bay.phase)challenge=threat.value
 if(hp<=0||bay.active&&bay.phase===4)reset()

 if(sensor)try{
 const D=window.DeviceOrientationEvent
 if(D&&(!D.requestPermission||await D.requestPermission()==='granted')){
 recenter();fly(true);return
 }
 }catch{}
 fly(false)
 if(sensor)message('Motion access unavailable · Joystick enabled')
}
setInterval(()=>{
 if(tilt&&performance.now()-lastReading>3500){
 if(!base){tilt=false;$('center').hidden=true;message('No motion data · Joystick enabled')}
 else{ax=ay=0}
 }
},400)
$('motion').onclick=()=>start(true);$('touch').onclick=()=>start(false)
function pause(){
 if(!playing)return
 campaignUI.interrupt()
 playing=false;tilt=false;release();engine?.update(false,0,0)
 $('menu').hidden=false;$('hud').hidden=true
 $('title').textContent=hp<=0?'GAME OVER':'PAUSED'
 ops.describe()
 if(!ops.drill)$('record').textContent='SKYBREAK  /  WAVE '+wave+'  ·  '+points+' PTS'
 campaignUI.menu()
 $('again').hidden=false
 $('tip').textContent=hp<=0?'Choose your controls to play again.':'Choose your controls to resume.'
}
$('pause').onclick=pause
document.onvisibilitychange=()=>{if(document.hidden)pause()}
// A second finger can operate any other control without stealing the first.
for(const id of ['fire','hit','throttle']){
 const el=$(id)
 el.onpointerdown=e=>{
 if(e.button!==0||pointers.has(id)||id==='throttle'&&e.pointerType!=='touch')return
 e.preventDefault()
 pointers.set(id,e.pointerId)
 el.setPointerCapture(e.pointerId)
 keys[id]=true
 if(id==='fire')keys.trigger=true
 if(id==='hit')keys.launch=true
 el.onpointermove(e)
 }
 el.onpointermove=e=>{
 if(pointers.get(id)!==e.pointerId)return
 if(id==='throttle'){
 const rect=el.getBoundingClientRect()
 const fraction=clamp((rect.bottom-e.clientY-19)/(rect.height-38),0,1)
 setCruise(Math.round((Number(el.min)+fraction*(el.max-el.min))/5)*5)
 }
 }
 el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
 if(pointers.get(id)!==e.pointerId)return
 pointers.delete(id);keys[id]=false
 if(id==='hit'&&e.type!=='pointerup'){keys.launch=false;sky.cancel()}
 }
}
// Mobile browsers may suppress the second finger's compatibility click.
for(const id of ['scan','prevForm','cycle','stance']){
 const el=$(id)
 el.onpointerdown=e=>{
 if(e.button===0){e.preventDefault();el.click()}
 }
 el.addEventListener('click',e=>{
 if(e.detail)e.stopImmediatePropagation()
 },true)
}
window.onkeydown=e=>{
 if(campaignUI.active){if(['Enter','Escape','Space'].includes(e.code))$('skipShot').click();e.preventDefault();return}
 if(playing&&bay.free&&e.code!=='Escape'){keys[e.code]=true;return}
 if(playing&&!e.repeat){
 if(e.code==='KeyZ')cycleRange()
 if(e.code==='KeyT')orbit.toggle()
 if(e.code==='KeyC')ops.transform()
 if(e.code==='KeyG')sky.change()
 if(/^Digit[123]$/.test(e.code)&&sky.mode!==Number(e.code[5])-1)sky.change(Number(e.code[5])-1)
 if(e.code==='KeyH')beginSpecial()
 if(e.code==='KeyJ')beginGrab()
 if(e.code==='KeyV')emp()
 if(e.code==='KeyL'&&!grab.active)$('stance').click()
 if(e.code==='KeyN')orbit.cycle(1)
 }
 if(playing&&['Space','ShiftLeft','ArrowUp','ArrowDown'].includes(e.code)){
 e.preventDefault()
 setCruise(e.code==='Space'?270:e.code==='ShiftLeft'?0:throttle.valueAsNumber+(e.code==='ArrowUp'?5:-5))
 return
 }
 keys[e.code]=true;if(e.code==='KeyE'&&!e.repeat)keys.launch=true;if(e.code==='Escape')pause();if(e.code==='KeyQ')dodge();if(e.code==='KeyR')nova()}
window.onkeyup=e=>{keys[e.code]=false;if(e.code==='KeyH')endSpecial();if(e.code==='KeyJ')gripControl.up()}
function remove(a,o){o.g.removeFromParent();a.splice(a.indexOf(o),1)}
// The two launch flashes are attached to the suit.
const emitters=arms.map(arm=>{
const elbow=group(arm)
elbow.position.y=-.6
for(const m of [...arm.children]){
 if(m!==elbow&&m.position.y<-.6)elbow.attach(m)
}
const launcher=group(body)
const side=arm.position.x<0?-1:1
launcher.position.set(.47*side,.57,-.14)
part(launcher,steel,0,0,0,.17,.15,.48)
const flare=glow(launcher,0,0,-.32,.93,0xff9326)
flare.visible=false
return {elbow,launcher,flare}
})
// Combine rigid suit panels per bone and finish, preserving all moving joints.
const sharedShapes=new WeakMap()
function panelGeometry(shape){
 let indexed=sharedShapes.get(shape)
 if(!indexed){
 indexed=shape.clone()
 indexed.deleteAttribute('uv')
 if(!indexed.index)indexed=mergeVertices(indexed,1e-6)
 sharedShapes.set(shape,indexed)
 }
 return indexed.clone()
}
const panelFinish=new T.MeshStandardMaterial({vertexColors:true,metalness:.89,roughness:.235})
brushed(panelFinish,patina)
function combinePanels(bone){
 const byMaterial=new Map()
 for(const m of bone.children){
 if(!m.isMesh)continue
 const finish=m.material.isMeshStandardMaterial&&m.material.metalness===.89&&m.material.roughness===.235&&!m.material.map?panelFinish:m.material
 const list=byMaterial.get(finish)||[]
 list.push(m);byMaterial.set(finish,list)
 }
 for(const [material,meshes] of byMaterial){
 if(meshes.length<2)continue
 const pieces=meshes.map(m=>{
 m.updateMatrix()
 const geo=panelGeometry(m.geometry)
 if(material===panelFinish){
 const tint=new Float32Array(geo.attributes.position.count*3)
 for(let i=0;i<tint.length;i+=3)m.material.color.toArray(tint,i)
 geo.setAttribute('color',new T.BufferAttribute(tint,3))
 }
 bone.remove(m)
 return geo.applyMatrix4(m.matrix)
 })
 bone.add(new T.Mesh(mergeGeometries(pieces),material))
 pieces.forEach(g=>g.dispose())
 }
}
for(const bone of [body,helmet,...ports,...boots,...knees,...legs,...arms,...emitters.map(e=>e.elbow)])combinePanels(bone)
// Shape rigid plates after batching, leaving joint lengths and hand sockets intact.
tailorSuit({body,helmet,arms,legs,knees,elbows:emitters.map(e=>e.elbow),ports})
const up=new V(0,1,0)
const city=cityDamage({scene,buildings,facades,blocks,wallMesh,roofMesh,heights,halo,burst,cue})
import {discharge} from './discharge.js'
// The selected environment owns every world-space weapon effect.
const levelParams=new URLSearchParams(location.search)
const weapons=levelParams.get('explore')==='bay'?new T.Group():scene
weapons.userData=scene.userData
const dischargeFX=discharge(weapons)
let kick=0
const missiles=comets({scene:weapons,glow,foes,blocked,hitEnemy,burst,strike:(b,p)=>{
 const roof=p.y>=b.h-.25||p.y>=b.height-.25
 const face=new V(p.x-b.x,0,p.z-b.z).normalize()
 if(roof)face.set(0,1,0)
 fragments.strike(p,roof?'roof':'wall',face)
 if(bay.active)bay.hit(b,p,5)
 else city.strike(b,p)
 },impactFX:dischargeFX.impact})
let buildingAim=null,bank=0
const invertY=$('invertY')
try{
 const saved=localStorage.getItem('invertY')??localStorage.getItem('touchFree')??localStorage.getItem('pullFree')
 if(saved!==null)invertY.checked=saved==='true'
}catch{}
invertY.onchange=()=>{try{localStorage.setItem('invertY',invertY.checked)}catch{}}
function pitchSign(){return invertY.checked?-1:1}
const orbit=makeOrbit($('hud'),(x,y)=>{
 let closest=null,best=44
 for(const f of foes){
 if(!f.visible||f.grabbed||f.g.position.distanceTo(pos)>245||blocked(pos,f.g.position)<1)continue
 const q=f.screen,d=Math.hypot(x-(1+q.x)*app.clientWidth*.5,y-(1-q.y)*app.clientHeight*.5)
 if(d<best){best=d;closest=f}
 }
 buildingAim=null
 if(!closest&&!orbit.pinned){
 const aim=new V(x/app.clientWidth*2-1,1-y/app.clientHeight*2,.5).unproject(cam)
 const far=aim.sub(cam.position).normalize().multiplyScalar(180).add(cam.position)
 const contact={},fraction=blocked(cam.position,far,0,contact)
 if(contact.building&&!contact.building.falling){
 const point=cam.position.clone().lerp(far,fraction)
 buildingAim={building:contact.building,point,until:time+5}
 }
 }
 return closest
},{
 foes,pos,blocked,autoMode:()=>true,selecting:()=>abilitiesFX.selecting,
 enabled:()=>playing&&!ops.paused&&!grab.active&&turnTime<=0,
 view:()=>({yaw:yaw+orbit.x,pitch:pitch+orbit.y}),
 releaseView(){buildingAim=previous=null},
 onFocus(f){
 if(!f){message('No clear target');notice=.62;return}
 buildingAim=null;previous=f
 cue('tick')
 }
})
import {fleetHardware} from "./fleetHardware.js"
const hardware=fleetHardware(glow)
const warmModels=[]
const fleet=buildFleet({hardware,warmModels,raid:weapons!==scene&&levelParams.get('free')!=='1'&&!levelParams.has('start'),scene:weapons,shell,plate,part,group,glow,combinePanels,metal,steel,white,red,gem,ring})
let roll=0,rollSide=1,recovery=0,shake=0,freeze=0,combo=0,chain=0,points=0,armor=0,previous=null,streak=0
let wave=0,nextWave=0,survival=0
function clock(t){return String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0')}
function reinforcements(){
 if(foes.length>=12)return
 wave++
 const flagship=wave%4===0
 if(flagship)carrier.start(clamp(pos.x-Math.sin(yaw)*156,-1380,1380),clamp(pos.z-Math.cos(yaw)*156,-1920,1920))
 const boss=wave%2===0&&!flagship
 const count=Math.min(12-foes.filter(f=>!f.module).length,flagship?4:8)
 const routes=[]
 for(let i=0;i<count;i++){
 const a=yaw+(wave>1&&speed>54?Math.PI:0)+(i-(count-1)/2)*.176
 const d=148+(i%3)*14
 const type=i===0&&boss?3:[4,5,0,1][i%4]
 routes.push([type,pos.x-Math.sin(a)*d,clamp(pos.y+(i%3-1)*12,145,205),pos.z-Math.cos(a)*d,0,wave*20+i])
 }
 foes.push(...fleet(wave,routes))
 nextWave=time+12
 if(wave>1&&!flagship){message('WAVE '+wave+(boss?'  ·  ECLIPSE':'  ·  +'+count+' HOSTILES'));notice=2;cue('locked')}
}
function nova(){
 if(playing&&!ops.paused)sky.deploy()
}
$('nova').onpointerdown=nova
const flash=new T.PointLight(0xff8933,0,16)
weapons.add(flash)
import {combustion} from './combustion.js'
const showFire=combustion(weapons)
const waveShape=new T.RingGeometry(.975,1,56)
const waveMaterials=[0xff8536,0x73f7ff].map(color=>new T.MeshBasicMaterial({color,transparent:true,opacity:.22,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false}))
const sparkMat=new T.MeshBasicMaterial({color:0xffd486})
import {aftermath} from './aftermath.js'
const smokeFX=aftermath(weapons)
// Fixed render objects. One pair of instance streams covers every active
// explosion, including simultaneous missile salvos and collapsing structures.
const capacityFX=nativeBay.lowMemory?24:48
const fragmentsFX=[sparkMat,materials.get(steel)].map(mat=>{
 const mesh=new T.InstancedMesh(cube,mat,capacityFX*22)
 mesh.frustumCulled=false;mesh.count=0
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 weapons.add(mesh)
 return mesh
})
const burstPool=Array.from({length:capacityFX},()=>{
 const g=new T.Group()
 const lamps=[0xff6724,0x32cfff].map(c=>glow(g,0,0,0,1,c))
 const rings=waveMaterials.map(mat=>new T.Mesh(waveShape,mat))
 g.add(...rings)
 return {g,lamps,rings,bits:Array.from({length:22},()=>({m:new T.Object3D(),velocity:new V()}))}
})
const blastDelta=new V(),sparkDir=new V()
function burst(point,large=false,blue=false,silent=false,material=null,axis=null){
 if(large||!blue)smokeFX.ignite(point,large)
 if(engine&&!silent){
 const offset=point.clone().sub(pos)
 engine.impact(material==='wreck'?'blast':material||(large?'blast':'hit'),offset.length(),offset.normalize().dot(new V().setFromMatrixColumn(cam.matrixWorld,0)))
 }
 const entry=burstPool.find(o=>!o.g.parent)||fx.shift()
 const {g,lamps,rings,bits}=entry
 if(!g.parent)weapons.add(g)
 g.position.copy(point)
 const light=lamps[+blue],wave=rings[+blue]
 for(const m of lamps)m.visible=m===light
 for(const m of rings)m.visible=m===wave
 light.scale.setScalar(large?12:4);wave.scale.setScalar(1)
 if(axis)wave.quaternion.setFromUnitVectors(new V(0,0,1),axis)
 else wave.quaternion.copy(cam.quaternion)
 entry.count=large?22:7
 for(let i=0;i<entry.count;i++){
 const bit=bits[i],m=bit.m
 const velocity=bit.velocity.set(rand()-.5,rand()-.5,rand()-.5).normalize().multiplyScalar((large?18:9)*(rand()+.3))
 if(axis)velocity.addScaledVector(axis,(large?10:-5)*(1+i%4*.24))
 bit.metal=large&&i%3===0;m.position.setScalar(0)
 m.scale.setScalar(large&&i%3===0?.31:.035)
 m.scale.z=.36+rand()*.85;m.quaternion.setFromUnitVectors(up,sparkDir.copy(velocity).normalize());m.rotateX(Math.PI/2)
 bit.delay=large?(i%4)*.036:0
 }
 if(large&&material!=='wreck'){
 // Local pressure impulse cannot cross a facade or interrupt a scripted grab.
 for(const unit of foes){
 if(!unit.rig||unit.grabbed||unit.h<=0||unit.practice)continue
 const delta=blastDelta.subVectors(unit.g.position,point),d=delta.length()
 if(d>.5&&d<22&&blocked(point,unit.g.position)===1){
 unit.velocity.addScaledVector(delta,15*(1-d/22)**2/(d*unit.spec.scale))
 }
 }
 }
 Object.assign(entry,{light,wave,t:0,large,blue});fx.push(entry)
 flash.position.copy(point);flash.intensity=large?78:14
}
function particles(dt){
 smokeFX.update(dt)
 flash.intensity*=Math.exp(-dt*14)
 for(const mesh of fragmentsFX)mesh.count=0
 for(let j=fx.length-1;j>=0;j--){
 const o=fx[j]
 o.t+=dt
 const n=o.t/(o.large?.72:.29)
 o.light.scale.setScalar(Math.max(0,1-3*n)*(o.large?16:5))
 o.wave.scale.setScalar((o.large?11:4)*Math.sqrt(n))
 o.wave.visible=(o.large||o.blue)&&n<.38
 if(o.large){
 o.wave.scale.setScalar(22*Math.sqrt(n))
 if(o.t>=.145&&o.t-dt<.145)smokeFX.ignite(o.g.position,false)
 }
 for(let i=0;i<o.count;i++){
 const {m,velocity,delay,metal}=o.bits[i]
 m.visible=o.t>=delay
 if(!m.visible)continue
 velocity.y-=dt*16
 m.position.addScaledVector(velocity,dt)
 m.scale.multiplyScalar(Math.exp(-dt*(metal?1.85:4)))
 if(metal)m.rotation.x+=dt*8
 const mesh=fragmentsFX[+metal]
 m.updateMatrix()
 m.matrix.setPosition(sparkDir.addVectors(m.position,o.g.position))
 mesh.setMatrixAt(mesh.count++,m.matrix)
 }
 if(o.t>=(o.large?1.14:.39))remove(fx,o)
 }
 for(const mesh of fragmentsFX)if(mesh.count)mesh.instanceMatrix.needsUpdate=true
}
import {wreckage} from './action.js'
import {flightDamage,recoil} from './flight-damage.js'
const wreckFloor=(p,h)=>pilot.floor(p,h)
const debris=wreckage(weapons,wreckFloor)
const fleetFX=flightDamage({scene:weapons,smoke:smokeFX,burst,debris,blocked,floor:wreckFloor})
let focusTime=0,dodgeTime=0,flyby=null
const passFocus=new V(),passDirection=new V(),cameraRayRight=new V()
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
// Run on the render clock so the slow motion lasts a real second.
let cameraDelta=0,warpSide=0
function simulationDelta(dt){
 cameraDelta=dt
 const normal=1-.6*T.MathUtils.smoothstep(focusTime,0,.19)
 const dodge=1-.76*T.MathUtils.smoothstep(dodgeTime,0,.22)
 focusTime=Math.max(0,focusTime-dt)
 dodgeTime=Math.max(0,dodgeTime-dt)
 const rate=drive.clock()
 return dt*(drive.active?rate:Math.min(normal,dodge,abilitiesFX.scale(dt)))
}
function openGuard(f){
 f.open=2.6;f.pressure=0;f.wind=0;f.pounce=0;f.stun=.43;f.ready=false
 if(f===previous||f===orbit.target){
 cue('tick')
 if(notice<=0){message('GUARD DOWN  /  RUSH');notice=.64}
 }
}
import {hitFeedback} from './hitFeedback.js'
const feedback=hitFeedback($('hud'))
function hitEnemy(f,amount,close=false,special=false,contact=null){
 if(f.h<=0)return
 if(f.warden&&foes.some(other=>other.echo&&other.h>0)){
 if($('comms').hidden)message('WARDEN  /  BREAK THE ECHOES')
 return
 }
 if(challenge==='blitz')amount*=2
 if(f.site)return bay.hit(f.site,f.g.position,amount)
 const vulnerable=f.open>0
 if(close&&vulnerable&&!special){
 amount*=1.7;f.open=0;focusTime=.17

 }else if(!special&&!close&&!vulnerable){
 if(f.pressureUntil<time)f.pressure=0
 f.pressure=(f.pressure||0)+1;f.pressureUntil=time+2.3
 if(f.pressure>=2)openGuard(f)
 }
 const damage=amount<1&&special?amount:Math.max(1,Math.round(amount))
 // Keep partial gun hits exact across mixed attacks.
 f.h=Math.round((f.h-damage)*6)/6

 if(f.module)carrier.strike(f,close)
 const force=contact?.direction?.clone()||f.g.position.clone().sub(pos).normalize()
 if(!force.lengthSq())force.set(-Math.sin(yaw),0,-Math.cos(yaw))
 if(close){
 f.stun=.46;f.wind=0;f.pounce=0;f.wait=1.1
 f.velocity.copy(force).multiplyScalar(19)
 freeze=.052+Math.min(.036,damage*.004);shake=reducedMotion.matches?0:.23
 if(!drive.running)pad.rumble(Math.min(1,.42+damage*.065),105)
 }else{
 if(!f.rig)f.velocity.addScaledVector(force,1.22)
 shake=Math.max(shake,feedback.hit(f,damage>=1))
 }
 recoil(f,force,contact,damage,close)
 if(f.h>0){
 if(contact)contact.damage=damage
 if(f.rig)fleetFX.damage(f,force,contact)
 if(f.type===3&&!f.enraged&&f.h<=f.spec.hp/2){
 f.enraged=true;f.wait=1.25;f.wind=0
 burst(f.g.position,true);shake=.17
 message(f.spec.name+'  /  PHASE II');cue('locked')
 }
 burst(contact?.point||f.g.position.clone().addScaledVector(force,-1.42*f.spec.scale),false,close,false,null,force)
 return
 }
 if(f.rig&&!f.grabbed)fleetFX.down(f,force)
 else if(f.wings&&f.legs&&pos.distanceTo(f.g.position)<145)debris.scatter(f,force)
 burst(f.g.position,true,close,f.grabbed,null,force)
 if(!reducedMotion.matches)shake=Math.max(shake,.18);if(close)freeze=.106
 combo=chain>0?Math.min(combo+1,5):1;chain=8
 const reward=(100+f.type*100+(close?100:0))*combo
 points+=reward;kills++;energy.reward()
 if(challenge!=='iron')hp=Math.min(100,hp+(close?10:2))

 streak=1.45
 hudText($('combo'),(close?'FINISHER':'KILL')+'  +'+reward+(combo>1?'   ×'+combo:''))
 if(orbit.target===f){
 if(orbit.pinned)orbit.next(f)
 else{
 const handoff=foes.filter(o=>o!==f&&o.h>0&&pos.distanceTo(o.g.position)<82&&blocked(pos,o.g.position)===1)
 .sort((a,b)=>pos.distanceTo(a.g.position)-pos.distanceTo(b.g.position))[0]
 orbit.target=cruise===0&&handoff?handoff:null
 }
 }
 if(previous===f)previous=null
 f.mark.remove();remove(foes,f)
 if(f.module)carrier.destroyed(f)
 if(f.module==='core'&&(ops.drill==='capital'||bay.active)){
 hostile.disrupt();pulse.reset()
 for(const escort of foes){escort.disabled=Infinity;escort.wind=0}
 }
 if(!foes.length&&!ops.drill&&!carrier.active){
 nextWave=Math.min(nextWave,time+3.5)
 message('WAVE '+wave+' CLEARED');notice=2
 }
}
const hostile=hostiles({windowSize:()=>sky.form.dodge,reflectHit(f){openGuard(f);hitEnemy(f,12,false,true)},pilotPosition:pos,deck:(p,y)=>pilot.floor(p,y),scene:weapons,glow,shots,cue,burst,blocked,combinePanels})
const drawRadar=radar($('radar'),$('alert'),$('incoming'))
const director=attackDirector(),squad=squadron()
const carrier=capital({foundry:sector==='fire',hurt:receiveHit,avoid:()=>roll>0||!!abilitiesFX.warp,reward(){energy.reward();focusTime=.28;message('PERFECT DODGE')},scene:weapons,foes,pos,glow,burst,cue,message,shoot,blocked,
 spawn(routes){foes.push(...fleet(Math.max(1,wave),routes))}
})
function shoot(f){
 if(!hostile.fire(f,true))return false
 director.fired(time,wave,f,true)
 return true
}
import {pulseAttack} from './encounters.js'
const pulse=pulseAttack({scene:weapons,pos,cue,blocked,hurt:receiveHit,avoid:()=>roll>0,
 reward(f){
 energy.reward();openGuard(f);armor=2.8;focusTime=.32
 message('PHASE DODGE  /  RUSH');notice=.88
 }})
function receiveHit(amount){
 if(drive.running||roll>0||grab.active||damage>0)return
 director.rest(time+1.75)
 hp-=Math.round(amount*(challenge==='blitz'?2:challenge==='ace'?1.42:challenge==='cadet'?.58:1));damage=.42
 const impact=new V(0,0,1).applyAxisAngle(new V(0,1,0),yaw)
 const to=pos.clone().addScaledVector(impact,Math.min(7,amount*.36))
 if(!pilot.ground&&!pilot.landing&&!pilot.jump)pos.lerp(to,blocked(pos,to,1.7)*.94)
 dischargeFX.impact(pos,true)
 if(!reducedMotion.matches){kick=1;shake=.29}
 chain=0;combo=0
 burst(pos)
}
function incoming(dt){
 const timeToPass=flyby?.t
 hostile.update(dt,pos,cam,receiveHit)
 if(flyby&&(!flyby.flyby||!shots.includes(flyby)))flyby=null
 if(flyby&&timeToPass>.42&&flyby.t<=.42){
 const side=passDirection.subVectors(flyby.g.position,cam.position).dot(cameraRayRight.setFromMatrixColumn(cam.matrixWorld,0))
 cue('flyby',Math.sign(side)||rollSide)
 }
 const dodgeNow=sky.threats(dt)
 pulse.update(dt,foes,shots.length>0)
 drawRadar(pos,yaw+orbit.x,foes,shots,orbit.target||previous,time,orbit.x,sky.form.dodge)
 if(pulse.eta>0){
 $('alert').textContent='PULSE  /  '+(pulse.eta<.68?'DODGE NOW':pulse.eta.toFixed(1)+' s')
 $('alert').classList.toggle('urgent',pulse.eta<.68)
 }
 const {eta,mode}=carrier.weapon
 if(eta>0&&(!pulse.eta||eta<pulse.eta)){
 $('alert').textContent=mode+'  /  '+(eta<.55?'DODGE NOW':eta.toFixed(1)+' s')
 $('alert').classList.toggle('urgent',eta<.55)
 }
 $('skyLocks').classList.toggle('available',recovery<=0&&roll<=0&&!abilitiesFX.warp)
 $('dodge').classList.toggle('ready',(dodgeNow||eta>0&&eta<.55||pulse.eta>0&&pulse.eta<.68)&&recovery<=0)
}

function dodge(){
 if(drive.active||!playing||ops.paused||recovery>0||roll>0||abilitiesFX.warp)return
 if(grab.active)gripControl.cancel()
 keys.launch=false
 const turn=driveX
 rollSide=Math.abs(turn)>.06?Math.sign(turn):-rollSide
 roll=rollDuration;recovery=Math.max(rollDuration,sky.form.recovery)
 const sidestep=foes.some(f=>f.type===7&&(f.wind>0&&f.wind<.55||f.pounce>0)&&f.g.position.distanceTo(pos)<16)
 const threatened=shots.some(s=>!s.evaded)
 const velocity=new V(0,0,-speed).applyEuler(new T.Euler(pitch,yaw,0,'YXZ'))
 const escaped=hostile.avoid(rollSide,velocity)
 if(escaped||sidestep){
 energy.reward()
 if(escaped){
 dodgeTime=1
 flyby=shots.filter(s=>s.flyby).sort((a,b)=>a.t-b.t)[0]
 }
 else focusTime=.31
 recovery=sky.form.recovery;armor=rollDuration+2.7
 if(chain>0)chain=Math.max(4,chain)
 director.rest(time+2.1)
 message('PERFECT DODGE');notice=.72
 cue('roll',rollSide);cue('confirm')
 }else{
 if(threatened){message('TOO EARLY  /  LOCK ACTIVE');notice=.67}
 cue('roll',rollSide)
 }
}
const turnDuration=.46
let turnTime=0,turnSide=1
$('reverse').onpointerdown=reverse
function reverse(){
 if(drive.active||!playing||grab.active||turnTime>0)return
 turnSide=driveX<0?-1:1
 turnTime=turnDuration
 if(!orbit.pinned)orbit.target=null
 buildingAim=previous=null
 keys.launch=false
 $('reverse').classList.add('on')
 cue('roll',turnSide)
}
function reverseStep(dt){
 if(turnTime<=0)return 0
 const before=turnTime/turnDuration
 turnTime=Math.max(0,turnTime-dt)
 const after=turnTime/turnDuration
 // Integrate the half-turn exactly, even if the last frame is short.
 yaw-=turnSide*Math.PI*.5*(Math.cos(Math.PI*after)-Math.cos(Math.PI*before))
 if(!turnTime)$('reverse').classList.remove('on')
 return turnSide*Math.sin(Math.PI*after)
}
$('dodge').onpointerdown=dodge
$('again').onclick=()=>{reset();$('title').textContent='VERTEX';ops.describe();campaignUI.menu()}
const clamp=T.MathUtils.clamp
// Towers are contained in their 44 m lots, including setback floors.
const centralLots=Array.from({length:72*100},()=>[])

const lotIndex=(i,j)=>(i+36)*100+j+50
for(const t of towers)centralLots[lotIndex(Math.floor(t.x/44),Math.floor(t.z/44))].push(t)
const lots=centralLots
waterClock.expand(true)
for(const t of waterClock.outer)lots[lotIndex(Math.floor(t.x/44),Math.floor(t.z/44))].push(t)
const emptyLot=[]
function currentLot(p){
 if(bay.active)return emptyLot
 const i=Math.floor(p.x/44),j=Math.floor(p.z/44)
 return i>=-36&&i<36&&j>=-50&&j<50?lots[lotIndex(i,j)]:emptyLot
}
// Every facade fits inside a 32 m footprint, leaving at least 6 m
// to its lot boundary. Preserve the original traversal order for ties.
function blocked(p,q,padding=0,contact=null){
 if(bay.active)return bay.clip(p,q,padding,contact,carrier.clip(p,q,padding,contact))
 const dx=q.x-p.x,dy=q.y-p.y,dz=q.z-p.z
 const inset=6-padding
 const left=Math.max(-36,Math.floor((Math.min(p.x,q.x)+inset)/44))
 const right=Math.min(35,Math.floor((Math.max(p.x,q.x)-inset)/44))
 const front=Math.max(-50,Math.floor((Math.min(p.z,q.z)+inset)/44))
 const back=Math.min(49,Math.floor((Math.max(p.z,q.z)-inset)/44))
 const minY=Math.min(p.y,q.y)
 let limit=carrier.clip(p,q,padding,contact)
 for(let i=left;i<=right;i++){
 let low=front,high=back
 // Clip long diagonal sweeps to the rows reached in this column.
 if(dx&&front+1<back&&left!==right){
 const a=(i*44+inset-p.x)/dx,b=((i+1)*44-inset-p.x)/dx
 const z0=p.z+dz*clamp(a,0,1),z1=p.z+dz*clamp(b,0,1)
 low=Math.max(low,Math.floor((Math.min(z0,z1)+inset)/44))
 high=Math.min(high,Math.floor((Math.max(z0,z1)-inset)/44))
 }
 for(let j=low;j<=high;j++){
 const lot=lots[lotIndex(i,j)]
 for(let k=0;k<lot.length;k++){
 const t=lot[k]
 if(minY>t.h+.28)continue
 const x=t.w/2+padding,z=t.d/2+padding
 let a=(t.x-x-p.x)/(dx||.000001),b=(t.x+x-p.x)/(dx||.000001),c=(t.z-z-p.z)/(dz||.000001),d=(t.z+z-p.z)/(dz||.000001)
 const top=t.h+.28
 const start=Math.max(0,Math.min(a,b),Math.min(c,d),dy<0?(top-p.y)/dy:0)
 const end=Math.min(1,Math.max(a,b),Math.max(c,d),dy>0?(top-p.y)/dy:1)
 if(start<=end&&start<limit){
 limit=start
 if(contact){
 contact.building=t.owner
 if(contact.normal){
 if(dy<0&&start===(top-p.y)/dy)contact.normal.set(0,1,0)
 else if(start===Math.min(a,b))contact.normal.set(-Math.sign(dx),0,0)
 else contact.normal.set(0,0,-Math.sign(dz))
 }
 }
 }
 }
 }
 }
 return limit
}

import {flightSurfaces} from './hardware.js'
const surfaces=flightSurfaces({body,group,shell,part,combinePanels,lacquer,garnet,graphite,steel,brass,cyan,glow})
const renderFlight=flightCamera(r,asphalt)
function view(orient=true){
 const angle=yaw+orbit.x,elevation=clamp(pitch+orbit.y,-1.25,1.29)
 if(orient)hero.rotation.y=yaw

 const rush=T.MathUtils.smoothstep(speed,8,57)
 // Keep the pilot in the lower third when accelerating. The offset gives
 // the flight path and exhaust parallax even during a straight pass.
 const chase=rush*(1-precision)*(1-.74*shoulder)
 const pull=reducedMotion.matches?0:abilitiesFX.zoom
 let off=new V(shoulder+1.33*chase*(1-.95*pull),2.64-.81*pull-.21*rush,8.18-2.15*Math.abs(shoulder)).applyAxisAngle(new V(1,0,0),elevation).applyAxisAngle(new V(0,1,0),angle)
 const frameShift=new V((1-shoulder)*(1.29*precision+.58*footCam),-.55*precision-.83*footCam-.51*precision*shoulder,-1.06*precision-.98*footCam-2.6*chase-.89*precision*shoulder)
 frameShift.applyAxisAngle(new V(1,0,0),elevation).applyAxisAngle(new V(0,1,0),angle)
 off.add(frameShift)
 // Follow the smaller suit closer at street level, with room to see the road.
 off.multiplyScalar(1-.16*precision-.17*footCam-.09*rush)
 const scenic=bay.active?T.MathUtils.smoothstep(cameraScale,1.22,1.6):0
 if(scenic)off.lerp(new V(0,.72,4.46).applyAxisAngle(new V(1,0,0),elevation).applyAxisAngle(up,angle),scenic)
 // Preserve each form’s framing and leave room for the cinematic push-in.
 const nearAmount=(.26-.11*scenic)*(1-abilitiesFX.zoom)
 const distanceFactor=1+rangeBlend*(rangeBlend<0?nearAmount:.53)
 off.multiplyScalar(distanceFactor*cameraScale*(1-.25*T.MathUtils.smoothstep(cameraScale,1.22,1.6))*(reducedMotion.matches?1:1-.39*abilitiesFX.zoom+.17*abilitiesFX.surge))
 // Ease outside the wake during the pass, keeping the nose in view.
 const reveal=reducedMotion.matches?0:abilitiesFX.surge*T.MathUtils.smoothstep(1.5-abilitiesFX.warp,0,.36)
 if(reveal)off.add(new V(10.5,3,4).applyAxisAngle(new V(1,0,0),elevation).applyAxisAngle(up,angle).multiplyScalar(reveal))
 // Swing to a three-quarter view to reveal both hands and the landing point.
 const hold=grab.camera
 if(hold>.001){
 const side=new V(3.45,1.07,3.14)
 const arc=grab.landing.clone().sub(pos)
 const tilt=clamp(Math.atan2(-arc.y,Math.hypot(arc.x,arc.z)),0,1.27)
 const track=new V(3.65,5.3*Math.sin(tilt)+.52,5.3*Math.cos(tilt))
 side.lerp(track,grab.aimView).applyAxisAngle(up,angle)
 if(grab.wide)side.multiplyScalar(1.52)
 off.lerp(side,hold)
 }
 cam.position.copy(pos).add(off)
 cam.position.y=Math.max(.82,cam.position.y)
 const distance=blocked(pos,cam.position,.25)
 if(distance<1)cam.position.copy(pos).addScaledVector(off,Math.max(.18,distance-.04))
 cam.rotation.set(elevation-.109+.158*scenic+.016*footCam-rush*.058,angle,-bank*(.076+rush*.19-.061*precision)-rollSide*.054*envelope(roll),'YXZ')
 if(reveal){
 const normal=cam.quaternion.clone()
 cam.lookAt(pos)
 cam.quaternion.slerp(normal,1-.89*reveal)
 }
 if(hold>.001){
 const base=cam.quaternion.clone()
 const focus=new V(0,.17,-1.53).applyAxisAngle(up,angle).add(pos)
 cam.lookAt(focus)
 if(grab.aimView>0){
 const close=cam.quaternion.clone()
 cam.lookAt(grab.landing)
 cam.quaternion.slerp(close,1-grab.aimView*.32)
 }
 base.slerp(cam.quaternion,hold)
 cam.quaternion.copy(base)
 }
 if(!reducedMotion.matches){
 cam.position.x+=Math.sin(time*141)*shake;cam.position.y+=Math.cos(time*193)*shake
 if(kick>0){
 const t=1-kick,envelope=kick*kick
 cam.translateZ(.56*envelope*Math.sin(12*t))
 cam.rotateX(.037*envelope*Math.sin(18*t))
 cam.rotateZ(.025*envelope*Math.sin(26*t))
 }
 }
 if(!reducedMotion.matches&&abilitiesFX.charge){
 const t=abilitiesFX.phase,k=abilitiesFX.charge**1.6
 cam.translateX(k*(.068*Math.sin(83*t)+.041*Math.sin(117*t)))
 cam.translateY(k*(.05*Math.cos(97*t)+.039*Math.sin(63*t)))
 cam.rotateZ(.014*k*Math.sin(69*t))
 }
 if(drive.charging&&!reducedMotion.matches){
 const k=drive.power(),t=drive.phase
 cam.translateX(k*k*(.09*Math.sin(t*78)+.035*Math.sin(t*131)))
 cam.translateY(k*k*.075*Math.cos(t*93))
 cam.rotateZ(.016*k*k*Math.sin(t*54))
 }
 const closeup=reducedMotion.matches?0:T.MathUtils.smoothstep(1-dodgeTime,0,.15)*T.MathUtils.smoothstep(dodgeTime,0,.24)
 // Frame the closest flyby without moving the aim or the flight controls.
 const pass=flyby?.flyby&&shots.includes(flyby)?flyby:null
 const crossing=pass?Math.exp(-((pass.t-.42)**2)/.005):0
 cam.userData.evasion=reducedMotion.matches?0:dodgeTime*rollSide
 if(closeup){
 const base=cam.quaternion.clone()
 passFocus.copy(pos)
 if(pass){
 passDirection.subVectors(pass.g.position,pos)
 const weight=1-T.MathUtils.smoothstep(passDirection.length(),4,21)
 passFocus.addScaledVector(passDirection.clampLength(0,4),.37*weight)
 }
 cam.lookAt(passFocus)
 cam.quaternion.slerp(base,1-.78*closeup)
 cam.rotateZ(rollSide*closeup*(.095+.057*crossing))
 }
 cam.fov=59+(reducedMotion.matches?0:drive.power()*(drive.charging?6:12)-drive.strike*15)-25*scenic+(reducedMotion.matches?0:abilitiesFX.boost*5-22*abilitiesFX.zoom+16*abilitiesFX.surge)-(12+3*crossing)*closeup+5*envelope(roll)*(1-closeup)+Math.min(speed,54)*.25-6*Math.abs(shoulder)-9*hold;cam.updateProjectionMatrix()
 cam.updateMatrixWorld()
}
const cameraRay=new V(),toEnemy=new V()
function tick(dt){
 survival+=dt
 energy.recover(dt)
 abilitiesFX.update(dt,keys.fire||keys.KeyF||pad.fire)
 rangeBlend=reducedMotion.matches?rangeIndex-1:T.MathUtils.damp(rangeBlend,rangeIndex-1,10,dt)
 cameraScale=T.MathUtils.damp(cameraScale,[1.6,1.22,.93][sky.mode],6,dt)
 if(freeze>0){freeze-=dt;return}
 kick=Math.max(0,kick-dt/.34)
 roll-=dt;recovery-=dt;armor-=dt;chain-=dt;streak-=dt;shake*=Math.exp(-dt*12)
 time+=dt;waterClock.value=time
 const coordinated=bay.active||!ops.drill||ops.drill==='squad'||ops.drill==='capital'
 const pendingBoss=carrier.active
 carrier.update(dt,pilot)
 if(pendingBoss&&!carrier.active){
 nextWave=time+6
 if(ops.drill==='capital'||bay.active)for(const f of [...foes])if(!f.grabbed){f.h=0;f.mark.remove();remove(foes,f)}
 }
 if(!ops.drill&&!carrier.active&&time>=nextWave)reinforcements()
 if(coordinated)squad.update(dt,foes,pos,blocked)
 damage-=dt;notice-=dt
 if(notice<=0)$('msg').textContent=''
 const fine=cruise===0
 $('pad').classList.toggle('fine',fine)
 const [lx,ly,rx,ry]=pad.axes
 const onFoot=pilot.ground||!!pilot.jump
 const standing=fine&&(speed<4||onFoot||pilot.landing)
 // At zero throttle the stick controls walking or level hover.
 const hovering=fine&&!onFoot&&!pilot.landing
 const touchGain=.3+.7*Math.hypot(jx,jy)
 const useTilt=drag==null&&!pad.active&&!orbit.pinned
 if(tilt&&gyroHeld!==orbit.pinned){
 gyroHeld=orbit.pinned
 if(drag==null&&!pad.active)driveX=driveY=0
 if(!gyroHeld&&sample){base=sample;ax=ay=0;tiltPitch=pitch}
 }
 if(orbit.pinned)tiltPitch=null
 const inputX=drag!=null?jx*touchGain:(pad.active?lx:useTilt?ax:0)+(keys.KeyD?1:0)-(keys.KeyA?1:0)
 const inputY=drag!=null?jy*touchGain*(fine?1:pitchSign()):(useTilt?ay:0)+(-ly+(keys.KeyW?1:0)-(keys.KeyS?1:0))*(hovering||onFoot&&fine?1:pitchSign())
 const selecting=abilitiesFX.selecting
 if(selecting){
 const side=Math.abs(rx)>Math.abs(inputX)?rx:inputX
 if(Math.abs(side)<.25)warpSide=0
 else if(Math.abs(side)>.55&&Math.sign(side)!==warpSide){
 warpSide=Math.sign(side);orbit.cycle(warpSide)
 }
 }else warpSide=0
 const smooth=1-Math.exp(-dt*(fine&&Math.hypot(inputX,inputY)<.04?28:!fine&&sky.mode===1&&!(tilt&&useTilt)?6:10))
 driveX+=smooth*(clamp(inputX,-1,1)-driveX)
 driveY+=smooth*(clamp(inputY,-1,1)-driveY)
 if(selecting)driveX=driveY=0
 if(rx||ry)orbit.look(-rx*dt*2.9,-ry*dt*1.85,cruise>0)
 const surgeRoll=envelope(roll)
 let startYaw=yaw,startPitch=pitch
 const turn=reverseStep(dt)
 bank+=(clamp((hovering?0:driveX)+turn*1.5,-1,1)-bank)*(1-Math.exp(-dt*12))
 if(grab.active||selecting){orbit.release()}
 else{
 if(fine)tiltPitch=null
 const touchFlight=!fine&&drag!=null
 const manual=!fine&&(touchFlight||pad.active||!tilt||orbit.pinned)
 if(manual&&!inputX)driveX=0
 yaw-=driveX*dt*(abilitiesFX.warp?.14:abilitiesFX.burning?.64:1)*((fine&&sky.mode===1?2.5:sky.turnRate())+.36*surgeRoll)
 if(touchFlight){
 // Relative stick travel changes the nose angle, neutral holds it.
 if(!inputY)driveY=0
 pitch=clamp(pitch+driveY*dt*1.42,-1.18,1.18)
 }else if(fine||inputY||!manual&&tiltPitch!==null){
 const target=fine?0:clamp((manual?0:(tiltPitch??0))+driveY*1.04,-1.18,1.18)
 pitch+=(target-pitch)*dt*5
 }else driveY=0
 }
 if(pilot.ground)speed=0
 const goal=abilitiesFX.burning?400/3.6:cruise
 if(abilitiesFX.warp){speed=1200/3.6;warpFrom.copy(pos)}
 else speed+=(goal-speed)*(1-Math.exp(-dt*(goal<speed?4.5:2.8)))
 pilot.movePilot(dt,{hoverSpeed:sky.form.hover,yaw,pitch,x:driveX,y:driveY,speed,cruise,roll:surgeRoll,side:rollSide,
 active:!grab.active&&!drive.active})
 drive.update(dt)
 if(sky.mode===2)hudText(special,drive.charging?drive.locks.length+'/8':drive.running?'STRIKE':'DRIVE')
 if(abilitiesFX.warp){
 const fraction=blocked(warpFrom,pos,.45)
 if(fraction<1)pos.lerp(warpFrom,1-fraction)
 abilitiesFX.sweep(dt,warpFrom)
 if(!abilitiesFX.warp)speed=cruise
 }
 if(shock.visible){
 shockTime=Math.max(0,shockTime-dt)
 shock.visible=shockTime>0
 shock.material.opacity=.71*shockTime/.38
 shock.scale.setScalar(15*Math.sqrt(1-shockTime/.38))
 }
 grab.update(dt)
 if(grab.active){
 yaw+=Math.atan2(Math.sin(grab.yaw-yaw),Math.cos(grab.yaw-yaw))*(1-Math.exp(-dt*16))
 pitch+=(clamp(grab.pitch*.56,-.73,.64)-pitch)*(1-Math.exp(-dt*9))
 }
 hudText($('stance'),pilot.ground||pilot.jump?'LAUNCH':pilot.landing?'ABORT':'LAND')

 const easeCam=1-Math.exp(-dt*6)
 const nearDeck=pilot.landing?1-T.MathUtils.smoothstep(pos.y-pilot.floor(pos,pos.y+.5)-feet,0,8):0
 footCam+=((pilot.ground||pilot.jump?1:nearDeck)-footCam)*easeCam
 precision+=((standing?1:0)-precision)*easeCam
 const gait=pilot.ground?(pilot.move>5?'RUN':'WALK'):'HOVER'
 if($('pad').dataset.gait!==gait)$('pad').dataset.gait=gait
 const limitX=bay.active?2200:1545,limitZ=bay.active?2600:2175
 if(Math.abs(pos.x)>limitX||Math.abs(pos.z)>limitZ){yaw+=Math.PI;pos.x=clamp(pos.x,1-limitX,limitX-1);pos.z=clamp(pos.z,1-limitZ,limitZ-1);message(bay.active?'Returning to the bay':'Returning to the city')}
 for(const port of ports){
 const deploy=sky.locks.length>0||armor>0
 port.position.y+=((deploy?.69:.45)-port.position.y)*(1-Math.exp(-dt*11))
 port.rotation.x=deploy?-.24:0
 }
 const firing=!grab.active&&!!(keys.fire||keys.trigger||keys.KeyF||pad.fire)

 for(const emitter of emitters)emitter.elbow.rotation.set(0,0,0)
 pose(bank,Math.min(1,speed/40))
 if(standing||pilot.landing){
 pilot.animate(bank,pitch,surgeRoll,rollSide)
 if(!pilot.ground&&!pilot.jump&&!pilot.landing&&roll<=0){
 const breathe=.5+.5*Math.sin(2.15*time)
 const weight=precision*(1-shoulder)
 body.position.y+=.098*breathe
 body.rotation.y+=weight*(.29+.086*breathe)
 helmet.rotation.y-=weight*.29
 arms[0].rotation.x-=.28*weight
 arms[1].rotation.x+=.14*weight
 emitters[0].elbow.rotation.x=.31*weight
 legs[0].rotation.x+=(.36+.15*breathe)*weight
 knees[0].rotation.x-=.27*weight
 legs[1].rotation.x-=.23*weight
 }
 if(pilot.landing&&!pilot.jump){
 body.rotation.x=-.51
 arms[0].rotation.x=-.63;arms[1].rotation.x=.43
 legs[0].rotation.x=1.15;knees[0].rotation.x=-1.27
 }else if(pilot.impact>0){
 const brace=pilot.brace*Math.sin(Math.PI*pilot.impact/.38)
 body.rotation.x-=brace*.54;body.rotation.y-=brace*.45
 legs[0].rotation.x+=brace*.63;arms[1].rotation.x+=brace*.87
 }
 if(pilot.ground){
 for(let i=0;i<2;i++){
 const run=T.MathUtils.smoothstep(pilot.move,.5,5.5)
 emitters[i].elbow.rotation.x=.34+run*(1.02-.17*Math.sin(pilot.step+i*Math.PI))
 }
 if(orbit.target&&roll<=0){
 const guard=1-Math.min(1,pilot.move/7)
 helmet.rotation.y+=.12*guard
 emitters[1].elbow.rotation.x+=.69*guard
 arms[0].rotation.x+=.35*guard
 }
 }
 }
 if(damage>0)body.rotation.x+=.46*Math.sin(damage/.42*Math.PI)
 if(roll>0&&pilot.ground){
 const n=1-roll/rollDuration,k=surgeRoll
 body.position.y-=.56*k
 body.rotation.z=-rollSide*2*Math.PI*n*n*(3-2*n)
 body.rotation.x-=.6*k
 for(let i=0;i<2;i++){
 legs[i].rotation.x+=1.29*k
 knees[i].rotation.x-=1.52*k
 arms[i].rotation.x+=1.65*k
 emitters[i].elbow.rotation.x+=.84*k
 }
 }else if(roll>0)applyRoll(body,arms,legs,jets,pitch,bank,roll,rollSide)
 if(!grab.active&&roll<=0)pilot.settlePose(dt,cruise)
 surfaces.update(dt,speed,cruise,bank,grab.reaching,surgeRoll,!pilot.ground)
 for(let i=0;i<ports.length;i++)ports[i].rotation.z=(i?1:-1)*(.06+.25*clamp(speed/58,0,1)+.041*Math.sin(time*3))
 grab.pose()
 if(drive.active){
 const k=drive.power(),punch=drive.strike
 body.rotation.x=-.28-.58*punch
 body.rotation.y=(drive.hand?1:-1)*punch*.5
 for(let i=0;i<2;i++){
 const thrust=i===drive.hand?punch:0
 arms[i].rotation.set(-.7*k+2.3*thrust,0,(i?1:-1)*(.43-.34*thrust))
 emitters[i].elbow.rotation.x=1.65*k*(1-thrust)
 legs[i].rotation.x=i===drive.hand?-.54*k:.48*k
 }
 }
 {
 const progress=1-Math.max(0,roll)/rollDuration
 sky.pose(dt,sky.mode,pitch,bank,-rollSide*2*Math.PI*progress*progress*(3-2*progress),speed,cruise,driveY,abilitiesFX.boost)
 }
 if(!grab.active&&!drive.running){
 orbit.compensate(yaw-startYaw,pitch-startPitch)
 orbit.update(selecting?Math.max(dt,cameraDelta):dt,pos,yaw,pitch,!hovering&&(!standing||pilot.move>.3))
 }
 if(drive.running&&drive.dir.lengthSq())hero.rotation.y=Math.atan2(-drive.dir.x,-drive.dir.z)
 view(!grab.active&&!drive.running)
 grab.draw(cam,time)
 cameraRay.subVectors(pos,cam.position).normalize()
 let lock=null,best=Infinity,next=null,closest=Infinity
 for(const f of foes){
 if(f.disabled===Infinity&&!f.grabbed){
 f.g.position.y+=dt*40
 f.g.position.x+=dt*(f.id%2?88:-88)
 }else if(!f.module&&!f.grabbed)flyEnemy(f,f.disabled>0?dt/3:dt,time,pos,blocked,shoot,32)
 if(f.slam){
 const {point,building}=f.slam
 f.slam=null
 if(building){
 if(bay.active)bay.hit(building,point,6)
 else city.strike(building,point)
 }else burst(point,true)
 f.stun=Math.max(f.stun,.68);f.open=Math.max(f.open||0,1.4)
 }
 if(!f.module&&f.disabled>0){
 f.disabled=Math.max(0,f.disabled-dt)
 f.wind=f.pounce=0;f.contact=false;f.ready=false
 }
 // A nearby enemy behind the pilot can engulf the camera at touchdown.
 if(f.rig){
 if(f.grabbed)for(const w of f.rig.wings)w.signal.visible=false
 fleetFX.trail(f,dt)
 }
 f.hull.visible=true
 if(footCam>.12&&!f.grabbed){
 toEnemy.subVectors(f.g.position,cam.position)
 const depth=toEnemy.dot(cameraRay)
 const radius=(f.type===7?3.55:2.7)*f.spec.scale
 if(depth<cam.position.distanceTo(pos)-.25&&depth> -radius&&toEnemy.lengthSq()-depth*depth<radius*radius)f.hull.visible=false
 }
 if(f.open>0)f.open-=dt
 if(f.sentry&&!f.shadow){
 f.shadow=pilot.shadow.clone()
 f.shadow.material=pilot.contactMaterial
 f.shadow.scale.set(f.type===7?2.5:1.8,1,2.68)
 f.shadow.position.set(0,.26-f.home.y,0)
 f.shadow.visible=true;f.g.add(f.shadow)
 }
 if(f.sentry)f.shadow.visible=true
 if(f.contact){f.contact=false;receiveHit(f.spec.damage)}
 if(f.type===7&&f.wind>0&&notice<=0)message('POUNCE  /  DODGE')
 const p=f.g.position,d=p.distanceTo(pos),q=f.screen.copy(p).project(cam)
 if(!f.grabbed&&d<closest){next=f;closest=d}

 const onscreen=q.z<1&&q.z>0&&Math.abs(q.x)<.97&&Math.abs(q.y)<.93
 const clear=onscreen&&d<480&&blocked(cam.position,p)===1
 f.visible=clear
 hudHidden(f.mark,!f.visible)
 if(!f.visible)continue
 f.mark.style.opacity=clear?'1':'.62'
 f.mark.style.left=(50+q.x*50)+'%';f.mark.style.top=(50-q.y*50)+'%'
 const rankDrive=drive.locks.indexOf(f)
 const markerClass='contact'+(rankDrive>=0?' overdrive':'')+(f.wind>0?' charging':'')+(f.type===3?' boss':'')
 +(f.module?(f.module==='relay'?' relay':' system'):'')
 if(f.mark.className!==markerClass)f.mark.className=markerClass
 const markerText=bay.active&&f.module&&f.site?'◆':f.module?'':(d>115&&(d<225||f===orbit.target||f.type===3))?Math.round(d)+' m':''
 hudText(f.mark,rankDrive>=0?'0'+(rankDrive+1):markerText)
 if(f.grabbed){f.mark.hidden=true;continue}
 if(orbit.pinned&&f!==orbit.target)continue
 if(!clear||d>(f.module?220:115)||blocked(pos,p)<1)continue
 const rank=Math.hypot(q.x,q.y-.12)+.003*d-(f===previous ? .23 : 0)-(orbit.target===f?3:0)
 if(rank<best){lock=f;best=rank}

 }
 if(coordinated&&!squad.regrouping&&!pulse.source&&shots.length<3&&roll<=0){
 const attacker=director.choose(time,foes,pos)
 if(attacker){
 cue('enemy'+attacker.type,clamp(attacker.screen.x,-1,1)*.58)
 }
 }
 const boss=foes.find(f=>f.type===3)
 const inBattle=boss&&(boss.active||boss===orbit.target)
 hudHidden($('bossBar'),!!ops.drill&&!bay.raid||!(inBattle||carrier.active))
 if(carrier.active){
 $('phase').textContent=(sector==='fire'?'CINDER':'VESPER')+'  /  '+carrier.status
 $('bossLife').style.width=100*carrier.health+'%'
 }else if(inBattle){
 $('phase').textContent=boss.spec.name+(boss.enraged?'   /   II':'   /   I')
 $('bossLife').style.width=(100*boss.h/boss.spec.hp)+'%'
 }
 let aimPoint=null
 if(buildingAim){
 const {building,point,until}=buildingAim
 const projected=point.clone().project(cam)
 if(building.falling||time>until||Math.abs(projected.x)>1||Math.abs(projected.y)>1||projected.z>1||orbit.target)buildingAim=null
 else{lock=null;aimPoint=projected}
 }
 previous=lock
 if(!orbit.pinned&&orbit.target&&orbit.target.g.position.distanceTo(pos)>500)orbit.target=null
 const target=$('target'),point=aimPoint||lock?.screen
 target.style.left=(point?50+point.x*50:50)+'%';target.style.top=(point?50-point.y*50:41)+'%'
 target.classList.toggle('lock',!!lock||!!aimPoint)
 $('enemyBox').classList.toggle('closeRange',!!lock&&lock.g.position.distanceTo(pos)<20&&point.y<.39)
 if(lock){
 lock.mark.hidden=!drive.locks.includes(lock)
 $('enemy').textContent=(orbit.target===lock?'◆ ':'')+lock.spec.name+(lock.rig?.stage===2?' / CRITICAL':lock.open>0?' / OPEN':'')+' · '+Math.round(pos.distanceTo(lock.g.position))+' m'
 $('enemyLife').style.width=(100*lock.h/lock.spec.hp)+'%'
 }
 if(aimPoint){
 const b=buildingAim.building
 $('enemy').textContent=(b.kind?.toUpperCase()||'TOWER')+' · '+Math.ceil(b.life)+'/'+b.max
 $('enemyLife').style.width=(100*b.life/b.max)+'%'
 }
 hudHidden($('enemyBox'),!lock&&!aimPoint)
 $('target').classList.toggle('broken',!!lock&&lock.open>0)
 $('dodge').style.setProperty('--cd',Math.min(100,100*Math.max(0,recovery)/sky.form.recovery)+'%')
 hudText($('dodgeText'),recovery>0?recovery.toFixed(1)+' s':'DODGE')
 $('fire').classList.toggle('ready',armor>0)
 hudHidden($('counter'),armor<=0||roll>0)
 if(armor>0)$('counter').textContent='PERFECT DODGE  ·  '+armor.toFixed(1)+' s'
 hudHidden($('combo'),streak<=0)
 const nav=orbit.target||next
 hudHidden($('nav'),!nav||nav.grabbed||nav===lock||!!inBattle)
 if(nav){
 const heading=Math.atan2(nav.g.position.x-pos.x,pos.z-nav.g.position.z)+yaw+orbit.x
 $('arrow').style.transform='rotate('+heading+'rad)'
 const delta=nav.g.position.y-pos.y
 $('distance').textContent=nav.spec.name+'  '+Math.round(nav.g.position.distanceTo(pos))+' m'+(Math.abs(delta)>26?(delta>0?' ↗':' ↘'):'')
 }
 grabCandidate=lock&&!lock.module&&lock.type!==3&&!lock.sentry&&pos.distanceTo(lock.g.position)<=42?lock:null
 const robot=sky.mode===2
 gripControl.update(!drive.active&&robot&&energy.value>=grabCost&&grabCandidate&&grab.ready&&!pilot.ground&&!pilot.landing&&roll<=0&&turnTime<=0,keys,pad)
 if(grab.active){keys.launch=keys.trigger=false}
 const launching=!!(keys.hit||keys.KeyE||pad.hit||keys.launch)
 debris.update(dt);fleetFX.update(dt);fragments.update(dt)
 if(grab.active||drive.active)sky.cancel()
 sky.update(dt,!drive.active&&firing&&!(robot&&(launching||sky.locks.length)),!grab.active&&!drive.active&&launching,lock,false)
 keys.trigger=keys.launch=false
 missiles.update(dt,cam);if(!bay.active)city.update(dt)
 incoming(dt);particles(dt);feedback.update(dt,cam)
 dischargeFX.update(dt,cam,pos,foes,reducedMotion.matches?0:dodgeTime,rollSide,flyby)
 $('hud').style.boxShadow=damage>0?'inset 0 0 55px #ff1739':armor>0?'inset 0 0 22px #f99b35aa':''
 $('life').style.width=Math.max(hp,0)+'%'
 hudText($('score'),'◆ '+Math.max(0,hp)+'  /  '+kills+(kills===1?' KILL':' KILLS')+'  ·  '+Math.round((cruise===0&&speed<4?pilot.move:speed)*3.6)+' km/h')
 if(!ops.drill)$('mission').textContent=clock(survival)+' · W'+wave+' · '+points+' PTS · '+squad.phase
 ops.update(time)
 if(bay.active)bay.tick(dt,time)
 if(hp<=0)pause()
}
import {grapple} from './grapple.js'
import {gripInput} from './gripInput.js'
import {fracture} from './fracture.js'
const fragments=fracture(weapons)


const shock=new T.Mesh(new T.RingGeometry(.79,1,64).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x9eeaff,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
let shockTime=0
shock.visible=false;weapons.add(shock)
import {breakwater} from './breakwater.js'
const bay=breakwater({combat:{foes,carrier,burst,message,cue,spawn:routes=>{const units=fleet(2,routes);for(const f of units)f.ceiling=1100;foes.push(...units)},shake:n=>{if(!reducedMotion.matches)shake=Math.max(shake,n)},reward:()=>{points+=500;energy.reward()},score:()=>({kills,points,hp})},pos,hero,original:scene,asphalt,patina,cam,renderer:r,release,controls:()=>({keys,pad})})
if(weapons!==scene)bay.scene.add(weapons)
const pilot=locomotion({pos,bay,deck:carrier.deck,separateHull:carrier.separate,lot:currentLot,separateCars:traffic.separate,body,helmet,legs,knees,boots,arms,jets,setCruise,cue,notify:message,landFX(landingSpeed){
 const heavy=landingSpeed>35
 const nearby=foes.filter(f=>f.sentry&&pos.distanceTo(f.g.position)<35).sort((a,b)=>pos.distanceTo(a.g.position)-pos.distanceTo(b.g.position))
 if(nearby.length&&!orbit.pinned&&!orbit.free){orbit.target=nearby[0]}
 shake=heavy?.34:.13
 if(heavy){
 shock.position.copy(pos);shock.position.y-=feet-.115;shock.visible=true;shockTime=.38
 }
 if(heavy)engine?.impact('ground',0,0)
 burst(pos.clone().add(new V(0,.25-feet,0)),false,true,heavy)
 for(const f of [...foes]){
 const d=pos.distanceTo(f.g.position)
 if(d<(heavy?15:8)&&blocked(pos,f.g.position)===1){
 hitEnemy(f,heavy?6:3,true)
 f.velocity.y+=heavy?12:4
 }
 }
}})
let grabCandidate=null
const grab=grapple({scene:weapons,pos,body,hero,helmet,arms,legs,knees,emitters,foes,blocked,hit:hitEnemy,cue,
 contact(f,rush){
 if(rush){if(!reducedMotion.matches)shake=.14;cue('boost');return}
 shake=.084;focusTime=.15
 cue('clamp')
 },
 launched(angle,elevation){
 yaw=angle;pitch=clamp(elevation,-1.1,.85)
 if(!orbit.free)orbit.target=grab.subject
 cue('throw',grab.turn);shake=.078
 },
 impact(point,tower,kind,face){
 if(kind!=='enemy')fragments.strike(point,kind,face)
 const delta=point.clone().sub(pos)
 engine?.impact(kind,delta.length(),delta.normalize().dot(new V().setFromMatrixColumn(cam.matrixWorld,0)))
 if(tower){if(bay.active)bay.hit(tower,point,14);else city.strike(tower,point,true)}
 else if(kind==='ground'){
 shock.position.copy(point);shock.position.y=.4
 shock.visible=true;shockTime=.38
 }
 focusTime=.26
 message(kind==='enemy'?'DIRECT HIT':kind==='roof'?'ROOF SLAM':tower?'WALL SLAM':'POWER SLAM')
 notice=.9
 }})
function canRush(){
 return !drive.active&&sky.mode===2&&grab.rushReady&&!pilot.landing&&!pilot.ground&&roll<=0&&turnTime<=0
}
function engage(subject,rush=false){
 const cost=rush?0:grabCost
 if(drive.active||sky.mode!==2||energy.value<cost)return false
 if(!playing||ops.paused||pilot.landing||pilot.ground||roll>0||turnTime>0||!grab.start(subject,speed,rush))return false
 energy.spend(cost)
 setCruise(0);speed=0
 yaw+=orbit.x;pitch+=orbit.y;orbit.reset(true)
 buildingAim=null;notice=0
 return true
}
const gripControl=gripInput(grab,()=>engage(grabCandidate))
import {skybreak} from './skybreak.js'
const sky=skybreak({jets,boots,panelFinish,gripLoad:()=>grab.active||drive.running?1:drive.power(),driveStatus:()=>drive.charging?'DRIVE '+drive.locks.length+'/8 LOCKED':drive.running?'OVERDRIVE':'',recoil:()=>{if(!reducedMotion.matches)shake=Math.max(shake,.076)},energy,canRush,rush:first=>engage(first,true),rushCooldown:()=>grab.rushCooldown,gunImpact:(b,p)=>{if(bay.active)bay.hit(b,p,.24);else city.round(b,p)},aim:()=>buildingAim?.point,busy:()=>drive.running||grab.active||!!abilitiesFX.warp,cancelSpecial:()=>{abilitiesFX.cancel();drive.cancel()},aiming:()=>abilitiesFX.aiming,scene:weapons,hero,body,helmet,emitters,legs,arms,knees,shell,group,part,glow,combinePanels,pos,foes,shots,missiles,hostile,cue,hitEnemy,blocked,orbit,ports,cam,pilot,setCruise,message})
// Test only the nearby lots. Each tower can collapse once per pass.
const warpContact=new V(),warpSample=new V()
function hitCity(segment,radius,crossed){
 if(bay.active)return bay.warp(segment,radius,crossed)
 const {start:a,end:b}=segment
 const x0=Math.max(-36,Math.floor((Math.min(a.x,b.x)-radius)/44))
 const x1=Math.min(35,Math.floor((Math.max(a.x,b.x)+radius)/44))
 const z0=Math.max(-50,Math.floor((Math.min(a.z,b.z)-radius)/44))
 const z1=Math.min(49,Math.floor((Math.max(a.z,b.z)+radius)/44))
 for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++)for(const part of lots[lotIndex(x,z)]){
 const tower=part.owner
 if(!tower||tower.falling||crossed.has(tower)||Math.min(a.y,b.y)>part.h+radius)continue
 const steps=Math.max(1,Math.ceil(segment.distance()/2))
 for(let i=0;i<=steps;i++){
 const p=segment.at(i/steps,warpSample)
 warpContact.set(clamp(p.x,part.x-part.w/2,part.x+part.w/2),Math.min(p.y,part.h),clamp(p.z,part.z-part.d/2,part.z+part.d/2))
 if(p.distanceToSquared(warpContact)>radius*radius)continue
 crossed.add(tower);city.strike(tower,warpContact,false,true);break
 }
 }
}
import {overdrive} from './overdrive.js'
const drive=overdrive({rumble:(k,ms)=>pad.rumble(k,ms),scene:weapons,pos,foes,blocked,energy,cue,message,glow,
 hitEnemy(f,damage){
 hitEnemy(f,damage,true,true)
 // The strike pose supplies its own hit stop.
 freeze=0
 }})
const abilitiesFX=abilities({scene:weapons,sky,pos,foes,energy,orbit,hitCity,
 waveFX(kind,p){dischargeFX.wave(kind,p,kind==='warp'?new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,0,'YXZ')):null)},
 aimWarp(target){
 // Commit once. The camera can keep tracking after the jet passes.
 const dx=target.x-pos.x,dz=target.z-pos.z
 const heading=Math.atan2(-dx,-dz)
 const elevation=Math.atan2(target.y-pos.y,Math.hypot(dx,dz))
 orbit.compensate(heading-yaw,elevation-pitch)
 yaw=heading;pitch=elevation;driveX=driveY=0
 },
 hostile,pulse,blocked,cue,message,hitEnemy,glow,
 shake:n=>{if(!reducedMotion.matches)shake=Math.max(shake,n)},
 impact(p){
 if(bay.active)bay.nova(p)
 const d=p.distanceTo(pos)
 burst(p,true)
 shake=Math.max(shake,.32*Math.max(0,1-d/200))
 if(d<100){hp-=Math.ceil(90*(1-d/100));damage=.55;message('NOVA  /  BLAST DAMAGE')}
 }})
function beginSpecial(){
 if(!playing||ops.paused||grab.active)return false
 if(sky.mode!==2){abilitiesFX.begin(performance.now());return false}
 if(pilot.ground||pilot.landing||roll>0||turnTime>0){message('OVERDRIVE  /  FLY FIRST');return false}
 drive.begin()
 return false
}
function beginGrab(){
 if(playing&&!ops.paused&&!$('grab').hidden)gripControl.down()
 return grab.active
}
function endSpecial(){drive.release();abilitiesFX.release(performance.now())}
function emp(){if(playing&&!ops.paused&&!grab.active&&!drive.active)abilitiesFX.emp()}
$('emp').onpointerdown=emp
$('cycle').onclick=()=>orbit.cycle(1)
const special=$('special')
let warpTouchX=0
special.onpointerdown=e=>{
 if(e.button!==0||pointers.has('special'))return
 warpTouchX=e.clientX
 pointers.set('special',e.pointerId);special.setPointerCapture(e.pointerId);beginSpecial()
}
special.onpointermove=e=>{
 if(!abilitiesFX.selecting||pointers.get('special')!==e.pointerId)return
 const travel=e.clientX-warpTouchX
 if(Math.abs(travel)<42)return
 orbit.cycle(Math.sign(travel));warpTouchX=e.clientX
}
special.onpointerup=special.onpointercancel=special.onlostpointercapture=e=>{
 if(pointers.get('special')!==e.pointerId)return
 pointers.delete('special')
 if(e.type==='pointerup')endSpecial()
 else {abilitiesFX.cancel();drive.cancel()}
}
const trails=exhaust(weapons,[...sky.wakes,...[jets[0],jets[2]].map(anchor=>({
 anchor,power:()=>body.visible&&anchor.visible?body.scale.x*.52:0
}))])
const ops=operations({start,carrier,squad,transform:(direction=1)=>sky.change((sky.mode+direction+3)%3),robot:()=>{if(drive.active)return false;if(sky.mode!==2)sky.change(2);return sky.mode===2},blocked,pos,foes,locomotion:pilot,
 release,restart:reset,
 spawn(routes,level){
 const units=fleet(level,routes);foes.push(...units);return units
 }})
const pad=controller({
 playing:()=>playing,release,pause,focus:orbit.toggle,cycle:orbit.cycle,
 cycleRange,reverse,dodge,anti:nova,form:ops.transform,
 land(){if(!grab.active)$('stance').click()},
 grab:beginGrab,releaseGrab:()=>gripControl.up(),special:beginSpecial,releaseSpecial:endSpecial,emp,
 trigger(){keys.launch=true},
 speed(delta){setCruise(throttle.valueAsNumber+delta)}
})
const soundtrack=music(),threat=difficulty()
let challenge='standard'
const campaignUI=campaign({bay,cam,release,soundtrack,audio:()=>sound,mix:()=>engine,score:()=>({points,kills,hp,challenge}),finish:pause,retry(record){
 reset()
 challenge=record.challenge||'standard'
 points=record.points;kills=record.kills
 const [x,z]=route.boss
 if(record.stage===3)pos.set(x,173,z+310)
 else if(sector==='bay')pos.set(392,104,-279)
 else pos.set(sector==='ice'?-164:-208,129,242)
 bay.resume(record.stage,record.sabotage)
 start($('useGyro').checked)
}})
for(const root of [hero,...warmModels])root.traverse(m=>{
 if(m.isMesh&&m.material.isMeshStandardMaterial){
 m.castShadow=!m.material.transparent
 m.receiveShadow=true
 }
})
reset()
campaignUI.menu()
let last=performance.now(),resume=false
function resumeClock(){resume=true}
document.addEventListener('visibilitychange',resumeClock)
window.addEventListener('pageshow',resumeClock)
window.addEventListener('focus',resumeClock)
const debug=$('debug')
debug.checked=document.body.classList.contains('debug')
debug.onchange=()=>{
 if(!debug.checked)bay.exitInspect()
 nativeBay.setDebug(debug.checked)
 const url=new URL(location.href)
 url.searchParams.delete('perf')
 history.replaceState(history.state,'',url)
 try{localStorage.vertexDebug=debug.checked?'1':'0'}catch{}
}
import {airframeView} from "./airframeView.js"
const measureBay=nativeBay.probe
function frame(now){
 if(nativeBay.lost)return
 const filmDelta=resume?0:Math.min(.5,Math.max(0,now-last)/1000)
 const interrupted=resume||now-last>250
 if(!bay.active)renderFlight.timing(playing&&!ops.paused&&!interrupted?now-last:0)
 if(bay.active)bay.timing(playing&&!ops.paused&&!interrupted?now-last:0)
 if(interrupted&&bay.active){last=now;bay.invalidate()}
 measureBay?.begin(now,playing&&!ops.paused&&!resume,bay.active)
 resume=false
 let dt=Math.min(bay.active?.25:.05,Math.max(0,now-last)/1000);last=now
 pad.poll(dt)
 soundtrack.set(ops.paused?-1:bay.active&&bay.phase===4?3:!playing?-1:bay.active?(bay.phase===3?2:bay.phase?1:0):carrier.active||foes.some(f=>f.type===3)?2:foes.length?1:0)
 if(ops.paused){engine?.update(false,0,0);requestAnimationFrame(frame);return}
 if(playing&&campaignUI.report(filmDelta)){
 engine?.update(false,0,0)
 bay.draw(filmDelta,yaw,0,measureBay,pitch);measureBay?.end();requestAnimationFrame(frame);return
 }
 if(playing&&bay.active&&bay.free){engine?.update(false,0,0);bay.draw(dt,yaw,speed,measureBay,pitch);measureBay?.end();requestAnimationFrame(frame);return}
 if(playing){
 dt=simulationDelta(dt)
 // Split long integration intervals without dropping elapsed flight time.
 const steps=Math.max(1,Math.ceil(dt/.05))
 for(let i=0;i<steps&&playing;i++){body.position.y=0;tick(dt/steps)}
 }
 else if(!time){
 const small=app.clientWidth<581
 cam.fov=48;cam.updateProjectionMatrix()
 cam.position.copy(pos).add(new V(small?0:-2.25,small?-.3:1.6,small?8.8:5.8))
 cam.rotation.set(!small?-.25:-.08,0,0)
 body.position.y=0;hero.rotation.y=-.68+.07*Math.sin(now*.00031);pose(-.19,.07)
 sky.pose(dt,sky.mode,0,-.19,0)
 }
 engine?.update(playing,speed,driveX,grab,abilitiesFX.boost,abilitiesFX.charge,drive.charging?drive.power():0,
 {mode:sky.mode,burning:abilitiesFX.burning,pos,cam,foes,shots,bay:bay.active,stations:bay.stations,solids:bay.solids})
 showFire(fx)
 for(const f of foes)f.detail?.(cam,nativeBay.ultra)
 trails(dt,grab.reaching?54:speed+31*envelope(roll),cam)
 if(!bay.active){
 traffic(time,pos)
 measureBay?.scene(cam,pos,yaw,pitch,speed,false)
 renderFlight(scene,cam,speed,reducedMotion.matches?null:abilitiesFX,measureBay)
 measureBay?.cached(false,renderFlight.scale,false)
 measureBay?.end()
 }else {bay.draw(playing?dt:0,yaw,speed,measureBay,pitch);measureBay?.end()}
 requestAnimationFrame(frame)
}

function loadingStatus(label,n){
 $('loadStep').textContent=label+'…'
 $('loadProgress').value=n
}
let assetFailure=false
T.DefaultLoadingManager.onError=()=>{assetFailure=true}
T.DefaultLoadingManager.onLoad=async()=>{
 try{
 if(assetFailure)throw new Error('Asset load failed')
 resize()
 // Exercise the real exhaust shaders with a non-degenerate trail. No tick,
 // enemy AI, timer or player input runs during the loading screen.
 const origin=pos.clone(),initialSeed=seed
 view()
 pose(0,1);sky.pose(0,sky.mode,0,0,0)
 pos.z+=1;trails(1/60,54,cam)
 pos.copy(origin);trails(1/60,54,cam)
 traffic(0,pos)
 showFire([{g:hero,t:.14,large:true,blue:false}])
 const extras=[...warmModels.filter(m=>!m.parent),...hostile.models,...carrier.prepare(),...burstPool.map(o=>o.g)]
 await Promise.all([preloadScore(nativeBay.lowMemory),sky.load(nativeBay.lowMemory),hardware.load(nativeBay.lowMemory)])
 await nativeBay.load(bay,cam,hero,scene,renderFlight,extras,weapons)
 warmModels.length=0
 showFire(fx);trails(0,0,cam);seed=initialSeed
 if(nativeBay.lost)return
 loadingStatus('Ready',100)
 last=performance.now()
 const inspect=new URLSearchParams(location.search).get("inspect")
 if(inspect==="1"||inspect==="fleet")return airframeView({fleet:inspect==="fleet"?fleet:null,foes,hero,body,sky,cam,pos,pose,jets,draw:()=>renderFlight(scene,cam,0,null),lost:()=>nativeBay.lost})
 frame(last)
 if(nativeBay.lost)return
 $('menu').inert=false
 $('loading').hidden=true
 const url=new URL(location.href)
 if(url.searchParams.get('launch')==='1'){
 url.searchParams.delete('launch')
 history.replaceState(history.state,'',url)
 window.addEventListener('pointerdown',audioStart,{once:true})
 await start($('useGyro').checked)
 }
 }catch(err){
 if(nativeBay)return nativeBay.fail(err)
 console.error(err)
 $('loadStep').textContent='Unable to start the game. Reload the page to try again.'
 }
}
