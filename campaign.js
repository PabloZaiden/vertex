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
export function campaign({bay,cam,release,score,retry,finish}){
 const panel=$('film'),radio=$('comms'),skip=$('skipShot')
 const eye=cam.position.clone(),orientation=cam.quaternion.clone()
 let elapsed=0,film='',seen=-1,fov=59,stamp=0,saved=read(sector)
 const toggle=$('radioVoice')
 try{toggle.checked=localStorage.vertexVoice!=='0'}catch{}
 toggle.onchange=()=>{try{localStorage.vertexVoice=toggle.checked?'1':'0'}catch{}}
 function voice(text){
 try{
 const synth=window.speechSynthesis
 if(!synth||!toggle.checked)return
 synth.cancel()
 const line=new SpeechSynthesisUtterance(text)
 line.lang='en-US';line.rate=1.06;line.volume=.85
 const local=synth.getVoices().find(v=>v.localService&&v.lang.startsWith('en'))
 if(local)line.voice=local
 synth.speak(line)
 }catch{}
 }
 function silence(){
 try{window.speechSynthesis?.cancel()}catch{}
 radio.hidden=true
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
 release();film=mode;elapsed=0
 eye.copy(cam.position);orientation.copy(cam.quaternion);fov=cam.fov
 $('hud').hidden=true;panel.hidden=false
 $('sceneTitle').textContent=mode==='in'?route.title:'Mission complete'
 $('sceneTag').textContent=route.place
 $('sceneText').textContent=mode==='in'?route.brief:route.orders[3]
 voice($('sceneText').textContent)
 }
 function view(dt){
 elapsed+=dt
 const intro=film==='in',duration=intro?7:5
 if(elapsed>=duration){skipFilm();return false}
 const t=elapsed/duration,[x,z]=route.boss
 if(intro&&t<.57){
 const u=t/.57
 if(sector==='ice'){
 const [,x,y,z,a,b,c]=polarShots[0]
 cam.position.set(x+u*25,y-u*19,z-u*24)
 cam.lookAt(a+u*19,b,c)
 }else{
 cam.position.set(-123+u*112,144-u*74,320-u*221)
 cam.lookAt(sector==='bay'?-170:-270,68,sector==='bay'?-900:30)
 }
 }else if(intro){
 const u=(t-.57)/.43
 cam.position.set(8-u*2,30+u*2,425+u*15)
 cam.lookAt(0,28,435)
 }else{
 cam.position.set(x+270*Math.sin(t*1.1),94+t*109,z+242*Math.cos(t))
 cam.lookAt(x,66,z)
 }
 cam.fov=intro&&t<.57&&sector==='ice'?polarShots[0][7]:48;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 return true
 }
 function report(dt){
 if(!bay.active||!bay.raid)return false
 if(film)return view(dt)
 const stage=bay.phase
 if(stage!==seen){
 seen=stage
 if(!stage){show('in');return view(0)}
 if(stage>=2){
 saved={stage,...score(),best:saved?.best||0}
 if(stage===4)saved.best=Math.max(saved.best,saved.points)
 try{localStorage.setItem(key(sector),JSON.stringify(saved))}catch{}
 }
 if(stage===4){show('out');return view(0)}
 radio.textContent='ATLAS   /   '+route.orders[stage-1]
 radio.hidden=false;stamp=5
 voice(route.orders[stage-1])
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
 $('results').textContent=route.title+'   /   '+kills+' kills   ·   '+points+' pts'
 if(won){
 $('title').textContent='VICTORY'
 if(route.next)$('nextSortie').textContent='Next · '+sorties[route.next].title
 }
 }
 for(const id of Object.keys(sorties)){
 const record=read(id)
 $('card-'+id).textContent=record?.best?'✓ '+record.best+' PTS':sorties[id].place
 }
 }
 $('checkpoint').onclick=()=>{if(saved&&saved.stage<4)retry(saved)}
 $('nextSortie').onclick=()=>{$('freeFlight').checked=false;$(route.next==='fire'?'fireSector':route.next).click()}
 return {report,menu,reset(){close();seen=-1;silence()},interrupt(){close();silence()},get active(){return !!film}}
}
