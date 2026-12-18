const fs=require('node:fs')
const name='vertex-gpu.bundle.js'
async function build(){
const {outputFiles:[file]}=await require('esbuild').build({plugins:[require("./backend.cjs")],
 entryPoints:['gpu/main.js'],bundle:true,write:false,minify:true,
 loader:{'.glb':'binary','.webp':'dataurl','.mulaw':'binary','.pcm':'binary'}
})
fs.writeFileSync(name,file.contents)
const hash=require('node:crypto').createHash('sha256').update(file.contents).digest('base64')
const code=fs.readFileSync('gpu/boot.js','utf8')+'\nboot('+[name,hash,file.contents.length].map(x=>JSON.stringify(x)).join(',')+')'
fs.writeFileSync('index.html',fs.readFileSync('shell.html','utf8').replace('/*GAME*/',()=>code).replace('id="loadProgress" max="100" value="10"','id="loadProgress" max="100" value="0"'))

}
module.exports=build
