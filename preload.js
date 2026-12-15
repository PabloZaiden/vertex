// Wait for submitted WebGL work without blocking the UI thread.
export function gpuReady(gl){
 const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
 gl.flush()
 if(!fence){gl.finish();return Promise.resolve()}
 return new Promise((resolve,reject)=>{
 function poll(){
 const state=gl.clientWaitSync(fence,0,0)
 if(state===gl.TIMEOUT_EXPIRED){setTimeout(poll,12);return}
 gl.deleteSync(fence)
 if(gl.isContextLost()){reject(new Error('WebGL context lost'));return}
 if(state===gl.WAIT_FAILED)gl.finish()
 resolve()
 }
 setTimeout(poll,0)
 })
}

export async function preload({renderer,scene,camera,draw,extras,status}){
 const gl=renderer.getContext()
 const saved=[],activeLights=new Set()
 scene.traverseVisible(o=>{if(o.isLight)activeLights.add(o)})
 scene.add(...extras)
 try{
 // Render actual geometry, including the inactive pools and the extra light
 // used by Nova. Compilation alone does not allocate buffers or run the driver.
 scene.traverse(o=>{
 saved.push([o,o.visible,o.frustumCulled,o.count])
 if(o.isInstancedMesh&&o.count===0)o.count=1
 o.visible=true;o.frustumCulled=false
 })
 status('Preparing the city and combat systems',45)
 draw(scene,camera,54)
 await gpuReady(gl)
 // Compile the normal light count too, while inactive pools are visible.
 status('Preparing flight controls and thrusters',82)
 for(const [o] of saved)if(o.isLight)o.visible=activeLights.has(o)
 draw(scene,camera,54)
 await gpuReady(gl)
 }finally{
 for(const [o,visible,culled,count] of saved){
 o.visible=visible;o.frustumCulled=culled
 if(o.isInstancedMesh)o.count=count
 }
 scene.remove(...extras)
 }
}
