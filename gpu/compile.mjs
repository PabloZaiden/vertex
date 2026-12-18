import {initSync,GlslFrontend} from 'web-naga'
import fs from 'node:fs'
initSync({module:fs.readFileSync('node_modules/web-naga/web_naga_bg.wasm')})
// Translate the project's effect functions offline. A wrapper per output
// lets TSL carry each varying between stages and own all resource bindings.
// The source dialect used here has plain declarations, one fixed array
// (district power) and no conditional code except optional instancing.
const programs={}
const builtins={position:'vec3',normal:'vec3',uv:'vec2',instanceMatrix:'mat4',instanceColor:'vec3',cameraPosition:'vec3',normalMatrix:'mat3',projectionMatrix:'mat4',modelMatrix:'mat4',modelViewMatrix:'mat4',viewMatrix:'mat4',gl_PointCoord:'vec2'}
function compile(raw){
 const vertex=raw.includes('gl_Position')
 const id='effect'+Object.keys(programs).length+'x'
 const args={},outputs={},textures=[]
 let src=raw.replace(/\/\/[^\n]*|^\s*#.*$/gm,'')
 .replace(/\b(uniform|varying|attribute)\s+(\w+)\s+([^;]+);/g,(_,kind,type,names)=>{
 for(const name of names.split(',').map(x=>x.trim())){
 if(type.startsWith('sampler'))textures.push([name,type.slice(7)])
 else if(name==='online[6]')for(let i=0;i<6;i++)args['online'+i]='float'
 else (kind==='varying'&&vertex?outputs:args)[name]=type
 }
 return ''
 })
 for(const [key,type] of Object.entries(builtins))if(new RegExp('\\b'+key+'\\b').test(src)&&!(key==='uv'&&!vertex))args[key]=type
 outputs[vertex?'gl_Position':'gl_FragColor']='vec4'
 if(src.includes('gl_PointSize'))outputs.gl_PointSize='float'
 if(src.includes('online['))src=src.replace('void main(){','void main(){float online[6]=float[6](online0,online1,online2,online3,online4,online5);')
 const all={...args,...outputs}
 const globals=Object.entries(all).map(([name,type])=>type+' '+name+';').join('\n')
 const bindings=textures.map(([name,t],i)=>{
 src=src.replaceAll('textureGrad('+name+',','textureGrad(sampler'+t+'('+name+','+name+'S),')
 src=src.replace(new RegExp('texture(?:2D|Cube)\\('+name+',','g'),'texture(sampler'+t+'('+name+','+name+'S),')
 return 'layout(binding='+i*2+')uniform texture'+t+' '+name+';layout(binding='+(i*2+1)+')uniform sampler '+name+'S;'
 }).join('\n')
 const glsl=('#version 450\n'+bindings+'\n'+globals+'\n'+src).replace(/\bgl_/g,'outX')
 let code
 try{code=GlslFrontend.new().parse(glsl,1).to_wgsl().split('@fragment')[0]}catch(e){console.error(raw.slice(0,120),e);throw e}
 const fields=[...code.matchAll(/var<private> (\w+): ([^;]+);/g)]
 const names=[...code.matchAll(/fn (\w+)\(/g)].map(m=>m[1])
 const entry=names.at(-1)
 const params=Object.keys(args).map((name,i)=>'a'+i+': '+fields[i][2])
 const assign=params.map((_,i)=>fields[i][1]+'=a'+i+';').join('\n')
 const tex=[]
 code=code.replace(/@group\(\d+\) @binding\(\d+\)\s*var (\w+): ([^;]+);/g,(_,name,type)=>{tex.push([name,type]);return ''})
 if(tex.length!==textures.length*2)throw Error(code.slice(0,400))
 for(const [name] of textures){
 if(name==='depthMap'){
 tex.find(t=>t[0]===name)[1]='texture_depth_2d'
 code=code.replace(/textureSample\(depthMap, depthMapS, (\w+)\)/g,'vec4f(textureLoad(depthMap,clamp(vec2i(vec2f($1.x,1.-$1.y)*vec2f(textureDimensions(depthMap))),vec2i(0),vec2i(textureDimensions(depthMap))-1),0))')
 }else if(['frame','halo'].includes(name)){
 code=code.replace(new RegExp('textureSample\\('+name+', '+name+'S, ','g'),'sampleHDR('+name+', '+name+'S, ')
 }
 }
 code=code.replace(/textureSample\((\w+), (\w+), (\w+)\)/g,'textureSampleLevel($1, $2, $3,0.)')
 const signature=tex.map(([n,t])=>n+': '+t).join(',')
 const values=tex.map(t=>t[0]).join(',')
 if(tex.length)for(const name of names){
 code=code.replace(new RegExp('\\b'+name+'\\((?!\\))','g'),name+'('+values+',').replaceAll('fn '+name+'('+values+',','fn '+name+'('+signature+',').replaceAll(name+'()',name+'('+values+')').replaceAll('fn '+name+'('+values+')','fn '+name+'('+signature+')')
 }
 if(code.includes('sampleHDR(')){
 names.push('sampleHDR')
 code+='fn sampleHDR(im:texture_2d<f32>,s:sampler,p:vec2f)->vec4f{return textureSampleLevel(im,s,vec2f(p.x,1.-p.y),0.);}'
 }
 const result={}
 for(const [i,key] of Object.keys(outputs).entries()){
 const field=fields[params.length+i]
 const prefix=id+i+'x'
 let wgsl='fn '+prefix+'run('+[...params,...tex.map(([n,t])=>n+': '+t)].join(',')+')->'+field[2]+'{'+assign+entry+'('+values+');return '+field[1]+';}\n'+code
 for(const name of [...names,...fields.map(f=>f[1])])wgsl=wgsl.replace(new RegExp('\\b'+name+'\\b','g'),prefix+name)
 result[key]=wgsl
 }
 programs[raw.trim()]={args,textures,result}
}
for(const file of ['action','aftermath','atmosphere','comets','combustion','coreFX','discharge','elevation','encounters','flight','flightRig','game','harbor','hostiles','streak','throwPath','vesper','warpWake']){
 for(const [,src] of fs.readFileSync(file+'.js','utf8').matchAll(/`([^`]+)`/g)){
 if(src.includes('void main(')&&/gl_Position|gl_FragColor/.test(src))compile(src)
 }
}
fs.writeFileSync('gpu/programs.json',JSON.stringify(programs))
