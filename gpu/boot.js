// The package includes the exact scene, models, audio, and textures for this build.
// CacheStorage is optional. Check bytes before executing even on a cache hit.
async function boot(name,hash,size){
 const label=document.getElementById('loadStep'),bar=document.getElementById('loadProgress')
 const script=document.createElement('script')
 const failed=()=>{label.innerHTML='Package unavailable. <a style="color:inherit" href="">Retry</a>'}
 script.onerror=failed
 try{
 if(location.protocol==='file:')script.src=name
 else{
 const url=new URL(name,location.href)
 url.searchParams.set('v',hash)
 let cache,response
 try{cache=await caches.open('vertex-gpu-packages');response=await cache.match(url)}catch{}
 const cached=!!response
 if(!response)response=await fetch(url)
 if(!response.ok)throw Error('Package download failed')
 const reader=response.body.getReader(),bytes=new Uint8Array(size)
 let offset=0
 for(;;){
 const {done,value}=await reader.read()
 if(done)break
 bytes.set(value,offset);offset+=value.length
 label.textContent=(cached?'Reading cache':'Downloading assets')+' · '+Math.ceil(offset/1024)+' / '+Math.ceil(size/1024)+' KiB'
 bar.value=20*offset/size
 }
 const digest=await crypto.subtle.digest('SHA-256',bytes)
 if(offset!==size||btoa(String.fromCharCode(...new Uint8Array(digest)))!==hash){
 await cache?.delete(url)
 throw Error('Package checksum mismatch')
 }
 if(cache&&!cached)cache.put(url,new Response(bytes)).then(async()=>{
 for(const key of await cache.keys())if(key.url!==url.href)await cache.delete(key)
 }).catch(()=>{})
 script.src=URL.createObjectURL(new Blob([bytes],{type:'text/javascript'}))
 script.onload=()=>URL.revokeObjectURL(script.src)
 }
 bar.value=20
 label.textContent='Starting graphics device…'
 document.body.append(script)
 }catch(e){console.error(e);failed()}
}
