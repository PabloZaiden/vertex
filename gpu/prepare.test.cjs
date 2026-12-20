const assert=require('node:assert/strict')
const G=require('three')
const esbuild=require('esbuild')
const result=esbuild.buildSync({entryPoints:['gpu/prepare.js'],platform:'node',format:'cjs',write:false,bundle:true,external:['three/webgpu']})
const api={}
new Function('module','require',result.outputFiles[0].text)(api,require)
const {shareLayouts,localBindings,compiler}=api.exports

async function test(){
 const share=shareLayouts()
 for(const count of [1,17,32,900,1001]){
 const base=new G.BoxGeometry()
 const a=new G.InstancedMesh(base,null,count),b=new G.InstancedMesh(base,null,count)
 a.setColorAt(0,new G.Color(0xff0000))
 share(a);share(b)
 assert.notEqual(a.geometry,b.geometry)
 assert.equal(a.geometry.index,base.index)
 assert.equal(a.geometry.attributes.vertexTint,a.instanceColor)
 assert.equal(b.geometry.attributes.vertexTint,undefined)
 const column=a.geometry.attributes.vertexMatrix3
 assert.equal(column.data.count,count)
 a.setMatrixAt(count-1,new G.Matrix4().makeTranslation(7,8,9))
 a.instanceMatrix.needsUpdate=true
 assert.equal(column.getX(count-1),7)
 assert.equal(column.data.version,a.instanceMatrix.version)
 assert.equal(b.geometry.attributes.vertexMatrix3.getX(count-1),0)
 }
 const geo=new G.BoxGeometry()
 const dynamic=new G.InstancedMesh(geo,null,3)
 dynamic.instanceMatrix.setUsage(G.DynamicDrawUsage)
 const custom=new G.InstancedMesh(geo,new G.ShaderMaterial(),3)
 for(const mesh of [dynamic,custom]){
 share(mesh)
 assert.equal(mesh.geometry,geo)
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
