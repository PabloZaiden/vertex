import * as T from 'three'

// Reaper uses a suspension frame under overlapping armor. Keep the neck,
// three radiator banks and the open spaces between hip actuators readable
// from the side. The two copper lugs on the breastplate are hand sockets.
export function reaper(hull,{group,shell,part,plate,red,steel,glow,combinePanels}){
 const ink=0x10141c,carbon=0x212b35,pewter=0x596571,rim=0xadb4b6
 const enamel=0x893220,heat=0xd47636,ceramic=0xc4baa3
 const pin=new T.CylinderGeometry(.5,.5,1,10)
 const hoop=new T.TorusGeometry(.43,.07,5,20)
 const ball=new T.SphereGeometry(.5,12,9)
 const v=new T.Vector3(),w=new T.Vector3(),axis=new T.Vector3(0,1,0)
 function rod(parent,color,a,b,r){
 v.set(...a);w.set(...b)
 const m=part(parent,color,0,0,0,r,v.distanceTo(w),r,pin)
 m.position.lerpVectors(v,w,.5)
 m.quaternion.setFromUnitVectors(axis,w.sub(v).normalize())
 }
 function bearing(parent,x,y,z,d){
 for(const [scale,col,dz] of [[1,ink,0],[.82,pewter,.035],[.61,ink,.056],[.37,heat,.068]]){
 part(parent,col,x,y,z+dz,d*scale,d*scale,d*.82,hoop)
 }
 }
 plate(hull,ink,0,.63,0,1.8,1.68,1.24,.49)
 plate(hull,carbon,0,-.59,-.02,1.25,.64,.91,.6)
 plate(hull,carbon,0,1.85,.24,.94,.92,1.12,.35)
 plate(hull,ink,0,1.82,.54,.82,.43,.62,.59)
 for(let i=0;i<5;i++)part(hull,i===3?enamel:steel,0,1.17+i*.094,0,.58,.077,.58,pin)
 for(let i=0;i<4;i++)plate(hull,i%2?pewter:carbon,0,-.16-i*.125,.13,.82-i*.065,.18,.82,.78)
 for(let i=0;i<3;i++)part(hull,steel,0,1.62-i*.049,.748,.21-i*.027,.027,.118)
 const eye=glow(hull,0,1.89,.95,1.28,0xff3b15);eye.name='eye'
 for(const s of [-1,1]){
 const skin=(points,z,d,c,b=.012)=>shell(hull,s,c,points,z,d,b)
 // Split crown, optic rail and swept-back cheek guards.
 skin([[.022,2.28],[.21,2.32],[.49,2.14],[.42,1.99],[.073,1.94]],.54,.31,pewter)
 skin([[.025,2.265],[.197,2.296],[.4,2.156],[.14,2.184],[.06,2.01]],.851,.021,ceramic)
 skin([[.07,1.92],[.41,1.983],[.32,1.898],[.05,1.851]],.838,.045,red,.005)
 skin([[.083,1.81],[.46,1.96],[.395,1.682],[.13,1.49]],.548,.262,steel)
 skin([[.161,1.772],[.368,1.871],[.237,1.648],[.16,1.602]],.806,.045,ink)
 part(hull,enamel,.448*s,1.94,.33,.16,.38,.42,ball)
 rod(hull,rim,[s*.44,2.03,.25],[s*.63,2.53,-.34],.054)
 rod(hull,carbon,[s*.414,1.83,.18],[s*.62,2.36,-.22],.104)
 // Twin vectored turbine spines break up the outline behind the head.
 plate(hull,steel,s*.69,.91,-.57,.66,1.86,.93)
 for(let j=0;j<3;j++){
 const y=1.44-j*.27
 skin([[.48,y+.09],[.83,y+.44],[1.37-j*.14,y+.93],[1.23-j*.08,y+.39],[.69,y-.09]],-.86,.36,j?carbon:pewter)
 part(hull,heat,s*.81,y,-.074,.36,.061,.059).rotation.z=s*.48
 }
 for(let j=0;j<5;j++)part(hull,j===4?heat:ink,s*.68,.29-j*.082,-.592,.49-j*.026,.075,.49-j*.026,pin)
 glow(hull,s*.68,-.076,-.59,.84,0xff611f)
 // Underframe and the two linked, sloping plates of the cuirass.
 rod(hull,ink,[s*.18,1.07,0],[s*1.11,1.13,0],.45)
 skin([[.04,.99],[.49,1.39],[1.16,1.23],[.82,.49],[.28,.12],[.07,.34]],.18,.39,carbon,.028)
 skin([[.04,1],[.49,1.376],[1.096,1.236],[.799,.946],[.12,.697]],.571,.14,pewter)
 skin([[.142,1.021],[.52,1.31],[.984,1.229],[.747,1.119],[.19,.92]],.706,.034,ceramic)
 skin([[.24,.864],[.828,1.048],[.736,.923],[.264,.772]],.712,.031,ink)
 for(let i=0;i<5;i++)part(hull,rim,s*(.362+i*.071),.875+i*.021,.752,.033,.074,.03).rotation.z=-s*.42
 skin([[.21,.691],[.888,.887],[.689,.442],[.31,.305]],.555,.121,enamel)
 bearing(hull,s*.48,.57,.683,.246)
 for(let i=0;i<3;i++){
 const y=.19-i*.188
 skin([[.27,y+.012],[.779-i*.048,y+.24],[.62-i*.062,y+.021],[.266,y-.119]],.223,.268,i===1?steel:carbon)
 }
 rod(hull,rim,[s*.24,-.54,.28],[s*.758,.27,.15],.104)
 rod(hull,ink,[s*.31,-.46,.28],[s*.581,-.014,.18],.161)
 const arm=group(hull);arm.name='wing'+s;arm.position.set(s*1.063,1.061,0)
 const guard=(points,z,d,c)=>shell(arm,s,c,points,z,d)
 part(arm,ink,0,0,0,.9,.94,.9,ball)
 guard([[-.338,.226],[.03,.543],[.573,.366],[.831,-.261],[.129,-.431],[-.226,-.29]],-.32,.61,pewter)
 guard([[-.29,.242],[.03,.505],[.502,.342],[.636,.048],[.103,.184],[-.21,.049]],.291,.113,ceramic)
 guard([[.02,.122],[.658,-.011],[.749,-.228],[.289,-.348]],.302,.069,enamel)
 for(let i=0;i<3;i++)part(arm,heat,s*(.391+i*.079),-.138,.391,.04,.126,.037).rotation.z=s*.39
 bearing(arm,-s*.04,-.081,.407,.35)
 rod(arm,ink,[0,-.12,0],[s*.152,-1,.06],.323)
 rod(arm,rim,[s*.14,-.14,.17],[s*.27,-.934,.2],.088)
 part(arm,carbon,s*.143,-.94,.12,.54,.53,.58,ball)
 rod(arm,ink,[s*.14,-.94,.12],[0,-1.81,.55],.384)
 guard([[-.09,-1.13],[.42,-.9],[.38,-1.47],[.033,-1.83],[-.179,-1.607]],.196,.392,steel)
 guard([[.061,-1.17],[.35,-1.023],[.28,-1.464],[.076,-1.673]],.596,.067,pewter)
 guard([[.32,-1.26],[.51,-1.136],[.457,-1.83],[.118,-2.73],[.231,-1.673]],.321,.127,ceramic)
 guard([[.459,-1.227],[.487,-1.208],[.408,-1.81],[.229,-2.247]],.451,.026,heat)
 plate(arm,carbon,0,-1.856,.547,.414,.37,.46)
 for(let i=0;i<3;i++){
 const x=(i-1)*.12
 rod(arm,ink,[x,-1.91,.57],[x,-2.18,.69],.105)
 rod(arm,pewter,[x,-2.18,.69],[x,-2.22,.82],.081)
 }
 combinePanels(arm)
 const leg=group(hull);leg.name='leg'+s;leg.position.set(.36*s,-.681,0)
 part(leg,ink,0,0,0,.56,.59,.618,ball)
 plate(leg,carbon,.07*s,-.539,.028,.654,1.11,.712,.71)
 shell(leg,s,pewter,[[-.18,-.16],[.23,-.04],[.39,-.28],[.18,-.863],[-.11,-.613]],.254,.118)
 part(leg,enamel,0,-1.058,.04,.478,.494,.593,ball)
 bearing(leg,0,-1.056,.301,.31)
 rod(leg,ink,[0,-1.07,.03],[0,-2.16,-.4],.341)
 rod(leg,rim,[s*.17,-1.08,-.086],[s*.24,-1.98,-.389],.081)
 shell(leg,s,steel,[[-.18,-1.24],[.27,-1.213],[.18,-1.86],[.054,-2.27],[-.218,-1.771]],-.368,.403)
 plate(leg,carbon,0,-2.148,-.42,.53,.56,.67)
 part(leg,heat,0,-2.407,-.42,.42,.083,.42,pin)
 glow(leg,0,-2.51,-.42,1,0xff7533)
 combinePanels(leg)
 }
 bearing(hull,0,.65,.735,.433)
 part(hull,red,0,.65,.829,.152,.152,.084,ball)
}
