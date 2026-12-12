import assert from 'node:assert/strict'
import {angles,axis} from './motion.mjs'
for(const sign of [1,-1]){
 for(const rest of [20,45,75]){
 const screen=sign*90
 const [x,y]=angles(0,-sign*rest,screen)
 assert.ok(Math.abs(x)<.001&&Math.abs(y-rest)<.001)
 for(const direction of [-1,1]){
 const [bank,elevation]=angles(sign*direction*15,-sign*rest,screen)
 assert.ok(Math.abs(elevation-y)<.001)
 assert.ok(axis(bank,x,25,false)*direction>0)
 assert.ok(axis(bank,x,25,true)*direction<0)
 const [straight,climb]=angles(0,-sign*(rest+direction*12),screen)
 assert.equal(Math.abs(axis(straight,x,25,false)),0)
 assert.ok(axis(climb,y,25,false)*direction>0)
 assert.ok(axis(climb,y,25,true)*direction<0)
 }
 }
}
assert.equal(Math.abs(axis(1,0,25,false)),0)
assert.equal(axis(-160,175,25,false),1)
console.log('OK — horizontal ±90°, centro, giro, altura e inversión')
import {phoneAngle,controls} from './motion.mjs'
for(const side of [-1,1]){
 const expected=side===1?90:270
 for(const reported of [0,90,270,undefined]){
 const angle=phoneAngle(0,-side*42,reported,0,false)
 assert.equal(angle,expected)
 const neutral=angles(0,-side*42,angle)
 for(const dir of [-1,1]){
 const bank=angles(side*dir*16,-side*42,angle)
 const climb=angles(0,-side*(42+dir*16),angle)
 for(const swap of [false,true]){
 const steer=controls(bank,neutral,25,swap,false,false)
 const lift=controls(climb,neutral,25,swap,false,false)
 assert.ok(steer[+swap]*dir>0 && steer[1-Number(swap)]===0)
 assert.ok(lift[1-Number(swap)]*dir>0 && lift[+swap]===0)
 }
 }
 }
}
assert.equal(phoneAngle(0,0,0,-90,true),270)
assert.equal(phoneAngle(44,0,90,90,true),0)
console.log('OK — cámara izquierda/derecha, rotación bloqueada, intercambio y aislamiento de ejes')
