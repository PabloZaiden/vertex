import * as T from 'three'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'

// Resolve the suspension cables before applying lens scatter in linear light.
export function film(renderer,mobile){
 const taps=mobile?10:24
 const hdr=renderer.extensions.has('EXT_color_buffer_float')
 const frame=new T.WebGLRenderTarget(1,1,{
 depthTexture:new T.DepthTexture(1,1),type:hdr?T.HalfFloatType:T.UnsignedByteType,samples:4,
 generateMipmaps:true,minFilter:T.LinearMipMapLinearFilter
 })
 const size=new T.Vector2(),projection=new T.Matrix4()
 const quad=new FullScreenQuad(new T.ShaderMaterial({
 uniforms:{depthMap:{value:frame.depthTexture},unproject:{value:projection},plate:{value:frame.texture}},depthWrite:false,depthTest:false,
 vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`uniform sampler2D plate;
 uniform sampler2D depthMap;
 uniform mat4 unproject;
 varying vec2 v;
 vec3 positionAt(vec2 uv){
 vec4 p=unproject*vec4(uv*2.-1.,texture2D(depthMap,uv).x*2.-1.,1.);
 return p.xyz/p.w;
 }
 // Sample short view-space horizons on both sides of joints, rails and curbs.
 float contact(){
 vec3 p=positionAt(v);
 vec3 normal=normalize(cross(dFdx(p),dFdy(p)));
 if(p.z< -115.||length(normal)<.1)return 1.;
 vec2 pixel=1./vec2(textureSize(depthMap,0));
 float radius=clamp(.95/(pixel.y*-p.z),4.,68.);
 float occlusion=0.;
 for(int i=0;i<${taps};i++){
 float a=float(i)*2.39996;
 float s=(float(i)+.5)/${taps}.;
 vec2 uv=v+pixel*vec2(cos(a),sin(a))*(1.6+s*s*radius);
 vec3 delta=positionAt(clamp(uv,.001,.999))-p;
 float d=max(.001,length(delta));
 occlusion+=max(0.,dot(normal,delta)/d-.09)*(1.-smoothstep(.09,1.85,d));
 }
 return 1.-min(.59,occlusion*(1.872/${taps}.))*(1.-smoothstep(52.,115.,-p.z));
 }
 vec3 diffusion(float level){
 vec2 d=exp2(level)*.46/vec2(textureSize(plate,0));
 vec3 c=textureLod(plate,v+d,level).rgb+textureLod(plate,v-d,level).rgb;
 d.x=-d.x;
 c+=textureLod(plate,v+d,level).rgb+textureLod(plate,v-d,level).rgb;
 return max(vec3(0.),c*.25-.28);
 }
 void main(){
 vec3 c=textureLod(plate,v,0.).rgb*contact();
 c+=.16*diffusion(2.3)+.21*diffusion(4.2)+.23*diffusion(6.);
 float lum=dot(c,vec3(.2126,.7152,.0722));
 c=mix(vec3(lum),c,.91);
 c*=mix(vec3(.94,1.,1.045),vec3(1.04,1.,.955),smoothstep(.06,.72,lum));
 c*=1.07-.58*dot(v-.5,v-.5);
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 gl_FragColor.rgb+=.012*(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5);
 }`
 }))
 return (scene,camera,probe)=>{
 renderer.getDrawingBufferSize(size)
 frame.setSize(size.x,size.y)
 projection.copy(camera.projectionMatrixInverse)
 renderer.setRenderTarget(frame)
 renderer.render(scene,camera)
 probe?.post()
 renderer.setRenderTarget(null)
 quad.render(renderer)
 }
}
