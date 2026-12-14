import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Two surfaces per pooled visual. The coloured bands are baked into the hull.
export function streak(glow,hostile){
 const root=new T.Group(),pieces=[]
 const ink=0x253145,porcelain=0xdce8ef,band=hostile?0xef4924:0x23adc9
 function paint(geo,tint){
 const g=geo.index?geo.toNonIndexed():geo
 const color=new T.Color(tint),data=new Float32Array(g.attributes.position.count*3)
 for(let i=0;i<data.length;i+=3)color.toArray(data,i)
 g.setAttribute('color',new T.BufferAttribute(data,3))
 pieces.push(g)
 }
 const profile=[[-.61,.106,ink],[-.55,.149,ink],[-.45,.155,band],[-.29,.136,ink],[.17,.136,porcelain],[.213,.136,band],[.32,.136,porcelain],[.44,.11,ink],[.57,.042,0x6891ac],[.58,0,ink]]
 for(let j=1;j<profile.length;j++){
 const [z,r,c]=profile[j],[start,a]=profile[j-1]
 paint(new T.CylinderGeometry(r,a,z-start,10,1,true).rotateX(Math.PI/2).translate(0,0,(start+z)/2),c)
 }
 for(let j=0;j<4;j++){
 const shape=new T.Shape([[-.53,.12],[-.58,.287],[-.45,.287],[-.186,.12]].map(([z,y])=>new T.Vector2(-z,y)))
 paint(new T.ExtrudeGeometry(shape,{depth:.023,bevelEnabled:false}).rotateY(Math.PI/2).rotateZ(j*Math.PI/2+.785),ink)
 }
 root.add(new T.Mesh(mergeGeometries(pieces),new T.MeshStandardMaterial({vertexColors:true,metalness:.53,roughness:.3})))
 const jet=new T.ConeGeometry(.105,1.12,10).rotateX(-Math.PI/2).translate(0,0,-1.14)
 root.add(new T.Mesh(jet,new T.MeshBasicMaterial({color:0xffefd4})))
 glow(root,0,0,-.69,1.96,hostile?0xff4011:0xff9636)
 if(hostile)root.scale.setScalar(1.93)
 return root
}
