const assert=require('node:assert/strict')
const T=require('three')
const code=require('esbuild').buildSync({entryPoints:['bayTransit.js'],bundle:true,platform:'node',write:false,external:['three']}).outputFiles[0].text
const lib={}
new Function('module','require',code)(lib,require)
for(const lite of [true,false]){
 const scene=new T.Scene()
 const kit=lib.exports.transit(scene,new T.BoxGeometry(),new T.MeshStandardMaterial(),lite)
 assert.equal(scene.children.length,lite?2:3)
 for(const t of [0,Math.PI/.064,Math.PI/.07,3*Math.PI/.064,3*Math.PI/.07,365.9]){
 kit.update(t)
 scene.updateMatrixWorld(true)
 for(const v of scene.children){
 const box=new T.Box3().setFromObject(v)
 assert.ok(!box.isEmpty()&&Number.isFinite(box.max.z))
 if(v.name==='Harbour line'){
 assert.ok(box.min.x>=-640&&box.max.x<=640)
 }else{
 assert.ok(box.min.z>=-1188&&box.max.z<=-452)
 assert.ok(Math.abs(box.min.y-6.5)<.01,'Tire contact at '+box.min.y)
 }
 }
 }
 console.log(lite?'Lite':'Balanced','vehicle bounds OK')
}
