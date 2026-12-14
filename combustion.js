import * as T from 'three'

// Shared soft billboards for incandescent gas cooling into drifting soot.
export function combustion(scene){
 const count=64
 const geo=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(2,2))
 const centers=new T.InstancedBufferAttribute(new Float32Array(count*4),4)
 const params=new T.InstancedBufferAttribute(new Float32Array(count*3),3)
 geo.setAttribute('centerAge',centers);geo.setAttribute('params',params)
 geo.instanceCount=0
 const mat=new T.ShaderMaterial({
 transparent:true,depthWrite:false,
 vertexShader:`
 attribute vec4 centerAge;attribute vec3 params;
 varying vec2 q;varying float age,seed,cold;
 void main(){
 q=position.xy;age=centerAge.w;seed=params.z;cold=params.y;
 vec4 eye=viewMatrix*vec4(centerAge.xyz,1.);
 eye.xy+=q*params.x*(.23+.77*sqrt(age));
 eye.y+=age*age*params.x*.83;
 gl_Position=projectionMatrix*eye;
 }`,
 fragmentShader:`
 varying vec2 q;varying float age,seed,cold;
 float hash(vec2 p){
 vec3 a=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
 a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);
 }
 float noise(vec2 p){
 vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
 }
 void main(){
 float r=length(q);
 if(r>=1.)discard;
 vec2 p=q*(3.+2.*age)+vec2(seed,-age*2.6);
 p+=1.18*vec2(noise(p+age),noise(p.yx-2.*age));
 float f=.52*noise(p)+.28*noise(p*2.33)+.14*noise(p*5.4)+.06*noise(p*12.);
 float gas=1.-r+(f-.55)*.93;
 float alpha=smoothstep(.09,.32,gas)*(1.-smoothstep(.61,1.,age))*(1.-smoothstep(.8,1.,r));
 float heat=smoothstep(.15,.87,gas+.29-age*1.52+(f-.5)*.51);
 vec3 soot=mix(vec3(.018,.021,.028),vec3(.23,.22,.21),f*f);
 vec3 fire=mix(vec3(4.1,.79,.062),vec3(.08,1.9,4.),cold);
 vec3 col=soot+heat*heat*fire+pow(heat,10.)*vec3(3.,2.6,1.8);
 gl_FragColor=vec4(col,alpha*(.73+.27*heat));
 }`})
 const cloud=new T.Mesh(geo,mat)
 cloud.frustumCulled=false;scene.add(cloud)
 return effects=>{
 let n=0
 for(const e of effects){
 if(n>=count)break
 const p=e.g.position
 centers.setXYZW(n,p.x,p.y,p.z,e.t/(e.large?1.14:.39))
 const seed=p.x*.29+p.z
 params.setXYZ(n++,e.large?8.8:2.65,+e.blue,seed)
 }
 // Reserve the first layer for every impact, then fill spare slots with
 // rising pockets of gas in world space so nearby blasts have parallax.
 for(const e of effects){
 if(!e.large||n>=count)continue
 const p=e.g.position
 for(let i=0;i<6&&n<count;i++){
 const age=(e.t-.021*i)/.89
 if(age<=0||age>=1)continue
 const a=i*2.4+p.z,r=Math.sqrt(age)*(4.1+i*.35)
 centers.setXYZW(n,p.x+r*Math.cos(a),p.y+r*(i%3-.52),p.z+r*Math.sin(a),age)
 params.setXYZ(n++,3.2+i*.37,+e.blue,p.x+a)
 }
 }
 geo.instanceCount=n
 cloud.visible=n>0
 centers.needsUpdate=params.needsUpdate=true
 }
}
