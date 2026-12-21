import CubeRenderTarget from 'three/src/renderers/common/CubeRenderTarget.js'
import panorama from './assets/sunset_jhbcentral.webp'
import * as T from 'three'

// Bake the high frequency cloud and horizon lighting once. The hull and glass
// sample the same sky as the camera.
export function atmosphere(renderer,scene){
 const dome=new T.Scene()
 const photo=new T.TextureLoader().load(panorama,()=>{
 camera.update(renderer,dome)
 env.texture.needsPMREMUpdate=true
 sphere.geometry.dispose();material.dispose();photo.dispose()
 })
 photo.wrapS=T.RepeatWrapping
 const material=new T.ShaderMaterial({uniforms:{photo:{value:photo}},side:T.BackSide,vertexShader:`
 varying vec3 ray;
 void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
 varying vec3 ray;
 uniform sampler2D photo;
 void main(){
 vec3 d=normalize(ray);
 vec2 uv=vec2(.5664+atan(d.x,-d.z)/6.283185,.5+asin(d.y)/3.141593);
 // Log-encoded radiance keeps highlights above white for metallic reflections.
 vec3 c=(exp2(texture2D(photo,uv).rgb*9.)-1.)/16.;
 float s=length(d-normalize(vec3(.29,.14,-1.)));
 c*=mix(vec3(.32,.43,.56),vec3(.75,.42,.21),exp(-s*2.));
 c+=vec3(1.,.54,.23)*.018/(.003+s*s);
 gl_FragColor=vec4(c,1.);
 }`})
 const sphere=new T.Mesh(new T.SphereGeometry(10,32,16),material)
 dome.add(sphere)
 const env=new CubeRenderTarget(globalThis.vertexBayDevice?.lowMemory?128:512,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const camera=new T.CubeCamera(.1,20,env)

 scene.environment=env.texture
 // The metallic reflections see the dark ground. Beyond the playable bay
 // the camera sees layers of distant coastline fading into aerial haze.
 const skyTint=scene.userData.skyTint={value:1}
 const backdrop=new T.Mesh(new T.SphereGeometry(850,36,18),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{sky:{value:env.texture},skyTint},
 vertexShader:`
 varying vec3 ray;
 void main(){
 ray=position;
 gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
 gl_Position.z=gl_Position.w;
 }`,
 fragmentShader:`
 varying vec3 ray; uniform samplerCube sky; uniform float skyTint;
 void main(){
 vec3 d=normalize(ray);
 // Compress the photographed rooftops into the distant skyline.
 vec3 viewRay=d;
 viewRay.y=.34+.66*max(d.y,0.);
 vec3 c=textureCube(sky,viewRay).rgb;
 float sun=pow(max(0.,dot(d,normalize(vec3(.29,.14,-1.)))),7.);
 vec3 haze=mix(vec3(.26,.35,.44),vec3(1.16,.62,.29),sun);
 c+=vec3(1.,.63,.29)*.015/(.001+pow(length(d-normalize(vec3(.29,.155,-1.))),2.));
 c=mix(haze,c,smoothstep(-.13,.25,d.y))*mix(vec3(.025,.067,.16),vec3(1.),skyTint);
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}))
 backdrop.frustumCulled=false;backdrop.renderOrder=4
 scene.add(backdrop)
 scene.environmentIntensity=1.08
 return env.texture
}
