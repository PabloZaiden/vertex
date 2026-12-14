import * as T from 'three'

// Distant boroughs sit across navigable water, outside the flight limits.
export function harbor(scene,environment,texture){
 const tint=scene.userData.skyTint,clock={value:0}
 const ripples=texture(256,c=>{
 const pixels=c.createImageData(256,256)
 let seed=7123
 for(let i=0;i<pixels.data.length;i+=4){
 for(let j=0;j<2;j++){seed=seed*16807%2147483647;pixels.data[i+j]=seed%256}
 pixels.data[i+3]=255
 }
 c.putImageData(pixels,0,0)
 })
 const water=new T.Mesh(new T.PlaneGeometry(6200,6200).rotateX(-Math.PI/2),new T.ShaderMaterial({
 uniforms:{sky:{value:environment},tint,clock,wave:{value:ripples}},
 vertexShader:`
 varying vec3 p;
 void main(){p=position+vec3(0.,-.44,0.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:`
 uniform sampler2D wave;
 uniform samplerCube sky;
 uniform float clock,tint;
 varying vec3 p;
 void main(){
 vec3 v=p-cameraPosition;
 float dist=length(v);
 vec3 d=normalize(v);
 vec2 u=p.xz*vec2(.0016,.0048);
 vec2 flow=vec2(.0017,.0026)*clock;
 vec2 a=texture2D(wave,u+flow).rg-.5;
 vec2 b=texture2D(wave,u*4.6-flow*2.+a*.004).rg-.5;
 vec2 c=texture2D(wave,u*17.+flow*3.).rg-.5;
 vec2 slope=.104*a+.139*b+.114*c;
 vec3 n=normalize(vec3(slope.x,1.,slope.y));
 vec3 ray=reflect(d,n);
 float gloss=pow(1.-max(0.,dot(-d,n)),4.);
 vec3 sun=normalize(vec3(.29,.16,-1.));
 vec3 cloud=textureCube(sky,vec3(ray.x,max(.11,ray.y),ray.z),1.7).rgb;
 vec3 col=mix(vec3(.014,.067,.092)+.014*a.x,cloud,.088+.63*gloss);
 col+=vec3(6.,3.45,1.5)*pow(max(0.,dot(sun,ray)),451.);
 float shore=max(abs(p.x)-418.,abs(p.z)-638.);
 col+=vec3(.46,.58,.59)*(1.-smoothstep(.03,2.4,shore))*(.34+.6*c.x);
 vec3 fog=mix(vec3(.25,.33,.44),vec3(.97,.55,.28),pow(max(0.,dot(d,sun)),6.));
 gl_FragColor=vec4(mix(col,fog,1.-exp(-dist*dist*.000005))*tint,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}))
 water.renderOrder=2;scene.add(water)
 let s=391
 const random=()=>{s=s*16807%2147483647;return s/2147483647}
 const rows=[]
 for(let i=0;i<4;i++){
 const side=i%2?1:-1
 const xAxis=i<2
 for(let k=-35;k<=35;k++){
 const across=side*((xAxis?648:873)+22*Math.sin(k*.167))
 const along=k*28
 const place=(y,w,h,d)=>rows.push(xAxis?[across,y,along,w,h,d]:[along,y,across,d,h,w])
 place(.32,70,1.5,31)
 const h=8+random()**3*107
 place(h/2,24,h,18+random()*8)
 if(h>40)place(h+5,17,10,15)
 if(h>77)place(h+17,.75,19,.75)
 }
 }
 const skyline=new T.InstancedMesh(new T.BoxGeometry(),new T.ShaderMaterial({
 uniforms:{tint},vertexShader:`
 varying vec3 p,face;
 void main(){
 p=(instanceMatrix*vec4(position,1.)).xyz;face=normal;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:`
 varying vec3 p,face;
 uniform float tint;
 void main(){
 vec3 v=p-cameraPosition;
 vec2 st=vec2(dot(p.xz,face.zx),p.y)/vec2(2.,3.2);
 float lit=step(.81,fract(sin(dot(floor(st),vec2(17.16,9.1)))*462.18));
 float glass=step(.18,fract(st.x))*step(.28,fract(st.y));
 vec3 col=vec3(.081,.106,.139)*(.6+.4*face.x)*tint+glass*lit*vec3(.6,.358,.147)*(1.-tint*.82);
 vec3 fog=mix(vec3(.25,.33,.44),vec3(.97,.55,.28),pow(max(0.,dot(normalize(v),normalize(vec3(.29,.16,-1.)))),6.));
 gl_FragColor=vec4(mix(col,fog*tint,1.-exp(-dot(v,v)*.0000049)),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}),rows.length)
 const matrix=new T.Matrix4()
 rows.forEach(([x,y,z,w,h,d],i)=>skyline.setMatrixAt(i,matrix.makeScale(w,h,d).setPosition(x,y,z)))
 scene.add(skyline)
 // Offshore districts use the same 44 m collision grid as downtown.
 const districts=[],outer=[]
 for(let a=-2;a<=2;a++)for(let b=-3;b<=3;b++){
 if(!a&&!b)continue
 const cx=a*14+Math.round(random()*4-2),cz=b*14+Math.round(random()*4-2)
 for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
 if(i*i+j*j>11+random()*10)continue
 const x=(cx+i)*44+22,z=(cz+j)*44+22
 if(Math.abs(x)<460&&Math.abs(z)<680)continue
 const w=19+random()*12,d=18+random()*13,h=12+random()**2*106
 outer.push({x,z,w,d,h})
 districts.push([x,h/2,z,w,h,d],[x,.1,z,43,1,43])
 }
 }
 const islands=new T.InstancedMesh(skyline.geometry,skyline.material,districts.length)
 districts.forEach(([x,y,z,w,h,d],i)=>islands.setMatrixAt(i,matrix.makeScale(w,h,d).setPosition(x,y,z)))
 islands.visible=false;scene.add(islands)
 clock.outer=outer
 clock.expand=active=>{skyline.visible=!active;islands.visible=active}
 return clock
}
