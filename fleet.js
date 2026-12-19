import {prepareFleetDetail,bindFleetDetail} from './fleetDetail.js'
import {profiles,flightRig,steerRig,animateRig} from './enemy-rigs.js'
import {bindRig} from './flight-damage.js'
import {mantaWing,steerManta,animateManta} from './manta.js'
import {bearing,fairing,stencil} from './plating.js'
import {reaper} from './reaper.js'
import * as T from 'three'
const V=T.Vector3
// The first patrol is in view at takeoff. Later flights enter over the skyline.
const routes=[[0,0,81,57,24,0],[4,44,96,12,38,1],[5,-44,103,-22,43,2]]
export const types=[
 {name:'REAPER',hp:6,range:36,pace:27,scale:.86,delay:1,damage:10},
 {name:'SENTINEL',hp:9,range:68,pace:18,scale:1.06,delay:1.55,damage:19},
 {name:'BASTION',hp:15,range:52,pace:13,scale:1.36,delay:1.3,damage:9},
 {name:'ECLIPSE',hp:38,range:60,pace:20,scale:2.18,delay:1.25,damage:12},
 {name:'MANTA',hp:8,range:49,pace:35,scale:1.04,delay:.73,damage:12},
 {name:'WASP',hp:5,range:34,pace:41,scale:.84,delay:.61,damage:9},
 {name:'KITE',hp:13,range:46,pace:21,scale:1.62,delay:1.36,damage:16},
 {name:'HOUND',hp:8,range:5,pace:18,scale:1.12,delay:1.05,damage:15}
]
export function buildFleet({warmModels,scene,shell,plate,part,group,glow,combinePanels,metal,steel,white,red,gem,ring}){
// Twin ducted lift fans and a low, articulated four-legged chassis.
function chassis(hull,crawler){
 const dark=0x151c24,alloy=0x556778,paint=crawler?0xa54521:0xbd8648
 const length=crawler?3.9:6.2
 plate(hull,alloy,0,0,0,2.3,1.5,length,.71)
 plate(hull,dark,0,.52,.36,1.72,.92,length*.75,.62)
 plate(hull,dark,0,.1,length*.49,1.64,.7,.45,.69)
 part(hull,red,0,.17,length*.49+.24,1.1,.12,.07)
 const eye=glow(hull,0,.17,length*.49+.35,2,0xff5720);eye.name='eye'
 for(const s of [-1,1]){
 // Protective brow, split cheek cowl and stacked optical rangefinders.
 const nose=length*.49
 shell(hull,s,alloy,[[.04,.81],[.51,1.03],[1.21,.58],[1.1,-.05],[.74,.27],[.16,.38]],nose-.43,.61,.042)
 shell(hull,s,paint,[[.26,.67],[.62,.84],[1.19,.51],[1.08,.32],[.51,.51]],nose+.2,.065,.013)
 shell(hull,s,dark,[[.11,-.034],[.89,.11],[.77,-.52],[.41,-.61],[.18,-.39]],nose-.1,.43,.025)
 for(let j=0;j<4;j++)part(hull,steel,s*(.32+j*.111),-.22,nose+.351,.055,.247,.058).rotation.z=s*.31
 for(const [diam,z,c] of [[.33,.24,steel],[.22,.28,dark],[.15,.31,red]])part(hull,c,s*.78,.19,nose+z,diam,diam,.13,ring)
 const arm=group(hull);arm.name='wing'+s
 const leg=group(hull);leg.name='leg'+s
 for(let j=0;j<6;j++)part(hull,metal,s*.93,.66,-1.32+j*.25,.3,.27,.13).rotation.z=-s*.61
 part(hull,paint,s*1.07,.12,.37,.29,.8,2.64)
 if(crawler){
 for(const [bone,q] of [[leg,-1],[arm,1]]){
 bone.position.set(s*.92,.23,q*1.22)
 plate(bone,paint,s*.52,.05,q*.18,1.38,.62,.81,.82).rotation.z=s*.34
 part(bone,dark,s*1.15,.18,q*.31,.86,.86,.84,gem)
 plate(bone,alloy,s*1.41,-.76,q*.47,.55,2.08,.58,.6).rotation.z=s*.31
 // Twin hydraulic links and nested shin guards on each leg.
 for(const sign of [-1,1]){
 part(bone,steel,s*1.39,-.62,q*.49+sign*.31,.098,1.26,.098).rotation.z=s*.36
 part(bone,dark,s*1.48,-.94,q*.57+sign*.31,.154,.72,.151).rotation.z=s*.36
 }
 shell(bone,s,paint,[[1.16,-.45],[1.72,-.47],[1.97,-.96],[1.76,-1.52],[1.36,-1.08]],q*.46+.23,.17,.034)
 for(let j=0;j<3;j++)part(bone,dark,s*(1.48+j*.055),-.67-j*.133,q*.46+.44,.37,.053,.043).rotation.z=-s*.12
 for(const [r,c,z] of [[.78,alloy,.43],[.61,dark,.48],[.39,paint,.52],[.19,steel,.55]]){
 part(bone,c,s*1.15,.18,q*.31+z,r,r,.156,ring)
 }
 for(const dx of [-.22,.22])plate(bone,steel,s*1.71+dx,-1.79,q*.58+.43,.25,.28,.68,.61)
 part(bone,metal,s*1.71,-1.8,q*.58,.7,.32,.94)
 part(bone,red,s*1.69,-1.44,q*.79,.37,.1,.21)
 combinePanels(bone)
 }
 }else{
 part(hull,alloy,s*2,.08,0,3.8,.46,1.44).rotation.z=s*.1
 arm.position.set(s*3.91,.28,0)
 for(const [r,c,y] of [[2.14,dark,0],[2.16,paint,.17],[1.96,steel,-.21]]){
 part(arm,c,0,y,0,1,1,1,new T.TorusGeometry(r,.15,8,36)).rotation.x=Math.PI/2
 }
 for(let j=0;j<10;j++){
 const a=Math.PI*j*.2
 part(arm,metal,2.1*Math.sin(a),.1,2.1*Math.cos(a),.278,.61,.42).rotation.y=a
 }
 for(const z of [-1,1]){
 part(hull,dark,s*2,.14,z*1.01,2.42,.184,.24).rotation.y=-s*z*.43
 part(hull,alloy,s*2,.19,z*1.01,2.2,.094,.218).rotation.y=-s*z*.43
 }
 leg.position.copy(arm.position)
 for(let n=0;n<8;n++)part(leg,alloy,0,0,0,.14,.067,3.97).rotation.y=n*Math.PI/8
 part(leg,metal,0,0,0,.73,.62,.73,gem)
 combinePanels(leg);combinePanels(arm)
 part(hull,paint,s*.99,.77,-2.55,.29,1.88,1.24).rotation.z=-s*.37
 plate(hull,dark,s*1.5,-.48,.67,.76,.78,2.84)
 for(let n=-1;n<=1;n++)part(hull,red,s*1.5+n*.19,-.46,2.11,.118,.12,.1)
 glow(hull,s*.8,0,-3.17,1.9,0x6ebaff)
 }
 }
}
 const templates=types.map(({scale},type)=>{
 const root=group(),hull=group(root)
 hull.name='hull';hull.scale.setScalar(scale)
 if(type>=6)chassis(hull,type===7)
 else if(type===0)reaper(hull,{group,shell,part,plate,red,steel,glow,combinePanels})
 else{
 const dark=0x101422,trim=[0xbc3215,0x2a9fa7,0xe38230,0xefac4b,0x8c6941,0x9cdd33][type]
 const heavy=type===2||type===3,winged=type>=4
 const armor=heavy?0x414354:type===4?0x637278:0x52667a
 const blade=new T.ConeGeometry(.5,1,5)
 part(hull,dark,0,.48,0,2.05,2.45,1.27,gem)
 part(hull,armor,0,-.57,0,1.33,.62,1)
 part(hull,metal,0,1.86,0,.9,1.1,.99,gem)
 plate(hull,armor,0,2.07,0,1.02,.87,1.04,.74)
 part(hull,dark,0,1.88,.39,.82,.4,.34)
 part(hull,red,0,1.91,.57,.55,.087,.12)
 const eye=glow(hull,0,1.88,.67,1.8,0xff3714);eye.name='eye'
 part(hull,trim,0,.71,.55,.48,.48,.24).rotation.z=.785
 part(hull,red,0,.71,.69,.26,.26,.16).rotation.z=.785
 for(let j=0;j<4;j++)part(hull,j===2?trim:steel,0,.19-j*.157,.46,.94-j*.065,.105,.15)
 for(const side of [-1,1]){
 shell(hull,side,armor,[[.04,1.21],[.83,1.53],[1.27,1.19],[.92,.61],[.29,.39],[.04,.81]],.19,.5,.047)
 shell(hull,side,steel,[[.12,1.26],[.86,1.54],[1.21,1.22],[.81,1.09],[.24,1.02]],.65,.095,.022)
 shell(hull,side,armor,[[.04,2.49],[.34,2.36],[.51,2.12],[.15,1.99],[.04,2.04]],.26,.29,.023)
 shell(hull,side,steel,[[.42,1.93],[.49,2.04],[.37,1.54],[.14,1.44],[.08,1.75]],.27,.23,.024)
 for(let k=0;k<4;k++)part(hull,metal,side*(.36+.126*k),.75+.044*k,.715,.071,.19,.083).rotation.z=-side*.38
 for(let k=0;k<3;k++)shell(hull,side,armor,[[.28,.39-.24*k],[.91,.62-.24*k],[.73,.28-.24*k],[.33,.12-.24*k]],.14,.37,.023)
 for(let k=0;k<3;k++){
 part(hull,steel,side*(.34+k*.12),1.23+k*.04,.824,.091,.126,.078).rotation.z=-side*.42
 part(hull,k===0?red:metal,side*(.14+k*.095),1.77,.654,.054,.128,.097).rotation.z=-side*.36
 }
 part(hull,trim,side*.72,.92,.724,.65,.12,.09).rotation.z=side*.33
 part(hull,metal,side*.88,.71,-.51,.68,1.85,.83).rotation.z=-side*.26
 glow(hull,side*.69,-.16,-.62,1.43,0xff5016)
 if(heavy||type===5)part(hull,trim,side*.42,2.35,-.05,.33,1.03,.46,blade).rotation.z=-side*.46
 if(winged||type===1){
 for(let i=0;i<(type===5?2:1);i++){
 const length=type===4?4.9:type===1?2.8:3.12
 const angle=(i?2.17:type===1?.43:1.02)*-side
 const pin=group(hull);pin.position.set(side*.79,.88,-.67);pin.rotation.z=angle
 pin.name='vane'
 pin.userData={angle,side}
 const bladeRoot=type===4?group(pin):pin
 if(type===4)bladeRoot.name='blade'
 const vane=(c,points,z,d,bone=bladeRoot)=>shell(bone,side,c,points.map(([x,y])=>[x,y*length]),z,d,.016)
 vane(dark,[[-.42,0],[-.37,.56],[.14,1],[.32,.32],[.56,.15]],-.17,.33)
 vane(armor,[[-.48,.04],[-.42,.58],[.14,1.01],[-.085,.41],[-.04,.19]],.158,.11)
 vane(steel,[[.09,.17],[.14,.87],[.46,.43],[.6,.23]],.14,.075)
 vane(trim,[[.1,.22],[.15,.78],[.246,.53],[.215,.25]],.218,.031)
 vane(red,[[-.206,.33],[.057,.87],[-.125,.41]],.273,.021)
 part(pin,steel,0,.29,.22,.81,.81,.85,ring)
 for(let k=0;k<5;k++)part(pin,steel,-side*.25,.56+.139*k,.301,.277,.056,.073,new T.BoxGeometry()).rotation.z=-side*.43
 if(type===4){
 vane(armor,[[.282,.17],[.746,.231],[1.051,.751],[.608,.573]],-.141,.241,pin)
 vane(steel,[[.538,.277],[.714,.3],[.966,.693],[.77,.537]],.098,.051,pin)
 vane(trim,[[.766,.426],[.99,.682],[.813,.566]],.162,.027,pin)
 for(let k=0;k<6;k++)part(pin,0x93a4b6,side*.531,1.186+.143*k,.184,.216,.052,.061,new T.BoxGeometry()).rotation.z=-side*.51
 }
 if(type===4){
 combinePanels(bladeRoot)
 mantaWing(pin,side,{group,part,shell,glow,combinePanels,stencil})
 }
 if(!profiles[type]||i>0)combinePanels(pin)
 }
 }
 const leg=group(hull);leg.name='leg'+side;leg.position.set(.43*side,-.67,0)
 part(leg,dark,0,-.61,0,.72,1.23,.74,gem)
 part(leg,armor,side*.13,-.46,.11,.53,.82,.69).rotation.z=-side*.18
 part(leg,trim,0,-1.05,.25,.48,.44,.42)
 part(leg,steel,0,-1.54,-.18,.54,1.13,.63).rotation.x=.29
 part(leg,dark,0,-2.12,-.27,.57,.34,.92)
 part(leg,red,0,-2.28,-.36,.31,.14,.37)
 glow(leg,0,-2.39,-.41,1.33,0xff562e)
 const arm=group(hull);arm.name='wing'+side;arm.position.set(side*1.18,1.03,0)
 plate(arm,armor,side*.1,.04,0,heavy?1.31:1,heavy?1.26:.98,1.05,.84).rotation.z=-side*.29
 shell(arm,side,armor,[[-.31,.29],[.26,heavy?.87:.61],[.64,.27],[.81,-.32],[.38,-.51],[-.21,-.24]],.19,.26,.055)
 part(arm,metal,side*.22,-.081,.47,.51,.51,.23,ring)
 part(arm,steel,side*.22,-.081,.478,.32,.32,.09,gem)
 for(let k=0;k<3;k++)part(arm,metal,side*.19,-1.15-k*.21,.629,.52,.081,.094).rotation.x=-.29
 part(arm,trim,side*.24,.29,.07,.87,.18,1.11).rotation.z=-side*.32
 part(arm,dark,0,-.78,0,.6,1.2,.59,gem)
 part(arm,steel,0,-1.41,.22,heavy?1:.64,1.19,.78).rotation.x=-.34
 part(arm,trim,0,-1.48,.655,.23,.77,.12).rotation.x=-.34
 part(arm,dark,0,-2.02,.53,.63,.54,.56)
 if(type===5)part(arm,trim,side*.23,-2,.23,.38,1.67,.32,blade).rotation.x=2.81
 if(heavy||type===1){
 part(arm,dark,side*.31,-1.72,.05,.6,1.85,.77)
 part(arm,red,side*.31,-2.65,.05,.43,.19,.5)
 }
 if(type===4){
 const box=new T.BoxGeometry(),silver=0x92a7ba,night=0x13192b
 const skin=(bone,c,profile)=>part(bone,c,0,0,0,1,1,1,fairing(profile,.62))
 const cut=(bone,c,path,z,d=.06)=>shell(bone,side,c,path,z,d,.011)
 skin(hull,armor,[[-.54,.36,1.43,.1,side*.64],[.06,.69,1.64,.14,side*.68],[.59,.6,1.52,.47,side*.652],[.811,.382,1.3,.694,side*.587],[.936,.226,1.19,.861,side*.541]])
 cut(hull,silver,[[.171,1.245],[.864,1.566],[1.29,1.286],[.989,1.277],[.372,1.042]],.858)
 cut(hull,night,[[.252,1.037],[.828,1.238],[.811,.991],[.399,.788]],.935)
 for(let j=0;j<6;j++)part(hull,j===1?trim:silver,side*(.38+.07*j),.955+.026*j,.993,.036,.166,.049,box).rotation.z=-side*.28
 cut(hull,armor,[[.022,2.518],[.534,2.266],[.757,2.368],[.416,1.986],[.139,2.057]],.483,.121)
 cut(hull,silver,[[.038,2.433],[.348,2.284],[.455,2.117],[.21,2.197]],.614)
 cut(hull,trim,[[.476,2.144],[.826,2.68],[.616,2.127],[.446,1.937]],.223,.12)
 cut(hull,night,[[.122,1.841],[.535,1.961],[.459,1.575],[.237,1.435]],.54)
 for(let j=0;j<3;j++)part(hull,silver,side*.323,1.751-j*.066,.626,.216,.032,.066,box).rotation.z=side*.31
 cut(hull,steel,[[.048,.025],[.743,.283],[.732,-.365],[.412,-.737],[.077,-.467]],.414,.151)
 for(let j=0;j<4;j++)part(hull,j===0?trim:night,side*.348,-.078-j*.097,.592,.421,.058,.044,box).rotation.z=side*.379
 bearing(part,arm,.223*side,-.074,.603,.292,.292,trim)
 cut(arm,silver,[[-.186,.352],[.216,.566],[.677,.283],[.773,-.012],[.493,.154]],.456)
 skin(arm,night,[[-.213,.164,-.767,-1.377],[.083,.386,-.76,-1.973],[.621,.412,-1.142,-2.017],[.799,.25,-1.424,-1.993]])
 cut(arm,armor,[[-.31,-1.196],[.131,-1.017],[.427,-1.326],[.27,-1.916],[.028,-1.792]],.784,.094)
 cut(arm,silver,[[.016,-1.174],[.276,-1.324],[.144,-1.712],[-.173,-1.278]],.888)
 bearing(part,arm,.061*side,-1.415,.963,.168,.168,trim)
 for(let j=0;j<3;j++)part(arm,j===0?trim:steel,side*(j*.169-.173),-2.04,.831,.129,.373,.148,box).rotation.x=.25
 cut(leg,armor,[[-.272,-.104],[.134,-.147],[.404,-.633],[.189,-1.079],[-.112,-.951]],.475,.139)
 bearing(part,leg,0,-.827,.638,.194,.194,trim)
 }
 combinePanels(leg)
 if(!profiles[type])combinePanels(arm)
 }
 if(type===4){
 bearing(part,hull,0,1.897,.704,.258,.258,red)
 part(hull,0x141c23,0,.711,.884,.51,.67,.127)
 for(let i=0;i<7;i++)part(hull,i===0?trim:steel,0,.506+.076*i,.958,.416,.03,.112,new T.BoxGeometry()).rotation.x=.27
 for(const side of [-1,1]){
 const cable=new T.CatmullRomCurve3([new V(.184*side,1.574,.56),new V(.259*side,1.29,.886),new V(.29*side,.713,.91),new V(.21*side,.289,.625)])
 part(hull,0x162022,0,0,0,1,1,1,new T.TubeGeometry(cable,16,.046,8,false))
 for(let j=0;j<4;j++)part(hull,steel,.293*side,.618+.086*j,.91,.138,.041,.111,new T.CylinderGeometry(.5,.5,1,10))
 }
 part(hull,0x442120,0,1.898,.811,.294,.294,.109,gem)
 part(hull,red,0,1.898,.851,.106,.106,.047,gem)
 part(hull,0xd99984,-.042,1.954,.853,.058,.033,.015,gem)
 }
 if(type===3){
 const rotor=group(hull);rotor.name='rotor'
 part(rotor,dark,0,0,-1.02,7,7,1.8,ring)
 part(rotor,red,0,0,-.91,6.08,6.08,.24,new T.TorusGeometry(.44,.009,6,64))
 for(let j=0;j<12;j++){
 const a=j*Math.PI/6
 part(rotor,armor,3.17*Math.cos(a),3.17*Math.sin(a),-1,1.13,.55,.59).rotation.z=a
 const pod=part(rotor,steel,3.66*Math.cos(a),3.66*Math.sin(a),-.85,1.24,.63,1.31)
 pod.rotation.z=a
 for(const [dia,depth,c] of [[.69,-.18,dark],[.53,-.12,trim],[.35,-.085,red]]){
 part(rotor,c,3.78*Math.cos(a),3.78*Math.sin(a),depth,dia,dia,.32,ring)
 }
 for(let k=-1;k<=1;k++)part(rotor,metal,3.13*Math.cos(a)-k*.14*Math.sin(a),3.13*Math.sin(a)+k*.14*Math.cos(a),-.13,.43,.071,.12).rotation.z=a
 }
 combinePanels(rotor)
 }
 }
 if(type===4||profiles[type]){
 const colors=[0xff6220,0x36deff,0,0xffb126,0xff5522,0xc4ff47]
 for(const side of [-1,1]){
 const pod=group(hull)
 pod.name='exhaust';pod.position.set(side*.72,.48,-.91)
 bearing(part,pod,0,0,0,.39,.27,steel)
 pod.rotation.y=Math.PI
 combinePanels(pod)
 const jet=glow(pod,0,0,.27,1.4,colors[type]);jet.name='plume'
 }
 }
 flightRig(hull,type,{group,part,shell,glow,combinePanels})
 combinePanels(hull)
 prepareFleetDetail(hull)
 scene.remove(root);warmModels.push(root)
 return root
 })
 return (wave,formation=routes)=>{
 const slots=types.map(()=>0)
 return formation.map(([type,x,y,z,length,id])=>{
 const g=templates[type].clone(),base=types[type]
 const level=Math.min(12,wave-1)
 const spec={...base,pace:base.pace+level*.95,damage:base.damage+Math.floor(level*.66),delay:base.delay*(1-level*.023)}
 scene.add(g)
 const mark=document.createElement('div')
 mark.className='contact';mark.hidden=true;document.getElementById('contacts').append(mark)
 const vanes=[]
 g.traverse(node=>{if(node.name==='vane')vanes.push(node)})
 const f={vanes,g,type,id,wave,spec,h:spec.hp,home:new V(x,y,z),length,mark,
 hull:g.getObjectByName('hull'),rotor:g.getObjectByName('rotor'),eye:g.getObjectByName('eye'),
 legs:[g.getObjectByName('leg-1'),g.getObjectByName('leg1')],
 wings:[g.getObjectByName('wing-1'),g.getObjectByName('wing1')],
 breakTime:0,slip:0,side:id%2?1:-1,wind:0,wait:.62+id%3*.34,stun:0,active:false,aim:new V(),velocity:new V(),screen:new V()}
 const pivots=type===4?vanes:f.hull.children.filter(node=>node.name==='pivot')
 if(pivots.length){
 bindRig(f,slots[type]++%2?1:-1,pivots)
 f.rig.jets=hullJets(f.hull)
 }
 bindFleetDetail(f)
 g.position.copy(route(f,0))
 return f
 })
 }
}
function route(f,t){
 const p=f.home.clone(),phase=t*.24+f.id*1.75
 p.z+=Math.sin(phase)*f.length
 p.y+=Math.sin(phase*1.46)*3
 return p
}
function hullJets(hull){
 return hull.children.filter(node=>node.name==='exhaust').map(pod=>pod.getObjectByName('plume'))
}
export function flyEnemy(f,dt,time,pos,blocked,shoot,pursuit=56){
 const p=f.g.position,dist=p.distanceTo(pos),spec=f.spec
 const clear=blocked(p,pos)===1
 f.active=f.patrol?f.patrol.fighting&&dist<171:dist<(f.stealth?98:148)
 const chasing=f.active&&clear
 const direction=pos.clone().sub(p).normalize()
 const side=new V(direction.z,0,-direction.x).normalize()
 f.stun=Math.max(0,f.stun-dt)
 f.breakTime-=dt;f.slip-=dt
 const phase=time*(f.type===5?1.92:1.13)+f.id*1.74
 const fast=f.type===4||f.type===5
 const desired=direction.clone().multiplyScalar(dist>110?Math.min(56,53+f.wave*3):spec.pace)
 if(chasing){
 const distanceGoal=f.enraged?40:spec.range
 const closing=T.MathUtils.clamp((dist-distanceGoal)*1.95,-spec.pace*.72,spec.pace)
 desired.copy(direction).multiplyScalar(closing)
 // Crossing passes, circling escorts, and brief retreats between attacks.
 if(f.type===4&&f.rig){
 steerManta(f,phase,dist,desired,direction,side)
 }else if(f.rig){
 steerRig(f,desired,side,direction,phase,dist)
 }else{
 desired.addScaledVector(side,f.side*(f.type===2?7:13)+Math.sin(phase)*6)
 desired.y+=Math.cos(phase)*(f.type===1?11:5)
 }
 if(f.type!==4&&f.wind>0)desired.multiplyScalar(.78)
 if(f.type!==4&&f.breakTime>0){
 desired.addScaledVector(side,f.side*(fast?45:30))
 desired.y+=f.side*21
 }
 if(f.rig&&f.type!==4&&f.rig.stage)desired.multiplyScalar(f.rig.stage===2?.55:.84)
 // Ease out of close passes, leaving room to catch them with turbo.
 const retreat=1-T.MathUtils.smoothstep(dist,10,26)
 desired.addScaledVector(direction,-retreat*14)
 }else if(!clear){
 desired.y=pos.y>p.y||p.y<178?31:4
 }
 if(f.courier&&f.path){
 desired.copy(f.path).sub(p).multiplyScalar(3).clampLength(0,44)
 }
 if(f.sentry){
 desired.set(0,0,T.MathUtils.clamp(pos.z-p.z,-7,7))
 if(Math.abs(pos.z-p.z)<10)desired.z=0
 }
 if(f.type===6&&chasing){
 desired.addScaledVector(side,17*Math.cos(phase*.47))
 desired.y+=(pos.y+13-p.y)*.42
 }
 if(f.type===7){
 desired.copy(direction).multiplyScalar(T.MathUtils.clamp((dist-6)*2,-4,15))
 desired.y=0
 if(f.wind>0)desired.set(0,0,0)
 if(f.pounce>0){
 f.pounce-=dt
 desired.copy(f.aim).sub(p).multiplyScalar(11).clampLength(0,46);desired.y=0
 if(dist<4.6&&clear){f.pounce=0;f.contact=true}
 }
 }
 if(f.practice){
 desired.copy(f.home).sub(p)
 desired.x+=4*Math.sin(time*.81);desired.y+=1.3*Math.sin(time*1.6)
 desired.multiplyScalar(2).clampLength(0,21)
 f.wait=2
 }
 if(f.patrol&&!f.patrol.fighting){
 desired.copy(f.station).sub(p).multiplyScalar(2).clampLength(0,32)
 if(p.y<145&&blocked(p,f.station,1)<1)desired.set(0,32,0)
 }
 if(f.raid){
 desired.copy(f.raid).sub(p).multiplyScalar(2).clampLength(0,39)
 if(blocked(p,f.raid,1)<1){
 if(p.y<161)desired.set(0,32,0)
 else desired.set(f.raid.x-p.x,0,f.raid.z-p.z).clampLength(0,40)
 }
 }
 if(f.order&&f.breakTime<=0&&!f.locking&&!(f.rig?.pass>0)){
 const blend=f.role==='COVER'?.86:f.type===4?.72:.64
 desired.lerp(f.order,blend)
 if(f.rig?.stage)desired.multiplyScalar(f.rig.stage===2?.64:.89)
 }
 // Limit pursuit along the line to the pilot, preserving lateral dodges.
 const approach=desired.dot(direction)
 if(approach>pursuit)desired.addScaledVector(direction,pursuit-approach)
 if(f.stun<=0)f.velocity.lerp(desired,1-Math.exp(-dt*(fast?7:5)))
 const next=p.clone().addScaledVector(f.velocity,dt)
 if(blocked(p,next,1.6)===1)p.copy(next)
 else{
 const vertical=p.clone();vertical.y=next.y
 if(blocked(p,vertical,1)===1&&next.y>p.y)p.y=next.y
 else p.y+=dt*18
 f.velocity.set(0,16,0);f.side*=-1
 }
 p.y=f.sentry?f.home.y:T.MathUtils.clamp(p.y,6,215)
 let heading=chasing?pos:p.clone().add(f.velocity)
 if(f.sentry)heading=heading.clone().setY(p.y)
 const facing=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(heading,p,new V(0,1,0)))
 f.g.quaternion.slerp(facing,1-Math.exp(-dt*6))
 f.hull.rotation.z=Math.sin(time*1.8+f.id)*.11+f.stun*1.45+f.velocity.dot(side)*.014
 f.hull.rotation.x=f.stun*1.17
 const charge=f.locking ? .58+.42*T.MathUtils.smoothstep(3-f.locking.t,0,1) : Math.max(0,f.wind>0?1-f.wind/spec.delay:0)
 // Let the arms return over several frames while warning lights shut off instantly.
 f.poseCharge=charge>0?charge:T.MathUtils.damp(f.poseCharge||0,0,11,dt)
 const power=f.poseCharge
 if(f.type!==4)for(const vane of f.vanes??[]){
 const {angle,side}=vane.userData
 vane.rotation.z=angle+side*(.09*Math.sin(phase*2)+power*.42)
 vane.rotation.x=-.13-.011*Math.min(40,f.velocity.length())+.42*power
 }
 f.eye.scale.setScalar(1.35+charge*2.55)
 if(f.crest){
 const unfold=f.enraged?1.16:1
 f.crest.scale.x+=(unfold+power*.19-f.crest.scale.x)*(1-Math.exp(-7*dt))
 f.crest.rotation.z=f.commander===4?time*.9:Math.sin(phase)*.06
 f.crest.rotation.x=.14*Math.sin(phase*1.25)-power*.19
 }
 if(f.rotor){
 f.rotor.rotation.z+=dt*(f.enraged?2.8:.54)*(1+power*2)
 f.rotor.scale.setScalar(T.MathUtils.damp(f.rotor.scale.x,(f.enraged?1.17:1)+power*.06,5,dt))
 }
 f.wings.forEach((w,i)=>{
 const sign=i?1:-1
 const sweep=Math.sin(phase*2.1)*sign
 w.rotation.set(-.36+sweep*.27-power*1.47,0,sign*(.25+.19*sweep+.18*power))
 f.legs[i].rotation.set(.38+.35*sweep+Math.min(.73,f.velocity.length()*.012),0,sign*.15)
 })
 f.hull.rotation.x+=Math.min(.72,f.velocity.length()*.014)*(1-power)
 if(f.recoil>0){
 f.hull.rotation.x-=f.recoil
 f.hull.rotation.z+=f.side*f.recoil*.55
 f.recoil=Math.max(0,f.recoil-dt*1.12)
 }
 if(f.type===4&&f.rig)animateManta(f,dt,phase,power)
 else if(f.rig)animateRig(f,dt,phase,power)
 if(f.rig){
 const thrust=.65+Math.min(1.75,f.velocity.length()*.04)+.12*Math.sin(phase*25)
 for(let i=0;i<2;i++){
 const jet=f.rig.jets[i],wing=f.rig.wings[i]
 const size=thrust*(wing.stage===2?.32:1)
 jet.scale.set(size,size*1.3,1)
 jet.parent.rotation.x=.25+Math.min(.74,Math.abs(f.velocity.y)*.019)
 }
 }
 f.hull.position.y=.19*Math.sin(phase*2)
 if(f.sentry){
 f.hull.rotation.x=0;f.hull.rotation.z*=.2
 f.legs.forEach((leg,i)=>leg.rotation.x=Math.sin(time*8+i*Math.PI)*Math.min(.57,Math.abs(f.velocity.z)*.08))
 }
 if(f.type===6){
 f.legs.forEach((rotor,i)=>rotor.rotation.set(0,time*28*(i?1:-1),0))
 f.wings.forEach(w=>w.rotation.set(0,0,0))
 f.hull.rotation.x*=.4
 }
 if(f.type===7){
 const gait=Math.min(1,f.velocity.length()*.13)
 f.hull.position.y=-power*.54+Math.sin(time*20)*.11*gait+(f.pounce>0?.64:0)
 for(let i=0;i<2;i++){
 const angle=(i?1:-1)*(.53*gait*Math.sin(time*10)+power*.41)
 f.legs[i].rotation.set(angle,0,0);f.wings[i].rotation.set(-angle,0,0)
 }
 }
 f.wait-=dt
 f.ready=!f.locking&&!f.raid&&chasing&&dist<(f.type===7?15:110)&&f.stun<=0&&f.wait<=0
 if(!chasing||f.stun>0){
 f.wind=0
 if(f.rig)for(const wing of f.rig.wings)wing.signal.visible=false
 return
 }
 if(f.wind>0){
 f.wind-=dt
 if(f.wind<=0){
 if(f.rig)for(const wing of f.rig.wings)wing.signal.visible=false
 if(f.type===7){f.pounce=.49;f.aim.copy(pos)}else shoot(f)
 f.wait=f.enraged?1.2:2.4
 }
 }
}

// Only one enemy can telegraph an attack. Rotate through nearby fighters
// and leave recovery time even when the entire wave is in range.
export function attackDirector(){
 let next=0,last=null,sequence=0
 return {
 reset(){next=0;last=null;sequence=0},
 fired(time,wave,attacker,swarm=false){
 const pace=Math.min(1,(wave-1)/9)
 const variation=[.45,1.05,.08,.74][sequence++%4]
 next=time+(swarm?.25:3.25+.65*(1-pace)+variation+(attacker.enraged?-.32:0))
 last=attacker
 },
 rest(until){next=Math.max(next,until)},
 choose(time,foes,pos){
 if(time<next||foes.some(f=>f.wind>0))return null
 let chosen=null,best=-Infinity
 for(const f of foes){
 if(!f.ready||f.disabled>0||f.h<=0)continue
 const score=(f.priority||0)+Math.min(5,-f.wait)+(f.type===3?2:0)-(f===last?5:0)-f.g.position.distanceTo(pos)*.007
 if(score>best){best=score;chosen=f}
 }
 if(chosen)chosen.wind=chosen.spec.delay
 return chosen
 }
 }
}
