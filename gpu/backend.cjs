// The pinned Three distribution bundles a second backend inside its renderer.
// Keep only WebGPU in shipped builds. Fail closed if Three changes this factory.
const fs=require('node:fs')
module.exports={name:'native-renderer',setup(build){
 build.onLoad({filter:/\/three\.webgpu\.js$/},({path})=>{
 let source=fs.readFileSync(path,'utf8')
 // Only share node graphs when all instance data comes from geometry
 // attributes. Native InstanceNode captures the first object's buffers.
 function patch(match,replacement){
 if(source.split(match).length!==2)throw Error('Review Three instance bindings')
 source=source.replace(match,replacement)
 }
 patch('if ( object.isInstancedMesh || object.count > 1 )',
 'if ( (object.isInstancedMesh || object.count > 1) && !this.geometry.hasAttribute("vertexMatrix0") )')
 const setup='let { instanceMatrixNode, instanceColorNode } = this;'
 patch(setup,setup+`
 if(builder.geometry.hasAttribute("vertexMatrix0")){
 instanceMatrixNode=mat4(attribute("vertexMatrix0","vec4"),attribute("vertexMatrix1","vec4"),
 attribute("vertexMatrix2","vec4"),attribute("vertexMatrix3","vec4"));
 if(instanceColor)this.instanceColorNode=instanceColorNode=attribute("vertexTint","vec3");
 }
 `)
 // Empty indexed draws still need a bindable buffer. Avoid mapping a
 // zero-length range, and copy exactly the source view (including subarrays).
 patch('size: size,\n\t\t\t\tusage: usage,\n\t\t\t\tmappedAtCreation: true',
 'size: Math.max(4,size), usage: usage | GPUBufferUsage.COPY_DST')
 patch('new array.constructor( buffer.getMappedRange() ).set( array );\n\n\t\t\tbuffer.unmap();',`
 if(byteLength){
 let bytes=new Uint8Array(array.buffer,array.byteOffset,byteLength);
 if(size!==byteLength){
 const padded=new Uint8Array(size);
 padded.set(bytes);
 bytes=padded;
 }
 device.queue.writeBuffer(buffer,0,bytes);
 }`)
 const start=source.indexOf('let BackendClass;',source.indexOf('class WebGPURenderer extends Renderer'))
 const end=source.indexOf('const backend = new BackendClass( parameters );',start)
 if(start<0||end<start)throw Error('Review renderer factory before upgrading Three')
 return {contents:source.slice(0,start)+'const BackendClass = WebGPUBackend;\n'+source.slice(end)}
 })
}}
