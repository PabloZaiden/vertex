import * as T from 'three'

// Rigid back modules follow the torso during rolls, punches and landings.
export function modules({body,part,group,shell,steel,metal,brass,graphite,cyan,ring,combinePanels}){
 const variants=Array.from({length:6},()=>group(body))
 for(const s of [-1,1]){
 const [,speed,titan,stealth,solar,apex]=variants
 shell(speed,s,steel,[[.31,.4],[.77,.97],[.69,.48],[.43,.13]],.17,.06)
 shell(speed,s,cyan,[[.44,.53],[.74,.91],[.68,.77]],.24,.021,.004)
 for(let j=0;j<3;j++){
 part(titan,metal,s*(.36+j*.06),.4-j*.064,.32,.176,.58,.24).rotation.z=-s*.46
 part(titan,brass,s*(.36+j*.06),.46-j*.064,.457,.031,.19,.032).rotation.z=-s*.46
 }
 shell(stealth,s,graphite,[[.17,.38],[.52,.65],[.59,.48],[.34,-.26],[.28,.08]],.26,.088)
 for(let i=0;i<5;i++)part(stealth,cyan,s*(.34+.02*i),.17+.059*i,.36,.115,.018,.015).rotation.z=s*.2
 for(let i=0;i<3;i++){
 part(solar,i===1?cyan:brass,s*.27,.31,.384,.38-i*.076,.38-i*.076,.1,ring)
 }
 for(let j=0;j<3;j++){
 const x=.38+j*.09
 shell(apex,s,j===1?brass:steel,[[x-.09,.52],[x+.18,.8-j*.18],[x+.035,.2-j*.15],[x-.1,.05]],.265-j*.018,.055)
 }
 }
 for(const g of variants)combinePanels(g)
 return n=>variants.forEach((g,i)=>g.visible=i===n)
}
