// Use one noise buffer for continuous airflow and the short transients of impacts.
export function turbine(ctx){
 const noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
 const samples=noise.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=2*Math.random()-1
 const master=ctx.createGain()
 master.gain.value=0
 master.connect(ctx.destination)
 function layer(type,hz,volume){
 const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
 source.buffer=noise;source.loop=true
 filter.type=type;filter.frequency.value=hz;filter.Q.value=.72
 gain.gain.value=volume
 source.connect(filter).connect(gain).connect(master);source.start()
 return filter
 }
 const wind=layer('bandpass',800,.13),jet=layer('lowpass',240,.28)
 const rotor=ctx.createOscillator(),hum=ctx.createGain()
 hum.gain.value=.019
 rotor.connect(hum).connect(master);rotor.start()
 function update(active,speed,turn){
 const t=ctx.currentTime,v=Math.min(1,Math.max(0,speed/54))
 master.gain.setTargetAtTime(active?.18+.71*v:0,t,.085)
 wind.frequency.setTargetAtTime(420+1980*v+380*Math.abs(turn),t,.17)
 jet.frequency.setTargetAtTime(200+450*v,t,.22)
 rotor.frequency.setTargetAtTime(62+74*v,t,.26)
 }
 function impact(large,distance,pan){
 const t=ctx.currentTime,duration=large?.94:.33
 const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
 source.buffer=noise
 filter.type='lowpass'
 filter.frequency.setValueAtTime(large?3900:5800,t)
 filter.frequency.exponentialRampToValueAtTime(105,t+duration)
 gain.gain.setValueAtTime((large?.88:.38)/(1+distance/55),t)
 gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
 source.connect(filter).connect(gain)
 if(ctx.createStereoPanner){
 const stereo=ctx.createStereoPanner()
 stereo.pan.value=Math.min(1,Math.max(-1,pan))
 gain.connect(stereo).connect(ctx.destination)
 }else gain.connect(ctx.destination)
 source.start(t,Math.random()*.75,duration)
 }
 return {update,impact}
}
