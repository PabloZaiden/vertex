import * as T from 'three'
import {bearing,stencil} from './plating.js'

// One articulated assembly per side. Wasp and Sentinel use their existing
// upper vanes as the moving members. Eclipse's outer ring spins independently.
export const profiles={
 0:{paint:0x92371e,light:0xff6826,span:3.55,angle:2.64},
 1:{paint:0x287678,light:0x44faff,span:2.8,angle:.43},
 3:{paint:0xbb853c,light:0xffbf45,span:4.52,angle:1.55},
 5:{paint:0x9bba39,light:0xcaff39,span:3.12,angle:1.02}
}
export function flightRig(hull,type,{group,part,shell,glow,combinePanels}){
 const spec=profiles[type]
 if(!spec)return
 const {paint,light,span,angle}=spec
 const box=new T.BoxGeometry(),dark=0x151b23,rim=0x97a4ae
 for(const side of [-1,1]){
 // Different facial profiles and overlapping chest plates.
 if(type!==0){
 const cut=(c,pts,z,d)=>shell(hull,side,c,pts,z,d,.017)
 const high=type===3?3.22:type===5?2.73:2.44
 cut(dark,[[.02,2.19],[.45,high],[.63,2.15],[.39,1.67],[.06,1.56]],.43,.23)
 cut(paint,[[.02,2.16],[.45,high],[.58,2.12],[.28,2.01]],.671,.075)
 if(type===5){
 for(const [x,y,r] of [[.21,1.93,.157],[.45,2.04,.094],[.39,1.82,.077]])bearing(part,hull,side*x,y,.71,r,r,paint)
 }else{
 cut(rim,[[.025,2.03],[.56,2.17],[.48,2.04],[.028,1.95]],.744,.037)
 bearing(part,hull,side*.31,1.83,.719,.169,.18,paint)
 }
 cut(paint,[[.14,.98],[.91,1.56],[1.35,1.28],[.91,.77],[.37,.41]],.675,.123)
 cut(dark,[[.29,.94],[.93,1.4],[1.14,1.25],[.81,.83],[.42,.61]],.802,.069)
 for(let j=0;j<5;j++)part(hull,j===4?paint:rim,side*(.5+j*.107),.82+j*.079,.89,.083,.28,.059,box).rotation.z=-side*.42
 const arm=hull.getObjectByName('wing'+side)
 for(let j=0;j<3;j++){
 const y=-1.03-j*.34
 shell(arm,side,j===0?paint:rim,[[-.26,y],[.29,y+.16],[.46,y-.19],[.21,y-.34],[-.24,y-.24]],.708,.14,.018)
 }
 bearing(part,arm,side*.21,-.086,.59,.315,.198,paint)
 combinePanels(arm)
 }
 const pin=group(hull)
 pin.name='pivot';pin.userData={side,angle,span}
 pin.position.set(side*.79,.88,-.67)
 pin.rotation.z=-side*angle
 let blade=hull.children.find(o=>o.name==='vane'&&o.userData.side===side)
 if(blade){
 pin.add(blade)
 blade.position.set(0,0,0);blade.rotation.set(0,0,0)
 }else blade=group(pin)
 blade.name='blade'
 const cover=group(pin);cover.name='cowling'
 function panel(node,c,points,z,d){shell(node,side,c,points,z,d,.018)}
 if(type===0){
 // Curved shoulder blades fold behind the spine on the return stroke.
 panel(blade,dark,[[-.3,.26],[.46,.66],[.65,1.84],[.29,2.85],[-.56,3.55],[-.03,2.14]],-.23,.45)
 panel(blade,paint,[[-.18,.44],[.37,.72],[.54,1.81],[.23,2.69],[-.09,2.94],[.13,1.94]],.22,.105)
 panel(blade,rim,[[.57,1.94],[.28,2.88],[-.56,3.55],[.14,2.67]],.22,.07)
 }else if(type===3){
 panel(blade,dark,[[-.42,.3],[.42,.3],[.59,3.8],[0,4.52],[-.59,3.8]],-.24,.46)
 for(let j=0;j<5;j++){
 const y=1.31+.49*j
 panel(blade,j%2?rim:paint,[[-.51,y],[0,y+.2],[.51,y],[.44,y+.32],[0,y+.58],[-.44,y+.32]],.24,.11)
 }
 bearing(part,blade,0,3.86,.3,.42,.42,paint)
 }else if(type===1){
 for(const s of [-1,1])part(blade,rim,s*.34,1.69,0,.082,2.38,.16,box)
 panel(blade,paint,[[-.56,1.08],[.56,1.08],[.51,2.31],[0,2.76],[-.51,2.31]],-.28,.165)
 }else{
 for(let j=0;j<5;j++)part(blade,paint,side*.13,1.37+j*.22,.315,.38-j*.04,.052,.038,box).rotation.z=-side*.45
 }
 // Recessed exchanger under a numbered, breakaway fairing.
 bearing(part,pin,0,.63,.32,.45,.45,paint)
 for(let j=0;j<5;j++)part(pin,j%2?dark:0xcc582b,0,.49+j*.119,.46,.55,.084,.13,box)
 panel(cover,dark,[[-.48,.1],[.4,.19],[.51,.85],[.06,1.43],[-.42,1.09]],.54,.16)
 panel(cover,paint,[[-.38,.15],[.31,.24],[.41,.84],[.04,1.31],[-.32,1.03]],.703,.064)
 for(let j=0;j<3;j++)part(cover,rim,0,.38+j*.1,.78,.51,.04,.05,box).rotation.z=-side*.18
 for(const node of [pin,cover,blade])combinePanels(node)
 stencil(cover,type===5?3:type,.31,0,.85,.78,0,0,0)
 const heat=glow(pin,0,.75,.62,2,0xff5122)
 heat.name='fault';heat.visible=false
 const lamp=glow(blade,0,span*.87,.4,2,light)
 lamp.name='charge';lamp.visible=false
 for(const [node,y] of [[cover,.74],[blade,span*.61]]){
 node.position.y=y
 for(const child of node.children)child.position.y-=y
 }
 }
}

export function steerRig(f,desired,side,direction,phase,dist){
 const r=f.rig
 const pass=T.MathUtils.smoothstep(r.pass,0,.32)
 const sign=r.lane
 if(f.type===0){
 desired.addScaledVector(side,sign*(10+23*pass))
 desired.addScaledVector(direction,pass*(dist>23?17:-18))
 desired.y+=4*Math.sin(phase)-11*pass
 }else if(f.type===1){
 desired.addScaledVector(side,sign*6)
 desired.y+=5*Math.cos(phase)
 desired.multiplyScalar(f.wind>0?.12:1)
 desired.addScaledVector(direction,-pass*18)
 }else if(f.type===5){
 desired.addScaledVector(side,Math.sin(phase)*18+sign*pass*25)
 desired.y+=Math.cos(phase)*14+pass*12
 }else{
 desired.addScaledVector(side,sign*(f.enraged?21:8))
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
