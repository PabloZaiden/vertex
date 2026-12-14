// One clock per salvo, even when several locks arrive on the same frame.
export function threatPulse(cue,marker,arrow){
 let last=null,phase=0,red=false,number=0
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 return (active,urgent,dt)=>{
 let lead=null,count=0
 for(const shot of active){
 if(shot.flare&&!urgent(shot))continue
 count++
 if(!lead||shot.t<lead.t)lead=shot
 }
 arrow.classList.toggle('covered',!lead)
 if(!lead){
 if(last){arrow.style.setProperty('--beat',0);arrow.classList.remove('breakNow')}
 last=null;number=0;return
 }
 const now=urgent(lead)
 const approach=1-Math.min(1,Math.max(0,lead.t/3))
 phase+=dt/(.125+.59*(1-approach)**1.65)
 if(!last||now!==red||phase>=1){
 phase=0
 cue(now?'breakTone':'trackTone',approach)
 }
 if(count>number&&count>1)cue('extraLock')
 red=now;last=lead;number=count
 const beat=reduced.matches?.55:(1-phase)**3
 for(const el of [marker,arrow])el.style.setProperty('--beat',beat.toFixed(2))
 arrow.classList.toggle('breakNow',now)
 }
}
