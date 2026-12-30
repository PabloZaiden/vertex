import * as T from 'three'

// Leaf clusters use the same coverage for sun shadows and reflections.
export function foliage(){
 let seed=9821
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const c=document.createElement('canvas')
 c.width=c.height=512
 const ctx=c.getContext('2d')
 for(let j=0;j<27;j++){
 const angle=j*2.4,d=70+rand()*163
 const x=256+Math.sin(angle)*d,y=256+Math.cos(angle)*d
 ctx.strokeStyle='#786144';ctx.lineWidth=4
 ctx.beginPath();ctx.moveTo(256,256);ctx.lineTo(x,y);ctx.stroke()
 for(let k=0;k<55;k++){
 const a=angle+rand()*4-2,t=rand()
 const px=256+(x-256)*t+Math.sin(a)*rand()*50,py=256+(y-256)*t+Math.cos(a)*rand()*50
 const hue=73+rand()*33,light=12+rand()*21+t*29
 ctx.fillStyle='hsl('+hue+' 38% '+light+'%)'
 const w=4+rand()*5,h=9+rand()*11
 ctx.save();ctx.translate(px,py);ctx.rotate(a)
 ctx.beginPath();ctx.moveTo(0,-h);ctx.quadraticCurveTo(-w*1.8,0,0,h)
 ctx.quadraticCurveTo(w*1.8,0,0,-h);ctx.fill()
 ctx.fillStyle='hsl('+hue+' 43% '+(light+12)+'%)'
 ctx.beginPath();ctx.moveTo(0,-h);ctx.quadraticCurveTo(w*1.8,0,0,h);ctx.fill()
 ctx.restore()
 if(k%3===0){
 ctx.fillStyle='hsl('+(hue+9)+' 36% '+(light+8)+'%)'
 ctx.beginPath();ctx.ellipse(px+10*Math.cos(a),py-9,3.1,7.7,a+.8,0,Math.PI*2);ctx.fill()
 }
 }
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 const geo=new T.BufferGeometry(),pos=[],uv=[],normals=[]
 for(let i=0;i<13;i++){
 const a=i*2.4,b=Math.asin(i/6-1)
 const n=new T.Vector3(Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b))
 const u=new T.Vector3(Math.sin(a),0,-Math.cos(a)),v=new T.Vector3().crossVectors(n,u)
 for(const [x,y] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
 const p=n.clone().multiplyScalar(.41+.11*Math.sin(i*47)).addScaledVector(u,1.6*x-.8).addScaledVector(v,1.6*y-.8)
 pos.push(...p);uv.push(x,y);normals.push(...p.normalize())
 }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 return {geo,material:new T.MeshStandardMaterial({map,alphaTest:.38,side:T.DoubleSide,roughness:.9,alphaToCoverage:true})}
}
