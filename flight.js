import {balancedResolution} from './bayResolution.mjs'
import * as T from 'three'

// Each ring samples the actual world-space path at a fixed age. The cross
// section travels with the path, independent of camera direction and FPS.
export function exhaust(scene,sources){
 const V=T.Vector3,segments=26,sides=12,capacity=96
 const paths=sources.map(({anchor,power,vapor=false},index)=>{
 const geo=new T.CylinderGeometry(1,1,1,sides,segments,true)
 const position=geo.attributes.position,normal=geo.attributes.normal
 position.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage)
 const material=new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
 blending:vapor?T.NormalBlending:T.AdditiveBlending,
 uniforms:{phase:{value:index*2.37},strength:{value:0},mist:{value:vapor?1:0}},
 vertexShader:`
 varying vec2 st;
 varying float edge,nearFade;
 void main(){
 st=vec2(uv.x*6.2831853,1.-uv.y);
 vec3 toEye=cameraPosition-position;
 edge=dot(normal,normalize(toEye));
 nearFade=smoothstep(1.2,3.8,length(toEye));
 gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
 }`,
 fragmentShader:`
 varying vec2 st;
 varying float edge,nearFade;
 uniform float phase,strength,mist;
 void main(){
 float age=clamp(st.y,0.,1.);
 float flow=age*36.-phase;
 float swirl=sin(flow+2.*st.x+sin(phase*.41+age*9.));
 float layers=sin(flow*1.63-3.*st.x+1.7*swirl);
 float strands=sin(5.*st.x+swirl+age*12.-phase*.27);
 float eddy=sin(flow*.73+.9*sin(flow*.51)+.55*strands);
 float density=max(.0,.54+.21*swirl+.14*layers+.16*strands+.27*eddy);
 density*=1.-smoothstep(.38,1.,age)*(.5-.5*layers);
 float fade=pow(1.-age,2.2)*smoothstep(0.,.045,age);
 float alpha=fade*density*nearFade*strength*smoothstep(.04,.99,abs(edge));
 vec3 ion=mix(vec3(.38,.78,1.36),vec3(.045,.28,1.),smoothstep(.0,.15,age));
 vec3 tint=mix(ion,vec3(.86,.94,1.),max(mist,smoothstep(.14,.8,age)));
 gl_FragColor=vec4(tint,alpha*mix(.41,.29,mist));
 }`})
 const mesh=new T.Mesh(geo,material)
 mesh.name=vapor?'wing vapor':'engine wake'
 mesh.frustumCulled=false;mesh.visible=false
 scene.add(mesh)
 const history=Array.from({length:capacity},()=>({point:new V(),age:0}))
 const rings=Array.from({length:segments+1},()=>new V())
 return {anchor,power,vapor,mesh,position,normal,history,rings,head:0,size:0}
 })
 const origin=new V(),axis=new V(),across=new V(),up=new V(),offset=new V()
 const circle=Array.from({length:sides+1},(_,j)=>[Math.cos(j*2*Math.PI/sides),Math.sin(j*2*Math.PI/sides)])
 function update(dt,speed){
 for(const path of paths){
 const {anchor,power,vapor,mesh,position,normal,history,rings}=path
 const amount=T.MathUtils.smoothstep(speed,15,60)*power()
 if(amount<.008){mesh.visible=false;path.size=0;continue}
 const u=mesh.material.uniforms
 u.phase.value+=dt*(vapor?13:27)
 u.strength.value=amount
 anchor.getWorldPosition(origin)
 if(path.size&&origin.distanceTo(history[path.head].point)>Math.max(7,speed*dt*2.5))path.size=0
 if(dt>0||!path.size){
 for(let i=0;i<path.size;i++)history[(path.head+i)%capacity].age+=dt
 path.head=(path.head+capacity-1)%capacity
 path.size=Math.min(capacity,path.size+1)
 }
 const here=history[path.head]
 here.point.copy(origin);here.age=0
 mesh.visible=path.size>1
 if(!mesh.visible)continue
 const lifetime=Math.min(vapor?.31:.245,history[(path.head+path.size-1)%capacity].age)
 let k=0
 for(let i=0;i<=segments;i++){
 const age=i*lifetime/segments
 while(k<path.size-2&&history[(path.head+k+1)%capacity].age<age)k++
 const a=history[(path.head+k)%capacity],b=history[(path.head+k+1)%capacity]
 rings[i].lerpVectors(a.point,b.point,(age-a.age)/(b.age-a.age||1))
 }
 // Project the last radial axis onto each successive tangent plane. This
 // avoids a twist when a banking jet changes direction across the camera.
 across.setFromMatrixColumn(anchor.matrixWorld,0).normalize()
 for(let i=0;i<=segments;i++){
 const center=rings[i],t=i/segments,phase=u.phase.value
 axis.subVectors(rings[Math.min(segments,i+1)],rings[Math.max(0,i-1)]).normalize()
 if(Math.abs(axis.dot(across))>.98)across.set(Math.abs(axis.y)>.9?1:0,Math.abs(axis.y)>.9?0:1,0)
 up.crossVectors(axis,across).normalize()
 across.crossVectors(up,axis)
 const radius=(vapor?.019+.125*t:.108+.33*t)*(.73+.27*amount)
 const drift=t*(.15+t)*(vapor?.28:.58)
 const x=drift*Math.sin(20*t-phase*.36),y=drift*Math.cos(16*t-phase*.29)
 for(let j=0;j<=sides;j++){
 const [c,s]=circle[j],n=i*(sides+1)+j
 const r=radius*(1+.19*Math.sin(37*t-phase+2*c)+.18*s*Math.sin(22*t-phase*.72))
 offset.copy(across).multiplyScalar(c).addScaledVector(up,s)
 normal.setXYZ(n,offset.x,offset.y,offset.z)
 offset.multiplyScalar(r).addScaledVector(across,x).addScaledVector(up,y).add(center)
 position.setXYZ(n,offset.x,offset.y,offset.z)
 }
 }
 position.needsUpdate=normal.needsUpdate=true
 }
 }
 return update
}

