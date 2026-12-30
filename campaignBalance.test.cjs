const assert=require('node:assert/strict')
const T=require('three')
const {buildSync}=require('esbuild')
const nodes={}
function element(){return {classList:{toggle(){}},style:{},append(){},remove(){}}}
global.document={getElementById:id=>nodes[id]??=element(),createElement:element}
global.localStorage={setItem(key,value){this[key]=value},getItem(key){return this[key]}}
function load(file){
 const js=buildSync({entryPoints:[file],platform:'node',external:['three'],bundle:true,write:false,loader:{'.pcm':'binary'}})
 const mod={}
 new Function('module','require',js.outputFiles[0].text)(mod,require)
 return mod.exports
}
for(const sector of ['bay','ice','fire']){
 global.location={search:'?explore=bay&sector='+sector}
 const {blackTide}=load('blackTide.js')
 const {campaign}=load('campaign.js')
 const cam=new T.PerspectiveCamera(),pos=new T.Vector3(0,88,0)
 const sites=Array.from({length:sector==='fire'?4:3},(_,x)=>({x,z:0,h:10,max:20,life:20}))
 const city=sector==='bay'?{solid:[{ship:true},...sites]}:{solid:[],sites}
 sites[0].ship=true;sites[1].kind=sites[2].kind='Depot'
 let hp=20,launched
 const foes=[],noop=()=>{},score=()=>({hp,points:500,kills:1})
 const carrier={status:'',start(x,z,options){launched=options}}
 const raid=blackTide(new T.Scene(),city,{foes,carrier,spawn(w){for(const item of w)foes.push({h:1,type:item[0],visible:true,g:new T.Group()})},message:noop,cue:noop,reward:noop,score},pos,cam,{})
 raid.resume(2)
 if(sector==='ice'){
 raid.tick(10)
 assert.equal(foes.length,6)
 hp=100
 for(const t of [23,36,49,62]){
 foes.splice(sites.length)
 raid.tick(t)
 assert.equal(foes.length,t===62?3:5)
 }
 hp=20
 for(const s of sites)s.falling=true
 raid.tick(63)
 assert.equal(foes.filter(f=>f.type===3).length,1)
 }else{
 sites[0].falling=sites[1].falling=true
 raid.tick(1)
 assert.equal(foes.length,sites.length-2+3)
 for(const s of sites)s.falling=true
 raid.tick(2)
 assert.equal(launched.sabotage,false)
 }
 const bay={active:true,raid:true,phase:0}
 const clips=[],mix=[]
 const ctx={currentTime:0,createBuffer:(n,length,sampleRate)=>({sampleRate,duration:length/sampleRate,getChannelData:()=>new Float32Array(length)}),
 createGain:()=>({gain:{setTargetAtTime:noop},connect:noop}),createBufferSource:()=>({connect:noop,disconnect:noop,stop:noop,start:(when,t,d)=>clips.push([t,d])})}
 const ui=campaign({bay,cam,score,release:noop,finish:noop,audio:()=>ctx,mix:()=>({dialogue:d=>mix.push(d)})})
 ui.prepare();ui.report(0);ui.report(7)
 for(const stage of [1,2,3,4]){bay.phase=stage;ui.report(10)}
 assert.equal(JSON.parse(localStorage['vertex.sortie.v1.'+sector]).fastest,30)
 assert.equal(clips.length,sector==='bay'?4:5)
 assert.deepEqual(mix.filter(x=>x>0).map(n=>Math.floor(n*10)),clips.map(([t,d],i)=>Math.floor((d+(i===0||i===clips.length-1?.045:.21))*10)))
 for(const [i,[t,d]] of clips.entries()){
 assert.ok(d>1&&d<7)
 if(i)assert.ok(t>=clips[i-1][0]+clips[i-1][1]-1e-5)
 }
 assert.equal(nodes.comms.hidden,true)
 ui.report(5);ui.menu()
 assert.match(nodes.results.textContent,/Best 0:30/)
 console.log(sector,'pressure, radio and full-run clock passed')
}
