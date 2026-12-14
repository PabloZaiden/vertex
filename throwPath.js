import * as T from 'three'
const V=T.Vector3
const STEP=1/60,GRAVITY=46,MAX_STEPS=264

// Aim preview and flight use the same piecewise sweep. Buildings consult
// the live city, so breaking a facade during flight changes the collision.
export function throwPath({blocked,foes}){
 const next=new V(),line=new V(),to=new V(),p=new V(),v=new V()
 const contact={normal:new V(),building:null,enemy:null,kind:'',distance:0}
 function advance(from,velocity,owner,destination=null){
 if(destination)velocity.subVectors(destination,from).setLength(128)
 next.copy(from).addScaledVector(velocity,STEP)
 next.y-=GRAVITY*STEP*STEP*.5
 velocity.y-=GRAVITY*STEP
 contact.enemy=contact.building=null
 let end=blocked(from,next,.68,contact)
 contact.kind=end<1?(contact.normal.y?'roof':'wall'):''
 if(next.y<=2.4&&next.y<from.y){
 const ground=Math.max(0,(from.y-2.4)/(from.y-next.y))
 if(ground<=end){end=ground;contact.building=null;contact.kind='ground';contact.normal.set(0,1,0)}
 }
 line.subVectors(next,from)
 const len=line.lengthSq()
 for(const f of foes){
 if(f===owner||f.h<=0||f.grabbed)continue
 to.subVectors(f.g.position,from)
 const radius=1.1+f.spec.scale
 const b=to.dot(line),c=to.lengthSq()-radius*radius
 if(c>0&&(b<0||b*b<len*c))continue
 const t=c<=0?0:(b-Math.sqrt(b*b-len*c))/len
 if(t<=end){
 end=t;contact.enemy=f;contact.building=null;contact.kind='enemy'
 }
 }
 from.lerp(next,end)
 return contact.kind?contact:null
 }
 function project(origin,speed,owner,points,destination=null){
 p.copy(origin);v.copy(speed)
 points[0].copy(p)
 for(let i=1;i<=MAX_STEPS;i++){
 const result=advance(p,v,owner,destination)
 if(!(i%3)||result||i===MAX_STEPS)points[Math.ceil(i/3)].copy(p)
 if(result||i===MAX_STEPS){
 contact.distance=origin.distanceTo(p)
 return {count:Math.ceil(i/3)+1,kind:contact.kind,enemy:contact.enemy,distance:contact.distance}
 }
 }
 }
 return {advance,project,step:STEP}
}

// The ribbon tapers in world space. Only the part of the trajectory beyond
// the captured unit is visible. Depth testing keeps it behind the scenery.
export function throwGuide(scene){
 const points=Array.from({length:MAX_STEPS/3+1},()=>new V())
 const shape=new T.BufferGeometry(),verts=new T.BufferAttribute(new Float32Array(points.length*6),3)
 const uv=[],faces=[]
 points.forEach((p,i)=>{
 const j=i*2
 uv.push(0,i,1,i)
 if(i)faces.push(j-2,j-1,j,j-1,j+1,j)
 })
 shape.setAttribute('position',verts);shape.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 shape.setIndex(faces)
 const color=new T.Color(),phase={value:0}
 const line=new T.Mesh(shape,new T.ShaderMaterial({
 uniforms:{phase,tint:{value:color}},side:T.DoubleSide,transparent:true,depthWrite:false,
 vertexShader:`varying vec2 st;
 void main(){st=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 st;uniform float phase;uniform vec3 tint;
 void main(){
 float d=abs(st.x*2.-1.);
 float pulse=1.-smoothstep(.09,.4,abs(fract(st.y*.32-phase)-.5));
 float fade=smoothstep(.28,1.4,st.y);
 gl_FragColor=vec4(mix(tint,vec3(1.),.43*pulse),fade*(1.-d)*(.25+.7*pulse));}`
 }))
 const marker=new T.Mesh(new T.RingGeometry(.89,1,48,1,.16,Math.PI*.41),new T.MeshBasicMaterial({transparent:true,depthWrite:false}))
 for(let i=1;i<4;i++){const child=new T.Mesh(marker.geometry,marker.material);child.rotation.z=i*Math.PI/2;marker.add(child)}
 scene.add(line,marker);line.frustumCulled=false
 const tangent=new V(),side=new V()
 function hide(){line.visible=marker.visible=false}
 function draw(cam,time,{count,kind,distance}){
 line.visible=true;marker.visible=!!kind
 color.setHex(kind==='enemy'?0xff8245:kind==='wall'?0xffc66b:0x69e8ff,T.LinearSRGBColorSpace)
 phase.value=time*1.6
 for(let i=0;i<count;i++){
 const p=points[i]
 tangent.subVectors(points[Math.min(count-1,i+1)],points[Math.max(0,i-1)])
 side.subVectors(cam.position,p).cross(tangent).normalize().multiplyScalar(.054+.007*p.distanceTo(cam.position))
 verts.setXYZ(i*2,p.x-side.x,p.y-side.y,p.z-side.z)
 verts.setXYZ(i*2+1,p.x+side.x,p.y+side.y,p.z+side.z)
 }
 shape.setDrawRange(0,(count-1)*6);verts.needsUpdate=true
 marker.position.copy(points[count-1]);marker.quaternion.copy(cam.quaternion)
 marker.scale.setScalar(.31+distance*.029);marker.rotateZ(time*.61)
 marker.material.color.copy(color)
 }
 hide()
 return {points,hide,draw}
}
