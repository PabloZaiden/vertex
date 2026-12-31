import {sector} from './sectors.js'
import * as T from 'three'

// The sheets follow a free fall. Their texture travels at constant speed in
// time coordinates, so the streaks lengthen as they approach the rocks.
export function coastalAir(scene,rand,sites){
 const time={value:0}
 const turbulence=`
 uniform float time;
 varying vec2 st;
 float hash(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*.1031);
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
 }
 float noise(vec2 p){
 vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
 }
 float fractal(vec2 p){
 return .54*noise(p)+.28*noise(2.19*p)+.18*noise(5.4*p);
 }`
 function translucent(geometry,body,layer,opacity){
 const mesh=new T.Mesh(geometry,new T.ShaderMaterial({
 side:T.DoubleSide,forceSinglePass:true,transparent:true,depthWrite:false,uniforms:{time},
 vertexShader:`varying vec2 st;
 void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:turbulence+`void main(){
 ${body}
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`
 }))
 mesh.material.userData.air={layer,opacity}
 scene.add(mesh)
 return mesh
 }
 function fall(x,y,z,width,reach){
 for(let layer=0;layer<3;layer++){
 const g=new T.PlaneGeometry(1,1,15,34),p=g.attributes.position
 for(let i=0;i<p.count;i++){
 const t=1-g.attributes.uv.getY(i),u=g.attributes.uv.getX(i)-.5
 p.setXYZ(i,x+width*u*(.68+t*t*1.42)+t*Math.sin(u*17+layer),y-(y+2)*t*t,z+(reach+layer*1.8)*t+Math.cos(u*12+layer)*1.14)
 }
 translucent(g,`
 float age=1.-st.y;
 float seed=${layer.toFixed(1)};
 vec2 q=vec2(st.x*18.+age*.5+seed*21.,age*11.-time*3.5);
 q.x+=age*3.2*(noise(q*.49)-.5);
 float ribbons=fractal(q)+.26*fractal(q*vec2(3.,7.));
 float edge=smoothstep(.025,.28,min(st.x,1.-st.x)+.3*(ribbons-.58));
 ribbons+=age*.32*(noise(q*vec2(4.,9.))-.5);
 gl_FragColor=vec4(vec3(.57,.68,.74)*(.18+ribbons*.57),smoothstep(.45,.96,ribbons)*.76*edge*smoothstep(0.,.12,age));
 `,layer)
 }
 }
 if(sector==='bay'){
 fall(-277,36,43,13,19)
 fall(-270,35,43,4,15)
 fall(276,39,42,10,22)
 fall(282,42,43,3,23)
 }
 const vapor=[],mistQuad=new T.PlaneGeometry(1,1)
 function mist(x,y,z,w,h,alpha){
 const plane=translucent(mistQuad,`
 vec2 p=st*2.-1.;
 float n=fractal(st*vec2(7.,3.)-vec2(time*.045,time*.016));
 float feather=1.-smoothstep(.12,1.,dot(p,p));
 gl_FragColor=vec4(.55,.63,.67,${alpha.toFixed(3)}*feather*smoothstep(.24,.79,n));
 `,null,alpha)
 plane.scale.set(w,h,1)
 plane.position.set(x,y,z)
 vapor.push(plane)
 }
 if(sector==='bay')for(const x of [-277,275])for(let i=0;i<5;i++)mist(x+rand()*6,2,60+i*1.9,26,9+rand()*13,.18)
 for(let i=0;i<43;i++){
 const a=rand()*Math.PI*2
 mist(Math.cos(a)*1190,92+rand()*146,Math.sin(a)*1720-450,380+rand()*510,55+rand()*109,.22)
 }
 if(sector==='ice')for(let j=0;j<22;j++){
 const x=(j%2?-1:1)*(450+rand()*145)
 mist(x,79+rand()*95,570-102*j,510+rand()*260,48+rand()*62,.31)
 }
 if(sector==='fire')for(let j=0;j<22;j++){
 const a=j*2.4
 mist(Math.sin(a)*640,35+j%4*34,Math.cos(a)*1090-375,530,114,.24)
 }
 if(sector==='storm')for(let i=0;i<19;i++){
 mist((i%2?1:-1)*518,37+i%3*15,230-99*i,395,62,.118)
 }
 const steam=[]
 if(sector==='fire')for(const site of sites){
 for(const s of [-1,1]){
 const a=site.x+Math.sign(site.x)*37,b=site.z+s*96
 for(const dx of [-12,12]){
 const plume=translucent(mistQuad,'gl_FragColor=vec4(0.);','steam',.52)
 plume.position.set(a+dx,10+64*(dx<0?1.62:1.26)+42,b)
 plume.scale.set(39,89,1)
 vapor.push(plume)
 }
 mist(a,21,b,180,45,.23)
 }
 const plane=translucent(mistQuad,'gl_FragColor=vec4(0.);','steam',.7)
 plane.scale.set(148,185,1)
 plane.position.set(site.x,site.h+89,site.z)
 vapor.push(plane);steam.push({site,plane})
 }
 const wings=new T.BufferGeometry()
 const points=new T.BufferAttribute(new Float32Array(36*4*9),3)
 wings.setAttribute('position',points)
 const flock=new T.Mesh(wings,new T.MeshBasicMaterial({side:T.DoubleSide,color:0x282627}))
 flock.frustumCulled=false;scene.add(flock)
 return (t,cam)=>{
 time.value=t
 for(const {site,plane} of steam)plane.visible=!site.falling
 for(const p of vapor)p.rotation.y=Math.atan2(cam.position.x-p.position.x,cam.position.z-p.position.z)
 let k=0
 for(let i=0;i<36;i++){
 const a=t*.055+i*.039,r=145+25*Math.sin(i*2)
 const x=r*Math.sin(a)-84,y=40+7*Math.sin(i*7+t*.73),z=r*Math.cos(a)-172
 for(const side of [-1,1]){
 const b=side*Math.cos(a),c=side*Math.sin(a),flap=Math.sin(t*8+i)*.34
 points.setXYZ(k++,x,y,z);points.setXYZ(k++,x+.63*c,y+.2,z+.63*b);points.setXYZ(k++,x-.3,y-.04,z+.1)
 points.setXYZ(k++,x+.63*c,y+.2,z+.63*b);points.setXYZ(k++,x+1.2*c-.26,y+flap,z+1.2*b);points.setXYZ(k++,x+.48*c-.2,y+.11,z+.48*b)
 }
 }
 points.needsUpdate=true
 }
}
