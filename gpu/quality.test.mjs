import assert from 'node:assert/strict'
import {initialQuality,bayBudget} from './quality.mjs'
const ipad={platform:'MacIntel',maxTouchPoints:5,hardwareConcurrency:6}
const phone={userAgent:'iPhone',maxTouchPoints:5,hardwareConcurrency:6}
for(const hints of [ipad,{deviceMemory:2},{maxTouchPoints:5,deviceMemory:4},{maxTouchPoints:1,hardwareConcurrency:4}]){
 assert.equal(initialQuality(null,null,hints),'auto-lite')
 assert.equal(initialQuality(null,'0',hints),'standard')
 assert.equal(initialQuality('balanced','1',hints),'standard')
}
for(const hints of [phone,{}, {...ipad,hardwareConcurrency:8},{...ipad,maxTouchPoints:0}]){
 assert.equal(initialQuality(null,null,hints),'standard')
 assert.equal(initialQuality(null,'1',hints),'lite')
 assert.equal(initialQuality('lite','0',hints),'lite')
}
console.log('Automatic Lite and preference overrides OK')
assert.equal(bayBudget(true,true,false,true).pixels,2100000)
for(const args of [[false,true,false,true],[true,false,false,true],[true,true,true,true],[true,true,false,false]])assert.equal(bayBudget(...args),null)
