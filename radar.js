import {hudHidden} from './hudValues.js'
const tau=Math.PI*2
const labels=['AHEAD','FRONT RIGHT','RIGHT','REAR RIGHT','BEHIND','REAR LEFT','LEFT','FRONT LEFT']
export function radar(canvas,alert,warning){
 const ctx=canvas.getContext('2d')
 const path=(x,y,r,a=0,b=tau)=>{ctx.beginPath();ctx.arc(x,y,r,a,b)}
 const dot=(x,y,r,color)=>{path(x,y,r);ctx.fillStyle=color;ctx.fill()}
 const direction=(p,pos,yaw)=>Math.atan2(p.x-pos.x,pos.z-p.z)+yaw
 return function(pos,yaw,foes,shots,target,time,heading=0,dodgeWindow=1.5){
 ctx.setTransform(2,0,0,2,108,108)
 ctx.clearRect(-54,-54,108,108)
 dot(0,0,51,'#041322cc')
 ctx.strokeStyle='#b2eeff55';ctx.lineWidth=.8
 for(const r of [23,46,51]){path(0,0,r);ctx.stroke()}
 ctx.beginPath();ctx.moveTo(0,-46);ctx.lineTo(0,46);ctx.moveTo(-46,0);ctx.lineTo(46,0);ctx.stroke()
 path(0,0,46,-2.32,-.82);ctx.lineTo(0,0);ctx.fillStyle='#71ecff26';ctx.fill()
 for(const f of foes){
 const p=f.g.position,a=direction(p,pos,yaw)
 const distance=Math.hypot(p.x-pos.x,p.z-pos.z)
 const r=Math.min(44,8+Math.sqrt(distance)*2.75),x=Math.sin(a)*r,y=-Math.cos(a)*r
 const col=f.type===3?'#ffdb58':f.wind>0?'#fff5d4':'#ff704c'
 dot(x,y,f.type===3?4:2.75,col)
 ctx.strokeStyle=col
 if(Math.abs(p.y-pos.y)>18){
 const sign=Math.sign(pos.y-p.y)
 ctx.beginPath();ctx.moveTo(x-2.5,y+4*sign);ctx.lineTo(x,y+6*sign);ctx.lineTo(x+2.5,y+4*sign);ctx.stroke()
 }
 if(target===f){path(x,y,6);ctx.strokeStyle='white';ctx.stroke()}
 }
 // The field of view stays up. The cyan arrow follows the suit.
 ctx.save();ctx.rotate(heading)
 ctx.fillStyle='#87ffff';ctx.strokeStyle='#041322';ctx.lineWidth=1.2
 ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(5,6);ctx.lineTo(0,3);ctx.lineTo(-5,6);ctx.closePath()
 ctx.stroke();ctx.fill();ctx.restore()
 let lead=null,count=0
 for(const s of shots){
 if(s.evaded)continue
 count++
 const covered=s=>s.flare&&s.t>s.flare.duration-s.flare.elapsed?1:0
 if(!lead||covered(s)<covered(lead)||covered(s)===covered(lead)&&s.t<lead.t)lead=s
 const a=direction(s.g.position,pos,yaw)
 ctx.strokeStyle='#ff3729';ctx.lineWidth=3.6
 path(0,0,49,a-1.77,a-1.37);ctx.stroke()
 dot(Math.sin(a)*(8+s.t*12),-Math.cos(a)*(8+s.t*12),2.2,'white')
 }
 hudHidden(warning,!lead)
 if(lead){
 const a=direction(lead.g.position,pos,yaw)
 const name=labels[(Math.round(a*8/tau)%8+8)%8]
 warning.style.transform='rotate('+a+'rad)'
 alert.textContent=(lead.zone?'BLAST ZONE':lead.airborne?'MISSILE':'LOCK')+(count>1?' ×'+count:'')+'  ·  '+name+'  '+Math.max(.1,lead.t).toFixed(1)+' s'
 alert.classList.toggle('urgent',lead.t<=(lead.flare?lead.flare.duration-lead.flare.elapsed:dodgeWindow))
 }else alert.textContent=''
 return count>0
 }
}
