import * as T from 'three'

const {smoothstep,clamp}=T.MathUtils
const V=T.Vector3

// The primary foil and its removable cowling ride on the same pivot.
// The shorter secondary foil stays attached after a wing failure.
export function mantaWing(pin,side,{group,part,shell,glow,combinePanels,stencil}){
 const cover=group(pin),spar=group(pin),blade=pin.getObjectByName('blade')
 cover.name='cowling';spar.name='spar'
 const box=new T.BoxGeometry()
 const cut=(bone,color,points,z,d)=>shell(bone,side,color,points,z,d,.014)
 cut(spar,0x212935,[[-.51,.07],[.34,.04],[.46,1.3],[.12,1.74],[-.42,1.48]],-.21,.48)
 for(let i=0;i<5;i++){
 const y=.46+i*.211
 part(spar,0x0d141b,0,y,.31,.79,.161,.126,box).rotation.z=-side*.27
 part(spar,0xb34f22,0,y,.378,.545,.049,.033,box).rotation.z=-side*.27
 }
 cut(cover,0x82939a,[[-.61,.25],[.17,.12],[.39,1.24],[.14,1.66],[-.486,1.38]],.394,.095)
 cut(cover,0x313f51,[[-.513,.342],[-.117,.223],[.126,1.349],[-.376,1.214]],.492,.037)
 cut(cover,0xc58c43,[[.024,.234],[.119,.204],[.314,1.21],[.207,1.37]],.498,.04)
 for(let i=0;i<3;i++)part(cover,0xa5b1ae,-side*.184,.491+.106*i,.549,.32,.044,.038,box).rotation.z=-side*.33
 combinePanels(cover);combinePanels(spar)
 stencil(cover,2,.379,-side*.154,1.014,.55,0,0,Math.PI*.5)
 const heat=glow(spar,0,1,.53,2,0xff5116)
 heat.name='fault';heat.visible=false
 const signal=glow(blade,side*.028,4.04,.35,2,0xff3211)
 signal.name='charge';signal.visible=false
 // Centre each loose part on its own mass before it can be detached.
 for(const [node,height] of [[cover,.92],[blade,2.57]]){
 node.position.y=height
 for(const child of node.children)child.position.y-=height
 }
}

export function bindManta(f,lane){
 const wings=f.vanes.map(pin=>({
 pin,side:pin.userData.side,blade:pin.getObjectByName('blade'),
 cover:pin.getObjectByName('cowling'),heat:pin.getObjectByName('fault'),
 signal:pin.getObjectByName('charge')
 }))
 f.manta={wings,lane,pass:0,stage:0,broken:null,smoke:0}
}

// Separate high and low approaches. Bank across the player's path after
// firing, then rejoin on the other side. The global pursuit cap still applies.
export function steerManta(f,phase,dist,desired,direction,side){
 const m=f.manta
 const pass=smoothstep(m.pass,0,.32)
 const integrity=[1,.85,.54][m.stage]
 const closing=clamp((dist-f.spec.range)*1.95,-f.spec.pace*.72,f.spec.pace)
 const cross=pass*(dist>24?1:smoothstep(dist,9,24))
 const lateral=m.lane*(14+14*(1-smoothstep(dist,55,114))+14*pass)
 desired.copy(direction).multiplyScalar((closing*(1-cross)+f.spec.pace*cross)*integrity)
 desired.addScaledVector(side,lateral*integrity)
 desired.y+=(m.lane*(9-23*pass)+Math.sin(phase*1.4)*5)*integrity
 if(m.stage===2)desired.y-=5+Math.sin(phase*5)*4
 if(f.wind>0)desired.multiplyScalar(.62)
 if(f.breakTime>0){
 desired.addScaledVector(side,f.side*35*integrity)
 desired.y+=f.side*16*integrity
 }
}

