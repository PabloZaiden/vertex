// Measure elapsed time per presentation over a window. Interleaved
// short and long intervals can still produce a sustained slowdown.
export function bayResolution(scales=[1,.84,.72],windowMs=1500,threshold=18.5){
 let level=0,elapsed=0,count=0,fast=0
 return (ms,pixelRatio)=>{
 if(ms<=0||ms>250||pixelRatio<1.65){
 elapsed=count=fast=0
 if(pixelRatio<1.65)level=0
 return scales[level]
 }
 elapsed+=ms
 count++
 fast=Math.max(0,fast+(ms<18?ms:-8*ms))
 if(elapsed>=windowMs){
 if(elapsed/count>threshold&&level<scales.length-1){
 level++
 fast=0
 }
 elapsed=count=0
 }
 if(level>0&&fast>=8000){
 level--
 elapsed=count=fast=0
 }
 return scales[level]
 }
}


// Keep the UI and output at device resolution. Only the HDR scene scales.
export function balancedResolution(){
 return bayResolution([1,.92,.84,.76],900,17.3)
}
