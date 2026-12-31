export function display(app,notify){
 const buttons=app.querySelectorAll('[data-full]')
 const current=()=>document.fullscreenElement||document.webkitFullscreenElement
 function sync(){
  const full=!!current()
  for(const b of buttons){
   b.hidden=!full&&(navigator.standalone===true||matchMedia('(display-mode: standalone)').matches)
   b.title=b.ariaLabel=full?'Exit fullscreen':'Fullscreen'
   b.setAttribute('aria-pressed',String(full))
  }
 }
 function unavailable(){
  const iphone=/iPhone|iPod|iPad/.test(navigator.userAgent)
  const tip=iphone?'Safari → Share → Add to Home Screen → Open as Web App.':'Fullscreen unavailable. Open the game in its own tab.'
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