// Linear HDR through the lens pass. Depth stays in camera space so occlusion
// scales down from city blocks to the seams between plates at close range.
export function flightCamera(renderer,asphalt){
 const type=T.HalfFloatType
 const adjust=balancedResolution()
 const target=new T.RenderTarget(1,1,{type,depthTexture:new T.DepthTexture(1,1)})
 const glow=new T.RenderTarget(1,1,{type,depthBuffer:false})
 const size=new T.Vector2(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const sunlight=new T.Vector3(.29,.16,-1).normalize()
 const uniforms={evasion:{value:0},eyeBasis:{value:new T.Matrix3()},origin:{value:new T.Vector3()},sunScreen:{value:new T.Vector3()},slopeUV:{value:new T.Vector2()},grit:{value:asphalt},frame:{value:target.texture},depthMap:{value:target.depthTexture},halo:{value:glow.texture},warp:{value:new T.Vector3()},rush:{value:0},pixel:{value:new T.Vector2()},clip:{value:new T.Vector2()}}
 function pass(fragmentShader,inputs){
 const scene=new T.Scene()
 const mat=new T.ShaderMaterial({uniforms:inputs,depthTest:false,depthWrite:false,
 vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader})
 scene.add(new T.Mesh(new T.PlaneGeometry(2,2),mat))
 return scene
 }
 const bright=pass(`
 varying vec2 st; uniform sampler2D frame; uniform vec2 pixel;
 void main(){
 vec3 total=vec3(0.);
 for(int i=0;i<9;i++){
 vec2 offset=vec2(mod(float(i),3.),floor(float(i)/3.))-1.;
 vec3 c=texture2D(frame,st+offset*pixel*1.8).rgb;
 float peak=max(c.r,max(c.g,c.b));
 total+=min(c,vec3(4.))*smoothstep(.68,1.85,peak);
 }
 gl_FragColor=vec4(total/9.,1.);
 }`,{frame:uniforms.frame,pixel:uniforms.pixel})
 const post=pass(`
 varying vec2 st;
 uniform sampler2D frame,depthMap,halo;
 uniform mat3 eyeBasis;
 uniform vec3 origin,sunScreen;
 uniform vec2 slopeUV;
 uniform sampler2D grit;
 uniform float rush,evasion; uniform vec3 warp;
 uniform vec2 pixel,clip;
 float distanceAt(vec2 uv){
 float depth=texture2D(depthMap,uv).r;
 return clip.x*clip.y/(clip.y-depth*(clip.y-clip.x));
 }
 float contact(vec2 dir,float z){
 vec2 delta=(z-vec2(distanceAt(st+dir),distanceAt(st-dir)))/z;
 // Opposing samples cancel on sloping surfaces. Reject distant silhouettes.
 vec2 weight=1.-smoothstep(vec2(.035),vec2(.14),abs(delta));
 vec2 occ=clamp(delta*110.,-1.,1.)*weight;
 return max(0.,occ.x+occ.y-.16);
 }
 void main(){
 vec2 d=st-vec2(.5,.54);
 float mask=smoothstep(.18,.7,length(d));
 vec2 offset=d*mask*rush*.063;
 vec3 sum=texture2D(frame,st).rgb;
 // Edge-aware subpixel filtering at cruise speed as well as in boost.
 vec3 luma=vec3(.2126,.7152,.0722);
 vec3 l=texture2D(frame,st-vec2(pixel.x,0.)).rgb;
 vec3 r=texture2D(frame,st+vec2(pixel.x,0.)).rgb;
 vec3 t=texture2D(frame,st+vec2(0.,pixel.y)).rgb;
 vec3 b=texture2D(frame,st-vec2(0.,pixel.y)).rgb;
 vec2 slope=abs(vec2(dot(r-l,luma),dot(t-b,luma)));
 vec3 along=mix(l+r,t+b,slope.x/(slope.x+slope.y+.0001))*.5;
 sum=mix(sum,along,.34*smoothstep(.035,.24,length(slope)));
 if(rush>.01&&mask>.01){
 for(int i=1;i<=5;i++)sum+=texture2D(frame,st-offset*float(i)/5.).rgb;
 sum/=6.;
 }
 float z=distanceAt(st);
 if(z<220.){
 vec2 p=pixel*clamp(.008/pixel.y,2.2,8.);
 float ao=contact(p*vec2(1.,.25),z)+contact(p*vec2(-.25,1.),z)
 +contact(p*vec2(.44,.44),z)+contact(p*vec2(.47,-.47),z)
 +contact(p*vec2(1.6,-.7),z)+contact(p*vec2(.7,1.6),z);
 sum*=1.-min(.52,ao*.09)*(1.-smoothstep(95.,220.,z));
 }
 // A world-space water film on asphalt. March the reflected view through the
 // actual depth buffer, then refine the first crossing. Reject the sky edge.
 vec3 unitRay=vec3((st*2.-1.)*slopeUV,-1.);
 vec3 ray=eyeBasis*unitRay;
 vec3 world=origin+ray*z;
 float rise=dot(normalize(ray),normalize(vec3(.29,.16,-1.)));
 if(z<95.&&abs(world.y-.055)<.024){
 vec2 asphalt=world.xz;
 vec3 grain=texture2D(grit,asphalt*.214).rgb;
 float wet=smoothstep(.244,.446,texture2D(grit,asphalt*.041).r);
 vec3 bounce=reflect(ray,vec3(0.,1.,0.));
 bounce.y+=(grain.r-.31)*.084;
 vec3 delta=vec3(dot(bounce,eyeBasis[0]),dot(bounce,eyeBasis[1]),dot(bounce,eyeBasis[2]));
 vec3 start=unitRay*z;
 float last=.02;
 for(int i=1;i<=16;i++){
 float t=float(i)*float(i)*.118;
 vec3 q=start+delta*t;
 vec2 uv=.5-.5*q.xy/(q.z*slopeUV);
 if(q.z>=-.1||any(lessThan(uv,vec2(.003)))||any(greaterThan(uv,vec2(.997))))break;
 float diff=-q.z-distanceAt(uv);
 if(diff>0.&&diff<1.3+.31*t){
 for(int j=0;j<3;j++){
 float mid=(last+t)*.5;
 vec3 probe=start+delta*mid;
 vec2 test=.5-.5*probe.xy/(probe.z*slopeUV);
 if(-probe.z>distanceAt(test)){t=mid;uv=test;}else last=mid;
 }
 vec3 image=texture2D(frame,uv).rgb;
 float fade=1.-smoothstep(.38,.5,max(abs(uv.x-.5),abs(uv.y-.5)));
 float glaze=.055+.46*pow(1.-abs(normalize(ray).y),2.);
 sum=mix(sum,min(image,vec3(3.)),glaze*fade*(.36+.64*wet));
 break;
 }
 last=t;
 }
 }
 // Forward scattering around the sun. Occluders suppress the halo.
 float transmission=0.;
 if(rise>.71&&sunScreen.z>0.){
 for(int i=0;i<7;i++){
 vec2 probe=mix(st,sunScreen.xy,float(i)/7.);
 transmission+=smoothstep(340.,825.,distanceAt(probe))*.142857;
 }
 }
 sum+=vec3(1.,.48,.19)*transmission*pow(max(rise,0.),14.)*.44;
 vec3 light=texture2D(halo,st).rgb*.25;
 for(int i=0;i<8;i++){
 float a=float(i)*2.4;
 vec2 q=vec2(cos(a),sin(a))*pixel*(4.+float(i)*1.75);
 light+=texture2D(halo,st+q).rgb*.09375;
 }
 // Stretch distant geometry along the view rays. Reject foreground taps
 // so the pilot never smears into the skyline during the launch.
 float speedup=warp.y*smoothstep(11.,27.,z);
 if(speedup>.001){
 vec2 radial=d*vec2(pixel.y/pixel.x,1.);
 float radius=length(radial);
 float wave=exp(-17.*abs(radius-warp.z*3.4));
 float amount=speedup*smoothstep(.08,.72,radius);
 vec3 smear=vec3(0.);
 for(int i=0;i<9;i++){
 float k=(float(i)+.5)/9.;
 vec2 uv=st-d*amount*(.08+.47*k+.16*wave);
 vec3 tap=texture2D(frame,uv).rgb;
 smear+=mix(sum,tap,smoothstep(10.,19.,distanceAt(uv)));
 }
 sum=mix(sum,smear/9.,min(.94,amount*1.65));
 float angle=atan(radial.y,radial.x+.00001);
 float rayId=floor(angle*195.);
 float seed=fract(sin(rayId*13.37)*1537.);
 float trail=fract(radius*.86+seed*9.-warp.z*(1.4+seed));
 float line=pow(trail,9.)*smoothstep(.65,1.,seed);
 // A cool pressure ripple races outwards across the far field only.
 float front=fract(radius*1.7-warp.z*2.1+.065*sin(angle*6.+warp.z*5.));
 float rim=exp(-23.*abs(front-.47));
 sum*=1.-amount*vec3(.57,.41,.21);
 sum+=amount*(line*vec3(.52,1.15,2.35)+vec3(.02,.07,.18)+wave*vec3(.47,.83,1.)
 +rim*mix(vec3(.19,.4,1.),vec3(.38,.12,.9),.5+.5*sin(angle*4.)));
 }
 // Shear only the distant periphery during a successful break.
 if(abs(evasion)>.001&&z>9.){
 float k=1.-abs(evasion);
 float power=sin(3.14159*k)*smoothstep(9.,26.,z)*mask;
 vec2 tangent=vec2(-d.y,d.x)*sign(evasion);
 vec2 bend=(tangent*.105-d*.052)*power;
 vec3 swept=vec3(0.);
 for(int i=1;i<=5;i++)swept+=texture2D(frame,st+bend*(float(i)*.2)).rgb;
 sum=mix(sum,swept*.2,.79*power);
 sum*=1.-power*vec3(.6,.39,.18);
 float rim=length(d*vec2(pixel.y/pixel.x,1.));
 float ring=exp(-27.*abs(rim-.18-k*1.7));
 sum+=power*(vec3(.015,.105,.21)+ring*vec3(.34,.84,1.));
 }
 sum+=light*(.22+.19*warp.x);
 sum*=1.-warp.x*mask*.38;
 // Lens diffusion on the brightest sources.
 vec3 streak=vec3(0.);
 for(int i=1;i<=4;i++){
 vec2 p=vec2(float(i*i)*pixel.x*3.7,0.);
 streak+=texture2D(halo,st+p).rgb+texture2D(halo,st-p).rgb;
 }
 sum+=streak*(vec3(.018,.015,.013)+warp.x*vec3(.009,.027,.055));
 sum*=mix(vec3(.91,.985,1.09),vec3(1.08,1.015,.955),smoothstep(.022,.56,dot(luma,sum)));
 sum*=vec3(1.015,1.,.99)*(1.-mask*.23);
 gl_FragColor=vec4(sum,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,uniforms)
 function draw(world,view,speed,drive,meter){
 uniforms.evasion.value=view.userData.evasion||0
 uniforms.warp.value.set(drive?.charge||0,drive?.surge||0,drive?.warp?1.5-drive.warp:0)
 draw.bind()
 renderer.setRenderTarget(null)
 if(!size.x||!size.y)return
 target.setSize(size.x,size.y)
 glow.setSize(Math.ceil(size.x/5),Math.ceil(size.y/5))
 uniforms.pixel.value.set(1/size.x,1/size.y)
 uniforms.clip.value.set(view.near,view.far)
 uniforms.rush.value=T.MathUtils.clamp((speed-22)/32,0,1)
 renderer.setRenderTarget(target);renderer.render(world,view);meter?.post?.()
 uniforms.eyeBasis.value.setFromMatrix4(view.matrixWorld)
 uniforms.origin.value.copy(view.position)
 const proj=view.projectionMatrix.elements
 uniforms.slopeUV.value.set(1/proj[0],1/proj[5])
 const sun=uniforms.sunScreen.value.copy(sunlight).transformDirection(view.matrixWorldInverse)
 const ahead=-sun.z
 sun.applyMatrix4(view.projectionMatrix).multiplyScalar(.5).addScalar(.5)
 sun.z=ahead
 renderer.setRenderTarget(glow);renderer.render(bright,cam)
 renderer.setRenderTarget(null);renderer.render(post,cam)
 }

 draw.scale=1
 draw.timing=ms=>{draw.scale=globalThis.vertexBayDevice?.lowMemory?1:adjust(ms,renderer.getPixelRatio())}
 draw.bind=()=>{
 renderer.getDrawingBufferSize(size).multiplyScalar(draw.scale).round()
 target.setSize(size.x,size.y)
 renderer.setRenderTarget(target)
 }
 return draw
}
