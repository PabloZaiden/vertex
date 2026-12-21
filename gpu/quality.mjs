// Browser hints are coarse and sometimes absent. Never infer a GPU model.
export function suggestLite({deviceMemory:ram,hardwareConcurrency:cores,maxTouchPoints:touch,userAgent,platform}){
 if(ram>0&&ram<=2)return true
 const ipad=/iPad/.test(userAgent)||(platform==='MacIntel'&&touch>1)
 if(ipad&&cores>0&&cores<=6)return true
 return touch>0&&((cores>0&&cores<=4)||(ram>0&&ram<=4))
}

export function initialQuality(quality,saved,hints){
 if(quality)return quality==='lite'?'lite':'standard'
 if(saved==='1')return 'lite'
 if(saved==='0')return 'standard'
 return suggestLite(hints)?'auto-lite':'standard'
}
