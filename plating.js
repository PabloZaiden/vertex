import * as T from 'three'

// Linear RGB stores cavity shading, surface height and roughness. Generate
// once, then let mipmaps filter fast-moving seams below a pixel.
let atlas
export function plating(){
 if(atlas)return atlas
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=1024
 const c=canvas.getContext('2d')
 let seed=1843
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 function line(points,width,color){
 c.beginPath()
 for(const [x,y] of points)c.lineTo(x,y)
 c.strokeStyle=color;c.lineWidth=width;c.stroke()
 }
 function seam(points){
 line(points,10,'rgba(73,110,196,.36)')
 line(points.map(([x,y])=>[x+2,y+2]),3,'rgb(255,182,70)')
 line(points,3,'rgb(42,42,189)')
 }
 function screw(x,y){
 c.fillStyle='rgb(51,57,180)';c.beginPath();c.arc(x,y,4,0,7);c.fill()
 c.fillStyle='rgb(172,169,100)';c.fillRect(x-2,y-2,4,4)
 }
 c.fillStyle='rgb(231,128,128)';c.fillRect(0,0,1024,1024)
 for(const [x,w] of [[0,341],[341,221],[562,462]]){
 const cut=192+Math.floor(rand()*174)
 for(const [y,h] of [[0,cut],[cut,423],[cut+423,601-cut]]){
 c.fillStyle='rgb('+Math.floor(203+rand()*50)+',128,'+Math.floor(82+rand()*88)+')'
 c.fillRect(x,y,w,h)
 seam([[x,y+h],[x,y],[x+w,y]])
 seam([[x+11,y+h],[x+11,y+65],[x+60,y+16],[x+w,y+16]])
 for(let i=75;i<h;i+=66)screw(x+23,y+i)
 for(let i=70;i<w;i+=71)screw(x+i,y+28)
 if(w>300&&h>240){
 const u=x+w-142,v=y+h-87
 seam([[u,v],[u+98,v],[u+98,v+41],[u+11,v+41],[u,v+30],[u,v]])
 screw(u+10,v+10);screw(u+87,v+31)
 for(let i=0;i<5;i++)line([[u+20+i*12,v+28],[u+29+i*12,v+12]],5,'rgb(85,110,150)')
 }
 }
 }
 for(let i=0;i<3300;i++){
 const x=rand()*1024,y=rand()*1024,len=rand()**5*48
 line([[x,y],[x+len*.23,y+len]],rand()*1.6,rand()<.48?'rgba(32,80,210,.29)':'rgba(255,160,70,.6)')
 }
 const img=c.getImageData(0,0,1024,1024)
 for(let i=0;i<img.data.length;i+=4){
 img.data[i]+=24*(rand()-.5);img.data[i+2]+=38*(rand()-.5)
 }
 c.putImageData(img,0,0)
 atlas=new T.CanvasTexture(canvas)
 atlas.wrapS=atlas.wrapT=T.RepeatWrapping
 atlas.anisotropy=4
 return atlas
}

// Cross sections along the flight axis. Each station specifies position,
// half-width, top, bottom and optional shoulder offset.
export function fairing(stations,exponent=.72){
 const vertices=[],faces=[],n=24
 const contour=v=>Math.sign(v)*Math.abs(v)**exponent
 stations.forEach(([z,r,top,bottom,offset=0],j)=>{
 for(let i=0;i<n;i++){
 const a=i*2*Math.PI/n,k=j*n+i,l=j*n+(i+1)%n
 vertices.push(offset+r*contour(Math.cos(a)),(top+bottom+(top-bottom)*contour(Math.sin(a)))*.5,z)
 if(j)faces.push(k-n,l-n,k,k,l-n,l)
 }
 })
 const end=vertices.length/3-n
 for(let i=1;i<n-1;i++)faces.push(0,i+1,i,end,end+i,end+i+1)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setIndex(faces);geo.computeVertexNormals()
 return geo
}

// Machined joint with concentric races and a recessed cap. All pieces
// join their host bone's static batch.
export function bearing(part,parent,x,y,z,r,depth,accent){
 const tube=new T.CylinderGeometry(1,1,1,16)
 for(const [scale,h,color] of [[1,0,0x101824],[.86,.09,0x99aabb],[.74,.15,0x263442],[.48,.24,0x0b1119],[.27,.31,accent]]){
 part(parent,color,x,y,z+h*depth,r*scale,r*.16,r*scale,tube).rotation.x=Math.PI/2
 }
 const box=new T.BoxGeometry()
 for(let i=0;i<8;i++){
 const a=i*Math.PI/4
 part(parent,i===2?accent:0x81919e,x+r*.605*Math.cos(a),y+r*.605*Math.sin(a),z+depth*.26,r*.149,r*.115,r*.063,box).rotation.z=a
 }
}
