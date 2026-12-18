const assert=require('node:assert/strict')
const G=require('three')
const esbuild=require('esbuild')
const result=esbuild.buildSync({entryPoints:['gpu/prepare.js'],platform:'node',format:'cjs',write:false,bundle:true,external:['three/webgpu']})
const api={}
new Function('module','require',result.outputFiles[0].text)(api,require)
const {shareLayouts,localBindings,compiler}=api.exports

async function test(){
 const share=shareLayouts()
 for(const [count,capacity] of [[1,16],[17,32],[32,32],[900,1000],[1001,1001]]){
 const attr=new G.InstancedBufferAttribute(new Float32Array(count*16),16)
 attr.array[count*16-1]=1
 const a={isInstancedMesh:true,count,instanceMatrix:attr},b={...a}
 share(a);share(b)
 assert.equal(a.instanceMatrix,b.instanceMatrix)
 assert.equal(a.count,count)
 assert.equal(a.instanceMatrix.count,capacity)
 assert.equal(a.instanceMatrix.array[count*16-1],1)
 }
 const backend={createNodeBuilder:()=>({getUniformFromNode:(n,type,stage,name)=>name})}
 localBindings(backend)
 const slot=()=>backend.createNodeBuilder({isInstancedMesh:true}).getUniformFromNode
 const name=slot(),a={},b={}
 assert.equal(name(a,'buffer'),slot()(b,'buffer'))
 assert.notEqual(name(a,'buffer'),name(b,'buffer'))
 assert.equal(name(a,'buffer','vertex','custom'),'custom')
 const device={
 createShaderModule(){},createRenderPipeline(){},createComputePipeline(){},
 async createRenderPipelineAsync(){},async createComputePipelineAsync(){}
 }
 const stats={late:0,pipelines:0,shaders:0}
 const jobs=compiler(device,stats,assert.fail),counts=[]
 await jobs.compile({compileAsync:()=>Promise.all([device.createRenderPipelineAsync(),device.createComputePipelineAsync()])},null,null,(n,total)=>counts.push([n,total]))
 assert.deepEqual(counts,[[1,2],[2,2]])
 assert.equal(stats.late,0)
 assert.equal(stats.pipelines,2)
 console.log('WebGPU layout, binding isolation and progress checks passed')
}
test().catch(error=>{console.error(error);process.exitCode=1})
