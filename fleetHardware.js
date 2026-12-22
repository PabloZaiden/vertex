import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {profiles} from './enemy-rigs.js'
import standard from './assets/fleet.glb'
import reduced from './assets/fleet-lite.glb'

const species={4:'Manta',0:'Reaper',5:'Wasp',1:'Sentinel',3:'Eclipse'}
const skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.39,metalness:.075})
skin.name="Brood skin"

// Each tendon is attached at its root. Near and distant surfaces share the
// joint rather than running separate simulations or replacing the skeleton.
export function fleetHardware(glow){
 const sockets=new Map()
 function install(hull,type){
 const name=species[type]
 if(!name)return
 const {light,span,angle}=profiles[type]||{light:0xff8044,span:4.9,angle:1.02}
 function joint(parent,id,x=0,y=0,z=0){
 const node=new T.Group()
 node.name=id;node.position.set(x,y,z);parent.add(node)
 return node
 }
 function add(parent,part,side=1,y=0){
 const id=name+part
 if(!sockets.has(id))sockets.set(id,[new T.BufferGeometry(),new T.BufferGeometry()])
 for(const [i,geo] of sockets.get(id).entries()){
 if(i&&part==='Drive')continue
 const mesh=new T.Mesh(geo,skin)
 mesh.name='Brood'+part+(i?'Far':'')
 mesh.position.y=y
 mesh.scale.x=side
 mesh.castShadow=mesh.receiveShadow=true
 mesh.userData[i?'farPanel':'closePanel']=true
 mesh.visible=!i
 parent.add(mesh)
 }
 }
 add(joint(hull,'thorax'),'Hull')
 const mask=joint(hull,'mask',0,1.26,.87)
 add(mask,'Mask')
 if(type===3)add(joint(hull,'rotor'),'Halo')
 for(const side of [-1,1]){
 const eye=glow(mask,side*(type===4?.68:type===3?.23:.39),.045,1.04,.43,light)
 eye.name=side===1?'eye':'twin'
 const pin=joint(hull,type===4?'vane':'pivot',side*.79,.88,-.67)
 pin.userData={side,span,angle}
 pin.rotation.z=-side*angle
 const blade=joint(pin,'blade',0,span*.55)
 add(blade,'Foil',side,-blade.position.y)
 const cover=joint(pin,'cowling',0,.63)
 add(cover,'Cover',side)
 const heat=glow(pin,0,.63,.47,1,light)
 heat.name='fault';heat.visible=false
 const signal=glow(blade,0,span*.24,.19,1,light)
 signal.name='charge';signal.visible=false
 if(type===5){
 const hind=joint(hull,'vane',side*.61,.44,-.83)
 hind.userData={side,angle:-side*2.27}
 hind.rotation.z=hind.userData.angle
 hind.scale.set(.76,.79,.61)
 add(hind,'Foil',side)
 }
 add(joint(hull,'leg'+side,.37*side,-.34,-.43),'Shank',side)
 const arm=joint(hull,'wing'+side,(type===1?1.31:.86)*side,.67,.17)
 const claw=joint(arm,'tendon')
 add(claw,'Launcher',side)
 const muzzle=glow(claw,.26*side,type===5||type===0?-3.17:-2.89,type===0?1.53:.29,.01,light)
 muzzle.name='Muzzle';muzzle.visible=false
 const pod=joint(hull,'exhaust',side*.61,.46,-.84)
 pod.rotation.y=Math.PI
 add(pod,'Drive',side)
 glow(pod,0,0,.89,1.1,light).name='plume'
 }
 }
 async function load(lite){
 const loader=new GLTFLoader(new T.LoadingManager())
 const decode=async kit=>(await loader.parseAsync(kit.buffer.slice(kit.byteOffset,kit.byteOffset+kit.byteLength),'')).scene
 const far=await decode(reduced),near=lite?far:await decode(standard)
 for(const [name,pair] of sockets){
 for(const [i,scene] of [near,far].entries()){
 const source=scene.getObjectByName(name)?.geometry
 if(!source?.attributes.color)throw Error('Missing brood surface '+name)
 const geo=pair[i],c=source.attributes.color
 const colors=new T.BufferAttribute(new Float32Array(3*c.count),3)
 for(let j=0;j<c.count;j++)colors.setXYZ(j,c.getX(j),c.getY(j),c.getZ(j))
 geo.setAttribute('color',colors)
 geo.setAttribute('position',source.attributes.position)
 geo.setAttribute('normal',source.attributes.normal)
 geo.setIndex(source.index)
 }
 }
 }
 function bind(f){
 const mask=f.hull.getObjectByName('mask'),chest=f.hull.getObjectByName('thorax')
 const twin=mask.getObjectByName('twin')
 const claws=f.wings.map(arm=>arm.getObjectByName('tendon'))
 f.muzzles=claws.map(claw=>claw.getObjectByName('Muzzle'))
 f.actuate=(dt,phase,power,charge)=>{
 const armed=!!(f.wind>0||f.locking)&&!(f.disabled>0||f.stun>0)
 const speed=Math.min(1,f.velocity.length()/f.spec.pace)
 const breath=Math.sin(phase*2.8),strain=power*.084
 chest.scale.set(1+.039*breath+strain,1+.025*breath,1-.021*breath+strain)
 mask.position.y=1.26+.046*breath-.19*power
 mask.position.z=.87+.29*power-(f.recoil||0)
 mask.rotation.set(-.46*f.hull.rotation.x+.048*Math.sin(phase*3),.16*Math.sin(phase)*(1-power),-.45*f.hull.rotation.z)
 twin.scale.copy(f.eye.scale)
 for(let i=0;i<2;i++){
 const side=i?1:-1,wing=f.rig.wings[i],arm=f.wings[i],lamp=f.muzzles[i]
 const recoil=f.recoil||0,active=f.rig.lane===side
 const wave=Math.sin(phase*3.4+side*.68)
 const aim=active?T.MathUtils.smoothstep(power,.22,.96):0
 arm.rotation.x=T.MathUtils.lerp(.34+.25*wave+speed*.38,-Math.PI*.5-f.hull.rotation.x+.13,aim)
 arm.rotation.z=T.MathUtils.lerp(side*(.29+.16*wave+.42*power),-side*.035,aim)
 claws[i].scale.y=1+power*(active?.19:.05)-(active?recoil*.79:0)
 claws[i].rotation.y=side*(.21*wave+.28*power)
 lamp.visible=(armed||recoil>.08)&&active
 lamp.scale.setScalar(armed?.42+charge*2.2+charge*.21*Math.sin(phase*22):recoil*14)
 f.legs[i].rotation.set(.34+.22*Math.sin(phase*3.4+side*.68-.94)+speed*.34,side*.22*wave,side*(.19+.16*wave))
 const jet=f.rig.jets[i]
 jet.parent.rotation.x=.15+.24*wave
 jet.scale.multiplyScalar(.57+.12*breath)
 if(wing.stage===2)continue
 const beat=f.type===5?Math.sin(phase*11):Math.sin(phase*2.8-.51)
 wing.blade.rotation.y=side*(beat*.18-power*.38)
 wing.blade.scale.x=1+.09*beat+.15*power
 wing.blade.rotation.x=.18*beat*(1-power)
 if(wing.stage===0)wing.cover.rotation.x=.1*breath+.44*power
 }
 }
 }
 return {install,bind,load}
}
