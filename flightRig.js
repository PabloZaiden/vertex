import * as T from 'three'

const {damp,clamp}=T.MathUtils

// A damped response to changes in load, independent of the pilot's aim.
export function airLoads(){
 let lift=0,flex=0,velocity=0,clock=0,roll=0
 return function sample(dt,speed,throttle,stick,bank,dodge){
 if(!dt)lift=flex=velocity=clock=roll=0
 clock+=dt
 const thrust=clamp(speed/75,0,1),accel=clamp((throttle-speed)/26,-1,1)
 const brake=Math.max(0,-accel)
 lift=damp(lift,stick,12,dt)
 const pull=lift
 const turn=clamp(bank+dodge*.65,-1,1)
 const target=.086*pull+.072*Math.abs(turn)+.064*brake+.013*thrust*Math.sin(clock*6.3)
 // Limit the spring integration step after a stalled frame.
 const step=Math.min(.05,dt)
 velocity+=(196*(target-flex)-18*velocity)*step
 flex+=velocity*step
 roll=damp(roll,turn,7,dt)
 return {flex,thrust,accel,brake,pull,turn,lag:turn-roll,clock}
 }
}

export function wingRig({wing,tip,engine,fin,side:s,part,group,glow,panel,shell,combinePanels,ink,slate,trim,alloy,carbon,box}){
 const aileron=group(tip),brake=group(wing),rudder=group(fin)
 aileron.name='aileron'
 aileron.position.set(.03*s,-.024,.794)
 aileron.rotation.y=-s*.228
 const plate=(g,pts,y,d,c)=>panel(g,pts.map(([x,z])=>[x*s,z]),y,d,c)
 plate(aileron,[[0,0],[1.36,0],[1.18,.233],[.12,.318]],0,.055,slate)
 plate(aileron,[[.09,.037],[1.29,.033],[1.14,.176],[.16,.236]],.023,.02,ink)
 plate(aileron,[[.163,.226],[1.14,.17],[1.105,.211],[.165,.269]],.044,.022,trim)
 brake.name='airbrake'
 brake.position.set(s*1.68,.139,.713)
 brake.rotation.y=-s*.44
 plate(brake,[[0,0],[.76,0],[.65,.388],[.052,.424]],0,.036,slate)
 for(let j=0;j<5;j++)part(brake,carbon,s*(.128+j*.112),.025,.21,.042,.018,.269,box)
 part(brake,trim,s*.359,.025,.387,.557,.022,.041,box)
 rudder.position.set(1.452,.303,0)
 shell(rudder,1,slate,[[0,0],[.216,.925],[.474,.869],[.292,.108]],-.044,.088)
 shell(rudder,1,trim,[[.189,.829],[.216,.925],[.474,.869],[.451,.779]],-.052,.104)
 for(const bone of [rudder,brake,aileron])combinePanels(bone)
 // A sliding cover exposes a recessed, illuminated cassette on each wing.
 const lid=group(wing),shoe=group(wing),socket=group(shoe)
 lid.name='bayDoor';socket.name='wingPort'
 const x=1.246*s
 part(wing,carbon,x,.148,.339,.64,.113,1.24,box)
 for(const sign of [-1,1]){
 part(wing,alloy,x+sign*.322,.217,.341,.046,.087,1.23,box)
 part(shoe,slate,sign*.165,0,0,.105,.105,1.036,box)
 for(let j=0;j<4;j++)part(shoe,trim,sign*.171,.062,.084*j+.15,.082,.024,.043,box)
 }
 part(shoe,carbon,0,0,0,.221,.125,.961,box)
 part(shoe,alloy,0,.056,.017,.096,.09,.896,box)
 part(lid,ink,0,0,0,.603,.081,1.236,box)
 part(lid,slate,0,.05,.021,.472,.043,1.099,box)
 part(lid,trim,0,.082,.479,.478,.025,.071,box)
 for(let j=0;j<3;j++)part(lid,alloy,0,.084,-.348+j*.097,.338,.02,.033,box)
 combinePanels(lid);combinePanels(shoe)
 socket.position.set(0,.131,-.21)
 const ready=group(shoe)
 const body=new T.CylinderGeometry(.105,.105,.736,10)
 part(ready,0xbac6c9,0,0,0,1,1,1,body).rotation.x=-Math.PI/2
 part(ready,trim,0,0,-.314,.11,.068,.11,new T.CylinderGeometry(1,1,1,10)).rotation.x=-Math.PI/2
 part(ready,slate,0,0,-.465,1,1,1,new T.ConeGeometry(.106,.203,10)).rotation.x=-Math.PI/2
 combinePanels(ready)
 const hot=glow(shoe,0,.156,.31,1,0xff8932),cool=glow(shoe,0,.16,.31,1,0x41dbff)
 const nozzle=group(engine),wingtip=group(tip)
 nozzle.position.z=2.34
 wingtip.position.set(s*2,.04,1.48)
 let heat=0,condensation=0
 const wakes=[{anchor:nozzle,power:()=>heat},{anchor:wingtip,vapor:true,power:()=>condensation}]
 const exhaust=glow(engine,0,0,2.57,1,0x57baff)
 // Exhaust length responds immediately to throttle, then settles as speed rises.
 const plume=new T.Mesh(new T.CylinderGeometry(.24,.072,1,16,30,true).translate(0,-.5,0),
 new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 uniforms:{phase:{value:0},powerUp:{value:0}},vertexShader:`
 uniform float phase;
 varying vec3 flow;
 void main(){
 float t=-position.y;
 vec3 p=position;
 float wave=cos(t*23.-.5*sin(phase*.31));
 p.xz*=.96+.14*wave+.052*sin(34.*t-phase);
 p.xz+=t*t*vec2(sin(t*17.-phase),cos(t*23.-phase*.8))*.041;
 vec4 eye=modelViewMatrix*vec4(p,1.);
 flow=vec3(t,wave,abs(dot(normalMatrix*normal,normalize(eye.xyz))));
 gl_Position=projectionMatrix*eye;
 }`,fragmentShader:`
 varying vec3 flow;
 uniform float phase,powerUp;
 void main(){
 float t=flow.x;
 float cells=pow(max(0.,-flow.y),2.);
 float wave=.73+.21*sin(35.*t-phase)+.58*cells;
 vec3 hot=mix(vec3(1.28,1.76,2.14),vec3(.05,.35,1.28),smoothstep(0.,.29,t));
 hot+=cells*vec3(.29,.49,.39);
 hot+=powerUp*(.62+cells)*mix(vec3(2.6,4.7,5.),vec3(.12,1.4,4.1),t);
 gl_FragColor=vec4(hot,wave*(1.-t)*smoothstep(.02,.83,flow.z));
 }`}))
 plume.rotation.x=-Math.PI/2
 plume.position.z=2.34
 engine.add(plume)
 let opening=0,kick=0,hold=0,defense=false
 function fire(anti){
 defense=anti;kick=1;hold=.235
 opening=Math.max(opening,.7)
 moveBay()
 }
 function moveBay(armed=false){
 lid.position.set(x-s*.293*opening,.273+.314*opening,.339)
 lid.rotation.z=-s*opening*1.26
 shoe.position.set(x,.172+.247*opening,.341+.21*kick)
 shoe.rotation.x=opening*.169
 shoe.visible=opening>.06
 ready.visible=opening>.4&&kick<.48&&armed
 ready.position.set(0,.188,0)
 hot.visible=!defense&&kick>.035;cool.visible=defense&&kick>.035
 if(kick>.035)(defense?cool:hot).scale.setScalar(4.6*Math.sqrt(kick))
 }
 function pose(dt,loads,flight,armed,fold){
 if(!dt)opening=kick=hold=0
 hold=Math.max(0,hold-dt)
 kick*=Math.exp(-dt*15)
 opening=damp(opening,armed||hold>0?1:0,armed||hold?23:9,dt)
 moveBay(armed)
 const {turn,pull,brake:stop,thrust,lag,accel,clock}=loads
 const drive=clamp(s*(turn+.61*lag),-1,1)
 aileron.rotation.x=flight*clamp(-.69*drive-.34*pull+.17*stop,-.81,.81)
 brake.rotation.x=-flight*clamp(1.09*stop+.68*Math.max(0,drive)+.26*Math.max(0,pull),0,1.17)
 rudder.rotation.y=flight*(turn*.47+lag*.31)
 const power=clamp(.25+thrust*.88+accel*.48+loads.boost*.92,.05,2.1)
 heat=flight*power
 condensation=flight*(.09+.92*Math.abs(turn)+.47*Math.abs(pull)+.24*thrust)
 const jetLength=flight+(1-flight)*(.15+.4*thrust)*(1-.72*fold)
 plume.visible=jetLength>.08
 plume.scale.x=plume.scale.z=1+.3*loads.boost
 plume.scale.y=(.68+power*power*2.35)*jetLength
 plume.material.uniforms.powerUp.value=loads.boost*loads.boost
 plume.material.uniforms.phase.value=clock*21+s*1.6+loads.boost*37
 exhaust.position.z=2.45+power*.36
 exhaust.scale.set(.74*power,(.69+.05*Math.sin(clock*39+s))*power,1).multiplyScalar(1+1.26*loads.boost**2)
 return kick
 }
 return {socket,fire,pose,wakes,fin,lid}
}
