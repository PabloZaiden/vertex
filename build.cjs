const fs=require('fs')
const js=require('esbuild').buildSync({entryPoints:['game.js'],loader:{'.glb':'binary','.webp':'dataurl','.mulaw':'binary','.pcm':'binary'},bundle:true,minify:true,write:false}).outputFiles[0].text
fs.writeFileSync('index.html',fs.readFileSync('shell.html','utf8').replace('/*GAME*/',()=>js))
