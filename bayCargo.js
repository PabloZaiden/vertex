import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Formed sheet metal and corner castings are separate from the locking gear.
export function cargoKit(finishes,detail){
 const shell=[],gear=[]
 function part(collection,x,y,z,w,h,d,color=0xffffff){
 const g=new T.BoxGeometry(w,h,d).translate(x,y,z)
 const colors=new Float32Array(g.attributes.position.count*3)
 const tint=new T.Color(color)
 for(let i=0;i<colors.length;i+=3)tint.toArray(colors,i)
 g.setAttribute('color',new T.BufferAttribute(colors,3))
 collection.push(g)
 }
 part(shell,0,0,0,11.95,2.56,2.34)
 const dark=0x232931,silver=0xb8b6aa
 for(const side of [-1,1]){
 // Folded side wall. Shared diagonal faces cast grazing shadows.
 const points=[],index=[]
 for(let i=0;i<=39;i++){
 for(const [offset,depth] of [[0,0],[.044,.051],[.17,.051],[.214,0]]){
 const x=-5.87+i*.295+offset,n=points.length/3
 points.push(x,-1.17,side*(1.173+depth),x,1.17,side*(1.173+depth))
 if(n)index.push(n-2,n,n+1,n-2,n+1,n-1)
 }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setIndex(side>0?index:index.reverse());g.computeVertexNormals()
 g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(points.length/3*2),2))
 g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(points.length).fill(1),3))
 shell.push(g)
 for(const sign of [-1,1]){
 part(shell,0,sign*1.23,side*1.183,12.12,.15,.118)
 part(shell,sign*5.98,0,side*1.16,.16,2.61,.17)
 part(shell,side*6.01,sign*1.23,0,.1,.15,2.44)
 for(const y of [-1.25,1.25])part(gear,side*5.98,y,sign*1.16,.18,.16,.18,0x535556)
 part(shell,side*5.99,0,sign*.572,.056,2.29,1.11)
 for(let k=-2;k<=2;k++)part(shell,side*6.025,k*.42,sign*.572,.032,.22,.96)
 for(const dz of [.27,.86]){
 part(gear,side*6.075,0,sign*dz,.047,2.43,.047,silver)
 for(const y of [-1.1,-.52,.38,1.1])part(gear,side*6.08,y,sign*dz,.07,.089,.095,dark)
 part(gear,side*6.116,-.46,sign*(dz+.106),.033,.048,.29,silver)
 }
 for(let i=-1;i<=1;i++)part(gear,side*6.04,i*.85,sign*1.088,.094,.114,.25,silver)
 }
 }
 const painted=mergeGeometries(shell),hardware=mergeGeometries(gear)
 const paint=finishes.finish(new T.MeshStandardMaterial({vertexColors:true,metalness:.22,roughness:.56}),'hull')
 const hardwareMat=new T.MeshStandardMaterial({vertexColors:true,metalness:.59,roughness:.37})
 const decal=new T.PlaneGeometry(.73,.81)
 const canvas=document.createElement('canvas')
 canvas.width=384;canvas.height=432
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#e9e3cb';ctx.font='bold 29px monospace'
 ctx.fillText('VTXU  472 109   3',12,39)
 ctx.fillText('42G1',12,79)
 ctx.font='bold 18px monospace'
 ;['MAX GROSS    30 480 KG','TARE          3 840 KG','NET          26 640 KG','CU.CAP.       67.7 M³'].forEach((line,i)=>ctx.fillText(line,12,124+27*i))
 ctx.fillStyle='#edb134';ctx.fillRect(16,260,208,64)
 ctx.fillStyle='#27292d';ctx.font='bold 24px monospace';ctx.fillText('HIGH CUBE',40,302)
 for(let i=0;i<50;i++)ctx.fillRect(14+i*4,353,i%3+1,54)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const label=new T.MeshStandardMaterial({map,alphaTest:.38,roughness:.74})
 const shellFar=new T.BoxGeometry(12.1,2.62,2.45)
 return (parent,data,aboard,bind)=>{
 const wall=new T.InstancedMesh(painted,paint,data.length)
 const hinges=new T.InstancedMesh(hardware,hardwareMat,data.length)
 const signs=new T.InstancedMesh(decal,label,data.length*2)
 data.forEach(([x,y,z,c,owner],i)=>{
 const m=new T.Matrix4().makeRotationY(aboard?Math.PI/2:0).setPosition(x,y,z)
 wall.setMatrixAt(i,m);wall.setColorAt(i,new T.Color(c))
 hinges.setMatrixAt(i,m)
 for(const s of [-1,1])signs.setMatrixAt(i*2+(s>0?1:0),m.clone().multiply(new T.Matrix4().makeRotationY(s*Math.PI/2).setPosition(s*6.049,.62,-s*.55)))
 if(bind){bind(owner,wall,i);bind(owner,hinges,i);bind(owner,signs,i*2);bind(owner,signs,i*2+1)}
 })
 wall.castShadow=wall.receiveShadow=hinges.receiveShadow=signs.receiveShadow=true
 parent.add(wall,hinges,signs)
 detail(wall,[[132,shellFar,finishes.hull]])
 detail(hinges,[[114,null]])
 detail(signs,[[96,null]])
 }
}
