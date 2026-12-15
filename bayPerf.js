// Local, opt-in flight recorder. No readPixels, GPU waits or network uploads.
export function bayPerf(renderer){
 if(new URLSearchParams(location.search).get('perf')!=='1')return null
 const gl=renderer.getContext(),info=renderer.info
 const app=document.getElementById('app')
 const label=document.createElement('output'),save=document.createElement('button')
 const style='position:absolute;left:50%;transform:translateX(-50%);background:#06111edd;color:#aff;font:12px monospace;white-space:nowrap;z-index:1000;'
 label.style.cssText=style+'top:3px;padding:3px 7px;pointer-events:none;font-size:min(12px,2.2vw)'
 save.style.cssText=style+'top:25px;padding:7px;border:1px solid #79bbc9;border-radius:6px;touch-action:manipulation'
 save.textContent='Save debug'
 save.hidden=label.hidden=true
 app.append(label,save)
 const round=n=>Math.round(n*100)/100
 const columns='tMs intervalMs jsGlMs simulationInputMs sceneSubmitMs postSubmitMs x y z yawRad pitchRad speedMps freeCamera fov calls triangles shadowCalls shadowTriangles mirrorCalls mirrorTriangles geometries textures programs width height gpuMs bufferUploads uploadedBytes'.split(' ')
 const chunks=[],events=[]
 let chunk,last,start,row,previous,elapsed=0,work=0,recording=false
 const samples=[]
 const ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')
 let pending,nextQuery=0,query
 function event(type){
 events.push([round(performance.now()),type])
 if(events.length>200)events.shift()
 }
 function reset(){
 last=previous=undefined;elapsed=work=samples.length=0
 label.hidden=true
 }
 for(const type of ['focus','blur','pageshow','pagehide','resize'])window.addEventListener(type,()=>event(type))
 document.addEventListener('visibilitychange',()=>{event(document.visibilityState);reset()})
 renderer.domElement.addEventListener('webglcontextlost',()=>{event('context lost');pending=null;query=null})
 renderer.domElement.addEventListener('webglcontextrestored',()=>event('context restored'))
 // The age limit uses active flight time, so pausing to save retains the flight.
 let flightMs=0
 function begin(now,active,inBay){
 save.hidden=!inBay||!chunks.length
 recording=active&&!document.hidden
 if(!recording){if(last!==undefined){event('suspended');reset()}return}
 start=performance.now()
 if(last===undefined)event('resume')
 else{
 const ms=now-last
 previous[1]=round(ms)
 samples.push(ms);elapsed+=ms;flightMs+=ms
 if(elapsed>=1500){
 samples.sort((a,b)=>a-b)
 const fps=samples.length*1000/elapsed,p95=samples[Math.ceil(samples.length*.95)-1]
 label.textContent=fps.toFixed(1)+' FPS · '+(1000/fps).toFixed(1)+' ms · p95 '+p95.toFixed(1)+' ms · JS+GL '+(work/samples.length).toFixed(1)+' ms'
 label.hidden=false
 elapsed=work=samples.length=0
 }
 }
 last=now
 if(!chunk||flightMs-chunk.at>=1000){
 chunk={at:flightMs,rows:[]};chunks.push(chunk)
 while(flightMs-chunks[0].at>121000)chunks.shift()
 }
 row=new Array(columns.length).fill(0)
 row[0]=round(now);row[1]=row[25]=null
 if(ext&&!gl.isContextLost()){
 if(pending&&gl.getQueryParameter(pending.id,gl.QUERY_RESULT_AVAILABLE)){
 if(!gl.getParameter(ext.GPU_DISJOINT_EXT))pending.row[25]=round(gl.getQueryParameter(pending.id,gl.QUERY_RESULT)/1e6)
 gl.deleteQuery(pending.id);pending=null
 }
 if(!pending&&now>=nextQuery){
 query=gl.createQuery()
 if(query)gl.beginQuery(ext.TIME_ELAPSED_EXT,query)
 nextQuery=now+250
 }
 }
 info.autoReset=false;info.reset()
 }
 function scene(eye,pos,yaw,pitch,speed,free){
 if(!recording)return
 row[3]=round(performance.now()-start)
 row[6]=round(pos.x);row[7]=round(pos.y);row[8]=round(pos.z)
 row[9]=round(yaw);row[10]=round(pitch);row[11]=round(speed)
 row[12]=+free;row[13]=round(eye.fov)
 }
 function post(){if(recording)row[4]=round(performance.now()-start-row[3])}
 function pass(offset){
 if(!recording)return
 const calls=info.render.calls,triangles=info.render.triangles
 return ()=>{row[offset]+=info.render.calls-calls;row[offset+1]+=info.render.triangles-triangles}
 }
 // Renderer geometry counts omit instance transform and color buffers.
 const upload=gl.bufferData.bind(gl)
 gl.bufferData=(...args)=>{
 if(recording){
 const data=args[1]
 row[26]++
 row[27]+=typeof data==='number'?data:(data?.byteLength||0)
 }
 return upload(...args)
 }
 const shadow=renderer.shadowMap.render
 renderer.shadowMap.render=function(...args){
 const done=pass(16)
 try{return shadow.apply(this,args)}finally{done?.()}
 }
 function end(){
 if(!recording)return
 if(query){gl.endQuery(ext.TIME_ELAPSED_EXT);pending={id:query,row};query=null}
 info.autoReset=true
 const ms=performance.now()-start
 work+=ms;row[2]=round(ms);row[5]=round(ms-row[3]-row[4])
 row[14]=info.render.calls;row[15]=info.render.triangles
 row[20]=info.memory.geometries;row[21]=info.memory.textures;row[22]=info.programs.length
 row[23]=gl.drawingBufferWidth;row[24]=gl.drawingBufferHeight
 chunk.rows.push(row);previous=row;recording=false
 }
 save.onpointerdown=e=>e.stopPropagation()
 save.onclick=async e=>{
 e.stopPropagation()
 const rows=chunks.flatMap(c=>c.rows)
 const data={version:'vertex-bay-2',gpuTimer:!!ext,devicePixelRatio,viewport:[innerWidth,innerHeight],columns,events,rows}
 const file=new File([JSON.stringify(data)],'vertex-bay-'+Date.now()+'.json',{type:'application/json'})
 try{
 if(navigator.share&&navigator.canShare?.({files:[file]})){
 await navigator.share({files:[file]})
 return
 }
 }catch(error){if(error.name==='AbortError')return}
 const link=document.createElement('a')
 link.href=URL.createObjectURL(file);link.download=file.name
 document.body.append(link);link.click();link.remove()
 setTimeout(()=>URL.revokeObjectURL(link.href),60000)
 }
 return {begin,scene,post,mirror:()=>pass(18),end}
}
