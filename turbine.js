import coast from './assets/bay.pcm'
import coastCues from './assets/bay.json'
import combat from './assets/combat.pcm'
import {hz as combatHz,cues as combatCues} from './assets/combat.json'
import bytes from './assets/foley.mulaw'
import {rate,cues} from './assets/foley.json'

// Unpack the embedded mono tracks before the start screen. Each clip has
// exact sample boundaries, so even the shortest servo sounds can loop cleanly.
const table=Float32Array.from({length:256},(_,i)=>{
 const n=i<128?i:i-256
 return Math.sign(n)*(256**(Math.abs(n)/127)-1)/255
})
const clips={}
for(const [name,[at,length]] of Object.entries(cues)){
 const pcm=new Float32Array(length)
 for(let i=0;i<length;i++)pcm[i]=table[bytes[at+i]]
 clips[name]=pcm
}

// Render at device rate once. Shared low frequencies survive mono downmix,
// while independent noise and delayed metal reflections widen the image.
function soundstage(ctx,sounds){
 const hz=ctx.sampleRate,tau=Math.PI*2
 let seed=3528
 function render(name,duration,sample,loop=false){
 const length=Math.round(duration*hz),fade=loop?Math.round(hz*.12):0
 const buf=ctx.createBuffer(2,length,hz)
 for(let ch=0;ch<2;ch++){
 const data=buf.getChannelData(ch),lead=new Float32Array(fade)
 let bass=0,body=0,air=0
 const low=1-Math.exp(-tau*97/hz),mid=1-Math.exp(-tau*680/hz),high=1-Math.exp(-tau*4900/hz)
 for(let i=0;i<length+fade;i++){
 seed=seed*16807%2147483647
 const white=seed/1073741824-1
 bass+=low*(white-bass);body+=mid*(white-body);air+=high*(white-air)
 const v=Math.tanh(sample(i/hz,bass,body-bass,air-body,ch))
 if(i<fade)lead[i]=v
 else data[i-fade]=loop?v:v*Math.min(1,i/12,(length-i)/(hz*.018))
 }
 for(let i=0;i<fade;i++){
 const k=(1-Math.cos(Math.PI*i/fade))*.5
 data[length-fade+i]=data[length-fade+i]*(1-k)+lead[i]*k
 }
 }
 sounds[name]=buf
 }
 render('core',2.8,(t,b,m,a,ch)=>{
 const pulse=Math.sin(t*11)+.5*Math.sin(t*17)
 const shaft=tau*73*t+.32*pulse
 return 6*b+(.63+.16*pulse)*m+.125*Math.sin(shaft)+.063*Math.sin(shaft*2.03)
 +.032*Math.sin(shaft*9.98+ch*.41)+.08*a
 },true)
 render('wind',3.4,(t,b,m,a,ch)=>
 (3.6*b+1.05*m+.31*a)*(.92+.19*Math.sin(t*6+ch)+.09*Math.sin(t*13)),true)
 // Keep recorded combat transients in linear PCM. Avoid the metal latch
 // samples and synthetic pitched oscillators on rapid, repeated events.
 for(const [bank,index,hz] of [[combat,combatCues,combatHz],[coast,coastCues,24000]]){
 const pcm=new DataView(bank.buffer,bank.byteOffset,bank.byteLength)
 for(const [name,[start,count]] of Object.entries(index)){
 const buffer=ctx.createBuffer(1,count,hz),data=buffer.getChannelData(0)
 for(let i=0;i<count;i++)data[i]=pcm.getInt16(2*(start+i),true)/32768
 sounds[name]=buffer
 }
 }
 sounds.tick=sounds.mark0
 render('slide',.58,(t,b,m,a,ch)=>{
 const u=t-ch*.036
 const travel=Math.exp(-60*(u-.17)**2)
 return travel*(4*b+1.45*m+.44*a+.14*Math.sin(tau*(180*u+570*u*u)))+
 6*b*Math.exp(-27*Math.abs(u-.32))
 })
 render('ignition',1.65,(t,b,m,a,ch)=>{
 const body=(1-Math.exp(-80*t))*Math.exp(-3.7*t)
 const crack=Math.exp(-42*t)
 const wash=Math.exp(-5*Math.abs(t-.23-ch*.02))
 return body*(17*b+2.9*m+.34*a)+crack*(4*m+1.4*a)+wash*(5*b+1.4*m+.28*a)
 +.47*body*Math.sin(tau*(62*t+1.5*(1-Math.exp(-38*t))))
 })
 render('field',2.5,(t,b,m,a,ch)=>{
 const phase=tau*54*t+.26*Math.sin(t*12+ch)
 const beat=.67+.33*Math.sin(t*16+ch*.84)
 return 7*b+beat*(.51*Math.sin(phase)+.31*Math.sin(phase*2.018)+.17*Math.sin(phase*4.07)+.97*m)+.07*a
 },true)
 // A climbing pair of beating partials separates Overdrive from Warp's falling pitch.
 render('arc',2,(t,b,m,a,ch)=>{
 const phase=tau*107*t+.31*Math.sin(17*t+ch)
 return .43*Math.sin(phase)+.27*Math.sin(phase*1.504)+.15*Math.sin(phase*3)+m*.84
 },true)
 render('pressure',1.3,(t,b,m,a,ch)=>
 (11*b+2*m+.3*a)*Math.exp(-4.8*t)+.7*Math.sin(tau*(41*t+2.2*(1-Math.exp(-36*t))))*Math.exp(-9*t)
 +m*Math.exp(-9*Math.abs(t-.21-ch*.05)))
}
// Each pulse holds a steady carrier. Approach changes pitch between pulses.
function cockpit(ctx,sounds){
 const hz=ctx.sampleRate,tau=2*Math.PI
 for(const [name,duration] of [['trackTone',.064],['breakTone',.078]]){
 const buf=ctx.createBuffer(1,Math.ceil(hz*duration),hz),out=buf.getChannelData(0)
 const urgent=name==='breakTone'
 for(let i=0;i<out.length;i++){
 const t=i/hz,phase=tau*760*t
 // No amplitude modulation or noise. A longer plateau marks Dodge.
 const gate=Math.min(1,t/.007,(duration-t)/.014)
 const envelope=.5-.5*Math.cos(Math.PI*gate)
 out[i]=envelope*(.91*Math.sin(phase)+(urgent?.055:.025)*Math.sin(phase*3))
 }
 sounds[name]=buf
 }
}

