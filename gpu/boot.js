// HTTP uses independently compressed, content-addressed sections. File previews
// retain a standalone script because browsers restrict local fetch requests.
async function boot(name,parts,block,size){
 const label=document.getElementById('loadStep'),bar=document.getElementById('loadProgress')
 const script=document.createElement('script')
 function failed(message){
 label.textContent=message+' · '
 const a=document.createElement('a')
 a.href=location.href;a.textContent='Retry';a.style.color='inherit'
 label.append(a)
 }
 script.onerror=()=>failed('Could not start game package')
 try{
 if(location.protocol==='file:'||!window.DecompressionStream)script.src=name
 else{
 const urls=parts.map(id=>new URL('vertex-pack/'+id+'.bin',location.href).href)
 const chunks=[]
 let cache,completed=0
 try{cache=await caches.open('vertex-gpu-packages')}catch{}
 async function read(i){
 const url=urls[i],length=Math.min(block,size-i*block)
 for(let attempt=0;attempt<3;attempt++){
 try{
 let cached
 if(!attempt&&cache)try{cached=await cache.match(url)}catch{}
 let bytes
 if(cached)bytes=await cached.arrayBuffer()
 else{
 const res=await fetch(url,{cache:attempt?'reload':'default'})
 if(!res.ok)throw Error('HTTP '+res.status)
 bytes=await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 }
 if(bytes.byteLength!==length)throw Error('Incomplete data')
 const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))
 if(Array.from(digest,b=>b.toString(16).padStart(2,'0')).join('')!==parts[i])throw Error('Invalid data')
 chunks[i]=bytes
 completed+=length
 label.textContent=(cached?'Reading cache':'Downloading assets')+' · '+Math.ceil(completed/1024)+' / '+Math.ceil(size/1024)+' KiB'
 bar.value=20*completed/size
 if(cache&&!cached)try{await cache.put(url,new Response(bytes))}catch{}
 return
 }catch(e){
 if(attempt===2)throw Error('Package part '+(i+1)+'/'+parts.length+' · '+e.message)
 label.textContent='Retrying part '+(i+1)+' / '+parts.length
 await new Promise(resolve=>setTimeout(resolve,350*(attempt+1)))
 }
 }
 }
 for(let i=0;i<parts.length;i+=3){
 const batch=await Promise.allSettled(urls.slice(i,i+3).map((_,j)=>read(i+j)))
 const error=batch.find(item=>item.status==='rejected')
 if(error)throw error.reason
 }
 if(cache)cache.keys().then(keys=>Promise.all(keys.filter(key=>!urls.includes(key.url)).map(key=>cache.delete(key)))).catch(()=>{})
 script.src=URL.createObjectURL(new Blob(chunks,{type:'text/javascript'}))
 script.onload=()=>URL.revokeObjectURL(script.src)
 }
 bar.value=20
 label.textContent='Starting graphics device…'
 document.body.append(script)
 }catch(e){console.error(e);failed(e.message)}
}
