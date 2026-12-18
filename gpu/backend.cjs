// The pinned Three distribution bundles a second backend inside its renderer.
// Keep only WebGPU in shipped builds. Fail closed if Three changes this factory.
const fs=require('node:fs')
module.exports={name:'native-renderer',setup(build){
 build.onLoad({filter:/\/three\.webgpu\.js$/},({path})=>{
 const source=fs.readFileSync(path,'utf8')
 const start=source.indexOf('let BackendClass;',source.indexOf('class WebGPURenderer extends Renderer'))
 const end=source.indexOf('const backend = new BackendClass( parameters );',start)
 if(start<0||end<start)throw Error('Review renderer factory before upgrading Three')
 return {contents:source.slice(0,start)+'const BackendClass = WebGPUBackend;\n'+source.slice(end)}
 })
}}
