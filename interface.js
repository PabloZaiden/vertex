// The tactical console lives outside the flight HUD so map gestures cannot steer.
export function mount(){
 const $=id=>document.getElementById(id)
 $('menu').querySelector('small').textContent='NORTH BAY   /   FLIGHT OPERATIONS'
 $('title').insertAdjacentHTML('afterend',`<div id="modes">
 <div id="playType" role="group" aria-label="Play type">
 <button id="fullGame" aria-controls="gameModes">Full Game</button><button id="practice" aria-controls="drills">Practice</button></div>
 <div id="gameModes" role="group" aria-label="Game mode">
 <button data-mode="sky">Skybreak</button><button data-mode="roam">Free Roam</button><button data-mode="rush">Survival</button><button data-mode="campaign">Legacy</button></div>
 <div id="drills" role="group" aria-label="Practice drill" hidden>
 <button data-drill="movement">Movement</button><button data-drill="focus">Target Focus</button><button data-drill="grip">Air Grab</button></div></div>`)
 $('hud').insertAdjacentHTML('beforeend',`
 <div id="skyLocks" hidden aria-label="Incoming locks"></div><div id="skyStatus" hidden></div>
 <div id="scanner" hidden></div><div id="waypoint" hidden><b>◇</b><span></span></div>
 <button id="objective" hidden></button>
 <button id="atlas" aria-label="Open map and hangar">MAP</button>
 <div id="gripMeter" hidden><b id="gripLabel"></b><i></i><span>DRAG TO AIM · RELEASE TO THROW</span></div>
 <div id="radio" hidden></div><div id="escapeHint" hidden></div>`)
 $('app').insertAdjacentHTML('beforeend',`
 <section id="console" hidden>
 <div class="opsHead"><small>VERTEX / OPS</small><button id="chart">Map</button><button id="bay">Hangar</button><button id="guide">Pilot</button><button id="back">Resume</button></div>
 <div id="opsBody"></div></section>`)
 $('hud').querySelector('footer').insertAdjacentHTML('beforeend',`
 <button id="scan">SCAN</button>
 <button id="stance">LAND</button>
 <button id="grab" hidden aria-label="Grab, drag to aim and release to throw">GRAB</button>
 <button id="jump" hidden>JUMP</button>
 <button id="focus" type="button"><svg viewBox="0 0 28 28" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7">
 <path d="M3 10V4h6m10 0h6v6M3 18v6h6m10 0h6v-6"/><circle cx="14" cy="14" r="6"/><circle cx="14" cy="14" r="1.4" fill="currentColor"/></svg><span>FOCUS</span></button>`)
 const style=document.createElement('style')
 style.textContent=`
 #menu #modes #gameModes button{font-size:clamp(10px,2.95vw,12px);padding-inline:3px}
 #menu #modes [data-mode=sky][aria-pressed=false]{color:#ffd18e}
 #skyLocks{position:absolute;transform:translate(-50%,-46px);display:flex;gap:6px;pointer-events:none;z-index:3}
 #skyLocks i{width:10px;height:10px;transform:rotate(45deg);border:2px solid currentColor;color:#ff463d;background:#220815af;box-shadow:0 0 3px #14070a,inset 0 0 0 1px #280c10}
 #skyLocks .pending{color:#ffc44d;border-style:dashed}
 #skyLocks .cover{color:#56faff}
 #skyLocks .urgent{background:#ff3329;animation:skyUrgent .16s infinite alternate}
 @keyframes skyUrgent{to{scale:1.35;color:white}}
 #skyStatus{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);font:bold 11px monospace;letter-spacing:.7px;color:#ffdfa0;background:#031429ca;padding:6px 9px;white-space:pre;pointer-events:none}
 #skyStatus:after{content:'';position:absolute;bottom:0;left:0;height:2px;background:var(--ice);width:var(--reload)}
 .sky #hud #fire[hidden]+#hit{right:4px}
 .sky #hud .contact.painted{color:#ffea95;font:bold 14px monospace;text-shadow:0 1px 3px black}
 @keyframes skyLock{from{scale:1.45;rotate:45deg;opacity:.48}to{scale:1;rotate:0deg;opacity:1}}
 .sky #hud .contact.painted:before{bottom:100%;translate:-50% 15%;transform:none;animation:skyLock .48s ease-out infinite alternate;width:24px;height:24px;border:2px solid #ffcf59;border-radius:50%;background:#ffb52633;box-shadow:0 0 9px #ffaa44}
 .sky #atlas,.sky #hit svg,.sky #counter{display:none!important}
 .sky #hud #hit{color:#ffe3a3;background:#352510cc;border:2px solid #ffc56e;font-size:12px}
 .sky #hud #scan{color:#9ff7ff;border-color:var(--ice)}
 @media(max-width:800px){#skyStatus{bottom:22%;font-size:9px}}
 @media(max-width:600px){#skyStatus{bottom:32%}}
 .sky .usingPad #skyStatus{bottom:80px}
 .sky #hud #msg{top:29%}
 #menu{background:linear-gradient(90deg,#04101cf7,#081523cc 32%,transparent 74%);overflow:auto;touch-action:pan-y}
 #menu h1{margin:5px 0 10px;letter-spacing:-.075em}
 #menu #record{margin:11px 0 0;color:#ffca86;font:700 10px monospace;letter-spacing:1px}
 #menu #info{font-size:13px;line-height:1.45;max-width:min(46vw,385px);margin:5px 0 14px;min-height:38px}
 #menu #tip{max-width:46vw;margin-top:9px}
 #pitchOptions{display:flex;align-items:center;gap:4px;color:#d4e8f6;font-size:11px;margin-top:6px}
 #pitchOptions span{margin-right:4px}
 #pitchOptions label{display:flex;align-items:center;gap:6px;min-height:40px;padding:0 7px;margin:0;cursor:pointer;font-size:11px}
 #pitchOptions input{margin:0;width:15px;height:15px}
 #pitchOptions label:has(:checked){color:var(--ice)}
 #modes{width:min(100%,326px);flex:none}
 #modes>div{display:flex;gap:3px;border-radius:10px;background:#050f1eca;border:1px solid #c1e3fa38;padding:3px}
 #modes #playType{margin-bottom:4px;background:transparent;border:0;padding:0}
 #menu #modes #playType button{flex:1;text-transform:uppercase;letter-spacing:1.3px;font-size:11px;border-radius:6px 6px 0 0;border-bottom:2px solid #c1e3fa40;background:#071525ad}
 #menu #modes #playType button[aria-pressed=true]{background:#103443ed;color:var(--ice);border-color:currentColor}
 #menu #modes button{flex:auto;font-size:12px;padding:9px 5px;white-space:nowrap;border:0;background:none;color:#c4dbea}
 #menu #modes button[aria-pressed=true],#console button.selected{color:#0a1b29;background:var(--ice)}
 #hud #atlas,#scan,#stance,#jump,#grab{position:absolute;z-index:2;padding:0;display:grid;place-items:center;background:#03182bd9;border:1px solid #93eafa99;border-radius:15px;font:bold 10px monospace;letter-spacing:.7px;width:62px;height:40px}
 #hud #atlas{top:78px;left:var(--edge);width:clamp(68px,21dvh,106px);height:clamp(68px,21dvh,106px);border:0;border-radius:50%;background:none;align-content:end;padding-bottom:1px;font-size:9px;text-shadow:0 1px 3px #000}
 #hud #atlas:active,#hud #scan.on,#hud #stance:active,#hud #jump:active{color:#03131e;background:var(--ice)}
 #hud #grab{border-color:#ffc773;color:#ffd598}
 #objective{position:absolute;left:50%;top:14px;transform:translateX(-50%);background:linear-gradient(100deg,#041324ed,#0c1b2bd4);border:1px solid #ffd09266;border-left:3px solid #ffbd64;width:max-content;max-width:34%;min-height:40px;font:700 11px/1.3 system-ui;padding:5px 10px;color:white;z-index:2}
 #objective em{display:block;font:700 9px/1.3 monospace;color:#ffd394;letter-spacing:.65px;font-style:normal}
 #waypoint{position:absolute;pointer-events:none;text-align:center;color:#ffcf7a;text-shadow:0 1px 4px black;transform:translate(-50%,-50%);font:700 10px monospace}
 #waypoint b{display:block;font:800 28px/1 system-ui;color:#ffda81}
 #waypoint span{display:block;background:#171524b8;border-radius:3px;padding:3px}
 #scanner{position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(#44cff014,transparent 2px,transparent 5px);box-shadow:inset 0 0 75px #16bfe780}
 #radio,#escapeHint{position:absolute;pointer-events:none;left:50%;transform:translateX(-50%);text-align:center;bottom:7%;width:max-content;max-width:min(33%,calc(100% - 525px));font:600 11px/1.45 system-ui;border-radius:5px;padding:7px 11px;color:#dcfaff;background:#031424e6;border-bottom:2px solid var(--ice)}
 #radio:before{content:'IRIS  /  ';font:bold 10px monospace;color:var(--ice)}
 #escapeHint{bottom:19%;font:700 10px monospace;color:#ffcd7e}
 #hud.ops #nav{display:none}
 #hud.ops #alert{top:17%}
 #hud.ops #msg{top:29%;max-width:54%;font-size:10px}
 #hud.ops #bossBar{top:64px}
 #console{z-index:8;justify-content:flex-start;align-items:stretch;background:radial-gradient(ellipse at right bottom,#113a53fa,#061323fb 72%);padding:12px var(--edge);font-family:system-ui}
 .opsHead{display:flex;align-items:center;gap:6px;border-bottom:1px solid #80ccea40;padding-bottom:9px}
 .opsHead small{margin-right:auto}
 #console button{padding:9px 13px;font-size:12px}
 #back{border-color:#80fff6;color:#80fff6}
 #opsBody,#opsBody *{touch-action:pan-y;overscroll-behavior:contain}
 #opsBody{overflow-y:auto;flex:1;padding-top:12px;font-weight:450;font-size:13px;line-height:1.45;color:#c8ddea}
 #opsBody h2{margin:5px 0;color:white;font:900 italic 25px system-ui;letter-spacing:-1px}
 #opsBody p{font:inherit;color:inherit;margin:5px 0 12px}
 .split{display:grid;grid-template-columns:1fr 1.15fr;gap:22px}
 #mapGrid{display:grid;grid-template-columns:repeat(2,1fr);position:relative;background:repeating-linear-gradient(90deg,#14354a,transparent 2px,transparent 11px),repeating-linear-gradient(#14354a,transparent 2px,transparent 11px);align-self:start}
 #mapGrid button{position:relative;min-height:60px;border-radius:0;text-align:left;padding:8px;background:#15476262;border:1px solid #7694aa70}
 #mapGrid button.active{background:#ffb95b27;border-color:#ffc36a;color:#ffd696}
 #mapGrid button.done{background:#37f9d322;color:#81fff1}
 #mapGrid button span{display:block;font:600 10px/1.5 monospace;opacity:.8}
 #pilotDot{position:absolute;border-radius:50%;width:10px;height:10px;background:#fff;box-shadow:0 0 10px 3px #01cfff;pointer-events:none;transform:translate(-50%,-50%)}
 .hardware{display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:6px;margin:6px 0 12px}
 .hardware button{text-align:left}
 .hardware span{display:block;font:500 10px system-ui;margin-top:4px;opacity:.84}
 #opsBody button:disabled{opacity:.55;cursor:default}
 #opsBody b{color:#ffcc88}
 #opsBody small{line-height:1.5}
 @media(max-height:460px){
 #menu{justify-content:safe center}
 #menu h1{font-size:clamp(32px,12vh,52px);margin:3px 0 6px}
 #menu #modes button{padding:7px 4px}
 #menu #info{margin-bottom:7px}
 #menu #tip{margin-top:2px}
 }
 @media(max-height:360px){
 #menu #info{font-size:11px;line-height:1.35;margin:4px 0 9px;min-height:29px}
 #menu #tip{font-size:10px;margin-top:0}
 #pitchOptions{margin-top:0}
 #menu #record{margin-top:6px}
 #menu button:not([data-full]){padding:8px 10px}
 #hud #atlas{width:61px;height:61px;top:72px}
 }
 @media(max-width:740px){
 #objective{top:68px;max-width:43%;font-size:10px}
 #hud.ops #alert{top:112px}
 #hud.ops #msg{top:41%}
 #hud.ops #bossBar{top:112px}
 #radio{font-size:10px;bottom:24%;max-width:37%}
 #escapeHint{bottom:37%}
 }
 @media(max-width:580px){
 #menu{justify-content:end;background:linear-gradient(0deg,#04101c 8%,#04101cec 34%,transparent 78%)}
 #menu #info,#menu #tip{max-width:100%}
 .split{grid-template-columns:1fr;gap:12px}
 .opsHead small{display:none}
 #console button{padding:9px}
 #radio{bottom:38%;max-width:65%}
 #hud.ops #msg{top:30%}
 #objective{max-width:47%}
 }
 @media(max-height:360px) and (max-width:580px){
 #menu{background:linear-gradient(90deg,#04101cf7,#081523cc 38%,transparent 82%);justify-content:safe center}
 #menu #info,#menu #tip{max-width:60%}
 }
 /* Keep touch targets full size while reducing their visual footprint. */
 #hud footer button:not(.ready):not(.charged):not(.on):not(:active),#hud #stance,#hud #scan:not(.on),#hud #jump,#hud #grab{
 backdrop-filter:none;text-shadow:0 1px 4px #02050a,0 0 9px #000;
 border-color:#c6e6fa7d;box-shadow:inset 0 0 12px #11243661;
 background:radial-gradient(ellipse at bottom,#09182992,#06101c54);opacity:.95}
 #hud footer #nova:not(.charged){background:radial-gradient(circle,#051626b5 64%,transparent 66%),conic-gradient(#93ecff var(--energy),#a9d7ef3d 0)}
 #hud #lever{background:#0715225e;box-shadow:none;border-color:#b7ebff48}
 #hud #pad.fine{background:radial-gradient(circle,#0a1b2580 29%,#aff3ff5a 30%,#071c2a37 31%,#101e3036 62%,#a0edff55 63%,#101e3044 65%)}
 #hud #objective{background:linear-gradient(100deg,#061423dc,#15212b88);border-radius:2px;box-shadow:none;text-shadow:0 1px 5px #000;border-width:0 0 0 2px}
 #hud #radio{background:linear-gradient(90deg,transparent,#081625a6 15%,#081625a6 85%,transparent);border:none;box-shadow:none;text-shadow:0 1px 3px #000,0 0 4px #000;bottom:1.5%;font-weight:500}
 #hud #enemyBox{border:0;border-radius:0;background:linear-gradient(90deg,transparent,#040811c4 17%,#040811c4 83%,transparent);box-shadow:none}
 #hud #stance,#hud #scan,#hud #grab,#hud #jump{border-radius:7px;font-size:9px;letter-spacing:1px}
 #hud #fire.salvo{border-color:#ffbc69;box-shadow:inset 0 0 16px #ff9a354d}
 #hud #msg{border-radius:2px;background:#0712248a;box-shadow:none;pointer-events:none}
 #hud #alert{border:0;background:linear-gradient(90deg,transparent,#7b130ddb 20%,#7b130ddb 80%,transparent);box-shadow:none}
 #hud #alert.urgent{background:linear-gradient(90deg,transparent,#dc4317ee 15%,#dc4317ee 85%,transparent)}
 #hud footer #focus{position:absolute;bottom:106px;left:99px;width:54px;height:54px;padding:0;gap:1px;place-items:center;align-content:center;color:#d4f9ff;font:bold 8px monospace;letter-spacing:.8px}
 #hud footer #focus[aria-pressed=true]{background:#97f6ff;color:#03202a;border-color:#d6feff;opacity:1;text-shadow:none;box-shadow:0 0 16px #44cddd55}
 #hud footer #focus.obscured{background:#ffc376}
 #hud.gripping #focus{visibility:hidden}
 #hud.focused #target.lock{filter:drop-shadow(0 0 3px #102534);outline:1px solid #91f8ff;outline-offset:4px;border-radius:50%}
 #hud.focused #enemy{color:#acf6ff}
 /* Left thumb steers and maneuvers. The right thumb targets and attacks. */
 #stance,#jump,#scan,#grab{height:44px}
 #stance{left:185px;bottom:142px}
 #jump{left:95px;bottom:170px}
 #grab{right:89px;bottom:96px}
 #scan{right:164px;bottom:15px;width:54px}
 @media(max-width:580px),(max-height:340px){
 #stance{left:155px;bottom:125px;width:60px}
 #jump{left:81px;bottom:149px}
 #grab,#scan{right:74px;bottom:80px;width:54px}
 #scan{right:138px;bottom:10px;width:50px}
 #hud footer #focus{left:86px;bottom:89px;width:50px;height:50px}
 }
 @media(max-width:475px){
 #stance,#jump{left:0;bottom:calc(var(--stick-height) + 40px)}
 footer{--stick-height:clamp(132px,36vh,176px)}
 #jump{bottom:calc(var(--stick-height) + 94px)}
 #scan{right:6px;bottom:140px}
 #hud footer #focus{left:77px;bottom:90px}
 }
 #hud #grab{min-height:44px;color:#ffe1a1;border-color:#ffca67bc;background:#19160f99}
 #hud.gripping #grab{opacity:.63;color:#19170d;background:#ffcc7a;text-shadow:none;font-size:8px}
 #hud.gripping :is(#target,#waypoint,#radio,#msg,#nav,#stance,#objective,#combo,#counter,#contacts,#radar,#stats,#scan,#atlas,#pad,#lever,#bossBar,#fire,#hit,#nova,#reverse),.drill #hud :is(#atlas,#scan){visibility:hidden;pointer-events:none}
 #gripMeter{position:absolute;bottom:6%;left:50%;transform:translateX(-50%);color:#fff;pointer-events:none;text-align:center;font:700 11px monospace;letter-spacing:1.1px;white-space:nowrap;text-shadow:0 1px 4px #000;background:linear-gradient(90deg,transparent,#051523c9 17% 83%,transparent);padding:9px 32px}
 #gripMeter span{display:block;font-size:9px;letter-spacing:.4px;color:#dbf5ff}
 #gripMeter i{display:block;margin:6px auto;width:145px;height:5px;background:linear-gradient(90deg,#91feff var(--charge),#b4f9ff30 0) top/100% 2px,linear-gradient(90deg,#ffc970 var(--hold),transparent 0) bottom/100% 1px;background-repeat:no-repeat}
 @media(max-width:580px){#hud #radio{bottom:36%}}
 `
 document.head.append(style)
}
