import * as T from 'three'
export const rollDuration=.74
const axis=new T.Vector3(0,0,-1)
const spin=new T.Quaternion(),tuck=new T.Quaternion(),toHeading=new T.Quaternion()
const right=new T.Vector3(1,0,0)
export function envelope(remaining){
 if(remaining<=0)return 0
 return Math.sin(Math.PI*remaining/rollDuration)**2
}

// Start and finish on the live flight pose, including the current bank.
// The roll rotates around the changing flight path, not the local torso.
export function applyRoll(body,arms,legs,jets,pitch,bank,remaining,side){
 const n=1-remaining/rollDuration
 const k=envelope(remaining)
 const progress=n*n*(3-2*n)
 toHeading.setFromAxisAngle(right,pitch)
 spin.setFromAxisAngle(axis,side*2*Math.PI*progress)
 tuck.setFromAxisAngle(right,-1.48)
 tuck.premultiply(toHeading)
 body.quaternion.slerp(tuck,k*.93)
 spin.premultiply(toHeading).multiply(toHeading.invert())
 body.quaternion.premultiply(spin)
 for(let i=0;i<2;i++){
 const s=i?1:-1
 const sweep=Math.sin(Math.PI*2*n)*k*s*side
 arms[i].rotation.z+=s*(.26+.12*bank*s)*k
 arms[i].rotation.x+=.34*sweep
 legs[i].rotation.x+=.27*sweep
 legs[i].rotation.z+=.055*s*k
 }
 jets.forEach(j=>j.scale.y*=1+.83*k)
}
