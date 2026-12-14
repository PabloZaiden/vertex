// Four seconds to recharge a full rack in every form. Transformations
// preserve the fraction charged, including partially reloaded slots.
export const forms=[
 {name:'JET',speed:270,turn:1.52,hover:0,rack:5,dodge:1.5,recovery:.78},
 {name:'HYBRID',speed:135,turn:1.21,hover:10,rack:20,dodge:1,recovery:1.48},
 {name:'ROBOT',speed:90,turn:2.04,hover:8,rack:6,dodge:1.4,recovery:.94}
]
export const punchCost=30,grabCost=45,rushCost=65,rushRange=110

export function stamina(){
 let value=100,rest=0
 return {
 get value(){return value},
 reset(){value=100;rest=0},
 spend(n){
 if(value<n)return false
 value-=n;rest=.95
 return true
 },
 recover(dt){
 rest=Math.max(0,rest-dt)
 if(!rest)value=Math.min(100,value+dt*21)
 }
 }
}
