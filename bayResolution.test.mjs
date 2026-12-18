import assert from 'node:assert/strict'
import {bayResolution,balancedResolution} from './bayResolution.mjs'

const adjust=bayResolution()
function interval(ms,total,pixelRatio=2){
 let scale
 for(let t=0;t<total;t+=ms)scale=adjust(ms,pixelRatio)
 return scale
}
assert.equal(interval(50,5000,1.35),1)
assert.equal(interval(50,1200),1)
assert.equal(adjust(900,2),1)
assert.equal(interval(30,1470),1)
assert.equal(adjust(30,2),.84)
assert.equal(interval(18,9000),.84)
assert.equal(interval(16,7984),.84)
assert.equal(adjust(16,2),1)
assert.equal(interval(50,1500),.84)
assert.equal(adjust(16,1),1)

// A mixed cadence with a ~29 ms mean used to keep the scale at 100%.
const mixed=bayResolution()
function slowWindow(){
 let result
 for(let elapsed=0;elapsed<1500;elapsed+=58){
 mixed(23,2)
 result=mixed(35,2)
 }
 return result
}
assert.equal(slowWindow(),.84)
assert.equal(slowWindow(),.72)
assert.equal(slowWindow(),.72)
assert.equal(mixed(750,2),.72)

// A sustained 50 FPS is below target even if no interval exceeds 22 ms.
const moderate=bayResolution()
for(let t=0;t<1480;t+=20)assert.equal(moderate(20,2),1)
assert.equal(moderate(20,2),.84)
for(let t=0;t<9000;t+=17)moderate(17,2)
assert.equal(moderate(17,2),1)

const balanced=balancedResolution()
function sample(ms,duration){
 let result
 for(let t=0;t<duration;t+=ms)result=balanced(ms,3)
 return result
}
assert.equal(sample(17,10000),1)
assert.equal(balanced(0,3),1)
assert.equal(sample(30,870),1)
assert.equal(balanced(30,3),.92)
assert.equal(sample(30,900),.84)
assert.equal(sample(30,3000),.76)
assert.equal(balanced(500,3),.76)
assert.equal(sample(16,8000),.84)
assert.equal(sample(16,16000),1)
