// World coordinates match the city's 44 m street grid. Positive Z is south.
export const districts=[
 {name:'Midtown',title:'Blackout',x:-88,z:44,roof:[-22,66],boss:'WARDEN',color:0x45dffa,
 brief:'The grid went dark. Bring down the gunship, break the street blockade and chase the courier.',
 steps:['gunship','breach','raid','pursuit','boss']},
 {name:'Greenbelt',title:'Mayday',x:88,z:-88,roof:[198,-110],boss:'PHANTOM',color:0x71edb2,
 brief:'A rescue pilot is stranded over the park. Break the siege and fly the pilot to safety.',
 steps:['rescue','extract','hunt','boss']},
 {name:'Docklands',title:'Cold freight',x:264,z:440,roof:[242,374],boss:'LEVIATHAN',color:0xfc9863,
 brief:'A stolen power cell is moving through the docks. Escort the recovery truck through the ambush.',
 steps:['convoy','saboteurs','gunship','boss']},
 {name:'Old Town',title:'Fault line',x:-220,z:396,roof:[-242,330],boss:'GOLIATH',color:0xffce65,
 brief:'A heavy patrol has cut the streets in two. Land at the barricade and take back the avenue.',
 steps:['street','ground','gunship','raid','boss']},
 {name:'The Heights',title:'Dead air',x:-220,z:-440,roof:[-198,-374],boss:'TEMPEST',color:0xbb94ff,
 brief:'The storm masks a jammer. Run the aerial course, destroy the jammer and disable its escort.',
 steps:['race','gunship','saboteurs','boss']},
 {name:'Black Reach',title:'Last light',x:220,z:-440,roof:[242,-374],boss:'NEMESIS',color:0xff6677,
 brief:'The network core is exposed. Track the courier and sever the last control link.',
 steps:['hunt','pursuit','breach','raid','boss']}
]
export const grid=[4,5,0,1,3,2]
export function sector(p){return grid[(p.z< -198?0:p.z<198?2:4)+(p.x>=0?1:0)]}
export const suits=[
 ['Prototype','Balanced starter armor',0xae2020,0x63151a,0xe2aa68],
 ['Interceptor','Faster acceleration and dodge',0x1c749c,0x0c2747,0xe0f2fb],
 ['Titan','Heavy fists and impact armor',0x696d7b,0x24222f,0xfa8734],
 ['Specter','Shorter enemy lock range',0x342d59,0x110e21,0x62e5ee],
 ['Helios','Double Nova charge',0xd47722,0x852b14,0xfceab3],
 ['Apex','Enhanced damage and cooling',0xdce5f3,0x273447,0xb488e8]
]
export const parts=[
 ['Reactor','Nova charge'],['Thrusters','Acceleration'],['Plating','Damage resistance'],
 ['Gauntlets','Melee damage'],['Optics','Missile lock range'],['Cooling','Fire rate']
]
export const power=['Balanced','Mobility','Assault','Defense']
export const tasks={
 gunship:'Down the gunship',breach:'Break the blockade',raid:'Repel the counterattack',pursuit:'Intercept the courier',
 rescue:'Save the helicopter',extract:'Fly through extraction',hunt:'Hunt the jammers',
 convoy:'Escort the truck',saboteurs:'Clear the interceptors',street:'Ambush the pack',
 ground:'Defeat the street patrol',race:'Fly through the gates',boss:'Eliminate the commander',
 cache:'Scan the data cache',patrol:'Stop the raid',complete:'North Bay secured'
}
export function loadPilot(){
 const defaults={chapter:0,step:0,xp:0,credits:0,parts:parts.map(()=>0),suit:0,power:0,caches:[],cleared:[],voice:false}
 try{
 const data=JSON.parse(localStorage.getItem('vertex.pilot.v1'))
 if(data&&data.parts?.length===6&&data.chapter>=0&&data.chapter<=6)return {...defaults,...data}
 }catch{}
 return defaults
}