// Bake pressure, debris and the delayed rumble into a single mono voice.
// Distance still controls the attack/rumble gap, pan and final low pass.
function explosions(ctx,sounds){
 const hz=32000
 for(const [band,delay] of [0,.12,.32].entries()){
 for(let variant=0;variant<2;variant++){
 const buf=ctx.createBuffer(1,3.36*hz,hz),out=buf.getChannelData(0)
 function mix(name,level,start,pitch){
 const src=sounds[name],a=src.getChannelData(0),b=src.getChannelData(src.numberOfChannels-1)
 const step=src.sampleRate*pitch/hz
 for(let i=Math.round(start*hz),p=0;i<out.length&&p<a.length-1;i++,p+=step){
 const j=Math.floor(p),k=p-j
 out[i]+=level*.5*((a[j]+b[j])*(1-k)+(a[j+1]+b[j+1])*k)
 }
 }
 mix('blast'+variant,.45,.011,1)
 mix('pressure',.53,.024,1)
 mix('rolloff',.7,delay,1-.07*band)
 sounds['detonation'+band+variant]=buf
 }
 }
}

export function turbine(ctx,sector='bay'){
 const sounds={}
 for(const [name,pcm] of Object.entries(clips)){
 const buffer=ctx.createBuffer(1,pcm.length,rate)
 buffer.copyToChannel(pcm,0)
 sounds[name]=buffer
 }
 cockpit(ctx,sounds)
 soundstage(ctx,sounds)
 explosions(ctx,sounds)
 const gain=(value,dest)=>{
 const node=ctx.createGain()
 node.gain.value=value;node.connect(dest);return node
 }
 const output=gain(.84,ctx.destination)
 const compressor=ctx.createDynamicsCompressor()
 compressor.threshold.value=-13;compressor.ratio.value=5;compressor.knee.value=9
 compressor.attack.value=.003;compressor.release.value=.105
 // Give the voice its own space after combat compression. Missile
 // warnings feed output directly and never ride this envelope.
 const bed=gain(1,output)
 compressor.connect(bed)
 function dialogue(duration){
 const now=ctx.currentTime,level=bed.gain
 level.cancelScheduledValues(now)
 level.setTargetAtTime(duration>0?.4:1,now,duration>0?.036:.095)
 if(duration>0)level.setTargetAtTime(1,now+duration,.13)
 }
 // Cockpit alerts bypass both the EMP filter and world attenuation.
 const radio=ctx.createBiquadFilter()
 radio.frequency.value=20000;radio.Q.value=-4
 radio.connect(compressor)
 const world=gain(1,radio),events=gain(.94,world),ambient=gain(1,world)
 const deck=gain(0,world)
 const bounce=ctx.createDelay(.1);bounce.delayTime.value=.038
 ambient.connect(bounce).connect(gain(.25,deck))
 function duck(level,duration){
 const now=ctx.currentTime
 world.gain.cancelScheduledValues(now)
 world.gain.setTargetAtTime(level,now,.012)
 world.gain.setTargetAtTime(1,now+duration,.105)
 }
 // Dark, asymmetric early reflections give metal a sense of open space.
 // No feedback, so bursts during a large encounter cannot build up a drone.
 for(const [delay,volume,pan] of [[.071,.076,-.72],[.121,.055,.72],[.193,.032,-.33]]){
 const tap=ctx.createDelay(.2),low=ctx.createBiquadFilter()
 tap.delayTime.value=delay;low.frequency.value=2850
 events.connect(tap).connect(low)
 low.connect(gain(volume*2.4,deck))
 if(ctx.createStereoPanner){
 const p=ctx.createStereoPanner();p.pan.value=pan;low.connect(p).connect(gain(volume,world))
 }else low.connect(gain(volume,world))
 }
 let muted=false
 const active=new Map(),last=new Map()
 // A blocked main thread can deliver onended late. Expire fixed-rate voices
 // using their audio deadlines as well, before admitting new sounds.
 function available(group,now){
 let total=0,same=0,oldest
 for(const [source,voice] of active){
 if(voice.end<=now){active.delete(source);continue}
 if(voice.group===group){same++;oldest??=source}
 if(voice.group!=='alarm'&&voice.group!=='radio')total++
 }
 if(group==='alarm')return !same
 if(group==='radio')return same<4
 // Fade the oldest tail instead of losing new hits during sustained fire.
 if(group==='blast'&&same>=5||group==='gun'&&same>=9){
 const voice=active.get(oldest)
 voice.level.gain.setTargetAtTime(0,now,.005)
 oldest.stop(now+.03)
 active.delete(oldest)
 return true
 }
 return total<24
 }
 const choose=(name,count=3)=>{
 const previous=last.get(name)
 const next=previous===undefined?Math.floor(Math.random()*count):(previous+1+Math.floor(Math.random()*(count-1)))%count
 last.set(name,next);return name+next
 }
 function play(name,volume,pitch=1,pan=0,delay=0,cutoff=0,loop=false){
 const group=name==='warning'?'radio':name==='trackTone'||name==='breakTone'?'alarm':
 name.startsWith('detonation')?'blast':name.startsWith('burst')?'gun':'world'
 // Keep the annunciator outside the combat compressor so launch and
 // explosion transients cannot pump its volume between successive pulses.
 const bus=loop?ambient:group==='alarm'?output:group==='radio'?compressor:events
 if(!loop&&(muted||!available(group,ctx.currentTime)))return
 const source=ctx.createBufferSource(),level=gain(volume,bus)
 source.buffer=sounds[name];source.playbackRate.value=pitch
 let end=source,panner
 if(cutoff){
 const filter=ctx.createBiquadFilter()
 filter.frequency.value=cutoff;filter.Q.value=-2
 end=end.connect(filter)
 }
 if((pan||loop&&(name==='core'||name==='wind')&&cutoff)&&ctx.createStereoPanner){
 const p=ctx.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan))
 panner=p;end=end.connect(p)
 }
 end.connect(level)
 const startAt=ctx.currentTime+delay
 if(loop)source.loop=true
 else{
 const endTime=name==='rush'||name==='slide'?Infinity:startAt+source.buffer.duration/pitch
 active.set(source,{group,end:endTime,level})
 source.onended=()=>{active.delete(source);source.disconnect();level.disconnect()}
 }
 source.start(startAt)
 return {source,level,panner}
 }
 const wind=play('wind',0,1,0,0,0,true),core=play('core',0,1,0,0,0,true)
 const field=play('field',0,1,0,0,0,true)
 const arc=play('arc',0,1,0,0,0,true)
 const strain=play('strain',0,1,0,0,0,true)
 let gripping=false,lastWarning=-Infinity
 // Schedule only meaningful changes. Web Audio keeps following the last
 // target autonomously, including while the pilot holds a constant speed.
 function drive(layer,level,pitch,time,now){
 if(layer.targetLevel===undefined||Math.abs(level-layer.targetLevel)>.0001||level===0&&layer.targetLevel!==0){
 layer.level.gain.setTargetAtTime(level,now,time)
 layer.targetLevel=level
 }
 if(layer.targetPitch===undefined||Math.abs(pitch-layer.targetPitch)>.0005){
 layer.source.playbackRate.setTargetAtTime(pitch,now,time)
 layer.targetPitch=pitch
 }
 }
 const sea=play('wash',0,1,0,0,3000,true),city=play('wash',0,.61,0,0,650,true)
 const turbineBed=play('wash',0,1,0,0,0,true)
 const passing=play('core',0,1,0,0,1600,true),rocket=play('wind',0,1,0,0,3400,true)
 // A single preloaded source follows the weighted centre of nearby stations.
 const plant=sector==='fire'||sector==='storm',polar=sector==='ice'
 const station=plant||polar?play(plant?'core':'wind',0,1,0,0,plant?890:3650,true):null
 let hornAt=0,under=false,previousSpeed=0,previousTime=-1,burn=false
 const clamp=x=>Math.max(0,Math.min(1,x))
 function track(layer,units,pos,right,radius,pitch,now,dt){
 let closest=null,d2=radius*radius,pan=0
 for(const unit of units){
 if(unit.airborne===false||unit.site||unit.module||unit.h<=0||unit.flare||!unit.g)continue
 const p=unit.g.position,x=p.x-pos.x,y=p.y-pos.y,z=p.z-pos.z
 const r=x*x+y*y+z*z
 if(r>=d2)continue
 closest=unit;d2=r
 pan=(x*right[0]+y*right[1]+z*right[2])/Math.sqrt(r+9)
 }
 const d=Math.sqrt(d2)
 const radial=closest&&closest===layer.unit&&dt>0&&dt<.2?(layer.distance-d)/dt:0
 layer.unit=closest;layer.distance=d
 const doppler=343/(343-Math.max(-135,Math.min(125,radial)))
 drive(layer,.27*(1-d/radius)**2,pitch*doppler,.039,now)
 if(layer.panner&&Math.abs(pan-(layer.side||0))>.018){
 layer.panner.pan.setTargetAtTime(pan,now,.025);layer.side=pan
 }
 }
 function landscape(scene,now,dt,v,drag){
 const {pos,cam,foes,shots,bay,solids}=scene
 const {x,y,z}=pos,right=cam.matrixWorld.elements
 const span=bay&&solids?.[Math.floor((x+696)/24)]
 const covered=!!(span&&span.kind==='Span'&&!span.falling&&y<44&&Math.abs(z)<17)
 if(covered!==under){under=covered;deck.gain.setTargetAtTime(+under,now,.045)}
 const coast=bay?clamp(1-y/110):0
 const harbor=station?0:coast*clamp(1-Math.hypot(x-561,z+820)/580)
 const streets=station?0:bay?clamp(1-Math.hypot(x+190,z+922)/620):1
 drive(sea,.105*coast*(1-.6*v)*(1-drag),.94+.22*v,.16,now)
 drive(city,.095*streets*clamp(1-y/260)*(1-drag),.49+.16*v,.22,now)
 if(station){
 let power=0,bearing=0
 if(bay&&scene.stations)for(const site of scene.stations){
 if(site.falling)continue
 const dx=site.x-x,dy=site.h*.56-y,dz=site.z-z
 const distance=Math.sqrt(dx*dx+dy*dy+225+dz*dz)
 const weight=clamp(1-distance/360)**2
 power+=weight
 bearing+=weight*(dx*right[0]+dy*right[1]+dz*right[2])/distance
 }
 const pan=.81*bearing/Math.max(.025,power)
 if(station.panner&&Math.abs(pan-(station.side||0))>.01){
 station.panner.pan.setTargetAtTime(pan,now,.08);station.side=pan
 }
 drive(station,clamp(power)*(plant?.21:.135)*(1-drag),plant?.49+.022*Math.sin(now*1.8):.86+.14*Math.sin(now*.69),.15,now)
 }
 if(harbor>.16&&now>=hornAt){
 play('harbor',.19*harbor,.83,((561-x)*right[0]-(820+z)*right[2])/580)
 hornAt=now+23
 }
 track(passing,foes,pos,right,105,.86,now,dt)
 track(rocket,shots,pos,right,74,1.48,now,dt)
 }
 function update(running,speed,turn,grip,boost=0,charge=0,tension=0,scene=null){
 const now=ctx.currentTime
 if(muted===running){
 muted=!running
 output.gain.setTargetAtTime(running?.84:0,now,.012)
 if(!running){
 for(const src of active.keys())src.stop(now+.05)
 active.clear()
 nextPulse=lastGun=lastLaunch=lastWarning=-Infinity
 }
 }
 if(!running){previousTime=-1;burn=false;gripping=false;drive(arc,0,.79,.012,now);drive(field,0,.68,.012,now);drive(strain,0,.69,.012,now);return}
 const v=Math.min(1,Math.max(0,speed/62))
 const drag=tension?.9*tension:charge?.56+.44*charge:0
 const mode=scene?.mode??0,dt=now-previousTime
 const accel=previousTime>=0&&dt>0&&dt<.2?Math.max(-1,Math.min(1,(speed-previousSpeed)/dt/45)):0
 previousTime=now;previousSpeed=speed
 const altitude=clamp((scene?.pos.y||0)/450)
 if(scene)landscape(scene,now,dt,v,drag)
 if(!!scene?.burning!==burn){
 burn=!burn
 if(burn)play('ignition',.36,.74)
 else play('vent',.22,.72)
 }
 const spool=(mode===1?.56:mode===2?1.17:.88)+.42*v+.16*accel
 drive(turbineBed,(.04+.09*v+.19*burn+.07*Math.abs(accel))*(1-.88*drag),spool*(1-.68*drag),.11,now)
 const held=grip?.phase==='brace'||grip?.phase==='drive'
 const load=held?grip.charge:0
 if(gripping&&!held&&grip?.phase==='idle')play('vent',.14,1.18)
 gripping=held
 drive(field,charge? .17+.46*charge:0,.68+.68*charge,.048,now)
 drive(wind,(.012+.147*v*(1+.36*altitude)+.058*boost+.028*Math.abs(turn))*(1-.83*drag),(.56+.58*v)*(1-.77*drag),.066,now)
 drive(core,.033+.16*v+.09*boost,(.63+.68*v+.12*boost+.1*accel)*(mode===1?.71:mode===2?1.21:1)*(1-.76*drag),.085,now)
 drive(arc,tension*.23,.79+1.52*tension,.044,now)
 drive(strain,tension?.09+.25*tension:held?.072+.138*load:0,tension?.48+1.34*tension:.69+.62*load,held?.048:.021,now)
 }
 // Each group leaves a short direct transient followed by a receding tail.
 // With twenty launches the last group still starts in the final 110 ms.
 function departure(count,anti=false){
 count=Math.max(1,Math.min(20,count))
 const level=anti?.34:.54
 play('pressure',level*.86,.91,0,0,580)
 // One continuous low roar under alternating short mechanical transients.
 play('ignition',level,.91*vary(),-.12,0,820)
 if(count>4)play('ignition',level*.64,.79,.18,(count-1)*.024,650)
 const stride=Math.ceil(count/5)
 for(let i=0;i<count;i+=stride){
 const side=i/stride%2?1:-1
 play(choose('depart',2),level*.29/Math.sqrt(count/stride),.73*vary(),side*.51,i*.036,1200)
 }
 }
 const vary=()=>.94+Math.random()*.12
 let lastBlast=-1,lastHit=-1
 function impact(kind,distance,pan){
 const t=ctx.currentTime
 const far=1/(1+distance/89),cut=2500+far*8400
 const level=.27+.73*far
 if(kind==='metal'||kind==='facade'||kind==='stone'){
 if(t-lastHit<.07)return
 lastHit=t
 play(kind==='metal'?choose('latch'):kind==='facade'?'glass':'rubble',level*.51,vary()*(kind==='metal'?.68:1),pan,0,cut)
 return
 }
 const heavy=kind!=='hit'
 if(heavy?t-lastBlast<.065:t-lastHit<.042)return
 if(heavy)lastBlast=t
 else lastHit=t
 if(kind==='wall'||kind==='roof'||kind==='ground'||kind==='enemy'){
 play(choose('hit'),level*.77,.81*vary(),pan,0,cut)
 if(kind==='wall')play('glass',level*.78,vary(),pan,.019,cut)
 if(kind==='ground'||kind==='roof')play('rubble',level*.72,kind==='roof'?1.12:.77,pan,.028,cut)
 if(kind==='enemy'||kind==='roof')play(choose('latch'),level*.55,.77,pan,.044,cut)
 }
 if(heavy){
 const band=distance<21?0:distance<78?1:2
 play(choose('detonation'+band,2),level,vary(),pan,0,cut)
 }
 else play(choose('burst',4),level*.32,.72*vary(),pan,.012,Math.min(3500,cut))
 }
 function swing(side,duration,index){
 play('swipe',index===3?.58:.4,.9*vary(),side*.46,Math.max(0,duration-.19))
 }
 let nextPulse=-Infinity,lastGun=-Infinity,lastLaunch=-Infinity
 function cue(event,side=0){
 const now=ctx.currentTime
 switch(event){
 case 'enemy0':play('drive',.24,1.12,side);play(choose('latch'),.17,.93,side,.11);break
 case 'enemy1':play('vent',.26,.64,side);play('drive',.18,.74,side,.16);break
 case 'enemy3':play('rush',.28,.57,side);play(choose('latch'),.22,.61,side,.18);break
 case 'enemy4':play('swipe',.26,.95,side);break
 case 'enemy5':play('vent',.19,1.44,side);play('swipe',.15,1.34,side,.08);break
 case 'transform':
 play('mark1',.36,.71,-.35)
 play('slide',.52,1-side*.08)
 play('drive',.31,.86+.13*side,.35)
 break
 case 'detent':play(choose('latch'),.34,1.22,-.33);break
 case 'seated':
 play('acquired',.38,.72,.38)
 play(choose('latch'),.55,.79+.08*side,-.18)
 play('burst2',.32,.65,-.16,.018,1700)
 break
 case 'reach':play('drive',.46,1.24*vary());break
 case 'clamp':
 play(choose('latch'),.67,vary(),-.16)
 play(choose('hit'),.48,.86,.12,.017)
 break
 case 'throw':
 play('drive',.62,.89*vary(),side*.43)
 play('vent',.24,1.16,-side*.44,.043)
 break
 case 'boost':play('rush',.54,.86*vary());break
 case 'brake':play('vent',.37,.86);break
 case 'jump':play('swipe',.34,1.32);break
 case 'flyby':{
 const pass=play('rush',.49,1.47,side*.86,0,5400)
 if(pass){
 const t=ctx.currentTime
 pass.source.playbackRate.setValueAtTime(1.47,t)
 pass.source.playbackRate.exponentialRampToValueAtTime(.54,t+.29)
 pass.panner?.pan.linearRampToValueAtTime(-side*.54,t+.31)
 }
 play('pressure',.31,1.36,side*.4,0,480)
 break
 }
 case 'roll':play('swipe',.52,.72,side*.6);break
 case 'return':play(choose('latch'),.45,1.38);play('drive',.48,1.33,side,.065);break
 case 'novaBlast':play('rolloff',.75,.55,0,.24,1200);play('pressure',.92,.66);play('rubble',.69,.67,.2,.15);play('ignition',.54,.59,-.28,.08);break
 case 'ignite':play('swipe',.51,.57);play('pressure',.78,.87);play('drive',.64,1.55,0,.06);break
 case 'smash':play(choose('hit'),.47,.81+.065*side,side%2?.42:-.42);play('ignition',.56,.78+side*.045);play('pressure',.48,.94+side*.06);break
 case 'spool':{
 const drop=play('slide',.56,1.28,0,0,2400)
 if(drop){
 const now=ctx.currentTime
 drop.source.playbackRate.setValueAtTime(1.28,now)
 drop.source.playbackRate.exponentialRampToValueAtTime(.24,now+.49)
 }
 break
 }
 case 'warp':
 play('pressure',.94,.78)
 play('ignition',.54,.76,0,.025)
 play('rush',.58,.85,-.69,.064)
 play('rush',.48,.67,.71,.108)
 break
 case 'emp':{
 const t=ctx.currentTime
 radio.frequency.cancelScheduledValues(t)
 radio.frequency.setTargetAtTime(290,t+.045,.027)
 radio.frequency.setTargetAtTime(20000,t+.51,.29)
 }
 play('slide',.6,.57);play('pressure',.47,1.1);break
 case 'launch':
 if(now-lastLaunch>=.055){lastLaunch=now;departure(1)}
 break
 case 'salvo':departure(side||1);break
 case 'intercept':departure(side,true);break
 case 'collapse':play('rubble',.39,.66);break
 case 'charge':play('drive',.37,.63);break
 case 'trackTone':
 case 'breakTone':{
 const urgent=event==='breakTone',approach=clamp(side)
 // Use one audio-clock gap across all missiles and both warning states.
 // Never queue missed pulses or interrupt a pulse already in flight.
 if(muted||now<nextPulse)break
 const pitch=.91*Math.pow(1.4,approach)
 duck(urgent?.47:.62,urgent?.14:.09)
 if(play(event,urgent?.205:.165,pitch)){
 nextPulse=ctx.currentTime+sounds[event].duration/pitch+.085
 }
 break
 }
 case 'alert':
 duck(.38,.34)
 play('warning',.42,1.32);play('warning',.39,1.11,0,.115);play('warning',.36,.91,0,.23)
 break
 case 'locked':
 if(ctx.currentTime-lastWarning<.41)break
 duck(.58,.21)
 lastWarning=ctx.currentTime
 play('warning',.32,.89,side);play('warning',.29,1.22,side,.126)
 break
 case 'mark':
 play(choose('mark',4),side%5===0?.225:.142,(.91+side*.009)*vary())
 if(side===20)play('acquired',.44,1,0,.026)
 break
 case 'confirm':play('acquired',.27,1.35);break
 case 'scan':play('vent',.21,.76);play('tick',.11,1.22,0,.061);break
 case 'cannon':
 if(now-lastGun<.045)break
 lastGun=now
 play('burst2',.29,.58*vary(),-side*.24,.009,730);play(choose('burst',4),.63,vary(),side*.14);break
 case 'tick':play('tick',.085,vary());break
 }
 }
 return {update,impact,swing,cue,dialogue}
}
