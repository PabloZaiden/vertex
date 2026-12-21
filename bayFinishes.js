import {textureBudget} from './gpu/textureBudget.js'
import * as T from 'three'
import surfaces from './assets/bay-surfaces.webp'
import offices from './assets/bay-offices.webp'

export function architecturalMaterials(){
 const loader=new T.TextureLoader()
 const atlas=loader.load(surfaces,textureBudget()),windows=loader.load(offices,textureBudget(768))
 atlas.anisotropy=windows.anisotropy=8
 windows.colorSpace=T.SRGBColorSpace
 // Project in metres, including on non-uniformly scaled instances and GLB modules.
 const vertex=`
 #include <begin_vertex>
 vec4 site=vec4(position,1.);
 #ifdef USE_INSTANCING
 site=instanceMatrix*site;
 #endif
 sitePos=(modelMatrix*site).xyz;
 siteNormal=inverseTransformDirection(transformedNormal,viewMatrix);
 `
 const vars='varying vec3 sitePos,siteNormal;\n'
 function finish(mat,type='metal'){
 // Vessels carry the finish with them. Scale is retained in local metres.
 const moving=type==='hull'
 mat.customProgramCacheKey=()=>type
 mat.onBeforeCompile=s=>{
 s.uniforms.sheets={value:atlas}
 s.uniforms.windows={value:windows}
 s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',moving?vertex.replace('(modelMatrix*site).xyz','site.xyz*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz))'):vertex)
 s.fragmentShader=vars+`
 uniform sampler2D sheets,windows;
 vec3 tile(vec2 p,vec2 corner){
 vec2 coord=1.-abs(mod(p,2.)-1.);
 return textureGrad(sheets,corner+.004+.492*coord,dFdx(p)*.492,dFdy(p)*.492).rgb;
 }
 `+s.fragmentShader
 const glass=type==='windows'
 const stone=type==='concrete'||type==='paving'
 const plane=type==='road'||type==='quay'
 const skin=glass?`
 vec2 grid=wall/vec2(3.2,3.8);
 vec2 room=floor(grid);
 float seed=fract(sin(dot(room,vec2(71.23,91.21)))*4513.);
 vec2 cell=fract(grid);
 vec3 eye=normalize(cameraPosition-sitePos);
 vec2 offset=vec2(face.x>face.z?eye.z:eye.x,eye.y);
 vec2 through=clamp(cell-.12*offset*4.*cell*(1.-cell),.01,.99);
 vec2 key=mod(vec2(room.x+room.y*3.,room.y+floor(seed*3.)),4.);
 float blinds=smoothstep(.21,.38,seed);
 float district=fract(sin(floor((face.x>face.z?sitePos.x:sitePos.z)*.25)*71.1)*22.3);
 vec3 inside=textureGrad(windows,(key+through)*.25,dFdx(grid)*.25,dFdy(grid)*.25).rgb;
 float frame=min(min(cell.x,1.-cell.x),min(cell.y,1.-cell.y));
 float openPane=smoothstep(.009,.021,frame);
 float incidence=abs(dot(eye,normalize(siteNormal)));
 vec3 interiorGlow=inside*openPane*(.09+1.7*seed)*(.38+.62*blinds)*(.72+.54*district)*(.27+.73*incidence);
 diffuseColor.rgb=mix(vec3(.038,.052,.062),inside*.38+mix(vec3(.023,.035,.048),vec3(.059,.076,.081),district),openPane);
 `:`
 vec3 finish=tile(wall/${plane?'2.1':stone?'4.6':'2.8'},vec2(${plane?'.5,.5':stone?'0.,.5':type==='service'?'.5,0.':'0.,0.'}));
 vec3 patina=tile(wall*.082,vec2(0.,.5));
 float pit=dot(finish,vec3(.33));
 float wet=smoothstep(.52,.72,patina.g);
 ${plane?`
 diffuseColor.rgb=finish*finish*(.45+patina.r*.47)*mix(1.,.56,wet);
 vec2 joint=abs(fract(wall/5.)-.5);
 diffuseColor.rgb*=.62+.38*smoothstep(.001,.004,min(joint.x,joint.y));
 `:stone?`
 diffuseColor.rgb*=finish*finish*2.5*(.53+.73*patina.g);
 `:type==='service'?`diffuseColor.rgb=finish*finish;`:`
 diffuseColor.rgb*=mix(vec3(.25),vec3(1.24),finish*finish)*(.77+.46*patina.g);
 diffuseColor.rgb=mix(diffuseColor.rgb,finish*vec3(.34,.14,.066),.68*(1.-smoothstep(.12,.48,pit)));
 `}
 `
 s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 vec3 face=abs(siteNormal);
 vec2 wall=face.y>.65?sitePos.xz:vec2(face.x>face.z?sitePos.z:sitePos.x,sitePos.y);
 ${skin}`)
 if(glass)s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=interiorGlow;')
 else s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>',`
 #include <roughnessmap_fragment>
 roughnessFactor=clamp(roughnessFactor+(.55-pit)*.28-wet*${plane?'.42':'.12'},.19,.96);`).replace('#include <normal_fragment_maps>',`
 #include <normal_fragment_maps>
 vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);
 vec3 tx=cross(py,normal),ty=cross(normal,px);
 float det=dot(px,tx);
 vec3 slope=tx*dFdx(pit)+ty*dFdy(pit);
 normal=normalize(normal-sign(det)*slope*${plane?'.009':'.004'}/max(abs(det),.000001));`)
 }
 return mat
 }
 const material=(type,color,roughness,metalness=0)=>finish(new T.MeshStandardMaterial({color,roughness,metalness}),type)
 return {finish,atlas,glass:material('windows',0xffffff,.23,.43),hull:material('hull',0xffffff,.53,.26),metal:material('metal',0xffffff,.51,.25),
 service:material('service',0xffffff,.57,.22),concrete:material('concrete',0xffffff,.86),
 paving:material('paving',0xffffff,.74),road:material('road',0xffffff,.72),quay:material('quay',0xffffff,.78)}
}
