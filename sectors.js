// One immutable sector per page. Terrain baking, collision and water share this choice.
const query=new URLSearchParams(location.search)
export const sector=query.get('explore')==='bay'&&['ice','fire','storm'].includes(query.get('sector'))?query.get('sector'):'bay'
export const polarArrays=[[-201,34],[208,-381],[-186,-824]]
export const sorties={
 bay:{title:'Black Tide',place:'Breakwater Bay',brief:"Vertex, Atlas here. Vesper is refueling inside the harbor.",orders:["Patrol at the bridge. Break through.", "Hit the freighter and both depots.", "She's airborne! Break both shields, then hit the core.", "Vesper's down. Her last signal went north, to Kestrel Sound."],boss:[216,-846],next:'ice'},
 ice:{title:'Whiteout',place:'Kestrel Sound',brief:"That signal was a warning. Three dishes are tracking you. Take them offline.",orders:["Clear the mouth of the sound.", "Stay below fifty-five meters during sweeps. Destroy the dishes.", "Signal's moving. Hunt the command flight beyond the narrows.", "Got the coordinates. They're building another carrier inside the caldera."],boss:[0,-1160],next:'fire'},
 fire:{title:'Redline',place:'Ember Caldera',brief:"Vertex, the second carrier is still docked. Cut the coolant to force an early launch.",orders:["Clear the refinery approach.", "Four circuits. Hit the towers or the striped pipes.", "Early launch confirmed! Strip the shields. Hit the reactor.", "Foundry's dark. No more signals. Bring it home, Vertex."],boss:[0,-1270],next:'storm'},
 storm:{title:'Aftershock',place:'Meridian Strait',brief:"Vertex, the storm just cleared. A relay is still running at Meridian Strait.",orders:["Intercept the scouts over the wind farm.","Three substations. Follow the current and cut their power.","Two Echoes shield the Warden. Take them out first.","All sectors clear. Come home, pilot."],boss:[0,-1330]}
}
export const route=sorties[sector]
