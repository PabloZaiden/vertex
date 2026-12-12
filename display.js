export function display(app,notify){
 const stop=e=>{if(e.cancelable)e.preventDefault()}
 const options={passive:false,capture:true}
 // Safari can deliver gesture events in addition to individual touch pointers.
 for(const name of ['gesturestart','gesturechange','gestureend','dblclick','contextmenu'])
  app.addEventListener(name,stop,options)
 app.addEventListener('touchmove',e=>{
  if(e.touches.length>1||e.scale!=null&&e.scale!==1)stop(e)
 },options)
 app.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey)stop(e)},options)
 let lastTap=-Infinity
 app.addEventListener('touchend',e=>{
  const now=performance.now()
  // The flight controls use pointer events. Preserve normal activation of
  // settings, permission prompts and menu buttons.
  if(e.target.closest('#hud')&&!e.target.closest('header')&&now-lastTap<350)stop(e)
  lastTap=now
 },options)
 const buttons=app.querySelectorAll('[data-full]')
 const current=()=>document.fullscreenElement||document.webkitFullscreenElement
 function sync(){
  const full=!!current()
  for(const b of buttons){
   b.hidden=!full&&(navigator.standalone===true||matchMedia('(display-mode: standalone)').matches)
   b.title=b.ariaLabel=full?'Salir de pantalla completa':'Pantalla completa'
   b.setAttribute('aria-pressed',String(full))
  }
 }
 function unavailable(){
  const iphone=/iPhone|iPod|iPad/.test(navigator.userAgent)
  const tip=iphone?'Safari → Compartir → Añadir a pantalla de inicio → Abrir como app web.':'Pantalla completa no disponible aquí. Abre el juego en una pestaña propia.'
  if(document.getElementById('menu').hidden)notify(tip)
  else document.getElementById('tip').textContent=tip
 }
 async function toggle(){
  try{
   if(current())await (document.exitFullscreen||document.webkitExitFullscreen).call(document)
   else {
    const enter=app.requestFullscreen||app.webkitRequestFullscreen
    if(!enter)return unavailable()
    await enter.call(app)
   }
  }catch{unavailable()}
  sync()
 }
 for(const b of buttons)b.onclick=toggle
 for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,sync)
 sync()
}
