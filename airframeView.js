import {fleetView} from "./fleetView.js"
// Optional close inspection of the flight model, sharing the gameplay renderer.
export function airframeView({fleet,foes,hero,body,sky,cam,pos,pose,jets,draw,lost}){
 const ui=document.createElement('div')
 ui.style.cssText='position:fixed;inset:0;touch-action:none;z-index:1000;display:flex;align-items:end;justify-content:center;cursor:grab'
 ui.innerHTML=`<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px;background:#081624de;padding:8px;border-radius:14px;margin-bottom:max(12px,env(safe-area-inset-bottom))">
 <button>Jet</button><button>Hybrid</button><button>Robot</button>
 <input aria-label="Transformation" type="range" min="0" max="2" step=".001" value="0">
 <label>Zoom <input aria-label="Zoom" type="range" min="3" max="10" step=".1" value="6"></label>
 <a style="color:white;padding:8px" href="./">Exit</a></div>`
 document.querySelectorAll('#app > :not(canvas)').forEach(e=>e.style.display='none')
 document.body.append(ui)
 const slider=ui.querySelector("input")
 let yaw=fleet?3.48:2.48,tilt=fleet?.12:.38,target=0,drag,last=performance.now()
 ui.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>target=i)
 slider.oninput=()=>form=target=slider.valueAsNumber
 ui.onpointerdown=e=>{
 if(e.target!==ui)return
 ui.setPointerCapture(e.pointerId)
 drag=e
 }
 ui.onpointermove=e=>{
 if(drag?.pointerId!==e.pointerId)return
 yaw-=(e.clientX-drag.clientX)*.009
 tilt=Math.max(-1.48,Math.min(1.48,tilt+(e.clientY-drag.clientY)*.009))
 drag=e
 }
 ui.onlostpointercapture=()=>drag=null
 for(const f of foes)f.g.visible=false
 pos.set(0,180,0)
 hero.rotation.set(0,0,0)
 sky.reset(0)
 const preview=fleet?fleetView(ui,fleet,hero):null
 const zoom=ui.querySelector("[aria-label=Zoom]")
 let form=0
 function tick(now){
 if(lost())return
 const dt=Math.max(0,(now-last)/1000)
 last=now
 if(!preview){
 form+=Math.sign(target-form)*Math.min(Math.abs(target-form),dt*.66)
 if(slider.valueAsNumber!==form)slider.value=form
 body.position.y=0
 pose(0,0)
 for(const jet of jets)jet.visible=true
 sky.pose(dt,form,0,0,0)
 }
 const r=(preview?preview(dt):1)*zoom.valueAsNumber*Math.max(1,1.46/cam.aspect)
 cam.fov=38;cam.updateProjectionMatrix()
 cam.position.set(Math.sin(yaw)*Math.cos(tilt)*r,180+r*Math.sin(tilt),Math.cos(yaw)*Math.cos(tilt)*r)
 cam.lookAt(0,preview?179.95:179.78,0)
 draw()
 requestAnimationFrame(tick)
 }
 requestAnimationFrame(tick)
}
