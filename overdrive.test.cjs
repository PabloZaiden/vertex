const assert=require('node:assert/strict')
const T=require('three')
const code=require('esbuild').buildSync({entryPoints:['overdrive.js'],bundle:true,external:['three'],format:'cjs',write:false}).outputFiles[0].text
const lib={}
new Function('module','require',code)(lib,require)
for(const step of [.008,.017,.043]){
 const foes=Array.from({length:14},(_,i)=>({h:40,visible:true,g:{position:new T.Vector3(i,0,-30)},screen:new T.Vector3(i,0,0)}))
 foes[0].module='relay';foes[1].sentry=true;foes[2].visible=false;foes[3].site={}
 const wall=new Set(),hits=[],energy={value:100,spend(n){this.value-=n;return true}}
 const drive=lib.exports.overdrive({scene:new T.Group(),pos:new T.Vector3(),foes,energy,
 glow:()=>new T.Group(),cue(){},message(){},blocked:(a,b)=>wall.has(b)?0:1,
 hitEnemy(f,n){hits.push(foes.indexOf(f));assert.equal(n,24)}})
 function run(seconds){
 for(let t=0;t<seconds;t+=step)drive.update(drive.clock()*Math.min(step,seconds-t))
 }
 drive.begin();run(.06);drive.release();assert.equal(energy.value,100)
 drive.begin();run(.4);drive.cancel();drive.release();assert.equal(energy.value,100)
 drive.begin();run(2);assert.deepEqual(drive.locks,foes.slice(4,12))
 drive.release();assert.equal(energy.value,0)
 foes[6].h=0;wall.add(foes[8].g.position)
 run(5);assert.deepEqual(hits,[4,5,7,9,10,11]);assert.equal(drive.active,false)
 drive.begin();assert.equal(drive.active,false)
}
console.log('Overdrive target filters, cap, cancellation, cover and damage passed')
