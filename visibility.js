import * as T from 'three'

// Keep damage indices stable in the source mesh. Upload only visible instances
// to the draw mesh. Near walls go first to reject hidden fragments early.
export function visibility(scene,cam){
 const frustum=new T.Frustum(),vp=new T.Matrix4(),box=new T.Box3()
 const jobs=[]
 // A wall may hide a whole box only when all rays to that box pass
 // through its interior. Test a single cross section of the ray bundle.
 const walls=new Float32Array(32*6)
 let end=0
 function hidden(x,y,z,w,h,d){
 for(let i=0;i<end;i+=6){
 const t=Math.abs(x)>Math.abs(z)?walls[i]/x:walls[i+2]/z
 if(!(t>0&&t<1))continue
 if(Math.abs(t*x-walls[i])+t*w<walls[i+3]&&
    Math.abs(t*z-walls[i+2])+t*d<walls[i+5]&&
    Math.abs(t*y-walls[i+1])+t*h<walls[i+4])return true
 }
 return false
 }
 function batch(src,range){
 scene.remove(src)
 const draw=new T.InstancedMesh(src.geometry,src.material,src.count)
 draw.instanceColor=new T.InstancedBufferAttribute(new Float32Array(src.count*3),3)
 draw.instanceMatrix.setUsage(T.DynamicDrawUsage)
 draw.instanceColor.setUsage(T.DynamicDrawUsage)
 draw.frustumCulled=false
 draw.receiveShadow=src.receiveShadow
 draw.renderOrder=range==='wall'?-3:-2
 scene.add(draw)
 const matrix=src.instanceMatrix.array,colors=src.instanceColor.array
 const dst=draw.instanceMatrix.array,tint=draw.instanceColor.array
 const ids=[],dist=new Float32Array(src.count)
 const previous=new Int32Array(src.count).fill(-1)
 let version=-1,colorVersion=-1
 const radius=range==='tree'||range==='leaves'?1.1:.5
 const planes=radius>1&&src.material.side!==T.DoubleSide?facePlanes(src.geometry):null
 if(planes)src.geometry.setIndex(new T.BufferAttribute(new Uint16Array(planes.length*3),1))
 jobs.push(()=>{
 ids.length=0
 const p=cam.position
 for(let i=0,j=0;i<src.count;i++,j+=16){
 const x=matrix[j+12],y=matrix[j+13],z=matrix[j+14]
 const w=matrix[j]*radius,h=matrix[j+5]*radius,d=matrix[j+10]*radius
 const dx=Math.max(0,Math.abs(x-p.x)-w),dy=Math.max(0,Math.abs(y-p.y)-h),dz=Math.max(0,Math.abs(z-p.z)-d)
 const ds=dx*dx+dy*dy+dz*dz
 box.min.set(x-w,y-h,z-d);box.max.set(x+w,y+h,z+d)
 if(!frustum.intersectsBox(box))continue
 if(range!=='wall'&&hidden(x-p.x,y-p.y,z-p.z,w,h,d))continue
 dist[i]=ds;ids.push(i)
 }
 if(range==='wall'){
 ids.sort((a,b)=>dist[a]-dist[b])
 end=0
 for(const i of ids){
 if(end===walls.length)break
 if(dist[i]<1)continue
 const j=i*16
 walls[end++]=matrix[j+12]-p.x
 walls[end++]=matrix[j+13]-p.y
 walls[end++]=matrix[j+14]-p.z
 walls[end++]=matrix[j]*.5-.1
 walls[end++]=matrix[j+5]*.5-.1
 walls[end++]=matrix[j+10]*.5-.1
 }
 }
 // Most instances remain in the same slot between frames. Transfer only
 // the changed span, unless damage has updated the source data in place.
 if(planes)prune(src.geometry,planes,ids,matrix,p)
 if(ids.length<draw.count)previous.fill(-1,ids.length,draw.count)
 const dirty=version!==src.instanceMatrix.version||colorVersion!==src.instanceColor.version
 version=src.instanceMatrix.version
 colorVersion=src.instanceColor.version
 let first=ids.length,last=-1
 draw.count=ids.length
 for(let k=0;k<ids.length;k++){
 const i=ids[k]
 if(!dirty&&previous[k]===i)continue
 previous[k]=i
 first=Math.min(first,k);last=k
 for(let j=0;j<16;j++)dst[k*16+j]=matrix[i*16+j]
 for(let j=0;j<3;j++)tint[k*3+j]=colors[i*3+j]
 }
 for(const a of [draw.instanceMatrix,draw.instanceColor]){
 a.clearUpdateRanges()
 if(last>=first){a.addUpdateRange(first*a.itemSize,(last-first+1)*a.itemSize);a.needsUpdate=true}
 }
 })
 }
 scene.onBeforeRender=()=>{
 frustum.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
 for(const update of jobs)update()
 }
 return batch
}

// For repeated crowns, bound the camera in local space across a batch.
// Drop a triangle only if its plane faces away from every camera in the box.
// The original positions, normals, per-instance colors and silhouette remain.
function facePlanes(geometry){
 const p=geometry.attributes.position
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
 const planes=[]
 for(let i=0;i<p.count;i+=3){
 a.fromBufferAttribute(p,i)
 b.fromBufferAttribute(p,i+1).sub(a)
 c.fromBufferAttribute(p,i+2).sub(a)
 b.cross(c).normalize()
 planes.push([b.x,b.y,b.z,b.dot(a)])
 }
 return planes
}
function prune(geometry,planes,ids,m,p){
 let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity
 for(const id of ids){
 const i=id*16,x=(p.x-m[i+12])/m[i],y=(p.y-m[i+13])/m[i+5],z=(p.z-m[i+14])/m[i+10]
 x0=Math.min(x0,x);y0=Math.min(y0,y);z0=Math.min(z0,z)
 x1=Math.max(x1,x);y1=Math.max(y1,y);z1=Math.max(z1,z)
 }
 const index=geometry.index.array
 let n=0
 for(let f=0;f<planes.length;f++){
 const [x,y,z,d]=planes[f]
 if(x*(x>0?x1:x0)+y*(y>0?y1:y0)+z*(z>0?z1:z0)<d-.01)continue
 index[n++]=3*f;index[n++]=3*f+1;index[n++]=3*f+2
 }
 geometry.index.needsUpdate=true
 geometry.setDrawRange(0,n)
}
