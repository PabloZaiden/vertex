import * as T from 'three'

// The back brakes fan out on deceleration. The outer vanes sweep back in
// flight and bank asymmetrically with the pilot's turn.
export function flightSurfaces({body,group,shell,part,combinePanels,lacquer,garnet,graphite,steel,brass,cyan,glow}){
 const fins=[]
 for(const s of [-1,1]){
 const hinge=group(body),foil=group(hinge),brake=group(body)
 hinge.position.set(s*.326,.287,.325)
 shell(hinge,s,graphite,[[-.096,.075],[.14,.171],[.211,.111],[.06,-.16],[-.094,-.21]],0,.044)
 for(let i=0;i<4;i++)part(hinge,i===3?cyan:steel,s*(.039-i*.022),.084-i*.048,.061,.16,.023,.017).rotation.z=s*.39
 foil.position.set(s*.115,.08,.026)
 shell(foil,s,garnet,[[-.072,.032],[.184,.153],[.89,-.473],[.85,-.576],[.183,-.283],[.036,-.057]],0,.058,.012)
 shell(foil,s,lacquer,[[.027,.077],[.175,.184],[.92,-.462],[.783,-.429],[.27,-.104]],.04,.062,.011)
 shell(foil,s,graphite,[[.09,.025],[.266,-.122],[.778,-.457],[.515,-.342],[.178,-.175]],.064,.03,.007)
 shell(foil,s,brass,[[.227,-.196],[.798,-.478],[.807,-.497],[.242,-.248]],.072,.021,.003)
 shell(foil,s,cyan,[[.666,-.424],[.8,-.5],[.742,-.49],[.64,-.448]],.085,.009,.002)
 for(let i=0;i<4;i++)part(foil,steel,s*(.157+i*.05),.052-i*.047,.112,.014,.083,.012).rotation.z=-s*.61
 const tip=group(foil);tip.position.set(s*.78,-.49,.09)
 glow(tip,0,0,0,.28)
 brake.position.set(s*.276,-.14,.329)
 shell(brake,s,garnet,[[-.079,.046],[.16,.207],[.126,-.114],[.007,-.34],[-.097,-.199]],0,.047,.009)
 for(let j=0;j<4;j++)part(brake,j===0?brass:steel,s*(.044-j*.012),.03-j*.053,.059,.146,.018,.018).rotation.z=s*.41
 for(const m of [hinge,foil,brake])combinePanels(m)
 fins.push({s,hinge,foil,brake,tip})
 }
 let spread=0,braking=0
 function update(dt,speed,target,turn,dash,roll,active){
 const deploy=dash?1:active?T.MathUtils.smoothstep(speed,11,52):0
 spread+=(deploy-spread)*(1-Math.exp(-dt*(dash?19:6)))
 braking+=(T.MathUtils.clamp((speed-target)/32,0,1)-braking)*(1-Math.exp(-dt*11))
 for(const {s,hinge,foil,brake,tip} of fins){
 const bank=turn*s
 hinge.rotation.x=-.082-.38*spread
 hinge.rotation.y=s*(.28-.69*spread)
 foil.scale.set(.21+.79*spread,.42+.58*spread,1)
 foil.rotation.z=s*(-1.36*(1-spread)+(.27+bank*.26)*spread)
 foil.rotation.y=s*(-.4+.43*spread-.64*roll)
 brake.rotation.x=-.16-braking*1.14-.38*roll
 brake.rotation.y=-s*(.11+.18*spread)
 tip.visible=spread>.62
 }
 }
 update(0,0,0,0,false,0,false)
 return {update,tips:fins.map(f=>f.tip)}
}
