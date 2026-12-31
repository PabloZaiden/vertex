const path=require('node:path')
exports.launch=async server=>{
 const executablePath=await server.executablePath()
 return require('playwright').chromium.launch({executablePath,env:{...process.env,VK_ICD_FILENAMES:path.resolve(path.dirname(executablePath),'vk_swiftshader_icd.json')},args:server.args.filter(x=>!/^--(in-process-gpu|use-angle|enable-features)/.test(x)).concat(['--enable-unsafe-webgpu','--disable-gpu-watchdog','--use-vulkan=swiftshader','--enable-features=Vulkan','--use-angle=vulkan','--disable-vulkan-surface'])})
}
exports.bundle=async code=>{
 const result=await require('esbuild').build({entryPoints:['gpu/main.js'],plugins:[require("./backend.cjs"),{name:'simulation',setup(build){
 build.onLoad({filter:/\/game\.js$/},()=>({contents:code,loader:'js'}))
 }}],loader:{'.glb':'binary','.webp':'dataurl','.mulaw':'binary','.pcm':'binary','.mp3':'binary'},bundle:true,write:false})
 return result.outputFiles[0].text
}
