import * as T from 'three'

// Save the actual path of each exhaust nozzle, so streaks bend behind the suit.
export function exhaust(scene,jets){
 const count=16
 const texture=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
 vertexShader:`varying vec2 st;
 void main(){st=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 st;
 void main(){
 float age=st.y,w=abs(st.x*2.-1.);
 float a=pow(1.-age,1.9)*(1.-smoothstep(.08,1.,w));
 gl_FragColor=vec4(mix(vec3(.02,.38,1.),vec3(.76,.96,1.),a*a),a);
 }`})
 const paths=jets.map(jet=>{
 const geo=new T.PlaneGeometry(1,1,1,count-1)
 const mesh=new T.Mesh(geo,texture)
 mesh.frustumCulled=false;mesh.visible=false
 scene.add(mesh)
 return {jet,mesh,history:[],pos:geo.attributes.position}
 })
 const nozzle=new T.Vector3(),right=new T.Vector3()
 return function(dt,speed,cam){
 right.setFromMatrixColumn(cam.matrixWorld,0)
 for(const {jet,mesh,history,pos} of paths){
 jet.getWorldPosition(nozzle)
 if(speed<19||!jet.visible){mesh.visible=false;history.length=0;continue}
 if(history.length&&nozzle.distanceTo(history[0].point)>5)history.length=0
 for(const p of history)p.age+=dt
 history.unshift({point:nozzle.clone(),age:0})
 if(history.length>64)history.pop()
 const lifetime=.205,amount=Math.min(1,(speed-19)/33)
 let k=0
 for(let i=0;i<count;i++){
 const fraction=i/(count-1),age=fraction*lifetime
 while(k<history.length-1&&history[k+1].age<age)k++
 const prev=history[k],next=history[k+1]||prev
 nozzle.copy(prev.point).lerp(next.point,(age-prev.age)/(next.age-prev.age||1))
 const w=(.105+.31*fraction)*amount
 for(const sign of [-1,1])pos.setXYZ(2*i+(sign+1)/2,nozzle.x+right.x*w*sign,nozzle.y+right.y*w*sign,nozzle.z+right.z*w*sign)
 }
 mesh.visible=true;pos.needsUpdate=true
 }
 }
}

// Linear HDR through the lens pass. Depth stays in camera space so occlusion
// scales down from city blocks to the seams between plates at close range.
export function flightCamera(renderer,asphalt){
 const type=renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType
 const target=new T.WebGLRenderTarget(1,1,{type,depthTexture:new T.DepthTexture(1,1)})
 const glow=new T.WebGLRenderTarget(1,1,{type,depthBuffer:false})
 const size=new T.Vector2(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const sunlight=new T.Vector3(.29,.16,-1).normalize()
 const uniforms={eyeBasis:{value:new T.Matrix3()},origin:{value:new T.Vector3()},sunScreen:{value:new T.Vector3()},slopeUV:{value:new T.Vector2()},grit:{value:asphalt},frame:{value:target.texture},depthMap:{value:target.depthTexture},halo:{value:glow.texture},rush:{value:0},pixel:{value:new T.Vector2()},clip:{value:new T.Vector2()}}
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
 uniform float rush;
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
 sum+=light*.22;
 // Lens diffusion on the brightest sources.
 vec3 streak=vec3(0.);
 for(int i=1;i<=4;i++){
 vec2 p=vec2(float(i*i)*pixel.x*3.7,0.);
 streak+=texture2D(halo,st+p).rgb+texture2D(halo,st-p).rgb;
 }
 sum+=streak*vec3(.018,.015,.013);
 sum*=mix(vec3(.91,.985,1.09),vec3(1.08,1.015,.955),smoothstep(.022,.56,dot(luma,sum)));
 sum*=vec3(1.015,1.,.99)*(1.-mask*.23);
 gl_FragColor=vec4(sum,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,uniforms)
 return (world,view,speed)=>{
 renderer.getDrawingBufferSize(size)
 if(!size.x||!size.y)return
 target.setSize(size.x,size.y)
 glow.setSize(Math.ceil(size.x/5),Math.ceil(size.y/5))
 uniforms.pixel.value.set(1/size.x,1/size.y)
 uniforms.clip.value.set(view.near,view.far)
 uniforms.rush.value=T.MathUtils.clamp((speed-22)/32,0,1)
 renderer.setRenderTarget(target);renderer.render(world,view)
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
}
