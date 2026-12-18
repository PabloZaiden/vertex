import * as G from 'three/webgpu'
import * as N from 'three/tsl'
import programs from './programs.json'

// Bind pretranslated WGSL to live simulation uniforms. Keep the source
// materials on objects so copies and pooled effects retain their state.
export function effects(renderer){
 const original=renderer.library.fromMaterial.bind(renderer.library)
 renderer.library.fromMaterial=m=>m.isShaderMaterial?effect(m):original(m)
}
function effect(m){
 const vertex=programs[m.vertexShader.trim()],fragment=programs[m.fragmentShader.trim()]
 if(!vertex||!fragment)throw Error('Missing effect '+(!vertex?m.vertexShader:m.fragmentShader).slice(0,100))
 const mat=new G.NodeMaterial()
 for(const key of ['side','depthTest','depthWrite','transparent','blending','forceSinglePass'])mat[key]=m[key]
 mat.fog=false
 const points=!!vertex.result.gl_PointSize
 const inputs={position:points?N.attribute('center','vec3'):N.positionGeometry,normal:N.normalGeometry,uv:N.uv(),
 cameraPosition:N.cameraPosition,normalMatrix:N.modelNormalMatrix,viewMatrix:N.cameraViewMatrix,
 modelMatrix:N.modelWorldMatrix,modelViewMatrix:N.modelViewMatrix,projectionMatrix:N.cameraProjectionMatrix,
 gl_PointCoord:N.vec2(N.uv().x,N.uv().y.oneMinus())}
 function lookup(name,type){
 if(inputs[name])return inputs[name]
 return inputs[name]=binding(name,type)
 }
 function binding(name,type){
 if(name==='instanceMatrix'||name==='instanceColor')return N.Fn(({object})=>{
 const attr=object[name]
 if(!attr)return name==='instanceMatrix'?N.mat4(1):N.vec3(1)
 if(name==='instanceColor')return N.instancedDynamicBufferAttribute(attr,'vec3')
 const data=new G.InstancedInterleavedBuffer(attr.array,16,1)
 return N.mat4(...[0,4,8,12].map(i=>N.instancedDynamicBufferAttribute(data,'vec4',16,i)))
 }).once()()
 if(/^online\d/.test(name))return N.uniform(0).onRenderUpdate(()=>m.uniforms.online.value[+name.at(-1)])
 if(m.uniforms[name])return N.uniform(m.uniforms[name].value,type).onRenderUpdate(()=>m.uniforms[name].value)
 return N.attribute(name,type)
 }
 function call(program,key){
 const args=Object.entries(program.args).map(([name,type])=>lookup(name,type))
 for(const [name,type] of program.textures){
 const tex=m.uniforms[name].value
 const node=type==='Cube'?N.cubeTexture(tex):N.texture(tex)
 args.push(node,N.sampler(name==='depthMap'?N.texture(m.uniforms.frame.value):node))
 }
 return N.wgslFn(program.result[key])(...args)
 }
 mat.vertexNode=call(vertex,'gl_Position')
 if(points){
 const p=mat.vertexNode
 mat.vertexNode=p.add(N.vec4(N.positionGeometry.xy.mul(2).mul(call(vertex,'gl_PointSize')).mul(p.w).div(N.screenSize),0,0))
 }
 for(const key in vertex.result)if(!key.startsWith('gl_'))inputs[key]=N.varying(call(vertex,key))
 mat.fragmentNode=call(fragment,'gl_FragColor')
 return mat
}
export function particles(points){
 const src=points.geometry,geo=new G.InstancedBufferGeometry().copy(new G.PlaneGeometry(1,1))
 const attrs=[]
 for(const [key,a] of Object.entries(src.attributes)){
 const b=new G.InstancedBufferAttribute(a.array,a.itemSize).setUsage(G.DynamicDrawUsage)
 geo.setAttribute(key==='position'?'center':key,b)
 attrs.push(b)
 }
 const mesh=new G.Mesh(geo,points.material)
 mesh.frustumCulled=false
 mesh.onBeforeRender=()=>{
 geo.instanceCount=Math.min(src.drawRange.count,src.attributes.position.count)
 for(const a of attrs)a.needsUpdate=true
 }
 points.parent.add(mesh);points.removeFromParent()
}
