export function mount(){
 const $=id=>document.getElementById(id)
 $('menu').querySelector('small').textContent='STRIKE COMMAND   /   OPERATIONS'
 $('title').insertAdjacentHTML('afterend',`<div id="modes">
 <div id="playType" role="group" aria-label="Play type">
 <button id="explore">01 · Black Tide<span id="card-bay">Breakwater Bay</span></button>
 <button id="ice">02 · Whiteout<span id="card-ice">Kestrel Sound</span></button>
 <button id="fireSector">03 · Redline<span id="card-fire">Ember Caldera</span></button>
 <button id="storm">04 · Aftershock<span id="card-storm">Meridian Strait</span></button>
 <button id="fullGame" data-mode="sky">Skybreak<span>Survival</span></button></div>
 <div id="options"><label>Threat <select id="difficulty"><option value="cadet">Cadet</option><option value="standard">Standard</option><option value="ace">Ace</option><option value="iron" disabled>Iron · No repairs</option><option value="blitz" disabled>Blitz · 2× damage</option></select></label><label><input type="checkbox" id="music" checked> Music</label><span id="medals"></span></div>
 <div id="choices"><label><input id="freeFlight" type="checkbox"> Free flight</label><label><input id="lite" type="checkbox"> <span id="liteLabel">Lite</span></label><label><input id="debug" type="checkbox"> Debug</label><label><input type="checkbox" id="radioVoice" checked> Voice</label><label id="gyroChoice"><input id="useGyro" type="checkbox"> Gyro</label></div>
 <div id="drills" role="group" aria-label="Practice drill" hidden>
 <button data-drill="flight">Flight</button><button data-drill="combat">Combat</button><button data-drill="defense">Defense</button><button data-drill="squad">Squad</button><button data-drill="capital">Vesper</button></div></div>`)
 $('hud').insertAdjacentHTML('beforeend',`
 <div id="bayScreen"></div><div id="bayTools"><button id="freeBay">Camera</button><button id="viewBay">View</button><button id="cleanBay">Hide UI</button></div>
 <div id="skyLocks"  hidden aria-label="Incoming locks"></div><div id="skyStatus" hidden></div>
 <button id="objective" hidden></button>
 <div id="gripMeter" hidden><b id="gripLabel"></b><i></i><span>DRAG TO AIM · RELEASE TO THROW</span></div>
`)
 $('hud').querySelector('footer').insertAdjacentHTML('beforeend',`
 <button id="prevForm">ROBOT</button><button id="scan">HYBRID</button>
 <button id="stance">LAND</button>
 <button id="grab" hidden aria-label="Grab, drag to aim and release to throw">GRAB</button>
 <button id="cycle">NEXT</button><button id="emp">EMP</button><button id="special">WARP</button>
 <button id="focus" type="button"><svg viewBox="0 0 28 28" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7">
 <path d="M3 10V4h6m10 0h6v6M3 18v6h6m10 0h6v-6"/><circle cx="14" cy="14" r="6"/><circle cx="14" cy="14" r="1.4" fill="currentColor"/></svg><span>FOCUS</span></button>`)
 const style=document.createElement('style')
 style.textContent=`
 #menu #modes [data-mode=sky][aria-pressed=false]{color:#ffd18e}
 .hitConfirm{position:absolute;pointer-events:none;z-index:4;width:23px;height:23px;color:#e7fcff;filter:drop-shadow(0 1px 2px #051123)}
 .hitConfirm:before,.hitConfirm:after{content:"";position:absolute;inset:0;background:linear-gradient(currentColor,currentColor) left center/27% 2px no-repeat,linear-gradient(currentColor,currentColor) right center/27% 2px no-repeat}
 .hitConfirm:after{transform:rotate(90deg)}
 .hitConfirm[data-hit=heavy]{width:37px;height:37px;color:#ffdc98}
 .hitConfirm[data-hit=kill]{width:42px;height:42px;color:#ff7551;border:1px solid currentColor;border-radius:50%}
 #skyLocks{position:absolute;transform:translate(-50%,-46px);display:flex;gap:6px;pointer-events:none;z-index:3}
 #skyLocks i{width:10px;height:10px;transform:rotate(45deg);border:2px solid currentColor;color:#ff463d;background:#220815af;box-shadow:0 0 3px #14070a,inset 0 0 0 1px #280c10}
 #hud .approach{position:absolute;z-index:5;pointer-events:none;width:18px;height:14px;transform:translate(-50%,-50%);border-radius:46%;border-inline:2px solid #ff3d16;filter:drop-shadow(0 0 1px #240800) drop-shadow(0 0 2px #ff8756)}
 #hud .approach.covered{border-color:#67faff}
 #skyLocks .live{color:#ffab36}
 #skyLocks .pending{color:#ffc44d;border-style:dashed}
 #skyLocks .cover{color:#56faff}
 #skyLocks i:not(.cover){scale:calc(1 + .22 * var(--beat,0))}
 #skyLocks .urgent{background:#ff3021;color:#fff4df;box-shadow:0 0 7px 2px #ff2418}
 #hud #incoming{color:#ffae48}
 #hud #incoming.breakNow{color:#ff3926}
 #hud #incoming.covered{color:#64fcff}
 #hud #incoming:before{background:currentColor}
 #incoming:not(.covered):after{content:'';position:absolute;inset:-12px;border-radius:50%;border:3px solid transparent;border-top-color:currentColor;clip-path:polygon(50% 50%,15% 0,85% 0);opacity:calc(.36 + .64 * var(--beat,0));transform:scale(calc(1.06 - .08 * var(--beat,0)))}
 #incoming.breakNow:not(.covered):after{border-width:5px;box-shadow:inset 0 4px 7px #ff231991}
 #skyLocks.available:has(.urgent):after{content:'DODGE';position:absolute;top:-2px;right:calc(100% + 9px);font:900 11px monospace;letter-spacing:1px;color:white;background:#ae180eef;padding:1px 5px;border-radius:3px}
 #skyStatus{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);font:bold 11px monospace;letter-spacing:.7px;color:#ffdfa0;background:#031429ca;padding:6px 9px;white-space:pre;pointer-events:none}
 #skyStatus:before{content:'';position:absolute;top:0;left:0;height:2px;background:#ffbd5e;width:var(--charge)}
 #skyStatus:after{content:'';position:absolute;bottom:0;left:0;height:2px;background:var(--ice);width:var(--reload)}
 .sky #hud #fire[hidden]+#hit{right:4px}
 .sky #hud .contact.painted{color:#ffea95;font:bold 14px monospace;text-shadow:0 1px 3px black}
 @keyframes skyLock{from{scale:1.45;rotate:45deg;opacity:.48}to{scale:1;rotate:0deg;opacity:1}}
 .sky #hud .contact.painted:before{bottom:100%;translate:-50% 15%;transform:none;animation:skyLock .48s ease-out infinite alternate;width:24px;height:24px;border:2px solid #ffcf59;border-radius:50%;background:#ffb52633;box-shadow:0 0 9px #ffaa44}
 .sky #hit svg,.sky #counter{display:none!important}
 .sky #hud #hit{color:#ffe3a3;background:#352510cc;border:2px solid #ffc56e;font-size:12px}
 .sky #hud #scan{color:#9ff7ff;border-color:var(--ice)}
 @media(max-width:900px){#skyStatus{font-size:10px;letter-spacing:.1px;padding:6px}}
 @media(max-width:800px){#skyStatus{bottom:22%;font-size:9px}}
 @media(max-width:600px){#skyStatus{bottom:32%}}
 .sky .usingPad #skyStatus{bottom:80px}
 #raidPin,#raidOrders{position:absolute;pointer-events:none;white-space:nowrap;transform:translate(-50%,-50%);font:700 10px monospace;letter-spacing:.6px;color:#ffdc91;background:#071825d9;border-left:2px solid #ffab36;padding:4px 7px}
 #raidOrders{top:24%;left:50%;padding:8px 14px;letter-spacing:1.2px;font-size:clamp(10px,2vw,14px);background:linear-gradient(90deg,#05131aea,#143041ce);color:white;border-color:var(--ice)}
 #hud:has(#comms:not([hidden])) #raidOrders.briefing{display:none}
 #raidOrders.won{color:var(--ice);box-shadow:0 0 30px #30ebff44}
 #bayTools,#bayScreen{display:none}
 .debug.explore #bayTools{position:absolute;display:flex;gap:4px;bottom:52px;left:50%;transform:translateX(-50%);pointer-events:auto;z-index:11}
 .explore #bayTools button{position:static;min-width:56px;padding:10px;font:700 11px monospace;background:#071c2bd9;color:white;border:1px solid #9bd6db77;border-radius:5px}
 .explore #hud :is(#nav,#objective){display:none!important}
 .inspect #hud #bayScreen{display:block;position:absolute;inset:0;z-index:8;pointer-events:auto;touch-action:none}
 .inspect #hud header{z-index:10}
 .inspect #hud :is(footer,#lever,#pad,#stance,#reverse,#dodge,#prevForm,#scan,#stats){visibility:hidden}
 .cleanBay #hud>*:not(#bayScreen){opacity:0;pointer-events:none!important}
 .cleanBay #hud :is(button,input){pointer-events:none!important}
 .sky #hud #msg{top:29%}
 #menu{background:linear-gradient(90deg,#04101cf7,#081523cc 32%,transparent 74%);overflow:auto;touch-action:pan-y}
 #menu h1{margin:5px 0 10px;letter-spacing:-.075em}
 #menu #record{margin:11px 0 0;color:#ffca86;font:700 10px monospace;letter-spacing:1px}
 #menu #info{font-size:13px;line-height:1.45;max-width:min(46vw,385px);margin:5px 0 14px;min-height:38px}
 #menu #tip{max-width:46vw;margin-top:9px}
 #pitchOptions{display:flex;align-items:center;gap:6px;min-height:32px;color:#d4e8f6;font-size:13px;margin:0;cursor:pointer}
 #pitchOptions input{margin:0;width:16px;height:16px;accent-color:var(--ice)}
 #modes{width:min(100%,376px);flex:none}
 #modes>div{display:flex;gap:3px;border-radius:10px;background:#050f1eca;border:1px solid #c1e3fa38;padding:3px}
 #modes #playType{margin-bottom:4px;background:transparent;border:0;padding:0}
 #menu #modes #playType button{flex:1;text-transform:uppercase;letter-spacing:1.3px;font-size:11px;border-radius:6px 6px 0 0;border-bottom:2px solid #c1e3fa40;background:#071525ad}
 #menu #modes #playType button[aria-pressed=true]{background:#103443ed;color:var(--ice);border-color:currentColor}
 #menu #modes button{flex:auto;font-size:12px;padding:9px 5px;white-space:nowrap;border:0;background:none;color:#c4dbea}
#modes #choices{border:none;background:transparent;padding:0;display:flex;align-items:center;gap:4px 11px;flex-wrap:wrap;margin:8px 0}
 #choices label{display:flex;align-items:center;gap:6px;margin:0;min-height:32px;font-size:13px;color:#d4e8f6}
 #choices input{margin:0;width:16px;height:16px;accent-color:var(--ice)}
 .debug #hud #objective{top:62px}
 .debug #gyroChoice,body:not(.debug) #objective:not(.command){display:none!important}
 body:not(.debug) #menu :is(#record,#touch,#motion,#info,#drills,#tip){display:none!important}
 body:not(.debug) #menu #playType button{border:1px solid #96cde052;border-radius:9px;min-height:50px;letter-spacing:.55px}
 body:not(.debug) #menu #playType button[aria-pressed=true]{background:var(--ice);color:#071525}
 .debug.explore:not(.inspect) #hud #bayTools{bottom:0;top:64px;height:30px}
 .debug.explore #hud #bayTools button{padding:3px 6px}
 #menu #drills{flex-wrap:wrap}
 #menu #drills button{font-size:11px;padding-inline:4px}
 #objective.command:after{content:'';position:absolute;bottom:0;left:0;width:var(--life);height:2px;background:#78f5ff;transition:width .18s}
 .contact.system:before{width:4px;height:4px;border-color:#ffd299}
 .contact.relay:before{border-color:#70ffff;background:#13cfff44;box-shadow:0 0 7px #33dcff}
 #menu #modes button[aria-pressed=true]{color:#0a1b29;background:var(--ice)}
 #prevForm,#scan,#stance,#cycle,#grab,#special{position:absolute;z-index:2;padding:0;display:grid;place-items:center;background:#03182bd9;border:1px solid #93eafa99;border-radius:15px;font:bold 10px monospace;letter-spacing:.7px;width:62px;height:40px}
 #hud #scan.on,#hud #stance:active,#hud #cycle:active{color:#03131e;background:var(--ice)}
 #hud #grab,#hud #special{border-color:#ffc773;color:#ffd598}
 #objective{position:absolute;left:50%;top:14px;transform:translateX(-50%);background:linear-gradient(100deg,#041324ed,#0c1b2bd4);border:1px solid #ffd09266;border-left:3px solid #ffbd64;width:max-content;max-width:34%;min-height:40px;font:700 11px/1.3 system-ui;padding:5px 10px;color:white;z-index:2}
 #objective em{display:block;font:700 9px/1.3 monospace;color:#ffd394;letter-spacing:.65px;font-style:normal}
 #hud:has(#objective:not([hidden])) #nav{display:none}
 #hud.ops #alert{top:17%}
 #hud.ops #msg{top:29%;max-width:54%;font-size:10px}
 #hud.ops #bossBar{top:64px}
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
 #menu #record{margin-top:6px}
 #menu button:not([data-full]){padding:8px 10px}
 }
 @media(max-width:740px){
 #objective{top:68px;max-width:43%;font-size:10px}
 #hud.ops #alert{top:112px}
 #hud.ops #msg{top:41%}
 #hud.ops #bossBar{top:112px}
 }
 @media(max-width:580px){
 #menu{justify-content:end;background:linear-gradient(0deg,#04101c 8%,#04101cec 34%,transparent 78%)}
 #menu #info,#menu #tip{max-width:100%}
 #hud.ops #msg{top:30%}
 #objective{max-width:47%}
 }
 @media(max-height:360px) and (max-width:580px){
 #menu{background:linear-gradient(90deg,#04101cf7,#081523cc 38%,transparent 82%);justify-content:safe center}
 #menu #info,#menu #tip{max-width:60%}
 }
 /* Keep touch targets full size while reducing their visual footprint. */
 #hud footer button:not(.ready):not(.charged):not(.on):not(:active),#hud #stance,#hud #scan:not(.on),#hud #cycle,#hud #grab,#hud #special{
 backdrop-filter:none;text-shadow:0 1px 4px #02050a,0 0 9px #000;
 border-color:#c6e6fa7d;box-shadow:inset 0 0 12px #11243661;
 background:radial-gradient(ellipse at bottom,#09182992,#06101c54);opacity:.95}
 #hud footer #nova:not(.charged){background:radial-gradient(circle,#051626b5 64%,transparent 66%),conic-gradient(#93ecff var(--energy),#a9d7ef3d 0)}
 #hud #lever{background:#0715225e;box-shadow:none;border-color:#b7ebff48}
 #hud #pad.fine{background:radial-gradient(circle,#0a1b2580 29%,#aff3ff5a 30%,#071c2a37 31%,#101e3036 62%,#a0edff55 63%,#101e3044 65%)}
 #hud #objective{background:linear-gradient(100deg,#061423dc,#15212b88);border-radius:2px;box-shadow:none;text-shadow:0 1px 5px #000;border-width:0 0 0 2px}
 #hud #enemyBox{border:0;border-radius:0;background:linear-gradient(90deg,transparent,#040811c4 17%,#040811c4 83%,transparent);box-shadow:none}
 #hud #stance,#hud #prevForm,#hud #scan,#hud #grab,#special,#hud #cycle{border-radius:7px;font-size:9px;letter-spacing:1px}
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
 #stance,#cycle,#prevForm,#scan,#grab,#special{height:44px}
 #stance{left:185px;bottom:142px}
 #cycle{left:95px;bottom:170px}
 #grab,#special{right:89px;bottom:96px}
 #scan{right:164px;bottom:15px;width:54px}
 @media(max-width:580px),(max-height:340px){
 #stance{left:155px;bottom:125px;width:60px}
 #cycle{left:81px;bottom:149px}
 #grab,#special,#scan{right:74px;bottom:80px;width:54px}
 #scan{right:138px;bottom:10px;width:50px}
 #hud footer #focus{left:86px;bottom:89px;width:50px;height:50px}
 }
 @media(max-width:475px){
 #stance,#cycle{left:0;bottom:calc(var(--stick-height) + 40px)}
 footer{--stick-height:clamp(132px,36vh,176px)}
 #cycle{bottom:calc(var(--stick-height) + 94px)}
 #scan{right:6px;bottom:140px}
 #hud footer #focus{left:77px;bottom:90px}
 }
 #hud #prevForm{right:164px;bottom:68px;width:54px;border-radius:7px;color:var(--ice);font-size:9px;border-color:var(--ice)}
 @media(max-width:580px),(max-height:340px){#hud #prevForm{right:138px;bottom:61px;width:50px}}
 @media(max-width:475px){#hud #prevForm{right:70px;bottom:140px;width:54px}}
 #hud #emp{position:absolute;right:9px;bottom:173px;width:57px;height:44px;border-radius:10px;color:#dabaff;border:1px solid #b296ff;font: bold 10px monospace}
 #hud footer :is(#special,#emp,#grab){background:linear-gradient(0deg,#3e7897a3 var(--fill,0%),transparent 0),#091526ce}
 #hud footer :is(#special,#emp,#grab).litCore{box-shadow:0 0 14px #7ceeff96,inset 0 0 10px #88ecff80}
 #hud #fire.burn svg{display:none}
 #hud #fire.burn{font:bold 10px monospace}
 @media(max-width:580px),(max-height:340px){#hud #emp{right:5px;bottom:139px;width:54px}}
 @media(max-width:475px){#hud #emp{bottom:195px}}
 #hud #hit.rush{border-color:#ffa34a}
 #hud #hit.rush:after{content:'';height:3px;width:var(--recovery);max-width:75%;position:absolute;bottom:18%;background:var(--ice)}
 #hud #grab,#hud #special{min-height:44px;color:#ffe1a1;border-color:#ffca67bc;background:#19160f99}
 #hud #grab{bottom:150px}
 @media(max-width:580px),(max-height:340px){#hud #grab{bottom:134px}}
 @media(max-width:475px){#hud #grab{bottom:195px}}
 #contacts .overdrive{color:#ffedba;font-size:13px;text-shadow:0 0 5px #bd001e,0 1px 3px black}
 #contacts .overdrive:before{width:32px;height:32px;bottom:3px;border:2px dashed #ffecaa;border-radius:50%;box-shadow:0 0 9px #ff1744,inset 0 0 10px #ff2846;animation:driveLock .25s ease-out}
 @keyframes driveLock{from{transform:translate(-50%,0) scale(2) rotate(90deg)}}
 #hud.gripping #grab{opacity:.63;color:#19170d;background:#ffcc7a;text-shadow:none;font-size:8px}
 #hud.gripping :is(#skyStatus,#target,#raidOrders,#raidPin,#msg,#nav,#stance,#objective,#combo,#counter,#contacts,#radar,#stats,#prevForm,#scan,#pad,#lever,#bossBar,#emp,#cycle,#special,#fire,#hit,#nova,#reverse){visibility:hidden;pointer-events:none}
 #gripMeter{position:absolute;bottom:6%;left:50%;transform:translateX(-50%);color:#fff;pointer-events:none;text-align:center;font:700 11px monospace;letter-spacing:1.1px;white-space:nowrap;text-shadow:0 1px 4px #000;background:linear-gradient(90deg,transparent,#051523c9 17% 83%,transparent);padding:9px 32px}
 #gripMeter span{display:block;font-size:9px;letter-spacing:.4px;color:#dbf5ff}
 #gripMeter i{display:block;margin:6px auto;width:145px;height:5px;background:linear-gradient(90deg,#91feff var(--charge),#b4f9ff30 0) top/100% 2px,linear-gradient(90deg,#ffc970 var(--hold),transparent 0) bottom/100% 1px;background-repeat:no-repeat}
 `
 document.head.append(style)
}
