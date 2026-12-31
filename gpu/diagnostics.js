// Manual flight only. Durations are measured from the animation clock.
export function monitor(stats,renderer){
 const output=document.createElement('output'),save=document.createElement('button')
 output.style.cssText='position:absolute;top:4px;left:50%;transform:translateX(-50%);z-index:30;color:#aff;background:#001022c9;font:12px monospace;padding:4px;white-space:nowrap'
 save.style.cssText='position:absolute;top:30px;left:50%;transform:translateX(-50%);z-index:30;padding:6px;background:#001022c9;color:white'
 save.textContent='Save debug'
 save.hidden=output.hidden=true
 document.getElementById('app').append(output,save)
 // Preallocate a two minute window at up to 120 Hz. Only materialize
 // ordinary arrays on export, outside the measurement loop.
 const width=14,capacity=14400,view=new Float64Array(6)
 let rows,size=0
 function record(dt,info){
 if(size===capacity){head=(head+1)%capacity;size--}
 const i=((head+size)%capacity)*width
 rows[i]=elapsed;rows[i+1]=dt;rows[i+2]=performance.now()-renderStart
 rows[i+3]=info.drawCalls;rows[i+4]=info.triangles
 rows[i+5]=renderer.domElement.width;rows[i+6]=renderer.domElement.height;rows[i+7]=stats.late
 rows.set(view,i+8);size++
 while(size&&rows[head*width]<elapsed-120000){head=(head+1)%capacity;size--}
 }
 function snapshot(){
 return Array.from({length:size},(_,i)=>{
 const j=((head+i)%capacity)*width
 const row=Array.from(rows.subarray(j,j+width))
 row[12]=!!row[12]
 return row
 })
 }
 let start,active,last,mark,count,renderStart,elapsed=0,head=0
 save.onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({version:'bay-native-1',stats,columns:['elapsedMs','intervalMs','submitMs','calls','triangles','width','height','late','x','y','z','speed','free','scale'],rows:snapshot()})],{type:'application/json'}))
 a.download='vertex-webgpu-'+Date.now()+'.json'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }
 let debug=false
 return {
 enable(on){
 debug=on
 if(on)rows??=new Float64Array(width*capacity)
 if(!on){output.hidden=save.hidden=true;size=head=elapsed=0;last=undefined;renderer.info.autoReset=true}
 },
 begin(now,enabled){
 active=debug&&enabled&&document.visibilityState==='visible'
 if(!active){last=undefined;output.hidden=save.hidden=true;return}
 if(last===undefined){last=mark=now;count=0}
 start=now
 renderStart=performance.now()
 renderer.info.autoReset=false
 renderer.info.reset()
 },
 scene(cam,pos,yaw,pitch,speed,free){if(active){view[0]=pos.x;view[1]=pos.y;view[2]=pos.z;view[3]=speed;view[4]=+free}},
 cached(_,scale){if(active)view[5]=scale},
 end(){
 if(!active)return
 const dt=start-last
 last=start
 elapsed+=dt
 const info=renderer.info.render
 if(dt>0){
 record(dt,info)
 count++
 }
 if(start-mark>=500){
 output.textContent=(stats.quality==='ultra'?'WebGPU Ultra · ':stats.quality==='balanced'?'WebGPU Balanced · ':'WebGPU · ')+(1000*count/(start-mark)).toFixed(1)+' FPS · '+Math.round(renderer.domElement.width*view[5])+'×'+Math.round(renderer.domElement.height*view[5])+' · Late '+stats.late
 save.hidden=output.hidden=false
 mark=start;count=0
 }
 }
 }
}
