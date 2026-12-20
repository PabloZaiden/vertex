import {StaticDrawUsage,BufferGeometry,InstancedInterleavedBuffer,InterleavedBufferAttribute} from 'three/webgpu'

// Share the source geometry's heavy arrays, but bind each draw's instance
// attributes independently. Keep setMatrixAt and dynamic updates intact.
export function shareLayouts(){
 const streams=new WeakMap()
 return object=>{
 // Partial uploads and custom effects can reference the original buffers directly.
 if(!object.isInstancedMesh||object.morphTexture||object.material?.isShaderMaterial)return
 const {geometry:base,instanceMatrix:matrix,instanceColor:tint}=object
 if(matrix.usage!==StaticDrawUsage||!matrix.count||base.hasAttribute('vertexMatrix0')||Object.keys(base.attributes).length>5)return
 let stream=streams.get(matrix)
 if(!stream){
 stream=new InstancedInterleavedBuffer(matrix.array,16).setUsage(matrix.usage)
 Object.defineProperty(stream,'version',{get:()=>matrix.version})
 streams.set(matrix,stream)
 }
 const g=new BufferGeometry()
 g.index=base.index
 g.attributes={...base.attributes}
 g.groups=base.groups
 g.drawRange=base.drawRange
 g.boundingBox=base.boundingBox
 g.boundingSphere=base.boundingSphere
 g.morphAttributes=base.morphAttributes
 g.morphTargetsRelative=base.morphTargetsRelative
 for(let i=0;i<4;i++)g.setAttribute('vertexMatrix'+i,new InterleavedBufferAttribute(stream,4,i*4))
 if(tint)g.setAttribute('vertexTint',tint)
 object.geometry=g
 }
}

// One stage owns all promises issued while it is collecting pipelines.
export function compiler(device,stats,fail){
 let group,live=false
 const tracker={beginFlight(){live=true}}
 for(const key of ['createShaderModule','createRenderPipeline','createRenderPipelineAsync','createComputePipeline','createComputePipelineAsync']){
 const create=device[key].bind(device)
 device[key]=(...args)=>{
 const result=create(...args)
 if(key==='createShaderModule')stats.shaders++
 else stats.pipelines++
 if(live){stats.late++;console.warn("Late WebGPU work",key,args[0].label)}
 const work=group
 if(key.endsWith('Async')&&work){
 work.total++
 result.then(()=>{
 if(group!==work)return
 work.done++
 work.report(work.done,work.total)
 },fail)
 }
 return result
 }
 }
 tracker.compile=async(r,scene,camera,report)=>{
 group={done:0,total:0,report}
 try{await r.compileAsync(scene,camera)}
 finally{group=null}
 }
 return tracker
}

// Three r180 embeds a globally increasing node id in anonymous buffer
// names. The pipeline cache compares complete WGSL source. Assign local
// binding names while building, retaining each object's own buffer and
// all layout/type differences, including the number of matrices.
export function localBindings(backend){
 const make=backend.createNodeBuilder.bind(backend)
 backend.createNodeBuilder=(object,...args)=>{
 const builder=make(object,...args)
 if(!object.isInstancedMesh)return builder
 const uniform=builder.getUniformFromNode.bind(builder)
 const slots=new Map()
 builder.getUniformFromNode=(node,type,stage,name)=>{
 if(type==='buffer'&&!name){
 if(!slots.has(node))slots.set(node,'bayMatrices'+slots.size)
 name=slots.get(node)
 }
 return uniform(node,type,stage,name)
 }
 return builder
 }
}
