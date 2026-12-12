// Project world up onto the display axes, then separate bank from elevation.
export function angles(beta,gamma,orientation){
 const rad=Math.PI/180,b=beta*rad,g=gamma*rad,a=orientation*rad
 const x=Math.sin(g)*Math.cos(b),y=Math.sin(b),z=Math.cos(g)*Math.cos(b)
 const right=x*Math.cos(a)+y*Math.sin(a),up=y*Math.cos(a)-x*Math.sin(a)
 return [Math.atan2(right,Math.hypot(up,z))/rad,Math.atan2(up,z)/rad]
}
export function axis(value,neutral,range,invert){
 const delta=(value-neutral+540)%360-180
 const n=Math.min(1,Math.max(0,(Math.abs(delta)-2.5)/(range-2.5)))
 return (invert?-1:1)*Math.sign(delta)*n*(.55+.45*n)
}

// The iPhone's native top is the short edge with the front camera.
// Resolve once at rest, never from a steering gesture during flight.
export function phoneAngle(beta,gamma,reported,legacy,wide){
 const r=Math.PI/180
 const top=Math.sin(beta*r),side=-Math.sin(gamma*r)*Math.cos(beta*r)
 if(Math.hypot(top,side)>.25 && Math.max(Math.abs(top),Math.abs(side))>1.4*Math.min(Math.abs(top),Math.abs(side))){
   if(Math.abs(side)>Math.abs(top))return side>0?90:270
   return top>0?0:180
 }
 const hints=[reported,legacy].filter(Number.isFinite).map(n=>(n+360)%360)
 return hints.find(n=>(n%180===90)===wide)??hints[0]??(wide?90:0)
}
export function controls(sample,base,range,swap,invX,invY){
 const x=swap?1:0,y=1-x
 return [axis(sample[x],base[x],range,invX),axis(sample[y],base[y],range,invY)]
}
