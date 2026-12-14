import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Two surfaces per pooled visual. The coloured bands are baked into the hull.
export function streak(glow,hostile){
 const root=new T.Group(),pieces=[]
 const ink=0x253145,porcelain=0xdce8ef,band=hostile?0xef4924:0x23adc9
 function paint(geo,tint){
 const g=geo.index?geo.toNonIndexed():geo
 const color=new T.Color(tint),data=new Float32Array(g.attributes.position.count*3)
 for(let i=0;i<data.length;i+=3)color.toArray(data,i)
 g.setAttribute('color',new T.BufferAttribute(data,3))
 pieces.push(g)
 }
 const profile=[[-.61,.106,ink],[-.55,.149,ink],[-.45,.155,band],[-.29,.136,ink],[.17,.136,porcelain],[.213,.136,band],[.32,.136,porcelain],[.44,.11,ink],[.57,.042,0x6891ac],[.58,0,ink]]
 for(let j=1;j<profile.length;j++){
 const [z,r,c]=profile[j],[start,a]=profile[j-1]
 paint(new T.CylinderGeometry(r,a,z-start,10,1,true).rotateX(Math.PI/2).translate(0,0,(start+z)/2),c)
 }
 for(const z of [-.38,-.32,-.08,.08,.33]){
 paint(new T.CylinderGeometry(.14,.14,.014,16).rotateX(Math.PI/2).translate(0,0,z),z<0?ink:0xe29647)
 }
 paint(new T.TorusGeometry(.106,.018,6,16).translate(0,0,-.605),0xa2acb4)
 const bodyVertices=pieces.reduce((n,p)=>n+p.attributes.position.count,0)
 for(let j=0;j<4;j++){
 const shape=new T.Shape([[-.53,.12],[-.58,.287],[-.45,.287],[-.186,.12]].map(([z,y])=>new T.Vector2(-z,y)))
 paint(new T.ExtrudeGeometry(shape,{depth:.023,bevelEnabled:false}).rotateY(Math.PI/2).rotateZ(j*Math.PI/2+.785),ink)
 }
 const hull=mergeGeometries(pieces)
 // A shared morph target folds just the four outer panels at departure.
 // Each pooled copy has its own weight, with no extra draw per panel.
 const folded=hull.attributes.position.clone()
 for(let i=bodyVertices;i<folded.count;i++){
 const x=folded.getX(i),y=folded.getY(i)
 if(Math.hypot(x,y)>.17)folded.setXYZ(i,x*.51,y*.51,folded.getZ(i)+.144)
 }
 hull.morphAttributes.position=[folded]
 const shell=new T.Mesh(hull,new T.MeshStandardMaterial({vertexColors:true,metalness:.53,roughness:.3}))
 shell.name='shell'
 root.add(shell)
 const jet=new T.CylinderGeometry(.024,.126,1.62,12,16,true).rotateX(-Math.PI/2).translate(0,0,-1.39)
 const plume=new T.Mesh(jet,new T.ShaderMaterial({
 transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 uniforms:{hot:{value:hostile?1:0}},
 vertexShader:`varying vec2 st;
 void main(){
 st=uv;
 vec3 p=position;
 p.xy*=1.+.16*sin(uv.y*25.);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,
 fragmentShader:`varying vec2 st;uniform float hot;
 void main(){
 float u=st.y;
 float cells=pow(.5+.5*cos(u*25.),3.);
 vec3 edge=mix(vec3(.2,.62,1.),vec3(1.,.21,.025),hot);
 vec3 c=mix(vec3(1.,.91,.67),edge,smoothstep(.04,.72,u));
 gl_FragColor=vec4(c+.42*cells,(1.-u*u)*(.76+.44*cells));
 }`
 }))
 plume.name='plume'
 root.add(plume)
 glow(root,0,0,-.69,2.55,hostile?0xff4011:0xff9636)
 if(hostile)root.scale.set(.98,.98,1.72)
 return root
}
