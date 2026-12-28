import {kestrel} from './kestrel.js'
import {hudText,hudHidden} from './hudValues.js'
import {forms,rushRange,rushRecovery} from './forms.js'
import {threatPulse} from './threatPulse.js'
import {airLoads,wingRig} from './flightRig.js'
import {streak} from './streak.js'
import {bearing,fairing,stencil} from './plating.js'
import * as T from 'three'
import {firstContact} from './comets.js'

const V=T.Vector3
const $=id=>document.getElementById(id)
// The same swept wings and twin engine housings fold onto the robot's back.
function airframe({cue,hero,body,helmet,arms,emitters,legs:thighs,knees,ports,jets,boots,panelFinish,gripLoad,shell,group,part,glow,combinePanels}){
 const root=group(hero),keel=group(root),wings=[],engines=[]
 root.scale.setScalar(.72)
 const rigs=[],sample=airLoads()
 const mechanisms=[],box=new T.BoxGeometry(),slate=0x485763
 const guards=[]
 const chassis=kestrel({root,body,helmet,arms,legs:thighs,knees,emitters,ports,jets,boots,guards,wings,engines,mechanisms,rigs,keel,panelFinish,group,part,combinePanels})
 const pearl=0xa2adb1,ink=0x22303c,trim=0xcf5725,ice=0xb9f6ff
 function panel(parent,points,y,depth,color){
 const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,z)))
 const geo=new T.ExtrudeGeometry(shape,{depth,bevelThickness:.022,bevelSize:.022,bevelSegments:1})
 geo.rotateX(Math.PI/2)
 part(parent,color,0,y,0,1,1,1,geo)
 }
 const alloy=0x8293a4,carbon=0x0b121c
 function skin(parent,color,profile,power){
 const sections=parent===keel||parent.userData.cowl?chassis.section(parent,profile):[[parent,profile]]
 let mesh
 for(const [socket,rows] of sections)mesh=part(socket,color,0,0,0,1,1,1,fairing(rows,power))
 return mesh
 }
 skin(keel,ink,[[-3.95,.012,-.084,-.103],[-3.28,.209,.056,-.214],[-2.31,.44,.24,-.31],[-1.12,.65,.37,-.38],[.55,.793,.31,-.32],[1.41,.55,.195,-.26],[1.97,.125,.046,-.113]],.84)
 skin(keel,pearl,[[-3.37,.193,.046,-.167],[-2.68,.375,.206,-.203],[-1.8,.562,.268,-.243],[-.57,.765,.29,-.234],[.56,.85,.22,-.205],[1.36,.53,.16,-.16]],.54)
 skin(keel,carbon,[[-2.75,.056,.234,.16],[-2.02,.36,.398,.175],[-1.13,.466,.456,.194],[-.12,.405,.417,.19],[1.67,.22,.19,-.09],[2.18,.023,-.009,-.079]])
 const glass=skin(keel,0x164960,[[-2.57,.042,.266,.184],[-2.08,.246,.443,.194],[-1.56,.356,.637,.212],[-1.12,.384,.711,.238],[-.74,.372,.704,.221],[-.36,.345,.61,.18],[.15,.271,.405,.17]],1)
 // The smoked canopy covers an actual instrument well, bucket and headrest.
 const interior=group(keel)
 part(interior,carbon,0,.413,-1.173,.54,.088,1.25)
 part(interior,ink,0,.504,-.913,.39,.286,.094).rotation.x=.27
 part(interior,carbon,0,.622,-.888,.196,.111,.092)
 part(interior,slate,0,.453,-1.771,.395,.131,.169).rotation.x=-.39
 for(const side of [-1,1]){
 part(interior,slate,side*.229,.48,-1.176,.047,.114,.634)
 part(interior,0x9b673b,side*.109,.54,-.991,.041,.227,.027,box).rotation.x=.24
 for(let j=0;j<6;j++)part(interior,alloy,side*.234,.542,-1.15-j*.047,.039,.017,.019,box)
 }
 combinePanels(interior)
 glass.material=new T.MeshPhysicalMaterial({color:0x234049,transparent:true,opacity:.53,depthWrite:false,metalness:.32,roughness:.095,clearcoat:1,clearcoatRoughness:.064,envMapIntensity:1.35})
 for(const [z,w,h] of [[-1.57,.355,.645],[-.72,.377,.715],[-.344,.348,.619]]){
 const arch=part(keel,ink,0,(h+.215)/2,z,w,(h-.215)/2,.67,new T.TorusGeometry(1,.061,6,24,Math.PI))
 arch.rotation.x=.32
 }
 skin(keel,slate,[[-.34,.357,.624,.39],[-.25,.361,.62,.281],[.26,.371,.55,.213],[1.02,.27,.37,.161],[1.91,.057,.101,.02]])
 for(let i=0;i<10;i++){
 const z=.21+i*.105
 part(chassis.tail,carbon,0,.618-z*.24,z,.451-z*.132,.06,.083,box).rotation.x=.53
 }
 for(const s of [-1,1]){
 skin(keel,alloy,[[-2.31,.019,.26,.161,s*.32],[-1.34,.086,.331,.186,s*.446],[.16,.12,.386,.176,s*.492],[1.55,.034,.203,.061,s*.335]])
 skin(keel,ink,[[.76,.058,.233,-.23,s*.608],[1.29,.225,.224,-.212,s*.491],[1.78,.141,.106,-.14,s*.351]])
 for(let j=0;j<5;j++)part(chassis.tail,alloy,s*(.534-.032*j),.213-.02*j,1.29+j*.087,.269,.037,.052,box).rotation.x=.44
 part(chassis.tail,ice,s*.415,.155,1.639,.21,.032,.03,box)
 const wing=group(root),engine=group(root),cowl=group(engine)
 engine.userData.cowl=cowl
 wings.push(wing);engines.push(engine)
 const sheet=(points,y,d,c)=>panel(wing,points.map(([x,z])=>[s*x,z]),y,d,c)
 // The outer wing pivots on the spar, independently of the inboard flap.
 const tip=group(wing)
 tip.position.set(s*2.46,.062,.55)
 const outer=(points,y,d,c)=>panel(tip,points.map(([x,z])=>[s*(x-2.46),z-.55]),y-.062,d,c)
 sheet([[0,-1.94],[.97,-1.04],[2.44,.266],[2.44,1.345],[1.58,1.2],[.58,1.73],[0,1.17]],.069,.123,0xa9bbcb)
 sheet([[.69,-1.17],[2.435,.372],[2.435,.593],[.7,-.612]],.099,.032,ink)
 sheet([[.76,-.55],[2.432,.68],[2.432,1.027],[1.49,.746],[.89,.201]],.103,.049,pearl)
 sheet([[.9,.16],[2.434,1.072],[2.434,1.179],[1.38,.78]],.11,.033,trim)
 sheet([[.91,.357],[1.542,.953],[1.347,1.285],[.98,1.474]],.107,.037,slate)
 outer([[2.48,.302],[4.56,1.915],[4.458,2.062],[3.61,1.625],[2.48,1.36]],.066,.087,pearl)
 outer([[2.49,.419],[4.433,1.862],[3.419,1.415],[2.49,.969]],.093,.039,ink)
 outer([[2.49,1.115],[3.642,1.55],[2.49,1.242]],.11,.027,trim)
 outer([[3.971,1.445],[4.56,1.915],[4.458,2.064],[4.11,1.872]],.085,.113,trim)
 part(tip,ice,s*1.997,.043,1.416,.125,.039,.082,box).rotation.y=-s*.58
 for(let j=0;j<3;j++)part(tip,j===2?trim:pearl,s*(.236+j*.096),.063,.3+j*.063,.053,.011,.305,box).rotation.y=s*.49
 for(let j=0;j<6;j++){
 part(wing,j%2?ink:alloy,s*2.46,.076,.396+j*.151,.1,.1,.145,new T.CylinderGeometry(.5,.5,1,10)).rotation.x=Math.PI/2
 }
 combinePanels(tip)
 part(wing,slate,s*2.04,.019,1.26,.96,.092,.117,box).rotation.y=-s*.148
 // Telescoping shafts bridge the dorsal yoke and folding nacelles.
 const hinge=group(root),ram=group(root)
 const pivot=new V(),up=new V(0,1,0)
 const sleeve=new T.CylinderGeometry(1,1,1,12)
 part(hinge,ink,0,.144,0,.106,.288,.106,sleeve)
 for(const y of [.04,.17,.26])part(hinge,y===.17?trim:alloy,0,y,0,.112,.033,.112,sleeve)
 part(ram,alloy,0,.5,0,.056,1,.056,sleeve)
 part(ram,ink,0,1,0,.079,.068,.079,sleeve)
 combinePanels(ram);combinePanels(hinge)
 const gimbal=group(engine)
 gimbal.position.z=1.95
 const bell=group(gimbal)
 bell.position.z=-1.95
 const flap=group(wing),rotor=group(bell)
 mechanisms.push({gimbal,tip,flap,rotor,hinge,ram,pivot,up,light:glow(bell,0,0,2.41,1,0x389cff)})
 flap.scale.x=.51
 flap.position.set(s*1.64,.045,1.187)
 panel(flap,[[0,0],[s*1.65,.25],[s*1.48,.46],[s*.06,.32]],0,.063,ink)
 panel(flap,[[s*.08,.05],[s*1.5,.27],[s*1.44,.39],[s*.12,.29]],.025,.02,slate)
 for(let j=0;j<6;j++){
 const x=1.04+j*.103
 part(wing,ink,s*x,.151,.36+j*.058,.054,.017,.29,box).rotation.y=s*.32
 }
 // Faceted intake, armoured spine and a recessed rotating turbine.
 const tube=(parent,color,z,a,b,len,open=false)=>{
 const m=part(parent,color,0,0,z,1,1,1,new T.CylinderGeometry(a,b,len,16,1,open))
 m.rotation.x=Math.PI/2
 return m
 }
 tube(cowl,ink,-1.03,.43,.23,1.32)
 tube(engine,slate,.68,.39,.435,1.86)
 tube(engine,ink,1.88,.36,.41,.62)
 tube(bell,slate,2.23,.37,.35,.24,true)
 tube(bell,ice,2.21,.303,.303,.025)
 tube(rotor,ink,2.27,.073,.143,.17)
 const petals=group(bell)
 for(let j=0;j<16;j++){
 const a=j*Math.PI/8,x=Math.cos(a),y=Math.sin(a)
 part(petals,j%2?slate:0x8794a0,x*.371,y*.371,2.1,.045,.121,.44,box).rotation.set(0,-.12,a,'ZYX')
 part(rotor,ink,x*.19,y*.19,2.25,.189,.033,.053,box).rotation.set(.5,0,a+.31,'ZXY')
 }
 for(const z of [-.61,1.6,1.71])tube(z<0?cowl:engine,z<0?trim:ink,z,.446,.446,.052)
 for(const side of [-1,1]){
 const skin=part(engine,pearl,side*.255,.235,.65,.382,.18,1.79)
 skin.rotation.set(.035,0,-side*.66)
 }
 part(engine,ink,0,.412,.64,.267,.093,1.77)
 for(let j=0;j<9;j++)part(cowl,slate,0,.47,-.92+j*.109,.223,.034,.045,box).rotation.x=.38
 for(let j=0;j<5;j++){
 const y=-.12+j*.045
 part(cowl,slate,0,y,-2.026,.283,.014,.044,box).rotation.x=.33
 }
 skin(engine,carbon,[[-2.02,.18,.064,-.19],[-1.44,.41,.309,-.304],[-.81,.478,.383,-.37],[.59,.475,.37,-.375],[1.57,.387,.252,-.341]],.57)
 for(const side of [-1,1]){
 skin(engine,pearl,[[-1.93,.029,.088,-.193,side*.221],[-1.33,.13,.32,-.21,side*.349],[-.34,.151,.395,-.244,side*.361],[.98,.113,.299,-.174,side*.387],[1.44,.02,.128,-.043,side*.396]])
 for(let i=0;i<6;i++)part(cowl,ink,side*.397,.309,-1.01+i*.084,.166,.058,.047,box).rotation.z=-side*.64
 }
 const fin=group(engine)
 fin.position.set(.06*s,.35,.32)
 fin.rotation.set(0,-Math.PI/2,-s*.39,'ZXY')
 shell(fin,1,ink,[[0,0],[1.11,1.22],[1.67,1.28],[1.41,.36],[1.49,0]],-.061,.122)
 for(const side of [-1,1]){
 shell(fin,1,slate,[[.21,.11],[1.09,1.09],[1.45,1.1],[1.18,.22]],side*.071-.008,.016,.005)
 shell(fin,1,trim,[[1,1.11],[1.11,1.23],[1.68,1.29],[1.65,1.16]],side*.071-.008,.016,.005)
 }
 for(const side of [-1,1]){
 for(let j=0;j<4;j++)part(fin,j?alloy:trim,1.311-j*.013,.797-j*.049,.089*side,.098,.02,.012,box)
 }
 rigs.push(wingRig({wing,tip,engine:bell,fin,side:s,part,group,glow,panel,shell,combinePanels,ink,slate,trim,alloy,carbon,box}))
 combinePanels(fin)
 for(const side of [-1,1])stencil(fin,0,.438,1.095,.745,.088*side,0,side>0?0:Math.PI)
 combinePanels(petals);rigs[rigs.length-1].petals=petals
 combinePanels(rotor);combinePanels(flap)
 combinePanels(wing);combinePanels(engine);combinePanels(cowl);combinePanels(bell)
 stencil(wing,3,.369,s*1.511,.127,-.241,-Math.PI/2,0,-s*.678)
 }
 combinePanels(keel);combinePanels(chassis.tail);combinePanels(chassis.radome)
 // Segmented plating moves with the original leg and shoulder joints.
 const armor=[]
 function mount(bone){
 const g=group(bone);armor.push(g);return g
 }

 const helm=mount(helmet),chest=mount(body)
 skin(helm,carbon,[[-.416,.065,.38,.19],[-.346,.243,.473,.129],[-.146,.296,.519,.064],[.126,.253,.513,.091],[.256,.126,.379,.196]])
 skin(helm,pearl,[[-.482,.027,.432,.39],[-.353,.176,.536,.413],[-.193,.237,.58,.42],[.118,.211,.548,.388],[.273,.139,.358,.27]],.75)
 skin(helm,ink,[[-.517,.014,.441,.392],[-.319,.053,.567,.454],[-.089,.067,.602,.548],[.171,.044,.526,.43]])
 // Recessed instrument cluster behind a curved, coated face shield.
 const optics=group(helm)
 optics.position.set(0,.32,-.41)
 const lens=new T.SphereGeometry(1,16,10)
 const recess=new T.CylinderGeometry(1,1,1,16)
 for(const [x,y,r] of [[-.099,.006,.066],[.053,.023,.031],[.131,.022,.025],[.091,-.037,.018]]){
 for(const [scale,z,c] of [[1,.004,slate],[.83,-.012,carbon],[.69,-.019,0x8b7756],[.63,-.021,ink]]){
 part(optics,c,x,y,z,r*scale,.016,r*scale,recess).rotation.x=Math.PI/2
 }
 part(optics,0x1e7181,x,y,-.029,r*.52,r*.52,.024,lens)
 part(optics,ice,x-r*.14,y+r*.12,-.05,r*.23,r*.23,.006,lens)
 }
 combinePanels(optics)
 const visor=skin(helm,ink,[[-.503,.087,.39,.239],[-.474,.193,.396,.249],[-.396,.249,.402,.236],[-.266,.242,.41,.218]],.44)
 visor.material=new T.MeshPhysicalMaterial({color:0x103344,transparent:true,opacity:.42,depthWrite:false,metalness:.35,roughness:.11,clearcoat:1,clearcoatRoughness:.073})
 skin(helm,ink,[[-.498,.116,.421,.391],[-.454,.222,.436,.385],[-.276,.265,.47,.378]],.36)
 skin(helm,slate,[[-.524,.044,.22,.134],[-.497,.127,.254,.082],[-.418,.163,.243,.068]],.49)
 skin(helm,ink,[[-.535,.041,.196,.142],[-.516,.101,.219,.119],[-.482,.134,.217,.115]],.43)
 skin(helm,slate,[[-.49,.043,.271,.105],[-.421,.106,.303,.061],[-.287,.153,.21,.083]])
 for(let i=0;i<2;i++){
 const s=i?1:-1
 const cut=(bone,c,path,z,d=.041,b=.006)=>shell(bone,s,c,path,z,d,b)
 cut(helm,pearl,[[.232,.356],[.298,.294],[.185,.095],[.091,.075],[.166,.218]],-.409,.294)
 cut(helm,slate,[[.215,.331],[.251,.29],[.16,.143],[.133,.163]],-.423)
 for(let j=0;j<3;j++)part(helm,slate,s*.061,.188-j*.021,-.533,.064,.007,.012,box).rotation.z=s*.18
 cut(helm,carbon,[[.133,.237],[.22,.307],[.208,.206],[.156,.152]],-.441,.063)
 for(let j=0;j<3;j++)part(helm,alloy,s*(.165+.012*j),.218+j*.022,-.454,.048,.011,.023,box).rotation.z=s*.37
 part(helm,alloy,s*.275,.318,-.008,.214,.107,.214,new T.CylinderGeometry(.5,.5,1,16)).rotation.z=Math.PI/2
 part(helm,ink,s*.324,.318,-.008,.151,.031,.151,new T.CylinderGeometry(.5,.5,1,16)).rotation.z=Math.PI/2
 const pauldron=mount(arms[i]),guard=mount(arms[i])
 guards.push(guard)
 // Flexible looms follow the corresponding joint in local space.
 const loom=(bone,c,r,points)=>{
 const curve=new T.CatmullRomCurve3(points.map(([x,y,z])=>new V(s*x,y,z)))
 part(bone,c,0,0,0,1,1,1,new T.TubeGeometry(curve,12,r,6,false))
 }
 loom(helm,carbon,.026,[[.165,.156,-.287],[.212,.094,-.202],[.264,.134,-.064],[.278,.244,-.022]])
 loom(helm,0x917653,.012,[[.147,.148,-.308],[.219,.067,-.177],[.283,.113,.014],[.274,.247,.021]])
 part(helm,slate,s*.26,.332,.098,.072,.26,.097,box).rotation.x=.14
 part(helm,carbon,s*.26,.493,.121,.025,i?.31:.179,.033,box).rotation.x=.14
 for(let j=0;j<3;j++){
 loom(chest,j===1?0x935232:carbon,.019,[[.313,.47,-.205],[.396,.564,-.174+j*.046],[.375,.623,-.072+j*.051],[.225,.63,.072+j*.037],[.151,.59,.084]])
 loom(pauldron,j===2?0x856444:carbon,.015,[[.165,-.161,-.102],[.194+j*.019,-.262,-.086],[.173+j*.017,-.413,.012],[.094,-.54,.025]])
 }
 for(let j=0;j<2;j++)loom(chest,j?carbon:alloy,.016,[[.221,.032,-.32],[.318,-.049,-.224-j*.04],[.266,-.284,-.209-j*.036],[.184,-.422,-.272]])

 skin(pauldron,carbon,[[-.32,.126,.159,-.116,s*.09],[-.207,.273,.229,-.223,s*.054],[.133,.312,.233,-.199,s*.092],[.324,.172,.091,-.142,s*.101]])
 skin(guard,pearl,[[-.343,.107,.156,.057,s*.087],[-.269,.273,.251,-.024,s*.11],[-.121,.34,.326,.016,s*.152],[.171,.327,.311,-.097,s*.157],[.331,.201,.206,-.041,s*.141]],.49)
 cut(guard,slate,[[.099,.26],[.316,.19],[.481,-.072],[.429,-.133],[.199,.008]],-.275,.564)
 cut(guard,ink,[[-.12,.173],[.091,.217],[.324,.113],[.268,.019],[-.113,.044]],-.359,.081)
 for(let j=0;j<5;j++)part(guard,alloy,s*(.005+.048*j),.136-.01*j,-.373,.022,.087,.021,box).rotation.z=-s*.29
 cut(guard,trim,[[.296,.135],[.409,.028],[.427,-.071],[.368,-.044]],-.334,.646)
 cut(pauldron,ink,[[-.104,.06],[.157,.037],[.247,-.082],[.079,-.222],[-.093,-.145]],-.351,.153)
 for(let j=0;j<4;j++)part(pauldron,j===3?trim:slate,s*.035,-.026-j*.038,-.365,.164,.023,.037,box).rotation.z=-s*.17
 const shoulder=mount(emitters[i].launcher)
 bearing(part,shoulder,0,0,-.249,.079,-.079,alloy)
 for(let j=0;j<3;j++)part(shoulder,carbon,0,.076,-.19+.042*j,.13,.017,.023,box)
 // Independent forearm and upper arm plates leave the elbow pivot free.
 cut(pauldron,slate,[[.071,-.147],[.179,-.216],[.154,-.421],[.082,-.494],[.012,-.414]],-.153,.251)
 for(const x of [-.063,.012]){
 part(pauldron,alloy,x,-.34,-.14,.023,.306,.023,new T.CylinderGeometry(1,1,1,8))
 part(pauldron,carbon,x,-.267,-.143,.036,.158,.036,new T.CylinderGeometry(1,1,1,8))
 }
 for(let j=0;j<3;j++)part(pauldron,j===1?slate:carbon,0,-.463-j*.031,0,.153,.026,.16,new T.CylinderGeometry(1,1,1,12))
 const fore=mount(emitters[i].elbow)
 bearing(part,fore,0,-.016,-.149,.095,-.095,alloy)
 skin(fore,slate,[[-.193,.065,-.076,-.404],[-.138,.166,-.041,-.505],[.075,.186,-.061,-.5],[.189,.088,-.157,-.476]])
 cut(fore,pearl,[[.004,-.093],[.175,-.038],[.218,-.209],[.122,-.48],[.026,-.429]],-.212,.288)
 cut(fore,ink,[[.041,-.13],[.136,-.099],[.153,-.192],[.079,-.383]],-.224)
 for(let j=0;j<3;j++)part(fore,j===0?trim:slate,s*.096,-.162-.042*j,-.236,.08,.019,.021,box)
 for(let j=0;j<3;j++)part(fore,j===1?alloy:ink,0,-.483-j*.034,0,.141,.027,.148,new T.CylinderGeometry(1,1,1,12))
 const thigh=mount(thighs[i]),shin=mount(knees[i])
 skin(thigh,ink,[[-.223,.069,-.123,-.388],[-.136,.186,-.046,-.51],[.056,.211,-.058,-.576],[.206,.131,-.123,-.389]])
 cut(thigh,carbon,[[-.176,-.063],[.068,-.028],[.134,-.167],[-.051,-.213]],-.258,.074)
 for(let j=0;j<3;j++)part(thigh,j===2?trim:alloy,s*(.004+j*.032),-.134,-.269,.016,.091,.017,box).rotation.z=s*.41
 cut(thigh,slate,[[-.123,-.124],[.056,-.067],[.152,-.249],[.073,-.479],[-.083,-.414]],-.239,.104)
 cut(thigh,alloy,[[.123,-.128],[.202,-.197],[.179,-.454],[.091,-.512]],-.166,.292)
 for(let j=0;j<3;j++)part(thigh,carbon,s*.017,-.329-j*.042,-.25,.134,.024,.018,box).rotation.z=-s*.183
 skin(shin,slate,[[-.259,.071,-.152,-.573],[-.163,.187,-.018,-.719],[.033,.231,.035,-.669],[.201,.188,-.101,-.624],[.287,.125,-.234,-.51]])
 cut(shin,ink,[[-.115,.024],[.149,-.037],[.116,-.382],[.016,-.707],[-.091,-.631]],-.281,.123)
 cut(shin,pearl,[[.056,-.142],[.203,-.065],[.226,-.321],[.058,-.641]],-.249,.22)
 cut(shin,alloy,[[-.117,.066],[.074,.102],[.135,-.042],[.057,-.212],[-.104,-.168]],-.32,.147)
 bearing(part,shin,0,-.045,-.322,.103,-.103,trim)
 for(let j=0;j<3;j++)part(shin,j===0?trim:slate,0,-.318-j*.047,-.293,.11,.024,.018,box)
 for(let j=0;j<5;j++)part(shin,j?carbon:ice,0,-.25-j*.064,.29,.221,.036,.037,box).rotation.x=.33
 for(const x of [-.076,.076]){
 part(shin,alloy,x,-.153,.18,.027,.434,.027,new T.CylinderGeometry(1,1,1,8))
 part(shin,carbon,x,-.289,.18,.041,.256,.041,new T.CylinderGeometry(1,1,1,8))
 }
 skin(chest,ink,[[-.425,.082,.342,.111,s*.141],[-.331,.201,.534,.019,s*.217],[-.21,.266,.597,-.095,s*.231],[.08,.184,.431,.062,s*.229]])
 skin(chest,pearl,[[-.466,.028,.349,.29,s*.135],[-.408,.114,.46,.236,s*.207],[-.298,.213,.591,.241,s*.284],[-.186,.159,.618,.343,s*.304]])
 cut(chest,slate,[[.077,.284],[.426,.431],[.346,.164],[.124,.054]],-.419,.189)
 cut(chest,carbon,[[.128,.242],[.377,.343],[.321,.211],[.155,.133]],-.437)
 for(let j=0;j<5;j++)part(chest,j===0?ice:alloy,s*(.158+j*.039),.201+j*.017,-.451,.016,.079,.031,box).rotation.z=s*.2
 for(let j=0;j<4;j++){
 const y=-.128*j
 cut(chest,j===3?ink:slate,[[.014,.036+y],[.303,.152+y],[.253,.005+y],[.037,-.092+y]],-.334+j*.014,.149)
 part(chest,carbon,s*.132,y+.017,-.349+j*.014,.201,.017,.018,box).rotation.z=s*.362
 }
 cut(chest,slate,[[.098,-.371],[.311,-.34],[.408,-.563],[.265,-.696],[.139,-.608]],-.289,.34)
 }
 skin(chest,carbon,[[-.501,.062,.391,.082],[-.452,.12,.533,.071],[-.31,.126,.555,.143]],.48)
 for(let j=0;j<7;j++)part(chest,j===0?trim:slate,0,.169+j*.027,-.504,.108,.011,.045,box).rotation.x=.34
 for(const s of [-1,1])part(chest,alloy,s*.069,.273,-.494,.014,.229,.034,box)

 for(const g of armor)combinePanels(g)
 for(let i=0;i<2;i++)chassis.side(i,rigs[i].fin,engines[i].userData.cowl)
 stencil(chest,1,.126,0,.115,-.507,0,Math.PI)
 let form=0,armed=false
 function pose(dt,mode,pitch,bank,roll,speed=0,throttle=speed,stick=0,boost=0){
 const loads=sample(dt,speed,throttle,stick,bank,-Math.sin(roll*.5))
 loads.boost=boost;loads.delta=dt
 // Advance through adjacent detents even on a direct Jet to Robot command.
 const before=form
 form+=T.MathUtils.clamp(mode-form,-dt*3.45,dt*3.45)
 if(before!==form&&form===mode)cue('seated',mode-1)
 else if(before<1&&form>=1||before>1&&form<=1)cue('detent')
 optics.rotation.y=T.MathUtils.damp(optics.rotation.y,T.MathUtils.clamp(bank*.24,-.18,.18),11,dt)
 const grip=gripLoad()
 const deploy=T.MathUtils.smoothstep(form,0,1),fold=T.MathUtils.smoothstep(form,1,2)


 root.rotation.set(pitch*(1-fold)-.08*deploy+.08*fold+.44*body.rotation.x*fold,-.05*bank,-bank*.65*(1-fold)+roll,'YXZ')
 root.position.set(0,.33*deploy,.21*deploy+.19*fold)

 for(let i=0;i<2;i++){
 const s=i?1:-1,w=wings[i],e=engines[i]
 const {gimbal,tip,flap,rotor,light}=mechanisms[i]
 guards[i].position.set(s*(.04*fold+.078*Math.sin(form*Math.PI)),.027+.044*Math.abs(Math.sin(arms[i].rotation.x)),0)
 guards[i].rotation.z=-s*(.086+.17*fold+.09*bank*s)
 tip.rotation.z=s*(.08+.61*deploy-3.61*T.MathUtils.smoothstep(form,1,1.8))
 const {thrust,flex,pull,turn,brake,lag,accel}=loads
 const aperture=1+.12*boost+.052*thrust-.045*brake
 gimbal.rotation.set(.15*pull+.085*s*turn,-.13*turn,0)
 rigs[i].petals.scale.set(aperture,aperture,1)
 rigs[i].petals.position.z=.055*boost-.057*brake
 const kick=rigs[i].pose(dt,loads,1-deploy,armed,fold)
 tip.rotation.z+=s*(flex*1.53-.105*s*lag+.048*kick)*(1-deploy)
 rotor.rotation.z+=s*dt*(3+19*thrust)
 light.scale.setScalar(.85+thrust*.91+.46*accel)
 if(!dt)flap.rotation.x=deploy*.31
 flap.rotation.x=T.MathUtils.damp(flap.rotation.x,T.MathUtils.clamp(-.53*pull-.54*brake-s*turn*.48,-.82,.82)*(1-deploy)+deploy*.31,12,dt)
 w.position.set(s*(.65+.14*deploy-.06*fold),.08+.83*deploy-.79*fold,.07+1.27*fold)
 w.rotation.set(.04*deploy-.27*fold,-s*(.12*deploy-.28*fold),s*(.09+.16*deploy+(.82-.3*grip)*fold+(flex-.057*kick)*(1-deploy)),'ZXY')

 e.position.set(s*(1.06+.72*deploy-.26*fold),-.07+.11*deploy+.73*fold,.04+.71*deploy+.31*fold)
 e.rotation.order="ZYX"
 e.rotation.y=s*.32*fold
 e.rotation.z=s*fold*(.46+.07*turn*s)
 e.rotation.x=.72*deploy+.04*fold+(.084*pull-.048*s*turn)*(1-deploy)
 }
 chassis.articulate(form,loads,grip)
 for(let i=0;i<2;i++){
 const s=i?1:-1,e=engines[i],{hinge,ram,pivot,up}=mechanisms[i]
 hinge.position.set(.29*s,.23,.918).add(chassis.tail.position).applyQuaternion(keel.quaternion).add(keel.position)
 pivot.set(-s*.21,.288,1.106).multiply(e.scale).applyQuaternion(e.quaternion).add(e.position).sub(hinge.position)
 ram.scale.y=pivot.length()
 hinge.quaternion.setFromUnitVectors(up,pivot.normalize())
 ram.quaternion.copy(hinge.quaternion)
 ram.position.copy(hinge.position)
 }
 }
 function reset(mode){
 armed=false;form=mode
 pose(0,mode,0,0,0)
 }
 return {shoot:chassis.shoot,load:chassis.load,pose,reset,arm(value){armed=value},rigs}
}

