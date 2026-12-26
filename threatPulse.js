// One clock per salvo, even when several locks arrive on the same frame.
export function threatPulse(cue,marker,arrow){
 let last=null,phase=0,red=false
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 return (active,urgent,dt,dodgeWindow=0)=>{
 let lead=null
 for(const shot of active){
 if(shot.flare&&!urgent(shot))continue
 if(!lead||shot.t<lead.t)lead=shot
 }
 arrow.classList.toggle('covered',!lead)
 if(!lead){
 if(last){arrow.style.setProperty('--beat',0);arrow.classList.remove('breakNow')}
 last=null;return
 }
 const now=urgent(lead)
 const approach=1-Math.min(1,Math.max(0,lead.t/3))
 phase+=dt/(.17+.545*(1-approach)**1.65)
 // Leave room for the Dodge onset. A handoff to a less urgent missile
 // inherits the current beat instead of immediately retriggering it.
 const reserve=!now&&lead.t-dodgeWindow<.18
 if(!reserve&&(!last||now&&!red||phase>=1)){
 phase=0
 cue(now?'breakTone':'trackTone',approach)
 }
 red=now;last=lead
 const beat=reduced.matches?.55:Math.max(0,1-phase)**3
 for(const el of [marker,arrow])el.style.setProperty('--beat',beat.toFixed(2))
 arrow.classList.toggle('breakNow',now)
 }
}
