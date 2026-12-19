// Manual flight only. Durations are measured from the animation clock.
export function monitor(stats,renderer){
 const output=document.createElement('output'),save=document.createElement('button')
 output.style.cssText='position:absolute;top:4px;left:50%;transform:translateX(-50%);z-index:30;color:#aff;background:#001022c9;font:12px monospace;padding:4px;white-space:nowrap'
 save.style.cssText='position:absolute;top:30px;left:50%;transform:translateX(-50%);z-index:30;padding:6px;background:#001022c9;color:white'
 save.textContent='Save debug'
 save.hidden=output.hidden=true
 document.getElementById('app').append(output,save)
 const rows=[]
 let start,active,last,mark,count,renderStart,view,elapsed=0,head=0
 save.onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({version:'bay-native-1',stats,columns:['elapsedMs','intervalMs','submitMs','calls','triangles','width','height','late','x','y','z','speed','free','scale'],rows:rows.slice(head)})],{type:'application/json'}))
 a.download='vertex-webgpu-'+Date.now()+'.json'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }
 let debug=false
 return {
 enable(on){
 debug=on
 if(!on){output.hidden=save.hidden=true;rows.length=0;head=elapsed=0;last=undefined;renderer.info.autoReset=true}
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
 scene(cam,pos,yaw,pitch,speed,free){if(active)view=[pos.x,pos.y,pos.z,speed,free]},
 cached(_,scale){if(active)view.push(scale)},
 end(){
 if(!active)return
 const dt=start-last
 last=start
 elapsed+=dt
 const info=renderer.info.render
 if(dt>0){
 rows.push([elapsed,dt,performance.now()-renderStart,info.drawCalls,info.triangles,renderer.domElement.width,renderer.domElement.height,stats.late,...view])
 count++
 }
 while(head<rows.length&&rows[head][0]<elapsed-120000)head++
 if(head>2048){rows.splice(0,head);head=0}
 if(start-mark>=500){
 output.textContent=(stats.quality==='ultra'?'WebGPU Ultra · ':stats.quality==='balanced'?'WebGPU Balanced · ':'WebGPU · ')+(1000*count/(start-mark)).toFixed(1)+' FPS · '+Math.round(renderer.domElement.width*view[5])+'×'+Math.round(renderer.domElement.height*view[5])+' · Late '+stats.late
 save.hidden=output.hidden=false
 mark=start;count=0
 }
 }
 }
}