export function animateManta(f,dt,phase,power){
 const m=f.manta
 const pass=smoothstep(m.pass,0,.34)
 if(m.pass>0){
 m.pass=Math.max(0,m.pass-dt)
 if(!m.pass)m.lane*=-1
 }
 f.hull.rotation.z+=m.lane*pass*.46
 f.hull.rotation.x+=pass*.23-power*.31
 if(m.broken){
 const severe=m.stage===2
 f.hull.rotation.z-=m.broken.side*(severe?.45:.135)*(1+.24*Math.sin(phase*8))
 f.hull.rotation.x+=Math.sin(phase*7)*(severe?.144:.04)
 m.broken.heat.scale.setScalar((severe?3.6:2.2)*(.85+.15*Math.sin(phase*23)))
 }
 for(const wing of m.wings){
 const hanging=m.broken===wing&&m.stage===2
 const spread=hanging?1.89:1.02+power*.54-pass*.48+.075*Math.sin(phase*2)
 wing.pin.rotation.z=T.MathUtils.damp(wing.pin.rotation.z,-wing.side*spread,13,dt)
 wing.pin.rotation.x=T.MathUtils.damp(wing.pin.rotation.x,hanging?-.66:-.19-.48*pass+.56*power,13,dt)
 wing.signal.visible=power>0&&!hanging
 wing.signal.scale.setScalar(1.2+power*4.8)
 }
}

// Wrecks are purely visual. Kills, focus handoff and wave progression happen
// at the lethal hit. No wreck can target, block, or damage another actor.
export function mantaDamage({scene,smoke,burst,debris,blocked,floor}){
 const falling=[],point=new V(),end=new V()
 function damage(f,force){
 const m=f.manta
 const stage=f.h<=f.spec.hp*.25?2:f.h<=f.spec.hp*.625?1:0
 if(stage<=m.stage)return
 if(!m.broken){
 const across=point.set(1,0,0).applyQuaternion(f.g.quaternion).dot(force)
 const side=Math.abs(across)<.08?m.lane:across>0?-1:1
 m.broken=m.wings.find(w=>w.side===side)
 }
 const w=m.broken
 if(m.stage===0){
 debris.shed(w.cover,f.velocity,w.side)
 w.heat.visible=true
 }
 if(stage===2){
 w.signal.visible=false
 debris.shed(w.blade,f.velocity,w.side)
 }
 m.stage=stage
 w.heat.getWorldPosition(point)
 burst(point,false,false,true)
 }
 function trail(f,dt){
 const m=f.manta
 if(!m.broken)return
 m.smoke-=dt
 if(m.smoke>0)return
 m.smoke=m.stage===2?.045:.095
 smoke.trail(m.broken.heat.getWorldPosition(point),m.stage===2)
 }
 function down(f,force){
 const m=f.manta
 for(const wing of m.wings){
 wing.signal.visible=false
 if(wing.blade.parent!==scene&&wing.blade.parent)debris.shed(wing.blade,f.velocity,wing.side)
 }
 if(falling.length>=4)scene.remove(falling.shift().hull)
 scene.attach(f.hull)
 f.eye.visible=false
 const side=m.broken?.side||m.lane
 const v=f.velocity.clone().multiplyScalar(.65).addScaledVector(force,6)
 v.y=Math.min(-7,v.y)
 falling.push({hull:f.hull,v,side,age:0,smoke:0})
 }
 function update(dt){
 for(let i=falling.length-1;i>=0;i--){
 const w=falling[i],p=w.hull.position
 w.age+=dt;w.smoke-=dt
 w.v.y-=dt*37
 end.copy(p).addScaledVector(w.v,dt)
 const t=blocked(p,end,.4)
 p.lerp(end,t)
 w.hull.rotateZ(w.side*dt*3.6);w.hull.rotateX(dt*1.65)
 if(t<1||p.y<=floor(p,p.y+1)+.8){
 burst(p,true)
 }else if(w.age<4){
 if(w.smoke<=0){smoke.trail(p,true);w.smoke=.052}
 if(w.age>=.32&&w.age-dt<.32)burst(p,false,false,true)
 continue
 }
 scene.remove(w.hull);falling.splice(i,1)
 }
 }
 return {damage,trail,down,update,clear(){for(const w of falling)scene.remove(w.hull);falling.length=0}}
}
