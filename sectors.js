// One immutable sector per page. Terrain baking, collision and water share this choice.
const query=new URLSearchParams(location.search)
export const sector=query.get('explore')==='bay'&&['ice','fire'].includes(query.get('sector'))?query.get('sector'):'bay'
export const polarArrays=[[-201,34],[208,-381],[-186,-824]]
export const sorties={
 bay:{title:'Black Tide',place:'Breakwater Bay',brief:'Vesper is refueling in the harbor. Cut through the patrol and sink her.',orders:['Break their screen at the bridge.','Hit the freighter and both depots.','Vesper is airborne. Break both shields, then hit the core.','Carrier down. We traced a signal to the northern array.'],boss:[216,-846],next:'ice'},
 ice:{title:'Whiteout',place:'Kestrel Sound',brief:'The array is broadcasting our position. Silence the dishes and hunt the transmitter.',orders:['Sweep the mouth of the sound.','Stay below 55 meters during radar sweeps. Destroy all dishes.','The signal moved. Hunt the command flight beyond the narrows.','Transmission decoded. Their foundry is inside the caldera.'],boss:[0,-1160],next:'fire'},
 fire:{title:'Redline',place:'Ember Caldera',brief:'A second carrier is coming online. Rupture the cooling network to force an early launch.',orders:['Clear the refinery approach.','Hit the four towers or rupture the striped feed pipes.','Launch detected. Strip the shields and destroy the reactor.','Chain reaction confirmed. The production line is gone.'],boss:[0,-1270]}
}
export const route=sorties[sector]
