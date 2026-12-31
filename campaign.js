import stormShots from './meridianViews.json'
import {grade,better,unlock} from './career.js'
import cues from './assets/atlas.json'
import pcm from './assets/atlas.pcm'
import fireShots from './redlineViews.json'
import polarShots from './whiteoutViews.json'
import {sector,route,sorties} from './sectors.js'
const $=id=>document.getElementById(id)
const key=id=>'vertex.sortie.v1.'+id
function read(id){
 try{
 const record=JSON.parse(localStorage.getItem(key(id)))
 if(record&&[2,3,4].includes(record.stage)&&Number.isSafeInteger(record.kills)&&Number.isSafeInteger(record.points))return record
 }catch{}
}
export function campaign({bay,cam,release,audio,mix,soundtrack,score,retry,finish}){
 const shots=sector==='storm'?stormShots:sector==='ice'?polarShots:fireShots
 const panel=$('film'),radio=$('comms'),skip=$('skipShot')
 const eye=cam.position.clone(),orientation=cam.quaternion.clone()
 let elapsed=0,film='',seen=-1,fov=59,stamp=0,saved=read(sector)
 const toggle=$('radioVoice')
 try{toggle.checked=localStorage.vertexVoice!=='0'}catch{}
 toggle.onchange=()=>{if(!toggle.checked)stop();try{localStorage.vertexVoice=toggle.checked?'1':'0'}catch{}}
 let buffer,bus,speaker,seconds=0,resumed=false
 function prepare(){
 const ctx=audio()
 if(buffer||!ctx||!bay.active||!bay.raid)return
 const bank=cues[sector],rate=24000
 if(!bank)return
 const count=bank[4][0]+bank[4][1]-bank[0][0]
 const data=new DataView(pcm.buffer,pcm.byteOffset+bank[0][0]*2,count*2)
 buffer=ctx.createBuffer(1,count,rate)
 const out=buffer.getChannelData(0)
 for(let i=0;i<count;i++)out[i]=data.getInt16(i*2,true)/32768
 bus=ctx.createGain();bus.gain.value=.77;bus.connect(ctx.destination)
 }
 function stop(){
 if(!speaker)return
 const now=audio().currentTime
 speaker.fade.gain.setTargetAtTime(0,now,.004)
 speaker.source.stop(now+.024)
 speaker=null
 mix().dialogue(0)
 soundtrack?.dialogue(0)
 }
 function voice(stage){
 stop()
 const clip=cues[sector]?.[stage]
 if(!buffer||!toggle.checked||!clip)return
 const ctx=audio(),source=ctx.createBufferSource(),fade=ctx.createGain()
 const duration=clip[1]/buffer.sampleRate
 const offset=(clip[0]-cues[sector][0][0])/buffer.sampleRate
 const delay=stage>0&&stage<4?.21:.045
 source.buffer=buffer;source.connect(fade);fade.connect(bus)
 source.onended=()=>{
 source.disconnect();fade.disconnect()
 if(speaker?.source===source)speaker=null
 }
 speaker={source,fade}
 mix().dialogue(delay+duration)
 soundtrack?.dialogue(delay+duration)
 source.start(ctx.currentTime+delay,offset,duration)
 }
 function silence(){
 stop()
 radio.hidden=true
 }
 function clock(s){
 return Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
 }
 function close(){
 if(!film)return
 cam.position.copy(eye);cam.quaternion.copy(orientation);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 panel.hidden=true;$('hud').hidden=false
 film='';silence();release()
 }
 function skipFilm(){
 const done=film==='out'
 close()
 if(done)finish()
 }
 skip.onclick=skipFilm
 function show(mode){
 release();silence();film=mode;elapsed=0
 eye.copy(cam.position);orientation.copy(cam.quaternion);fov=cam.fov
 $('hud').hidden=true;panel.hidden=false
 const complete=mode==='out'&&!route.next&&['ice','bay','fire'].every(id=>read(id)?.best)
 $('sceneTitle').textContent=mode==='in'?route.title:complete?'Campaign complete':'Mission complete'
 $('sceneTag').textContent=mode==='out'&&route.next?'Next · '+sorties[route.next].place:route.place
 $('sceneText').textContent=mode==='in'?route.brief:route.orders[3]
 voice(mode==='in'?0:4)
 }
 function view(dt){
 elapsed+=dt
 const intro=film==='in',duration=intro?7:5
 if(elapsed>=duration){skipFilm();return false}
 const t=elapsed/duration,[x,z]=route.boss
 if(intro&&t<.57){
 const u=t/.57
 if(sector!=='bay'){
 const [,x,y,z,a,b,c]=shots[0]
 cam.position.set(x+u*25,y-u*19,z-u*24)
 cam.lookAt(a+u*19,b,c)
 }else{
 cam.position.set(-123+u*112,144-u*74,320-u*221)
 cam.lookAt(-170,68,-900)
 }
 }else if(intro){
 const u=(t-.57)/.43
 cam.position.set(8-u*2,30+u*2,425+u*15)
 cam.lookAt(0,28,435)
 }else{
 cam.position.set(x+270*Math.sin(t*1.1),94+t*109,z+242*Math.cos(t))
 cam.lookAt(x,66,z)
 }
 cam.fov=intro&&t<.57&&sector!=='bay'?shots[0][7]:48;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 return true
 }
 function report(dt){
 if(!bay.active||!bay.raid)return false
 if(film)return view(dt)
 const stage=bay.phase
 if(seen>0&&seen<4)seconds+=dt
 if(stage!==seen){
 seen=stage
 if(!stage){show('in');return view(0)}
 if(stage>=2){
 saved={stage,...score(),rank:saved?.rank,ace:saved?.ace,seconds,sabotage:bay.sabotage,best:saved?.best||0,fastest:saved?.fastest||0}
 if(stage===4&&!resumed&&seconds>0)saved.fastest=Math.min(seconds,saved.fastest||Infinity)
 if(stage===4){
 const par={bay:180,ice:200,fire:225,storm:210}[sector]
 saved.result=grade(seconds,saved.hp,resumed,par)
 saved.rank=better(saved.rank,saved.result)
 if(saved.challenge==='ace'&&!resumed)saved.ace=true
 }
 if(stage===4)saved.best=Math.max(saved.best,saved.points)
 try{localStorage.setItem(key(sector),JSON.stringify(saved))}catch{}
 }
 if(stage===4){show('out');return view(0)}
 radio.textContent='ATLAS   /   '+route.orders[stage-1]
 radio.hidden=false;stamp=5
 voice(stage)
 }
 stamp-=dt
 if(stamp<=0)radio.hidden=true
 return false
 }
 function menu(){
 silence()
 const mission=bay.active&&bay.raid
 const won=mission&&bay.phase===4
 $('checkpoint').hidden=!mission||!saved||saved.stage===4||won
 $('nextSortie').hidden=!won||!route.next
 $('results').hidden=!mission||!bay.phase
 if(mission){
 const {kills,points}=score()
 $('results').textContent=route.title+'   /   '+kills+' kills   ·   '+points+' pts · '+clock(seconds)+(resumed?' · Checkpoint':won?' · Best '+clock(saved.fastest):'')
 if(won){
 $('results').textContent+=' · Rank '+saved.result+' · '+(saved.challenge||'standard')
 $('title').textContent='VICTORY'
 if(route.next)$('nextSortie').textContent='Next · '+sorties[route.next].title
 }
 }
 let clears=0
 unlock($('difficulty'))
 for(const id of Object.keys(sorties)){
 const record=read(id)
 if(record?.best)clears++
 $('card-'+id).textContent=record?.best?(record.ace?'★ ':'✓ ')+(record.rank||'')+'  '+record.best+' PTS':sorties[id].place
 }
 $('medals').textContent=['CADET','WINGMAN','LEADER','CAPTAIN','COMMANDER'][clears]+'  '+clears+'/4'
 }
 $('checkpoint').onclick=()=>{if(saved&&saved.stage<4){retry(saved);seconds=saved.seconds||0;resumed=true}}
 $('nextSortie').onclick=()=>{$('freeFlight').checked=false;$(route.next==='fire'?'fireSector':route.next).click()}
 return {prepare,report,menu,reset(){seconds=0;resumed=false;close();seen=-1;silence()},interrupt(){close();silence()},get active(){return !!film}}
}
