import {sector} from '../sectors.js'
import * as G from 'three/webgpu'
import {wgslFn,texture,sampler,uniform,positionGeometry,positionWorld,modelWorldMatrix,cameraPosition,uv,vec3,vec4,varying,normalize} from 'three/tsl'

// Use the same panorama projection in the sky and for rays leaving the frame.
const atmosphere=wgslFn(`
fn horizon(d:vec3f,t:f32,im:texture_2d<f32>,s:sampler)->vec3f{
 let h=asin(clamp(d.y,-1.,1.));
 let v=d.xz/max(length(d.xz),0.0001);
 let a=atan2(v.x,-v.y+.00001);
 let b=atan2(-v.x,v.y+.00001);
 let drift=.003*sin(t*.019+3.*h)*smoothstep(.05,.55,h);
 let x=max(abs(a)-.77,0.);
 let u=.46+sign(a)*.318*(min(abs(a),.77)+x/(1.+.96*x))+drift;
 ${sector==='storm'?'let skyU=u-.046*exp(-a*a*1.8)*(1.-smoothstep(.12,.75,h));':'let skyU=u;'}
 let front=textureSampleLevel(im,s,clamp(vec2f(skyU,.057+${sector==="storm"?"1.28":".69"}*h),vec2f(.006),vec2f(.994)),0.).rgb;
 let back=textureSampleLevel(im,s,clamp(vec2f(.60+.144*b-drift,.072+h*.61+.07*v.x),vec2f(.006),vec2f(.994)),0.).rgb;
 let top=textureSampleLevel(im,s,vec2f(.57+.19*d.x+drift,.73+.39*d.z),0.).rgb;
 let c=mix(mix(front,back,smoothstep(-.53,.53,v.y)),top,smoothstep(.78,1.27,h));
 let light=max(0.,dot(d,normalize(${sector==="storm"?"vec3f(-.58,.139,-1.)":sector==="ice"?"vec3f(.28,.315,-1.)":sector==="fire"?"vec3f(.083,.306,-1.)":"vec3f(-.89,.29,-1.)"})));
 ${sector==='storm'?`
 let glow=pow(light,24.);
 let warmth=vec3f(1.,.48,.13);
 let clouds=pow(c,vec3f(1.28))*vec3f(.48,.73,.92);
 return mix(clouds,c*warmth*1.18,glow)+warmth*(.16*glow+1.36*pow(light,420.)+34.*pow(light,14600.));
 `: `return ${sector==="ice"?"vec3f(.87,.88,1.03)":sector==="fire"?"(vec3f(.83,.37,.23)+vec3f(.34,.07,.005)*pow(light,16.))":"(vec3f(.78,.88,1.)+vec3f(.64,.18,.01)*pow(light,12.))"}*(c*(1.05+.55*c.r)+vec3f(1.,.46,.11)*(.25*pow(light,38.)+5.*pow(light,2100.)));`}
}`)

const waves=wgslFn(`
fn waves(site:vec2f,spacing:f32,t:f32)->vec4f{
 let bands=array<vec4f,4>(vec4f(.77,.64,.38,.29),vec4f(-.55,.835,.71,.155),vec4f(.15,.99,1.33,.075),vec4f(.92,.39,2.75,.032));
 let speeds=vec4f(1.86,2.65,3.56,5.);
 var wave=vec4f(0.);
 for(var i=0;i<4;i++){
 let b=bands[i];
 let amp=b.w*(1.-smoothstep(.85,2.45,b.z*spacing));
 let angle=dot(site,b.xy)*b.z+t*speeds[i];
 wave+=amp*vec4f(-b.xy*b.z*cos(angle),sin(angle),b.z*sin(angle));
 }
 return wave;
}`)