export function skybreak(api){
 const {scene,pos,foes,shots,missiles,hostile,cue,hitEnemy,blocked,orbit,glow,ports,cam}=api
 const frame=airframe(api)
 const tracers=Array.from({length:3},()=>{
 const line=new T.Mesh(new T.BoxGeometry(.055,.055,1),new T.MeshBasicMaterial({color:0xffdc75}))
 line.life=0;line.visible=false;scene.add(line)
 return line
 })
 const core=new T.SphereGeometry(.137,8,6),amber=new T.MeshBasicMaterial({color:0x9defff})
 const anti=streak(glow,false)
 const sparks=Array.from({length:15},(_,i)=>{
 const g=new T.Group();scene.add(g);g.visible=false
 if(i%5===0)g.add(anti.clone())
 else g.add(new T.Mesh(core,amber))
 glow(g,0,0,0,2.15,0x47dfff)
 return {g,shell:g.getObjectByName('shell')}
 })
 const state={mode:0,ammo:forms[0].rack,reload:0,locks:[],get form(){return forms[this.mode]}}
 let waitRelease=false
 function formButtons(){
 const {mode}=state
 $('fire').lastChild.textContent=mode===0?'BURN':'GUN'
 $('special').hidden=false
 $('special').textContent=['WARP','NOVA','DRIVE'][mode]
 $('scan').textContent=forms[(mode+1)%3].name
 $('prevForm').textContent=forms[(mode+2)%3].name
 $('hitText').textContent=mode===2?'RUSH':'MISSILES'
 $('hit').classList.toggle('rush',mode===2)
 $('hit').setAttribute('aria-label',mode===2?'Mark one target and release to rush':'Missiles')
 }
 let held=false,interval=0,gun=0,round=0
 // Resolve the active form at departure, including a delayed ripple
 // that spans a transformation. The simulation retains its original ray.
 const outlets=frame.rigs.map((rig,i)=>{
 const flash=glow(ports[i],0,0,-.22,1,0xffaf51)
 flash.visible=false
 return {flash,age:0,emit(point,defense=false){
 if(state.mode!==2){
 rig.fire(defense)
 if(!defense)api.recoil(i)
 rig.socket.getWorldPosition(point)
 }else{
 ports[i].getWorldPosition(point)
 this.age=.105
 flash.visible=true;flash.scale.setScalar(1.94)
 }
 }}
 })
 let nextSide=0
 function cancel(){frame.arm(false);held=false;interval=0;state.locks.length=0}
 function reset(mode){
 $('throttle').min=mode===0?35:0
 $('throttle').max=forms[mode].speed
 cancel();waitRelease=false;Object.assign(state,{mode,ammo:forms[mode].rack,reload:0})
 gun=round=nextSide=0
 for(const o of outlets){o.age=0;o.flash.visible=false}
 for(const line of tracers){line.visible=false;line.life=0}
 for(const {g} of sparks)g.visible=false
 warning.hidden=true; pulseLocks([],null,0)
 for(const mark of tracersHUD)mark.hidden=true
 frame.reset(mode)
 document.body.classList.add('sky')
 $('fire').classList.toggle('burn',mode===0)

 formButtons()
 $('nova').firstElementChild.textContent='ANTI'
 $('nova').setAttribute('aria-label','Launch anti-missiles')
 $('skyStatus').hidden=false
 }
 function change(mode=(state.mode+1)%3){
 if(api.busy())return
 api.cancelSpecial()
 if(mode!==2&&(api.pilot.ground||api.pilot.landing))api.pilot.launch()
 // Transfer fractional charge, never round up to a fresh rack.
 const fraction=state.ammo/state.form.rack+state.reload/4
 waitRelease=waitRelease||held
 cancel()
 state.mode=mode
 state.ammo=Math.floor(fraction*state.form.rack+1e-9)
 state.reload=Math.max(0,4*(fraction-state.ammo/state.form.rack))
 formButtons()
 $('fire').classList.toggle('burn',mode===0)
 $('throttle').min=mode===0?35:0
 $('throttle').max=forms[mode].speed
 api.setCruise(mode===0?175:0)
 cue('transform',mode-1)
 api.message(state.form.name+['  /  INTERCEPT','  /  HEAVY SALVO','  /  CLOSE COMBAT'][mode])
 }
 function flare(){
 const incoming=shots.filter(s=>!s.evaded&&!s.flare).sort((a,b)=>a.t-b.t)
 if(!state.ammo||!incoming.length){
 api.message(!state.ammo?'RACK EMPTY':shots.some(s=>s.flare&&!s.evaded)?'INTERCEPTING':'NO INCOMING MISSILE')
 return
 }
 incoming.length=Math.min(incoming.length,state.ammo)
 state.ammo-=incoming.length
 if(state.mode!==2)state.locks.length=Math.min(state.ammo,state.locks.length)
 for(const [index,s] of incoming.entries()){
 const side=nextSide++%2
 // Reserve ammo on lock. Sample the current outlet only on departure.
 s.flare={started:false,elapsed:0,duration:T.MathUtils.clamp(s.t*.25,.16,.42),
 begin(){
 this.started=true
 this.start=new V()
 outlets[side].emit(this.start,true)
 this.bend=new V((side?1:-1)*(4.5+index),3+index,2).applyQuaternion(api.hero.quaternion)
 cue('intercept',1)
 }}
 }
 api.message(incoming.some(s=>s.t<=s.flare.duration)?'TOO CLOSE  /  DODGE':(incoming.some(s=>!s.airborne)?'ANTI READY  ×':'INTERCEPTING  ×')+incoming.length)
 }
 const marker=new V(),warning=$('skyLocks')
 // Small, open brackets follow the projectile itself at phone resolution.
 const tracersHUD=Array.from({length:3},()=>{
 const mark=document.createElement('div')
 mark.className='approach';mark.hidden=true
 $('hud').append(mark)
 return mark
 })
 const pulseLocks=threatPulse(cue,warning,$('incoming'))
 function threats(dt){
 const active=shots.filter(s=>!s.evaded)
 const dodgeWindow=state.form.dodge
 const urgent=s=>s.t<=(s.flare?s.flare.duration-s.flare.elapsed:dodgeWindow)
 pulseLocks(active,urgent,dt,dodgeWindow)
 tracersHUD.forEach((mark,i)=>{
 const shot=shots[i]
 hudHidden(mark,true)
 if(!shot?.airborne)return
 const point=shot.g.position,d=cam.position.distanceTo(point)
 marker.copy(point).project(cam)
 if(d<9||Math.abs(marker.x)>1||Math.abs(marker.y)>1||Math.abs(marker.z)>1||blocked(cam.position,point)<1)return
 mark.style.left=(50+marker.x*50)+'%'
 mark.style.top=(50-marker.y*50)+'%'
 mark.style.opacity=T.MathUtils.smoothstep(d,9,18)*(shot.evaded?.48:1)
 mark.classList.toggle('covered',!!shot.flare)
 mark.hidden=false
 })
 hudHidden(warning,!active.length)
 if(!warning.hidden){
 marker.copy(pos).project(cam)
 warning.style.left=(50+marker.x*50)+'%'
 warning.style.top=(50-marker.y*50)+'%'
 const states=active.map(s=>urgent(s)?'urgent':s.flare?'cover':s.airborne?'live':'pending')
 const key=states.join(' ')
 if(warning.dataset.states!==key){
 warning.dataset.states=key
 warning.replaceChildren(...states.map(type=>Object.assign(document.createElement('i'),{className:type})))
 }
 }
 // Sample the curved departure path behind each interceptor.
 sparks.forEach(({g,shell},i)=>{
 const shot=active[Math.floor(i/5)],effect=shot?.flare
 g.visible=!!effect?.started
 if(!effect?.started)return
 const k=i%5,t=Math.max(0,effect.elapsed/effect.duration-k*.045)
 g.position.lerpVectors(effect.start,shot.g.position,t)
 g.position.addScaledVector(effect.bend,Math.sin(Math.PI*t))
 if(!k){
 g.lookAt(marker.subVectors(shot.g.position,effect.start).addScaledVector(effect.bend,Math.PI*Math.cos(Math.PI*t)).add(g.position))
 shell.morphTargetInfluences[0]=1-T.MathUtils.smoothstep(t,0,.27)
 g.scale.setScalar(.61+.46*t)
 }else g.scale.setScalar((1-.164*k)*(1+t))
 // A pass toward the camera must not fill the screen with a single spark.
 g.scale.multiplyScalar(T.MathUtils.smoothstep(g.position.distanceTo(cam.position),.45,4))
 })
 return active.some(urgent)
 }
 function valid(f,acquire=true){
 return f.h>0&&(!acquire||f.visible)&&pos.distanceTo(f.g.position)<220&&blocked(pos,f.g.position)===1
 }
 function freeAim(distance){
 const point=api.aim()
 if(point)return point.clone().lerp(pos,-.02)
 return new V(0,.18,.5).unproject(cam).sub(cam.position).normalize().multiplyScalar(distance).add(cam.position)
 }
 function markRush(dt,locking,focus){
 const {locks}=state
 const canReach=f=>f.h>0&&!f.grabbed&&pos.distanceTo(f.g.position)<=rushRange&&blocked(pos,f.g.position,1)===1
 if(locks.length&&!canReach(locks[0]))locks.length=0

 if(locking){
 interval-=dt
 if(!locks.length&&api.canRush()){
 const options=foes.filter(f=>f.visible&&canReach(f)&&(!f.module||f.module==="core"||f.module==="relay")&&f.type!==3&&!f.sentry)
 const rank=f=>Math.hypot(f.screen.x,f.screen.y-.18)-(f===orbit.target?3:0)
 options.sort((a,b)=>rank(a)-rank(b))
 if(options.length){
 locks.push(options[0])
 cue('mark',locks.length)
 }
 }
 for(const f of locks){
 const label='RUSH'
 if(f===focus){
 $('enemy').textContent=label+'  ·  '+Math.round(pos.distanceTo(f.g.position))+' m'
 }else{
 f.mark.hidden=!f.visible
 f.mark.classList.add('painted')
 f.mark.textContent=label
 }
 }
 }else if(held){
 if(locks[0]&&api.canRush()){if(!api.rush(locks[0]))api.message('PATH BLOCKED')}
 else api.message(!api.canRush()?'RUSH UNAVAILABLE':'NO CLEAR TARGET  /  110 M')
 cancel()
 }
 }
 function update(dt,fire,locking,lock){

 const {locks}=state
 const capacity=state.form.rack,reloadInterval=4/capacity
 if(!locking)waitRelease=false
 if(waitRelease)locking=false
 gun-=dt
 frame.arm((locking&&state.ammo>0||api.aiming())&&state.mode!==2)
 for(const o of outlets)if(o.age>0){
 o.age-=dt;o.flash.visible=o.age>0;o.flash.scale.setScalar(Math.max(0,o.age)*18)
 }
 if(state.ammo<capacity){
 state.reload+=dt
 while(state.reload+1e-9>=reloadInterval&&state.ammo<capacity){
 state.ammo++;state.reload=state.ammo===capacity?0:Math.max(0,state.reload-reloadInterval)
 }
 }
 if(state.mode===2)markRush(dt,locking,lock)
 else{
 const single=orbit.pinned&&!orbit.auto
 const open=Math.min(state.ammo,missiles.available())
 for(let i=locks.length-1;i>=0;i--){
 if(!valid(locks[i],false)||single&&locks[i]!==orbit.target)locks.splice(i,1)
 }
 if(locking){
 interval=Math.max(-dt,interval-dt)
 if(interval<=0&&locks.length<open){
 const candidates=foes.filter(f=>(!single||f===orbit.target)&&valid(f))
 const score=f=>locks.filter(l=>l===f).length*4+Math.hypot(f.screen.x,f.screen.y-.18)
 candidates.sort((a,b)=>score(a)-score(b))
 if(candidates.length){locks.push(candidates[0]);cue('mark',locks.length);interval+=state.mode===0?.11:.145}
 }
 for(const f of new Set(locks)){
 f.mark.hidden=!f.visible
 f.mark.classList.add('painted')
 f.mark.textContent='×'+locks.filter(l=>l===f).length
 }
 }else if(held){
 let sent=0
 for(const f of locks){
 const port=ports[sent%2],s=sent%2?1:-1
 if(missiles.launch(port.getWorldPosition(new V()),f.g.position.clone(),f,s*(.72+.21*Math.floor(sent/2)),3,sent*.036,port,locks.filter(item=>item===f).length,outlets[sent%2]))sent++
 }
 if(!locks.length&&open){
 const start=ports[0].getWorldPosition(new V())
 if(missiles.launch(start,freeAim(260),null,0,3,0,null,0,outlets[nextSide%2])){
 nextSide++;state.ammo--;cue('launch')
 }
 }else if(sent){state.ammo-=sent;cue('salvo',sent);api.message('RIPPLE  /  '+sent+' AWAY')}
 else api.message(open?'NO CLEAR LOCK':'RACK EMPTY')
 cancel()
 }
 }
 held=locking
 for(const line of tracers){line.life-=dt;line.visible=line.life>0}
 if(state.mode!==0&&fire&&gun<=0){
 gun=state.mode===2?.075:.095
 const line=tracers[round++%tracers.length]
 frame.shoot(round%2)
 const start=ports[round%2].getWorldPosition(new V())
 const target=lock&&valid(lock)&&Math.hypot(lock.screen.x,lock.screen.y-.18)<(state.mode===2?.45:.32)?lock:null
 const end=target?target.g.position.clone():freeAim(170)
 const contact={}
 const fraction=blocked(start,end,0,contact)
 end.lerp(start,1-fraction)
 line.position.lerpVectors(start,end,.5);line.lookAt(end);line.scale.z=start.distanceTo(end)
 line.life=.048;line.visible=true;cue('cannon',round%2?1:-1)
 const impact={direction:end.clone().sub(start).normalize()}
 const struck=target&&fraction===1?(firstContact([target],start,end,impact)||target):firstContact(foes,start,end,impact)
 if(struck)hitEnemy(struck,1/6,false,true,impact)
 else if(contact.building)api.gunImpact(contact.building,end)
 }
 $('hit').style.setProperty('--recovery',75*(1-api.rushCooldown()/rushRecovery)+'%')
 hudText($('novaCharge'),String(state.ammo))
 $('nova').style.setProperty('--energy',100*state.ammo/capacity+'%')
 $('nova').classList.toggle('charged',state.ammo>0)
 const status=Math.floor(api.energy.value+1e-8)+'% CORE · '+(api.driveStatus()||(state.mode===2?'ROBOT  ·  '+(api.canRush()?(locks.length?'RUSH LOCK':'RUSH READY'):api.rushCooldown()>0?'RUSH '+api.rushCooldown().toFixed(1)+' s':'RUSH WAIT'):state.form.name+' '+state.ammo+'/'+capacity+' · '+locks.length+' LOCKED'))
 if($('skyStatus').textContent!==status)$('skyStatus').textContent=status
 $('skyStatus').style.setProperty('--charge',api.energy.value+'%')
 $('skyStatus').style.setProperty('--reload',(state.ammo===capacity?100:state.reload/reloadInterval*100)+'%')
 if($('app').classList.contains('usingPad')){
 const text='← '+$('prevForm').textContent+' · '+$('scan').textContent+' →   RB / R1 '+$('hitText').textContent+'   A / ✕ '+(state.mode?'GUN':'BURN')+
 '\nLB ANTI '+state.ammo+' · B / ○ DODGE · X / □ '+['WARP','NOVA',$('grab').hidden?'DRIVE':'DRIVE · ↓ GRAB'][state.mode]+' · Y / △ EMP'
 if($('padReadout').textContent!==text)$('padReadout').textContent=text
 }
 }
 return Object.assign(state,{depart(){
 const p=new V()
 outlets[nextSide++%2].emit(p)
 return p
 },load:frame.load,wakes:frame.rigs.flatMap(rig=>rig.wakes),turnRate:()=>state.form.turn,reset,change,deploy:flare,cancel,update,threats,pose:frame.pose})
}
