import * as T from 'three'
export const profiles={
 0:{paint:0x92371e,light:0xff6826,span:3.55,angle:2.64},
 1:{paint:0x287678,light:0x44faff,span:2.8,angle:.43},
 3:{paint:0xbb853c,light:0xffbf45,span:4.52,angle:1.55},
 5:{paint:0x9bba39,light:0xcaff39,span:3.12,angle:1.02}
}
export function steerRig(f,desired,side,direction,phase,dist){
 const r=f.rig
 const pass=T.MathUtils.smoothstep(r.pass,0,.32)
 const sign=r.lane
 if(f.type===0){
 desired.addScaledVector(side,sign*(10+23*pass))
 desired.addScaledVector(direction,pass*(dist>23?17:-18))
 desired.y+=4*Math.sin(phase)-11*pass+(f.locking?8:0)
 }else if(f.type===1){
 desired.addScaledVector(side,sign*6)
 desired.y+=5*Math.cos(phase)
 desired.multiplyScalar(f.wind>0||f.locking?.12:1)
 desired.addScaledVector(direction,-pass*18)
 }else if(f.type===5){
 desired.addScaledVector(side,Math.sin(phase)*18+sign*pass*25)
 desired.y+=Math.cos(phase)*14+pass*12
 if(f.locking)desired.addScaledVector(side,sign*13*Math.sin((3-f.locking.t)*Math.PI*2))
 }else{
 desired.addScaledVector(side,sign*(f.enraged?21:8)*(f.locking?.32:1))
 desired.y+=Math.cos(phase*1.4)*(f.enraged?10:4)
 }
}

export function animateRig(f,dt,phase,power){
 const r=f.rig
 r.pass=Math.max(0,r.pass-dt)
 const sweep=T.MathUtils.smoothstep(r.pass,0,.35)
 const beat=Math.sin(phase*11)
 for(const w of r.wings){
 const failed=w.stage===2
 let angle=w.pin.userData.angle,tilt=-.2
 if(f.type===0){
 angle-=1.55*power+.46*sweep
 tilt+=power*.87-sweep*.65
 }else if(f.type===1){
 angle+=power*.65
 tilt+=power*.35
 }else if(f.type===5){
 angle+=beat*.24*(1-power)+.56*power
 tilt+=beat*.19-.52*sweep
 }else{
 angle+=Math.sin(phase)*.26-power*.93
 tilt+=power*.5
 }
 const speed=f.type===5?34:12
 w.pin.rotation.z=T.MathUtils.damp(w.pin.rotation.z,-w.side*(failed?2.76:angle),speed,dt)
 w.pin.rotation.x=T.MathUtils.damp(w.pin.rotation.x,failed?-.72:tilt,speed,dt)
 w.signal.visible=!failed&&(f.wind>0||!!f.locking)
 w.signal.scale.setScalar(1+power*5)
 }
 if(f.type===5)for(const vane of f.vanes)vane.rotation.z-=vane.userData.side*beat*.19
 for(let i=0;i<2;i++){
 const s=i?1:-1,arm=f.wings[i],leg=f.legs[i]
 if(f.type===1){
 arm.rotation.z+=s*.17*power
 leg.rotation.x*=.43
 }else if(f.type===5){
 arm.rotation.x+=.62*(1-power)
 arm.rotation.z-=s*.29*power
 leg.rotation.x+=.42+s*beat*.11
 }else if(f.type===3){
 arm.rotation.z+=s*(.54+power*.78)
 leg.rotation.x*=.25
 }else{
 arm.rotation.z+=s*.39*sweep
 leg.rotation.x+=.35*sweep
 }
 }
 if(f.type===1)f.hull.rotation.x*=1-power
 if(f.type===0)f.hull.rotation.z+=sweep*r.lane*.51
 if(f.type===3)f.rotor.rotation.x=.25*Math.sin(phase)+power*.44
 if(r.broken){
 f.hull.rotation.z-=r.broken.side*(r.stage===2?.38:.11)*(1+.22*Math.sin(phase*7))
 r.broken.heat.scale.setScalar((r.stage===2?3.8:2.2)*(.9+.1*Math.sin(phase*25)))
 }
}
