const assert=require('node:assert/strict')
const {buildSync}=require('esbuild')
const code=buildSync({entryPoints:['career.js'],bundle:true,format:'cjs',write:false}).outputFiles[0].text
const mod={}
new Function('module',code)(mod)
const {grade,better,difficulty,unlock}=mod.exports
assert.equal(grade(120,85,false,180),'S')
assert.equal(grade(120,35,false,180),'A')
assert.equal(grade(120,34,false,180),'B')
assert.equal(grade(120,100,true,180),'C')
assert.equal(better('S','C'),'S')
const options={iron:{},blitz:{},standard:{}}
const select={options,querySelector:q=>options[q.split('"')[1]],get selectedOptions(){return [options[this.value]]}}
global.document={getElementById:()=>select}
global.localStorage={vertexThreat:'blitz',getItem(k){return this[k]}}
assert.equal(difficulty().value,'standard')
assert(options.iron.disabled&&options.blitz.disabled)
for(const id of ['storm','fire','bay']){
 localStorage['vertex.sortie.v1.'+id]='{"best":100,"stage":4,"kills":5,"points":100}'
 unlock(select)
 assert(!options.iron.disabled)
 assert.equal(options.blitz.disabled,id!=='bay')
}
assert.equal(difficulty().value,'blitz')
select.value='iron'
select.onchange()
assert.equal(localStorage.vertexThreat,'iron')
console.log('Ranks, challenge unlocks and remembered threat passed')
