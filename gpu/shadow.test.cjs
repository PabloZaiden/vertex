const assert=require('node:assert/strict')
const T=require('three')
const code=require('esbuild').buildSync({entryPoints:['bayDetail.js'],platform:'node',bundle:true,write:false,external:['three']}).outputFiles[0].text
const lib={}
new Function('module','require',code)(lib,require)
const scene=new T.Scene(),pilot=new T.PerspectiveCamera(59,2,.32,9000)
const sun=new T.DirectionalLight(),shadow=sun.shadow.camera
Object.assign(shadow,{left:-98,right:98,top:98,bottom:-98,far:1000})
shadow.updateProjectionMatrix()
sun.position.set(-300,100,-350)
scene.add(sun,sun.target)
const detail=lib.exports.detailLevels(scene,null,scene,true)
const frames=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),3)
frames.position.z=-300
scene.add(frames)
detail(frames,[],Float32Array.of(1800,600,95))
scene.updateMatrixWorld()
sun.shadow.updateMatrices(sun)
function draw(cam){
 cam.updateMatrixWorld()
 scene.onBeforeRender(null,scene,cam)
 return frames.visible?frames.count:0
}
const still=[draw(pilot),draw(shadow),draw(pilot),draw(shadow)]
console.log('Stationary camera, before and during shadow passes',still)
assert.deepEqual(still,[2,2,2,2])
pilot.position.z=-260
assert.equal(draw(pilot),3)
assert.equal(draw(shadow),3)
