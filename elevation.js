import * as T from 'three'
import retail from './assets/retail.webp'
import elevations from './assets/facades.webp'

// The elevation atlas contains four 4-storey bays, the retail atlas four
// horizontal strips. End every run on a pier, even on the narrower setbacks.
export function architecture(surface,skybox){
 return new T.ShaderMaterial({uniforms:{
 shops:{value:surface(retail)},elevations:{value:surface(elevations)},skybox:{value:skybox}
 },vertexShader:`
 varying vec3 world,n,tint;
 varying vec4 layoutUV;
 varying vec2 seed;
 void main(){
 vec3 size=vec3(instanceMatrix[0].x,instanceMatrix[1].y,instanceMatrix[2].z);
 world=(instanceMatrix*vec4(position,1.)).xyz;
 n=normal;tint=instanceColor;
 float width=abs(n.x)>.5?size.z:size.x;
 float lobby=step(instanceMatrix[3].y-size.y*.5,1.)*4.61;
 float floors=max(1.,floor((size.y-lobby)/3.44+.5));
 layoutUV=vec4(uv.x*max(1.,floor(width/14.+.5)),(uv.y*size.y-lobby)*floors/max(1.,size.y-lobby)*.25,uv.x,width);
 seed=fract(sin(vec2(dot(instanceMatrix[3].xz,vec2(2.72,3.14)),dot(instanceMatrix[3].xz,vec2(1.29,5.37))))*321.47);
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }`,fragmentShader:`
 varying vec3 world,n,tint;
 varying vec4 layoutUV;
 varying vec2 seed;
 uniform samplerCube skybox;
 uniform sampler2D heights,shops,elevations;
 uniform float online[6],night,sweep;
 void main(){
 vec3 v=world-cameraPosition;
 float dist=length(v);
 vec3 eye=normalize(v);
 vec3 sun=normalize(vec3(.29,.23,-1.));
 float facing=max(0.,dot(sun,n));
 float horizon=pow(max(0.,dot(eye,sun)),6.);
 vec3 air=mix(vec3(.255,.335,.45),vec3(1.,.55,.26),horizon);
 float shadow=0.;
 for(int i=1;i<=7;i++){
 float t=float(i);
 vec3 p=world+sun*(t*t*2.45+2.);
 float top=texture2D(heights,p.xz*vec2(1.,.8)/1024.+.5).r*255.;
 shadow=max(shadow,smoothstep(-3.,3.,top-p.y));
 }
 vec2 bay=layoutUV.xy;
 float stone=step(tint.b,tint.r+.13);
 float index=floor(seed.x*2.)+stone*2.;
 vec2 address=vec2(mod(index,2.),floor(index*.5));
 vec2 tile=fract(bay);
 vec2 uv=.5*(address+mix(vec2(.006),vec2(.994),tile));
 vec3 raw=textureGrad(elevations,uv,dFdx(bay)*.5,dFdy(bay)*.5).rgb;
 vec2 cell=fract(bay*4.);
 float aperture=smoothstep(.05,.16,min(cell.x,1.-cell.x))*smoothstep(.02,.17,min(cell.y,1.-cell.y));
 float glazing=mix(.83,.65*aperture,stone)*(1.-smoothstep(.38,.65,raw.r));
 if(world.y<4.61){
 vec2 store=vec2(bay.x,clamp((world.y-.13)/4.48,0.,1.));
 float strip=mod(floor(seed.y*4.)+floor(bay.x)+step(.2,n.x)+2.*step(.2,n.z),4.);
 vec2 st=vec2(fract(store.x),.25*(strip+.01+store.y*.98));
 raw=textureGrad(shops,st,dFdx(store)*vec2(1.,.25),dFdy(store)*vec2(1.,.25)).rgb;
 glazing=(1.-smoothstep(.26,.54,raw.r))*.32;
 }
 vec3 albedo=pow(raw,vec3(2.2));
 float light=smoothstep(.19,.59,raw.r-raw.b*.72)*smoothstep(.44,.94,raw.r);
 vec3 ray=reflect(eye,n);
 ray.y+=.018*(cell.y-.5);
 vec3 env=textureCube(skybox,ray,.5).rgb;
 if(dist<190.){
 float found=0.;
 for(int i=1;i<=6;i++){
 float t=float(i)*7.;
 vec3 p=world+ray*t;
 float top=texture2D(heights,p.xz*vec2(1.,.8)/1024.+.5).r*255.;
 float hit=step(p.y,top)*step(.1,top)*(1.-found);
 vec2 off=vec2(dot(p.xz,vec2(n.z,-n.x)),p.y);
 vec3 opposite=texture2D(elevations,fract(off/14.)*.49,1.).rgb;
 env=mix(env,opposite*opposite*.55+vec3(.024,.031,.052),hit);
 found+=hit;
 }
 }
 float fresnel=.09+.67*pow(1.-abs(dot(eye,n)),3.);
 float floorAO=mix(.6,1.,smoothstep(0.,16.,world.y));
 float sideAO=mix(.64,1.,smoothstep(0.,.72,min(layoutUV.z,1.-layoutUV.z)*layoutUV.w));
 vec3 direct=vec3(2.7,1.77,1.07)*facing*(1.-shadow);
 vec3 indirect=mix(vec3(.57,.69,.87),vec3(.96,1.,1.04),smoothstep(4.,105.,world.y));
 vec3 col=albedo*(indirect+direct)*floorAO*sideAO*(.8+.38*seed.y);
 col+=glazing*env*(fresnel+.06);
 col+=glazing*vec3(2.9,1.52,.64)*pow(max(dot(ray,sun),0.),200.)*(1.-shadow);
 if(abs(n.y)>.5)col=vec3(.1,.115,.145);
 int zone=world.z< -198.?(world.x<0.?4:5):world.z<198.?(world.x<0.?0:1):(world.x<0.?3:2);
 col*=mix(vec3(1.),vec3(.11,.17,.29),night);
 col+=light*vec3(1.,.58,.27)*(.64+night*2.)*step(0.,online[zone]);
 if(max(tint.r,max(tint.g,tint.b))<.11)col*=.37;
 if(online[zone]<0.)col*=vec3(.69,.77,.92)*(1.-light*.7);
 if(sweep>0.)col+=vec3(.03,.49,.61)*(1.-smoothstep(0.,9.,abs(dist-(4.-sweep)*155.)));
 gl_FragColor=vec4(mix(col,air*(1.-.78*night),1.-exp(-dist*dist*.000009)),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`})
}
