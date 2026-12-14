// Run with a directory containing the unpacked Kenney bank and two Ogg files.
// Source links and licences are in assets/README.md. Requires ffmpeg on PATH.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process')
const hz=32000,root=process.argv[2],dest=path.resolve(__dirname,'../assets')
const cache=new Map(),cues={},bank=[]
function source(name){
 if(!cache.has(name)){
 const raw=execFileSync('ffmpeg',['-v','error','-i',path.join(root,name+'.ogg'),'-ac','1','-ar',String(hz),'-f','f32le','-'],{maxBuffer:48<<20})
 cache.set(name,new Float32Array(raw.buffer,raw.byteOffset,raw.length/4))
 }
 return cache.get(name)
}
function normalize(x){
 let peak=.0001
 for(const v of x)peak=Math.max(peak,Math.abs(v))
 return x.map(v=>v/peak)
}
const frames=t=>Math.round(hz*t)
function clip(name,duration,layers){
 const mix=new Float32Array(frames(duration))
 for(const [file,offset,delay,pitch,gain,lo,hi,decay,attack=.001] of layers){
 const data=source(file),start=frames(offset)
 let low=0,high=0
 const k=1-Math.exp(-2*Math.PI*lo/hz),h=1-Math.exp(-2*Math.PI*hi/hz)
 const signal=new Float32Array(mix.length-frames(delay))
 for(let i=0;i<signal.length;i++){
 const t=i/hz,p=start+i*pitch,a=Math.floor(p)
 const v=(data[a]||0)*(1-p+a)+(data[a+1]||0)*(p-a)
 high+=h*(v-high);low+=k*(high-low)
 signal[i]=(high-low)*Math.min(1,t/attack)*Math.exp(-t*decay)
 }
 normalize(signal).forEach((v,i)=>mix[i+frames(delay)]+=gain*v)
 }
 const pcm=Buffer.alloc(mix.length*2)
 normalize(mix).forEach((v,i)=>pcm.writeInt16LE(Math.round(30300*v*Math.min(1,(mix.length-i)/frames(Math.min(.048,duration*.28)))),i*2))
 cues[name]=[bank.reduce((n,p)=>n+p.length/2,0),mix.length]
 bank.push(pcm)
}
const thunder='Rhumphries_-_rbh-thunder-storm',sky='Fireworks'
const sample=(name,i)=>'Audio/impact'+name+'_00'+i
for(let i=0;i<4;i++){
 const pop=[96.415,76.855,87.15,84.07][i]-.005
 const crack=[85.325,17.345,18.105,44.3][i]-.005
 clip('burst'+i,.48,[
 [sky,pop,0,.84,.63,660,9100,32],
 [thunder,crack,.003,.83,1,82,2400,15],
 [sample('Punch_heavy',i),0,0,.79,.82,56,740,16],
 [sample('Soft_heavy',i),0,.046,1.25,.26,220,4200,24],
 [thunder,crack+.06,.079,1.13,.29,120,1550,9,.016]])
 // Short, dry tactile detent. The full rack gets a separate closing gesture.
 clip('mark'+i,.091,[
 [sample('Wood_light',i),0,0,1.84,.75,710,6200,57],
 [sample('Soft_medium',i),0,.004,1.15,.76,235,1730,41],
 [sky,pop,.012,1.37,.23,3500,10900,54]])
}
clip('acquired',.34,[
 [sky,87.145,0,.62,.34,1800,7800,16],
 [sample('Punch_medium',2),0,.035,.87,1,130,1100,12],
 [sample('Wood_light',3),0,.061,1.61,.35,800,4800,35]])
clip('warning',.26,[
 [sky,84.065,0,.56,.59,600,2400,14],
 [thunder,17.34,0,1.86,.73,180,790,14],
 [sky,76.85,.043,.73,.28,1300,3200,17]])
for(let i=0;i<2;i++){
 clip('depart'+i,1.12,[
 [sky,i?87.145:76.85,0,.69,.61,220,5900,13],
 [thunder,i?17.34:85.32,.005,.91,.98,60,1800,6],
 [sky,i?57.04:14.18,.025,1.05,.43,235,3850,3.6,.075],
 [thunder,i?5.04:18.08,.095,.78,.72,63,1050,3.7,.07]])
}
clip('rolloff',2.15,[[thunder,4.872,0,.79,1,45,4500,1.62],[sky,96.41,.012,.52,.26,440,5900,9]])
fs.writeFileSync(path.join(dest,'combat.pcm'),Buffer.concat(bank))
fs.writeFileSync(path.join(dest,'combat.json'),JSON.stringify({hz,cues},null,2)+'\n')
