import {InstancedBufferAttribute} from 'three/webgpu'

// Uniform array lengths are part of the WGSL program. Round small batches
// into reusable capacities without changing their draw count. Three uses
// vertex buffers above 1000 matrices, so those need no padding.
export function shareLayouts(){
 const layouts=new WeakMap()
 return object=>{
 if(!object.isInstancedMesh)return
 const attr=object.instanceMatrix
 if(attr.count>1000||!attr.count)return
 let fixed=layouts.get(attr)
 if(!fixed){
 const size=Math.min(1000,Math.max(16,2**Math.ceil(Math.log2(attr.count))))
 const data=new Float32Array(size*16)
 data.set(attr.array)
 fixed=new InstancedBufferAttribute(data,16).setUsage(attr.usage)
 layouts.set(attr,fixed)
 }
 object.instanceMatrix=fixed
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
