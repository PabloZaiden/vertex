export function grade(seconds,hp,resumed,par){
 if(resumed)return 'C'
 if(seconds<=par&&hp>=70)return 'S'
 if(seconds<=par*1.4&&hp>=35)return 'A'
 return 'B'
}
export function better(a,b){
 const ranks=['C','B','A','S']
 return ranks.indexOf(a)>ranks.indexOf(b)?a:b
}
export function difficulty(){
 const select=document.getElementById('difficulty')
 unlock(select)
 try{select.value=localStorage.vertexThreat||'standard'}catch{}
 if(!select.value||select.selectedOptions[0]?.disabled)select.value='standard'
 select.onchange=()=>{try{localStorage.vertexThreat=select.value}catch{}}
 return select
}

export function unlock(select){
 if(!select?.options)return
 let clears=0
 for(const id of ['bay','ice','fire','storm']){
 try{if(JSON.parse(localStorage.getItem('vertex.sortie.v1.'+id))?.best)clears++}catch{}
 }
 for(const [id,goal,title] of [['iron',1,'Iron · No repairs'],['blitz',3,'Blitz · 2× damage']]){
 const option=select.querySelector('option[value="'+id+'"]')
 option.disabled=clears<goal
 option.textContent=option.disabled?title.split(' · ')[0]+' · Clear '+goal:title
 }
}
