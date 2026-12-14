import {Vector3} from 'three'

// Keep one confirmation per victim, even when twenty shots arrive together.
export function hitFeedback(hud){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const projected=new Vector3()
 const pool=Array.from({length:8},()=>{
 const mark=document.createElement('div')
 mark.className='hitConfirm';mark.hidden=true;mark.setAttribute('aria-hidden','true')
 hud.append(mark)
 return {mark,target:null,age:0}
 })
 function clear(item){item.target=null;item.mark.hidden=true}
 function hit(target,heavy){
 const kill=target.h<=0
 const item=pool.find(p=>p.target===target)||pool.find(p=>!p.target)||pool.reduce((a,b)=>a.age>b.age?a:b)
 item.target=target;item.age=0;item.duration=kill?.36:heavy?.235:.14
 item.mark.dataset.hit=kill?'kill':heavy?'heavy':'light'
 if(reduced.matches)return 0
 target.recoil=heavy?.22:.065
 return heavy?.068:.014
 }
 function update(dt,cam){
 for(const item of pool){
 if(!item.target)continue
 const {target,mark}=item
 const t=item.age/item.duration
 item.age+=dt
 if(t>=1){clear(item);continue}
 projected.copy(target.g.position).project(cam)
 mark.hidden=projected.z<0||projected.z>1||Math.abs(projected.x)>1||Math.abs(projected.y)>1
 if(mark.hidden)continue
 mark.style.left=50*(1+projected.x)+'%'
 mark.style.top=50*(1-projected.y)+'%'
 mark.style.opacity=Math.min(1,1.6*(1-t))
 const size=reduced.matches?1:1+.68*(1-t)**4
 mark.style.transform='translate(-50%,-50%) rotate(45deg) scale('+size+')'
 }
 }
 return {hit,update,reset:()=>pool.forEach(clear)}
}
