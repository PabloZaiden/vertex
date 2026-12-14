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

// Short synthesized cues keep long bursts clear of the impact samples.
function synth(name,seconds,sample){
 clips[name]=Float32Array.from({length:Math.ceil(rate*seconds)},(_,i)=>{
 const t=i/rate
 return sample(t)*Math.min(1,i/18,(seconds-t)*200)
 })
}
const wave=cycles=>Math.sin(2*Math.PI*cycles)
for(let i=0;i<3;i++){
 let seed=71+i*347,low=0
 synth('burst'+i,.148,t=>{
 seed=seed*16807%2147483647
 const noise=seed/1073741824-1
 low+=.34*(noise-low)
 const punch=wave(115*t+2.2*(1-Math.exp(-95*t)))
 const snap=(noise-low)*Math.exp(-185*t)
 const metal=wave(735*t)*Math.exp(-110*Math.abs(t-.026))
 return Math.tanh(1.5*punch*Math.exp(-34*t)+2.1*low*Math.exp(-43*t)+snap+.22*metal)
 })
}
synth('mark',.085,t=>(wave(850*t+1.7*(1-Math.exp(-80*t)))+.22*wave(1700*t))*Math.exp(-46*t))
synth('acquired',.2,t=>(wave(1320*t)+.55*wave(1760*t))*Math.exp(-18*t))

export function turbine(ctx){
 const sounds={}
 for(const [name,pcm] of Object.entries(clips)){
 const buffer=ctx.createBuffer(1,pcm.length,rate)
 buffer.copyToChannel(pcm,0)
 sounds[name]=buffer
 }
 const gain=(value,dest)=>{
 const node=ctx.createGain()
 node.gain.value=value;node.connect(dest);return node
 }
 const output=gain(.84,ctx.destination)
 const compressor=ctx.createDynamicsCompressor()
 compressor.threshold.value=-13;compressor.ratio.value=5;compressor.knee.value=9
 compressor.attack.value=.003;compressor.release.value=.105
 compressor.connect(output)
 const events=gain(.94,compressor),ambient=gain(1,compressor)
 // Dark, asymmetric early reflections give metal a sense of open space.
 // No feedback, so bursts during a large encounter cannot build up a drone.
 for(const [delay,volume,pan] of [[.049,.135,-.72],[.086,.097,.72],[.145,.058,-.33]]){
 const tap=ctx.createDelay(.2),low=ctx.createBiquadFilter()
 tap.delayTime.value=delay;low.frequency.value=2850
 events.connect(tap).connect(low)
 if(ctx.createStereoPanner){
 const p=ctx.createStereoPanner();p.pan.value=pan;low.connect(p).connect(gain(volume,compressor))
 }else low.connect(gain(volume,compressor))
 }
 let muted=false
 const active=new Set(),last=new Map()
 const choose=(name,count=3)=>{
 const previous=last.get(name)
 const next=previous===undefined?Math.floor(Math.random()*count):(previous+1+Math.floor(Math.random()*(count-1)))%count
 last.set(name,next);return name+next
 }
 function play(name,volume,pitch=1,pan=0,delay=0,cutoff=0,loop=false){
 if(!loop&&(muted||active.size>=32))return
 const source=ctx.createBufferSource(),level=gain(volume,loop?ambient:events)
 source.buffer=sounds[name];source.playbackRate.value=pitch
 let end=source
 if(cutoff){
 const filter=ctx.createBiquadFilter()
 filter.frequency.value=cutoff;filter.Q.value=-2
 end=end.connect(filter)
 }
 if(pan&&ctx.createStereoPanner){
 const p=ctx.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan))
 end=end.connect(p)
 }
 end.connect(level)
 if(loop)source.loop=true
 else{
 active.add(source)
 source.onended=()=>{active.delete(source);source.disconnect();level.disconnect()}
 }
 source.start(ctx.currentTime+delay)
 return {source,level}
 }
 const wind=play('wind',0,1,0,0,0,true),core=play('core',0,1,0,0,0,true)
 const strain=play('strain',0,1,0,0,0,true)
 let gripping=false
 function update(running,speed,turn,grip){
 const now=ctx.currentTime
 if(muted===running){
 muted=!running
 output.gain.setTargetAtTime(running?.84:0,now,.012)
 if(!running)for(const src of active)src.stop(now+.05)
 }
 if(!running){gripping=false;strain.level.gain.value=0;return}
 const v=Math.min(1,Math.max(0,speed/62))
 const held=grip?.phase==='brace'||grip?.phase==='drive'
 const load=held?grip.charge:0
 if(gripping&&!held&&grip?.phase==='idle')play('vent',.14,1.18)
 gripping=held
 for(const [layer,level,pitch,time] of [
 [wind,.012+.147*v+.028*Math.abs(turn),.56+.58*v,.13],
 [core,.033+.16*v,.63+.68*v,.115],
 [strain,held?.072+.138*load:0,.69+.62*load,held?.048:.021]
 ]){
 layer.level.gain.setTargetAtTime(level,now,time)
 layer.source.playbackRate.setTargetAtTime(pitch,now,time)
 }
 }
 const vary=()=>.94+Math.random()*.12
 let lastBlast=-1,lastHit=-1
 function impact(kind,distance,pan){
 const t=ctx.currentTime
 const far=1/(1+distance/89),cut=2500+far*8400
 const level=.27+.73*far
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
 if(heavy)play(choose('blast',2),level*.73,vary(),pan,.011,cut)
 else play(choose('hit'),level*.61,vary(),pan,0,cut)
 }
 function swing(side,duration,index){
 play('swipe',index===3?.58:.4,.9*vary(),side*.46,Math.max(0,duration-.19))
 }
 function cue(event,side=0){
 switch(event){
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
 case 'roll':play('swipe',.52,.72,side*.6);break
 case 'return':play(choose('latch'),.45,1.38);play('drive',.48,1.33,side,.065);break
 case 'launch':play('rush',.44,1.43*vary(),side*.56);break
 case 'salvo':
 for(let i=0;i<4;i++)play('rush',.25,1.42*vary(),i%2?.62:-.62,i*.062)
 break
 case 'collapse':play('rubble',.39,.66);break
 case 'charge':play('drive',.37,.63);break
 case 'alert':
 ambient.gain.cancelScheduledValues(ctx.currentTime)
 ambient.gain.setTargetAtTime(.32,ctx.currentTime,.014)
 ambient.gain.setTargetAtTime(1,ctx.currentTime+.32,.12)
 play('warning',.19);play('warning',.17,1.19,0,.125)
 break
 case 'locked':play('mark',.125,.62,side);play('mark',.115,.51,side,.084);break
 case 'mark':
 play('mark',.107,2**(Math.floor((side-1)/4)*2/12))
 if(side===20)play('acquired',.105,1,0,.045)
 break
 case 'confirm':play('tick',.089,1.09);play('tick',.067,1.63,0,.072);break
 case 'scan':play('vent',.21,.76);play('tick',.11,1.22,0,.061);break
 case 'cannon':play(choose('burst'),.37,vary(),side*.18);break
 case 'tick':play('tick',.085,vary());break
 }
 }
 return {update,impact,swing,cue}
}