const sea=wgslFn(`
fn ocean(p:vec3f,eye:vec3f,wave:vec4f,t:f32,jet:vec3f,heading:vec2f,power:f32,ships:vec3f,strength:vec3f,impact:vec4f,
 coast:texture_2d<f32>,cs:sampler,deckMap:texture_2d<f32>,ds:sampler,
 asphalt:texture_2d<f32>,aS:sampler,wind:texture_2d<f32>,wS:sampler)->vec4f{
 let d=distance(eye,p);
 let g=p.xz*vec2f(.046,.093);
 let a=textureSample(asphalt,aS,g+t*vec2f(.021,-.015)).rg;
 let b=textureSample(asphalt,aS,g.yx*2.7+t*vec2f(-.036,.052)).rg;
 let chop=textureSample(asphalt,aS,g*.23+t*.007).rg-textureSample(asphalt,aS,g.yx*.31-t*.011).rg;
 let fine=textureSample(wind,wS,p.xz*.076+t*vec2f(.016,.053)).rg-.5;
 let swell=textureSample(wind,wS,mat2x2f(.28,.96,-.96,.28)*p.xz*.0026+t*vec2f(.002,-.003)).rg-.5;
 let large=textureSample(wind,wS,(mat2x2f(.8,.6,-.6,.8)*p.xz+6.*swell)*.013-t*vec2f(.004,.019)).rg-.5;
 let rel=p.xz-jet.xz;
 let aft=-dot(rel,heading);
 let across=abs(dot(rel,vec2f(heading.y,-heading.x)));
 var wash=power*smoothstep(-3.,.5,aft)*(1.-smoothstep(2.,27.,aft))*(1.-smoothstep(.1,1.7+max(0.,aft)*.1,abs(across-.34*aft-1.05)));
 let slope=mix(wave.xy,.49*chop,smoothstep(12.,105.,d))+vec2f(a.x-b.x,a.y+b.y-1.)*(wash+.59)+.72*fine+.55*large+swell*mix(.04,.23,smoothstep(15.,220.,d));
 let n=normalize(vec3f(slope.x,1.,slope.y)${sector==='storm'?'+vec3f(large.x+fine.y,0.,large.y+fine.x)*.46':''});

 let v=normalize(eye-p);
 let f=.046+.59*pow(1.-clamp(dot(v,n),.045,1.),4.);
 let sun=pow(max(0.,dot(reflect(-v,n),normalize(${sector==="storm"?"vec3f(-.58,.139,-1.)":sector==="ice"?"vec3f(.28,.315,-1.)":sector==="fire"?"vec3f(.083,.306,-1.)":"vec3f(-.89,.29,-1.)"}))),155.);
 let over=textureSampleLevel(deckMap,ds,vec2f(.5+p.x/1392.,.5),0.).r;
 let projected=textureSampleLevel(deckMap,ds,vec2f(.5+(p.x-158.)/1392.,.5),0.).r;
 let deck=1.-.29*over*(1.-smoothstep(8.,27.,abs(p.z)))*(1.-smoothstep(664.,704.,abs(p.x)));
 let shade=deck*(1.-.79*projected*(1.-smoothstep(11.,29.,abs(p.z-177.)))*(1.-smoothstep(640.,710.,abs(p.x-158.))));
 let base=mix(vec3f(.003,.023,.029),vec3f(.013,.119,.12),clamp(.33+.62*wave.w+.22*a.x,0.,1.));
 let uv=(p.xz+vec2f(1024.,1856.))/vec2f(2048.,4608.);
 let depth=textureSampleLevel(coast,cs,uv,0.).rg*select(0.,1.,all(uv>vec2f(0.))&&all(uv<vec2f(1.)));
 let pier=abs(vec2f(abs(p.x)-300.,abs(p.z)-21.))-vec2f(14.5,12.5);
 let dock=abs(p.xz-vec2f(561.,-820.))-vec2f(118.,368.);
 let wall=${sector==="bay"?"0.":"80."}+min(length(max(pier,vec2f(0.))),length(max(dock,vec2f(0.))));
 let beach=min(wall,select(80.,depth.g*63.75,depth.r>.001||depth.g>.001));
 let breaker=beach+large.x*5.+swell.y*4.+wave.z;
 let curl=sin(breaker*.82+t*1.95);
 wash+=(1.-smoothstep(.4,12.,breaker))*(.32+.36*curl+.44*(1.-smoothstep(0.,3.,breaker)))*clamp(.63+fine.x*3.+chop.y,0.,1.6);
 let contact=mix(.43,1.,smoothstep(0.,6.,beach));
 let lip=1.-smoothstep(.2,4.8,beach+1.7*chop.y+fine.x);
 wash+=lip*(.48+.23*sin(2.1*t+large.x*6.+swell.y*3.));
 // Turquoise light through thin water and refracted caustics in the shoals.
 let ripple=textureSample(wind,wS,(p.xz+large*.81)*.21-t*vec2f(.018,.027)).rg-.5;
 let shoal=depth.r*(1.-smoothstep(18.,88.,beach));
 let caustic=1.-smoothstep(.004,.058,abs(ripple.x+fine.y*.57));
 let shafts=shoal*caustic*(1.-smoothstep(22.,127.,d))*max(v.y,0.);
 let scatter=${sector==='ice'?'vec3f(.71,1.18,1.51)':sector==='fire'?'vec3f(1.24,.59,.52)':sector==='storm'?'vec3f(.77,1.04,1.08)':'vec3f(.85,.93,1.)'};
 let shallows=scatter*base*(1.+swell.x*.38)+vec3f(.017,.122,.095)*shoal*(.76+large.x)+vec3f(.12,.24,.18)*shafts;

 let shock=distance(p.xz,impact.xy)-impact.z*16.+large.y*6.;
 wash+=impact.w*(1.-smoothstep(.2,4.,abs(shock)))*(1.-smoothstep(.3,3.6,impact.z));
 let c=(shallows*(1.-f)+${sector==="storm"||sector==="bay"?"vec3f(10.,5.2,1.81)":sector==="ice"?"vec3f(.73,.61,.48)":"vec3f(5.,2.5,.73)"}*sun)*shade*contact;
 for(var i=0.;i<3.;i+=1.){
 let trail=ships[u32(i)]+53.-p.z;
 let width=abs(p.x-136.-112.*i);
 let bow=abs(trail-97.+.83*width+large.x*5.);
 wash+=strength[u32(i)]*(1.-smoothstep(8.,18.,width))*(1.-smoothstep(.2,4.,bow))*(.57+fine.y);
 let wake=sin(trail*1.4+3.5*t+width*.62+large.y*14.);
 let foam=(1.-smoothstep(.1,3.+max(0.,trail)*.045,abs(width-10.-trail*.13+large.x*8.+wake)))*(.28+.17*wake)+.33*(1.-smoothstep(1.,10.,width))*(1.-smoothstep(88.,170.,trail));
 wash+=strength[u32(i)]*foam*clamp(1.+4.*fine.y+2.*large.x,.13,1.5)*smoothstep(-9.,11.,trail)*(1.-smoothstep(40.,210.,trail));
 }

 ${sector==="bay"?"wash+=.54*(1.-smoothstep(2.,15.,length(vec2f(abs(p.x)-277.,p.z-62.))))*(1.+fine.x);":""}
 let froth=(1.-smoothstep(30.,150.,d))*smoothstep(.25,.46,wave.w+.29*(a.x+b.x-.76));
 // Leave lace-like holes between the breaking lip and spent foam.
 let lace=smoothstep(.12,.66,.36+fine.y+large.y*.6+ripple.x*.84);
 let ebb=1.-smoothstep(.35,2.2,abs(breaker-6.+curl*1.4));
 let collapse=smoothstep(18.,129.,d);
 let bubbles=mix(.28+lace*.93,.88,collapse);
 ${sector==='storm'?`
 let crest=smoothstep(.19,.32,large.y+.36*swell.y+.48*fine.x);
 wash+=crest*lace*.28*(1.-smoothstep(150.,920.,d));
 `:''}
 let cover=clamp(froth+(wash+.23*ebb)*(.44+a.x+fine.y)*bubbles,0.,1.);
 let fog=smoothstep(350.,3600.,d);
 let foamLight=${sector==='fire'?'vec3f(1.,.66,.49)':sector==='ice'?'vec3f(.82,.94,1.)':'vec3f(1.,.96,.89)'};
 return vec4f(mix(mix(c,mix(vec3f(.33,.54,.56),vec3f(.88,.91,.87),smoothstep(.03,.74,cover))*shade*foamLight,cover),vec3f(.32,.393,.44),fog),1.-f*(1.-cover)*(1.-fog));
}`)

