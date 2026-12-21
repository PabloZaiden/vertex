// Four seconds to recharge a full rack in every form. Transformations
// preserve the fraction charged, including partially reloaded slots.
export const forms=[
 {name:'JET',speed:270,turn:1.52,hover:0,rack:5,dodge:1.5,recovery:.78},
 {name:'HYBRID',speed:75,turn:1.21,hover:10,rack:10,dodge:1,recovery:1.48},
 {name:'ROBOT',speed:180,turn:2.04,hover:8,rack:6,dodge:1.4,recovery:.94}
]
export const grabCost=24,rushRange=110,rushRecovery=1.5
export const coreCost={warp:100,nova:100,emp:75,burn:10}
export function core(){
 let value=50
 const add=n=>{value=Math.min(100,value+n)}
 return {
 get value(){return value},
 reset(practice=false){value=practice?100:50},
 spend(n){
 if(value+1e-8<n)return false
 value=Math.max(0,value-n)
 return true
 },
 reward(){add(2)},
 recover(dt){add(dt*100/90)}
 }
}
