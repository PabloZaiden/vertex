import {flyEnemy} from './fleet.js'
import {Vector3} from 'three'

// Use flight poses with a fixed range target. No combat clocks or projectiles.
export function fleetView(ui,fleet,hero){
 hero.visible=false
 const units=fleet(1,[4,0,5,1,3].map((type,i)=>[type,0,180,0,0,i]))
 const target=new Vector3(0,180,-54)
 const bar=ui.firstElementChild
 bar.innerHTML=units.map(f=>'<button>'+f.spec.name+'</button>').join('')+
 '<label><input type="checkbox" checked> Attack</label><label>Zoom <input aria-label="Zoom" type="range" min="3" max="19" step=".1" value="13.5"></label><a style="color:white;padding:7px" href="./">Exit</a>'
 const buttons=bar.querySelectorAll('button')
 const attack=bar.querySelector('input')
 let current,time
 function select(i){
 current=units[i];time=0
 units.forEach((u,j)=>{
 u.g.visible=i===j
 buttons[j].setAttribute('aria-pressed',String(i===j))
 buttons[j].style.background=i===j?"#8cf4ff":""
 buttons[j].style.color=i===j?"#081624":""
 })
 }
 buttons.forEach((b,i)=>b.onclick=()=>select(i))
 select(0)
 return dt=>{
 const f=current,delay=f.spec.delay
 time+=Math.min(.1,dt)
 const t=time%(delay+3.1)
 f.wind=attack.checked&&t>1&&t<1+delay?1+delay-t:0
 f.locking=attack.checked&&t>=1+delay&&t<2+delay?{t:4+delay-t}:null
 f.recoil=attack.checked&&t>=2+delay?Math.max(0,.22-(t-2-delay)):0
 f.g.position.set(0,180,0)
 f.g.rotation.set(0,Math.PI,0)
 f.velocity.set(0,0,0)
 flyEnemy(f,Math.min(.1,dt),time,target,()=>1,()=>{})
 f.g.position.set(0,180,0)
 f.g.rotation.set(0,Math.PI,0)
 return f.spec.scale*(f.type===4?1.35:f.type===3?1.3:1)
 }
}
