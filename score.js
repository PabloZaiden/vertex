import track from './assets/flight-score.mp3'

// Fold the tail into the head once, before flight. Each repeating cue
// wraps back to the end of its crossfade without a hard splice.
const starts=[0,28,56],blend=.42
let bank
export async function preloadScore(lite=false){
 if(bank||!globalThis.OfflineAudioContext)return
 try{
 const ctx=new OfflineAudioContext(2,1,lite?16000:24000)
 const audio=await ctx.decodeAudioData(track.slice().buffer)
 if(audio.duration<99)throw Error('Truncated score')
 const rate=audio.sampleRate,n=Math.round(blend*rate)
 for(let channel=0;channel<audio.numberOfChannels;channel++){
 const data=audio.getChannelData(channel)
 for(const start of starts){
 const head=start*rate,tail=head+28*rate-n
 for(let i=0;i<n;i++){
 const w=.5-.5*Math.cos(Math.PI*i/n)
 data[tail+i]+=(data[head+i]-data[tail+i])*w
 }
 }
 }
 bank=audio
 }catch(e){console.warn('Score unavailable',e)}
}
export function music(){
 const control=document.getElementById('music')
 let ctx,master,bus,ending,last=-1,enabled=true
 const layers=[]
 try{enabled=localStorage.vertexMusic!=='0'}catch{}
 control.checked=enabled
 control.onchange=()=>{
 enabled=control.checked
 try{localStorage.vertexMusic=enabled?'1':'0'}catch{}
 if(master)master.gain.setTargetAtTime(enabled?.27:0,ctx.currentTime,.045)
 }
 function attach(context){
 if(ctx||!bank)return
 ctx=context
 master=ctx.createGain();master.gain.value=enabled?.27:0;master.connect(ctx.destination)
 bus=ctx.createGain();bus.connect(master)
 for(const start of starts){
 const source=ctx.createBufferSource(),gain=ctx.createGain()
 source.buffer=bank;source.loop=true;source.loopStart=start+blend;source.loopEnd=start+28
 gain.gain.value=0;source.connect(gain);gain.connect(bus)
 source.start(0,start);layers.push(gain.gain)
 }
 }
 function dialogue(duration){
 if(!ctx)return
 const now=ctx.currentTime
 bus.gain.cancelScheduledValues(now)
 if(duration>0)bus.gain.setTargetAtTime(.34,now,.025)
 bus.gain.setTargetAtTime(1,now+duration,.18)
 }
 function set(state){
 if(!ctx||last===state)return
 last=state
 const now=ctx.currentTime
 layers.forEach((gain,i)=>gain.setTargetAtTime(i===state?1:0,now,state<0?.036:.32))
 if(ending){
 ending.fade.gain.setTargetAtTime(0,now,.02)
 ending.source.stop(now+.12);ending=null
 }
 if(state===3){
 const source=ctx.createBufferSource(),fade=ctx.createGain()
 source.buffer=bank;source.connect(fade);fade.connect(bus)
 fade.gain.value=0;fade.gain.setTargetAtTime(1,now,.08)
 source.onended=()=>{source.disconnect();fade.disconnect()}
 source.start(now,84)
 ending={source,fade}
 }
 }
 return {attach,set,dialogue}
}
