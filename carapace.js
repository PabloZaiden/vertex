import {plating} from './plating.js'
import * as T from 'three'

// Cross-sections run from the bottom up. Sweep a crowned surface between
// successive sections and turn its edges under the plate to catch rim light.
// [height, x radius, z radius, center x, center z, side rake]
export function forge({body,legs,arms,helmet,part,red,wine,gold,dark,steel,light}){
 function skin(bone,finish,sections,start=-Math.PI,end=Math.PI,power=.82){
 const vertices=[],faces=[],count=28
 const pow=x=>Math.sign(x)*Math.pow(Math.abs(x),power)
 for(let j=0;j<sections.length;j++){
 const [y,w,d,x=0,z=0,rake=0]=sections[j]
 for(let i=0;i<=count;i++){
 const t=i/count,a=start+(end-start)*t
 const sx=pow(Math.sin(a)),sz=pow(Math.cos(a))
 const lip=end-start<6.28&&(i===0||i===count)?.95:1
 vertices.push(x+w*sx*lip,y+rake*Math.abs(sx),z+d*sz*lip)
 if(i&&j){
 const b=vertices.length/3-1,c=b-count-1
 faces.push(c-1,c,b,b,b-1,c-1)
 }
 }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geometry.setIndex(faces);geometry.computeVertexNormals();geometry.computeBoundingBox()
 const center=geometry.boundingBox.getCenter(new T.Vector3())
 geometry.translate(-center.x,-center.y,-center.z)
 part(bone,finish,center.x,center.y,center.z,1,1,1,geometry)
 }
 // Crown and continuous neck seal.
 skin(helmet,red,[[.761,.18,.18,0,-.031],[.806,.211,.23,0,-.028],[1.014,.237,.282,0,-.051],[1.116,.215,.264,0,-.052],[1.18,.147,.188,0,-.05],[1.214,.06,.108,0,-.049],[1.219,.001,.001,0,-.04]])
 skin(helmet,dark,[[.824,.204,.213],[.856,.225,.234],[.895,.233,.241],[.91,.222,.223]],-1.6,1.6)
 skin(helmet,steel,[[.813,.191,.212],[.824,.205,.226],[.831,.207,.222]],-1.41,1.41)
 skin(helmet,light,[[.871,.235,.242],[.88,.235,.242]],-.63,.63)
 skin(body,wine,[[-.56,.31,.238],[-.415,.368,.26],[-.238,.348,.233],[.049,.44,.281],[.425,.549,.31],[.55,.471,.271],[.68,.2,.21]])
 for(let i=0;i<2;i++){
 const s=i?1:-1,arm=arms[i],leg=legs[i]
 const sweep=(bone,c,sections,a,b)=>skin(bone,c,sections.map(([y,w,d,x=0,z=0,r=0])=>[y,w,d,x*s,z,r]),i?a:-b,i?b:-a)
 // Scapula covers follow the trapezius, tapering into a segmented spine.
 sweep(body,red,[[.044,.255,.398,0,0,.21],[.086,.38,.41,0,0,.162],[.29,.544,.419,0,0,.129],[.429,.557,.416,0,0,.11],[.568,.475,.37,0,0,.068],[.653,.253,.236,0,0,-.028]],.26,1.72)
 sweep(body,gold,[[.071,.375,.414,0,0,.161],[.098,.401,.423,0,0,.167]],.265,1.39)
 sweep(body,dark,[[.291,.532,.418,0,0,.14],[.344,.552,.425,0,0,.151]],.29,1.17)
 sweep(body,light,[[.314,.545,.428,0,0,.149],[.328,.546,.429,0,0,.15]],.32,1.11)
 for(let row=0;row<3;row++){
 const y=-.365+.133*row,w=.37+row*.034
 sweep(body,row===0?wine:red,[[y,w-.052,.337,0,0,.12],[y+.03,w,.368,0,0,.126],[y+.103,w+.021,.374,0,0,.14],[y+.119,w,.347,0,0,.139]],.25,1.76)
 }
 // Rounded deltoid, inset shoulder track and overlapping outer shield.
 skin(arm,wine,[[-.242,.158,.173],[-.15,.233,.241],[-.025,.252,.266],[.108,.219,.228],[.186,.096,.131],[.2,.001,.001]])
 sweep(arm,red,[[-.208,.197,.227,.041],[-.164,.248,.265,.044],[-.066,.258,.278,.045],[.092,.221,.249,.041],[.197,.13,.177,.029],[.232,.014,.04]],-.23,3.36)
 sweep(arm,gold,[[-.173,.24,.263,.044],[-.15,.252,.271,.044]],.1,2.95)
 skin(arm,dark,[[-.6,.119,.127],[-.48,.154,.159],[-.34,.185,.174],[-.23,.166,.172],[-.185,.162,.151]])
 sweep(arm,wine,[[-.53,.113,.166,.023],[-.49,.156,.179,.017],[-.37,.17,.19,.016],[-.22,.187,.207,.018]],-.21,2.76)
 skin(arm,red,[[-1.159,.106,.115],[-1.1,.134,.145],[-.967,.165,.174],[-.787,.189,.188,.012],[-.699,.161,.171],[-.628,.1,.107]])
 sweep(arm,steel,[[-1.089,.137,.147],[-1.069,.146,.158]],-.63,2.88)
 // Pelvic wings, hamstring shells and a swept calf with nested ankle cuffs.
 sweep(leg,wine,[[-.636,.141,.166],[-.531,.177,.205,.016],[-.368,.207,.235,.023],[-.191,.213,.252,.016],[-.047,.208,.232,.017],[.044,.158,.142]],-.39,2.98)
 sweep(leg,red,[[-.565,.148,.198,.027],[-.477,.19,.224,.027],[-.32,.199,.239,.027],[-.134,.211,.252,.026],[-.038,.147,.226,.039]],.24,2.53)
 sweep(leg,gold,[[-.48,.187,.228,.027],[-.456,.192,.233,.027]],.24,1.39)
 skin(leg,red,[[-1.478,.119,.148],[-1.389,.137,.174],[-1.19,.167,.203,0,.016],[-1.028,.192,.224,0,.024],[-.925,.183,.207,0,.018],[-.818,.137,.168]])
 for(let j=0;j<3;j++){
 const y=-1.494+j*.048
 skin(leg,j===1?steel:wine,[[y,.145,.183],[y+.028,.155,.185],[y+.042,.146,.175]])
 }
 }
}

export function brushed(material,patina){
 material.onBeforeCompile=shader=>{
 shader.uniforms.weather={value:patina}
 shader.uniforms.plates={value:plating()}
 const vary='varying vec3 panelCoord; varying vec3 plateNormal;\n'
 shader.vertexShader=vary+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n panelCoord=position;plateNormal=normal;')
 shader.fragmentShader=vary+'uniform sampler2D plates,weather;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
 #include <roughnessmap_fragment>
 vec3 weights=abs(normalize(plateNormal));
 weights*=weights;weights*=weights;
 weights/=max(.001,dot(weights,vec3(1.)));
 vec3 p=panelCoord*1.08;
 vec3 finish=texture2D(plates,p.yz).rgb*weights.x+
             texture2D(plates,p.xz).rgb*weights.y+
             texture2D(plates,p.xy).rgb*weights.z;
 vec3 scan=texture2D(weather,p.yz*.77).rgb*weights.x+
           texture2D(weather,p.xz*.77).rgb*weights.y+
           texture2D(weather,p.xy*.77).rgb*weights.z;
 float relief=finish.g-.5+.38*(scan.g-.21);
 float bare=smoothstep(.64,.92,scan.r+max(0.,finish.g-.53));
 float oil=smoothstep(.44,.86,scan.b);
 float cavity=smoothstep(.17,.87,finish.r);
 float paint=smoothstep(.26,.56,max(diffuseColor.r,diffuseColor.g));
 float coat=paint*(1.-bare);
 roughnessFactor=clamp(.164+.38*scan.b+.31*(finish.b-.38)+.099*oil-.12*bare,.14,.78);
 vec3 pigment=mix(diffuseColor.rgb,vec3(.36,.38,.395),bare*.84);
 diffuseColor.rgb=pigment*mix(.18,1.,cavity)*(.54+.77*scan.r)*(1.-.28*oil);
 `).replace('#include <metalnessmap_fragment>',`
 #include <metalnessmap_fragment>
 metalnessFactor=mix(.76,.19,coat);
 `).replace('#include <normal_fragment_maps>',`
 #include <normal_fragment_maps>
 vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
 vec3 u=cross(dy,normal),v=cross(normal,dx);
 float det=dot(dx,u);
 vec3 grad=dFdx(relief)*u+dFdy(relief)*v;
 normal=normalize(normal-.0033*sign(det)*grad/max(abs(det),.0000001));
 `).replace('#include <opaque_fragment>',`
 outgoingLight*=.58+.42*cavity;
 #include <opaque_fragment>
 `)
 }
}

// Narrow the plates around the joints without scaling the articulated skeleton.
export function tailorSuit({body,helmet,arms,legs,knees,elbows,ports}){
 function taper(bone,width,depth){
 for(const panel of bone.children){
 if(!panel.isMesh)continue
 panel.position.x*=width;panel.scale.x*=width
 panel.position.z*=depth;panel.scale.z*=depth
 }
 }
 for(const port of ports){port.position.x*=.94;taper(port,.82,.83)}
 for(const arm of arms){arm.position.x*=.95;taper(arm,.84,.86)}
 for(const elbow of elbows)taper(elbow,.83,.86)
 for(const leg of legs)taper(leg,.86,.89)
 for(const knee of knees)taper(knee,.87,.88)
 taper(helmet,.91,.94)
 // Keep the chest broad, drawing in the floating ribs and waist.
 for(const panel of body.children){
 if(!panel.isMesh||panel.geometry.attributes.uv)continue
 const geo=panel.geometry,p=geo.attributes.position
 for(let i=0;i<p.count;i++){
 const y=p.getY(i)
 const waist=Math.exp(-(((y+.21)/.29)**2))
 p.setX(i,p.getX(i)*(.96-.18*waist))
 p.setZ(i,p.getZ(i)*(.95-.13*waist))
 }
 geo.computeVertexNormals()
 }
}
