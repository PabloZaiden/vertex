const fs=require('node:fs')
const name='vertex-gpu.bundle.js'
async function build(){
const {outputFiles:[file]}=await require('esbuild').build({plugins:[require("./backend.cjs")],
 entryPoints:['gpu/main.js'],bundle:true,write:false,minify:true,
 loader:{'.glb':'binary','.webp':'dataurl','.mulaw':'binary','.pcm':'binary','.mp3':'binary'}
})
fs.writeFileSync(name,file.contents)
const block=2*1024*1024,parts=[]
fs.mkdirSync('vertex-pack',{recursive:true})
for(let offset=0;offset<file.contents.length;offset+=block){
 const bytes=file.contents.subarray(offset,offset+block)
 const id=require('node:crypto').createHash('sha256').update(bytes).digest('hex')
 parts.push(id)
 fs.writeFileSync('vertex-pack/'+id+'.bin',require('node:zlib').gzipSync(bytes))
}
const code=fs.readFileSync('gpu/boot.js','utf8')+'\nboot('+[name,parts,block,file.contents.length].map(x=>JSON.stringify(x)).join(',')+')'
fs.writeFileSync('index.html',fs.readFileSync('shell.html','utf8').replace('/*GAME*/',()=>code).replace('id="loadProgress" max="100" value="10"','id="loadProgress" max="100" value="0"'))

}
module.exports=build
