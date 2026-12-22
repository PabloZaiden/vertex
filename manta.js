import * as T from 'three'

const {smoothstep,clamp}=T.MathUtils


// Separate high and low approaches. Bank across the player's path after
// firing, then rejoin on the other side. The global pursuit cap still applies.
export function steerManta(f,phase,dist,desired,direction,side){
 const m=f.rig
 const pass=smoothstep(m.pass,0,.32)
 const integrity=[1,.85,.54][m.stage]
 const closing=clamp((dist-f.spec.range)*1.95,-f.spec.pace*.72,f.spec.pace)
 const cross=pass*(dist>24?1:smoothstep(dist,9,24))
 const lateral=m.lane*(14+14*(1-smoothstep(dist,55,114))+14*pass)
 desired.copy(direction).multiplyScalar((closing*(1-cross)+f.spec.pace*cross)*integrity)
 desired.addScaledVector(side,lateral*integrity)
 desired.y+=(m.lane*(9-23*pass)+Math.sin(phase*1.4)*5)*integrity
 if(m.stage===2)desired.y-=5+Math.sin(phase*5)*4
 if(f.wind>0||f.locking)desired.multiplyScalar(.62)
 if(f.breakTime>0){
 desired.addScaledVector(side,f.side*35*integrity)
 desired.y+=f.side*16*integrity
 }
}

export function animateManta(f,dt,phase,power){
 const m=f.rig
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
 const hanging=wing.stage===2
 const spread=hanging?1.89:1.02+power*.54-pass*.48+.075*Math.sin(phase*2)
 wing.pin.rotation.z=T.MathUtils.damp(wing.pin.rotation.z,-wing.side*spread,13,dt)
 wing.pin.rotation.x=T.MathUtils.damp(wing.pin.rotation.x,hanging?-.66:-.19-.48*pass+.56*power,13,dt)
 wing.signal.visible=(f.wind>0||!!f.locking)&&!hanging
 wing.signal.scale.setScalar(1.2+power*4.8)
 }
}
