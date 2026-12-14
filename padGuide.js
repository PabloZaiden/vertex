const $=id=>document.getElementById(id)
const xbox=['A','B','X','Y','LB','RB','LT','RT','View','Menu','LS','RS','↑','↓','←','→']
const play=['✕','○','□','△','L1','R1','L2','R2','Create','Options','L3','R3','↑','↓','←','→']
const moves=[[6,'Brake'],[7,'Accelerate'],['left','Steer / move'],['right','Camera'],[10,'Turn 180°'],[11,'Focus / free'],[0,'Jump / navigate'],[4,'Land / launch']]
const actions=[[1,'Dodge'],[5,'Missiles'],[2,'Punch / return'],[3,'Grab / throw'],[12,'Nova'],[13,'Scan'],[14,'Switch target'],[8,'Map'],[9,'Pause']]

function diagram(ps){
 const names=ps?play:xbox
 const left=ps?[149,199]:[94,128],d=ps?[91,128]:[149,199]
 const stick=(x,y,i)=>`<g transform="translate(${x} ${y})"><circle r="37" fill="#071320" stroke="#638199"/>
 <g data-axis="${i}"><circle r="29" fill="url(#knob)" stroke="#b9cede"/><circle r="22" stroke="#5e788e" fill="#172c39"/><text data-key="${i+10}" y="6">${names[i+10]}</text></g></g>`
 const key=(i,x,y,w=36,h=36)=>`<g data-key="${i}" transform="translate(${x} ${y})"><rect x="-${w/2}" y="-${h/2}" width="${w}" height="${h}" rx="${i<4?18:8}"/><text y="6" style="font-size:${i<4&&ps?22:i<8?17:12}px">${names[i]}</text></g>`
 return `<svg id="padArt" viewBox="0 0 440 310" aria-hidden="true" text-anchor="middle">
 <defs>
 <linearGradient id="casing" x2=".1" y2="1"><stop stop-color="#53718c"/><stop offset=".26" stop-color="#253e55"/><stop offset="1" stop-color="#0a1321"/></linearGradient>
 <radialGradient id="knob"><stop offset=".65" stop-color="#091520"/><stop offset=".95" stop-color="#486577"/><stop offset="1" stop-color="#091420"/></radialGradient>
 </defs>
 ${key(6,92,22,62,36)}${key(7,348,22,62,36)}
 ${key(4,92,56,86,26)}${key(5,348,56,86,26)}
 <path d="M125 71 Q57 57 38 111 Q14 166 9 257 C7 309 48 319 78 285 L124 232 Q152 251 179 230 H261 Q288 251 316 232 L362 285 C392 319 433 309 431 257 Q426 166 402 111 Q383 57 315 71Z" fill="url(#casing)" stroke="#93afc5" stroke-width="2"/>
 <path d="M32 274L48 202Q51 184 70 191L102 211 M408 274L392 202Q389 184 370 191L338 211" fill="none" stroke="#4c667b" stroke-width="2"/>
 ${ps?'<rect x="162" y="74" width="116" height="31" rx="8" fill="#0e2336" stroke="#75a5b7"/>':''}
 <path d="M205 157L220 174L235 157L220 164Z" fill="#89f1ff"/>
 ${key(8,186,129,56,27)}${key(9,254,129,64,27)}
 ${stick(...left,0)}${stick(291,199,1)}
 <g transform="translate(${d[0]} ${d[1]})">
 ${key(12,0,-23,21,25)}${key(13,0,23,21,25)}${key(14,-23,0,25,21)}${key(15,23,0,25,21)}</g>
 ${key(0,348,166)}${key(1,386,128)}${key(2,310,128)}${key(3,348,90)}
 </svg>`
}
export function padGuide(){
 $('menu').insertAdjacentHTML('beforeend',`<button id="padHelp" aria-haspopup="dialog"><svg width="23" height="18" viewBox="0 0 26 20" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M9 3H17Q22 1 24 11T18 15L16 13H10L8 15Q0 21 2 11T9 3ZM5 8H11M8 5V11M16 9h2M19 6h2"/></svg>Controller</button>`)
 $('app').insertAdjacentHTML('beforeend',`<div id="padGuide" hidden role="dialog" aria-modal="true" aria-label="Controller layout">
 <div class="padBar"><strong id="padState"></strong><button id="xbox">Xbox</button><button id="ps">PlayStation</button><button id="padBack">Back</button></div>
 <div id="padMap"></div>
 <div class="padTip">Hover follows view · Release right stick to hold view · Aim Grab with either stick</div></div>`)
 const style=document.createElement('style')
 style.textContent=`
 #menu #padHelp{position:absolute;top:max(14px,env(safe-area-inset-top));right:calc(var(--edge) + 48px);display:flex;gap:7px;align-items:center;padding:0 10px;height:40px;background:#071725d9}
 #padGuide{position:absolute;inset:0;z-index:9;background:radial-gradient(ellipse at 50% 42%,#152e43,#040c18 75%);padding:max(10px,env(safe-area-inset-top)) var(--edge) max(9px,env(safe-area-inset-bottom));display:flex;flex-direction:column;overflow:auto}
 #padGuide,#padGuide *{touch-action:pan-y}
 .padBar,#padMap,.padTip{width:min(100%,1080px);margin:auto}
 .padBar{display:flex;gap:5px;align-items:center;border-bottom:1px solid #9acbff36;padding-bottom:7px}
 .padBar strong{flex:1;color:#8fefff;font:700 11px monospace;letter-spacing:1px}
 .padBar button{padding:9px 12px}
 .padBar button[aria-pressed=true]{background:#88f4ff;color:#071421}
 #padBack{margin-left:8px}
 @media(max-width:525px) and (max-height:360px){#menu>small{font-size:8px;letter-spacing:.7px}}
 #padMap{display:grid;grid-template-columns:1fr 1.72fr 1fr;align-items:center;gap:2%;flex:1;padding:5px 0}
 #padArt{width:100%;max-height:calc(100dvh - 112px);overflow:visible;fill:#e2f4ff;font:700 17px system-ui}
 #padArt rect{stroke:#7894ae;stroke-width:1.6;fill:#09192b}
 #padArt .lit rect,#padArt [data-axis].lit circle:last-of-type{fill:#1ec5da;stroke:#d3ffff}
 #padArt .lit text{fill:#041320}
 #padArt text.lit{fill:#7bffff}
 #padArt [data-axis].lit text.lit{fill:#08212b}
 .padGroup>div{display:flex;align-items:center;gap:8px;min-height:clamp(22px,7.8dvh,39px);border-bottom:1px solid #aec9ec1f;font-size:clamp(11px,1.55vw,15px);color:#deedfc}
 .padGroup b{font:bold clamp(10px,1.36vw,13px) monospace;min-width:4.6em;color:#9aefff}
 .padGroup .lit,.padGroup .lit b{color:#ffcf75}
 .padGroup .lit{background:#ffb96914}
 .padTip{font-size:clamp(10px,1.4vw,13px);text-align:center;color:#b9cbdd;line-height:1.5}
 @media(max-width:680px){
 #padGuide{padding-inline:max(10px,env(safe-area-inset-left),env(safe-area-inset-right))}
 .padGroup>div{gap:4px;font-size:10px}
 .padBar button{font-size:11px;padding:9px}
 .padBar strong{font-size:10px;letter-spacing:0}
 }
 @media(max-width:550px),(orientation:portrait){
 #padMap{grid-template-columns:1fr 1fr;gap:6px 3%;align-items:start;align-content:center}
 #padArt{grid-area:1/1/2/3;max-height:min(32dvh,350px)}
 .padGroup>div{min-height:clamp(24px,4.2dvh,38px)}
 .padBar{flex-wrap:wrap;justify-content:center}
 .padBar strong{flex-basis:100%;text-align:center}
 }
 #app.usingPad :is(#menu,#console) :focus{outline:2px solid #ffda85;outline-offset:1px}
 #app.usingPad #hud :is(footer,header button,#atlas){display:none}
 #app:not(.usingPad) #padReadout,#hud.gripping #padReadout{display:none}
 #padReadout{position:absolute;bottom:max(16px,env(safe-area-inset-bottom));left:var(--edge);font:bold 10px/1.6 monospace;white-space:pre-line;color:#a8faff;text-shadow:0 1px 3px #000;background:#031224a6;padding:5px 9px;border-left:2px solid currentColor;pointer-events:none}
 `
 document.head.append(style)
 $('hud').insertAdjacentHTML('beforeend','<div id="padReadout"></div>')
 const panel=$('padGuide')
 let ps=false,manual=false,buttons=[],sticks=[]
 function render(){
 const list=entries=>`<div class="padGroup">${entries.map(([i,label])=>{
 const name=i==='left'?'L stick':i==='right'?'R stick':i===14?'← / →':(ps?play:xbox)[i]+(i===10||i===11?' click':'')
 return `<div data-key="${i}"><b>${name}</b>${label}</div>`
 }).join('')}</div>`
 $('xbox').setAttribute('aria-pressed',String(!ps))
 $('ps').setAttribute('aria-pressed',String(ps))
 const sky=document.body.classList.contains('sky')
 const air=[[1,'Dodge'],[5,'Gun / punch'],[2,'Missiles'],[3,'Transform'],[12,'Flares'],[13,'Transform'],[14,'Switch target'],[9,'Pause']]
 $('padMap').innerHTML=list(sky?moves.map(([i,name])=>[i,i===0?'Grab / jump':i===11?'Auto focus':name]):moves)+diagram(ps)+list(sky?air:actions)
 panel.querySelector('.padTip').textContent=sky?'Hold Missiles to spread · Robot punches up close · Hold Grab to aim':'Hover follows view · Release right stick to hold view · Aim Grab with either stick'
 buttons=[...panel.querySelectorAll('[data-key]')]
 sticks=[...panel.querySelectorAll('[data-axis]')]
 }
 function select(value){ps=value;manual=true;render()}
 function close(){panel.hidden=true;$('menu').inert=false;$('padHelp').focus({preventScroll:true})}
 $('xbox').onclick=()=>select(false)
 $('ps').onclick=()=>select(true)
 $('padHelp').onclick=()=>{panel.hidden=false;$('menu').inert=true;render();$('padBack').focus()}
 $('padBack').onclick=close
 return {panel,close,select,update(device,pressed,axes){
 if(panel.hidden&&!device)return
 const detected=/dualshock|dualsense|playstation|054c|sony interactive/i.test(device?.id||'')
 if(!manual&&device&&ps!==detected){ps=detected;if(!panel.hidden)render()}
 if(panel.hidden)return
 const status=device?'CONNECTED · LIVE INPUT':'PRESS A BUTTON TO CONNECT'
 if($('padState').textContent!==status)$('padState').textContent=status
 for(const el of buttons){
 const id=el.dataset.key
 const down=id==='left'?axes[0]||axes[1]:id==='right'?axes[2]||axes[3]:pressed(+id)||(id==='14'&&el.tagName==='DIV'&&pressed(15))
 el.classList.toggle('lit',!!down)
 }
 sticks.forEach((el,i)=>el.setAttribute('transform','translate('+axes[2*i]*8+' '+axes[2*i+1]*8+')'))
 }}
}
