// Resize before the first upload, without changing the UV layout or color space.
export function textureBudget(limit=512){
 if(!globalThis.vertexBayDevice?.lowMemory)return
 return map=>{
 const image=map.image
 const scale=limit/Math.max(image.width,image.height)
 map.anisotropy=1
 if(scale>=1)return
 const canvas=document.createElement('canvas')
 canvas.width=Math.round(image.width*scale)
 canvas.height=Math.round(image.height*scale)
 const ctx=canvas.getContext('2d')
 if(!ctx)return
 ctx.drawImage(image,0,0,canvas.width,canvas.height)
 map.image=canvas
 map.needsUpdate=true
 }
}