export function oceanPass(screen){
 const photo=screen.panorama.value.clone()
 photo.mapping=G.UVMapping
 photo.needsUpdate=true
 const sky=texture(photo),wind=texture(screen.chop.value)
 const time=uniform(0).onRenderUpdate(()=>screen.clock.value)
 function surface(mat,u){
 if(u.panorama){
 mat.positionNode=positionGeometry.add(cameraPosition)
 const clouds=atmosphere(normalize(positionGeometry),time,sky,sampler(sky))
 mat.fragmentNode=vec4(clouds,1)
 }else{
 const local=modelWorldMatrix.mul(vec4(positionGeometry,1)).xz
 const shape=varying(waves(local,uv().x,time),'seaShape')
 mat.positionNode=positionGeometry.add(vec3(0,0,shape.z))
 const grain=texture(u.grain.value)
 const coast=texture(screen.coast),deck=texture(screen.deckMask)
 function fleet(read){
 const v=new G.Vector3(),ships=screen.vessels
 if(!ships.length)return uniform(v.setScalar(0))
 return uniform(v).onRenderUpdate(()=>v.set(read(ships[0]),read(ships[1]),read(ships[2])))
 }
 mat.fragmentNode=sea(positionWorld,cameraPosition,shape,time,uniform(u.pilot.value),uniform(u.heading.value),uniform(0).onRenderUpdate(()=>u.power.value),
 fleet(o=>o.z),fleet(o=>o.falling?Math.max(0,1-o.elapsed/o.duration):1),uniform(screen.impact),coast,sampler(coast),deck,sampler(deck),grain,sampler(grain),wind,sampler(wind))
 }
 }
 return {surface,sky,wind,time}
}
// The high quality lens operates on the resolved HDR color. Reconstruct
// nearby surfaces from the same depth sample used by the water rays.
const lens=(samples,balanced)=>`
 let dx=dpdx(p);
 let dy=dpdy(p);
 if(-p.z<115. && source.a>.99){
 let n=cross(dy,dx);
 let normal=n/max(1e-7,length(n));
 let radius=clamp(.95*size.y/max(.01,-p.z),4.,68.);
 var contact=0.;
 for(var j=0;j<${samples};j++){
 let a=f32(j)*2.39996323;
 let s=(f32(j)+.5)/${samples}.;
 let offset=vec2f(cos(a),sin(a))*(1.6+s*s*radius);
 let sampleIx=vec2i(clamp(vec2f(ix)+round(offset),vec2f(0.),size-1.));
 let xy=(vec2f(sampleIx)+.5)/size*vec2f(2.,-2.)+vec2f(-1.,1.);
 let pos=inv*vec4f(xy,textureLoad(zMap,sampleIx,0),1.);
 let delta=pos.xyz/pos.w-p;
 let dist=max(.001,length(delta));
 contact+=max(0.,dot(normal,delta)/dist-.09)*(1.-smoothstep(.09,1.85,dist));
 }
 color*=1.-min(.59,contact*(1.872/${samples}.))*(1.-smoothstep(52.,115.,-p.z));
 }
 let levels=vec3f(2.3,4.2,6.);
 let strength=vec3f(.16,.21,.23);
 for(var k=0;k<3;k++){
 let level=levels[k];
 ${balanced?'let spread=4.*textureSampleLevel(image,linearSampler,v,level).rgb;':`
 let d=exp2(level)*.46/size;
 let e=d*vec2f(-1.,1.);
 let spread=textureSampleLevel(image,linearSampler,v+d,level).rgb+
 textureSampleLevel(image,linearSampler,v-d,level).rgb+
 textureSampleLevel(image,linearSampler,v+e,level).rgb+
 textureSampleLevel(image,linearSampler,v-e,level).rgb;`}
 color+=strength[k]*max(vec3f(0.),spread*.25-.28);
 }
`
export function resolveWater(ultra,balanced=false,lite=false){
 const steps=ultra?32:balanced?16:12
 return wgslFn(`
fn resolveBay(v:vec2f,image:texture_2d<f32>,linearSampler:sampler,zMap:${ultra?"texture_depth_multisampled_2d":"texture_depth_2d"},inv:mat4x4f,basis:mat3x3f,eye:vec3f,sky:texture_2d<f32>,skyS:sampler,wind:texture_2d<f32>,windS:sampler,t:f32)->vec4f{
 let source=textureSampleLevel(image,linearSampler,v,0.);
 var color=source.rgb;
 let size=vec2f(textureDimensions(zMap));
 let ix=vec2i(v*size);
 let uv=(vec2f(ix)+.5)/size;
 let h=inv*vec4f(uv*vec2f(2.,-2.)+vec2f(-1.,1.),textureLoad(zMap,ix,0),1.);
 let p=h.xyz/h.w;
 let site=basis*p+eye;
 if(source.a<.99&&abs(site.y)<1.){
 let ripple=textureSampleLevel(wind,windS,site.xz*.064+t*vec2f(.016,.053),0.).rg+textureSampleLevel(wind,windS,site.xz*.015-t*vec2f(.012,-.026),0.).gr-1.;
 let dir=normalize(basis*p);
 let r=normalize(vec3f(dir.x,abs(dir.y),dir.z)+vec3f(.026*ripple.x,.064*ripple.y,0.)*(.32+min(1.,65./length(p))));
 var reflected=horizon(r,t,sky,skyS);
 ${lite?"":`
 let ray=transpose(basis)*r;
 let q=p+ray*min(3500.,-.95*p.z/max(.00001,ray.z));
 let segment=.5+vec2f(-.5,.5)*q.xy/(q.z*vec2f(inv[0].x,inv[1].y))-uv;
 var lo=0.;
 for(var i=1;i<=${steps};i++){
 var hi=f32(i)/${steps}.;
 let st=uv+segment*hi;
 if(any(st<vec2f(0.))||any(st>=vec2f(1.))){break;}
 let z=1./(inv[2].w*textureLoad(zMap,vec2i(st*size),0)+inv[3].w);
 if(z>-.99*p.z&&z<3490.&&z< -1./mix(1./p.z,1./q.z,hi)){
 var depth=z;
 for(var j=0;j<${ultra?6:4};j++){
 let mid=(lo+hi)*.5;
 let dz=1./(inv[2].w*textureLoad(zMap,vec2i((uv+segment*mid)*size),0)+inv[3].w);
 if(dz>-.99*p.z&&dz< -1./mix(1./p.z,1./q.z,mid)){hi=mid;depth=dz;}else{lo=mid;}
 }
 let hitUV=uv+segment*hi;
 let hit=textureSampleLevel(image,linearSampler,hitUV,0.);
 let edge=min(hitUV,1.-hitUV);
 let error=abs(-1./mix(1./p.z,1./q.z,hi)-depth);
 let weight=smoothstep(.003,.052,min(edge.x,edge.y))*(1.-smoothstep(.06,.32,error/max(1.,depth)));
 if(hit.a>.98&&weight>.01){reflected=mix(reflected,hit.rgb,weight);break;}
 }
 lo=f32(i)/${steps}.;
 }
 `}
 color+=reflected*(1.-source.a);
 }
 ${!lite&&(ultra||balanced)?lens(ultra?24:8,balanced):""}
 let light=dot(color,vec3f(.2126,.7152,.0722));
 let grade=mix(vec3f(light),color,.91)*mix(vec3f(.94,1.,1.045),vec3f(1.04,1.,.955),smoothstep(.06,.72,light));
 return vec4f(grade*(1.07-.58*dot(v-.5,v-.5)),1.);
}`,[atmosphere])
}
