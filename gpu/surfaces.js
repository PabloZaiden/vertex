import {sector,polarArrays} from '../sectors.js'
import * as G from 'three/webgpu'
import {cameraViewMatrix,cameraProjectionMatrix,screenSize,screenCoordinate,vec2,vec3,vec4,uv,uniform,texture,normalize,positionGeometry,positionLocal,positionWorld,positionView,normalGeometry,normalWorld,normalView,materialColor,materialRoughness,modelWorldMatrix,cameraPosition,output,attribute,mix,clamp,smoothstep,dFdx,dFdy,max,min,abs,sign,sin,cos,fract,floor,wgslFn} from 'three/tsl'

const noise=wgslFn(`
fn billow(x:vec2f)->f32{
 let base=floor(x);
 let w=smoothstep(vec2f(0.),vec2f(1.),fract(x));
 var corners=vec4f(0.);
 for(var i=0;i<4;i++){
 let v=base+vec2f(f32(i%2),f32(i/2));
 var p=fract(v.xyx*.1031);
 p+=vec3f(dot(p,p.yzx+33.33));
 corners[i]=fract((p.x+p.y)*p.z);
 }
 return mix(mix(corners.x,corners.y,w.x),mix(corners.z,corners.w,w.x),w.y);
}`)
function spray(st,t,{layer,opacity}){
 const haze=q=>noise(q).mul(.54).add(noise(q.mul(2.19)).mul(.28)).add(noise(q.mul(5.4)).mul(.18))
 if(layer==='steam'){
 const origin=modelWorldMatrix.element(3)
 const seed=origin.x.mul(.127).add(origin.z.mul(.071))
 const age=st.y
 const rise=age.mul(4.6).sub(t.mul(.48))
 const drift=age.mul(.13).add(sin(seed.add(rise.mul(2))).mul(age).mul(.062))
 const x=st.x.sub(.5).sub(drift)
 const q=vec2(x.mul(5).add(seed),rise.add(seed.mul(.5)))
 const warp=haze(q.mul(1.65)).sub(.5)
 const gas=haze(q.add(warp.mul(.68)))
 const radius=age.mul(.29).add(.061).add(warp.mul(.12))
 const edge=smoothstep(.2,1.08,abs(x).div(max(.038,radius))).oneMinus()
 const fade=smoothstep(0,.042,age).mul(smoothstep(.37,.96,age).oneMinus())
 const light=mix(vec3(.145,.083,.062),vec3(.86,.67,.49),smoothstep(.22,.85,gas.add(x.mul(.87))))
 return vec4(light,edge.mul(fade).mul(smoothstep(.18,.73,gas)).mul(opacity))
 }
 if(layer===null){
 const p=st.mul(2).sub(1)
 const vapor=haze(st.mul(vec2(7,3)).sub(vec2(.045,.016).mul(t)))
 return vec4(sector==='fire'?vec3(.49,.29,.21):vec3(.55,.63,.67),smoothstep(.12,1,p.dot(p)).oneMinus().mul(opacity).mul(smoothstep(.24,.79,vapor)))
 }
 const age=st.y.oneMinus()
 const p=vec2(st.x.mul(18).add(age.mul(.5)).add(layer*21),age.mul(11).sub(t.mul(3.5)))
 const q=p.add(vec2(age.mul(3.2).mul(noise(p.mul(.49)).sub(.5)),0))
 const streaks=haze(q).add(haze(q.mul(vec2(3,7))).mul(.26))
 const edge=smoothstep(.025,.28,min(st.x,st.x.oneMinus()).add(streaks.sub(.58).mul(.3)))
 const fade=streaks.add(age.mul(.32).mul(noise(q.mul(vec2(4,9))).sub(.5)))
 return vec4(vec3(.57,.68,.74).mul(fade.mul(.57).add(.18)),smoothstep(.45,.96,fade).mul(.76).mul(edge).mul(smoothstep(0,.12,age)))
}
function relief(mat,h,amount){
 const a=dFdx(positionView),b=dFdy(positionView)
 const x=b.cross(normalView),y=normalView.cross(a),det=a.dot(x)
 mat.normalNode=normalize(normalView.sub(x.mul(dFdx(h)).add(y.mul(dFdy(h))).mul(sign(det)).mul(amount).div(max(abs(det),1e-7))))
}
function mapped(mat,u,kind){
 const base=materialColor.rgb
 if(u.rock||u.plates){
 const p=positionGeometry
 const axis=normalize(normalGeometry)
 const b=abs(axis).pow(4),w=b.div(max(.001,b.x.add(b.y).add(b.z)))
 const sample=(tex,scale,xz=scale)=>texture(tex,p.zy.mul(scale)).rgb.mul(w.x).add(texture(tex,p.xz.mul(xz)).rgb.mul(w.y)).add(texture(tex,p.xy.mul(scale)).rgb.mul(w.z))
 if(u.rock){
 const tex=u.rock.value,q=p.xz.mul(.029)
 const ledge=texture(tex,vec2(p.x.add(p.z.mul(.73)).mul(.038),p.y.mul(.21).add(p.x.mul(.013)))).r
 const moss=smoothstep(.36,.86,axis.y.add(ledge.mul(.34))).mul(smoothstep(4,24,p.y)).mul(smoothstep(120,410,p.y).oneMinus())
 const stones=sample(tex,.033,.029)
 mat.colorNode=base.mul(mix(vec3(.045,.043,.04),vec3(3.7),stones.mul(stones))).mul(smoothstep(0,4,p.y).mul(.46).add(.54))
 .mul(clamp(texture(tex,q.mul(vec2(.43,.39))).r.mul(1.55).add(texture(tex,q.mul(4.18)).r.mul(.68)).add(.21),.38,1.6))
 mat.colorNode=mat.colorNode.mul(mix(vec3(1),(sector==='ice'?vec3(.88,1,1.16):sector==='fire'?vec3(.81,.54,.4):vec3(.62,.94,.47)),moss)).mul(ledge.mul(.58).add(.71))
 mat.roughnessNode=mix(.31,.95,smoothstep(.4,5,p.y.add(ledge)))
 if(sector==='ice'){
 // Wind strips the ridges. Broken bands of exposed rock run down the fall line.
 const pocket=sample(tex,.006).r
 const flutes=texture(tex,vec2(p.x.add(p.z.mul(.78)).add(p.y.mul(.26)).mul(.032),p.y.mul(.004))).g
 const reliefMask=pocket.mul(.5).add(flutes.mul(.82)).add(stones.g.mul(.7)).add(ledge.mul(.31))
 const cleft=abs(noise(vec2(p.x.add(p.z.mul(.87)).add(p.y.mul(.32)).mul(.093),p.y.mul(.029))).sub(.5))
 // Snow catches along bedding planes, leaving dark gullies open.
 const bedding=texture(tex,vec2(p.z.add(p.x.mul(.53)).mul(.018),p.y.add(p.x.mul(.18)).add(cleft.mul(7)).mul(.076))).g
 const drift=smoothstep(1.03,1.14,axis.y.mul(.72).add(bedding.sub(.38).mul(.64)).add(reliefMask.mul(.58)).add(cleft.mul(.52)).add(smoothstep(35,590,p.y).mul(.21)))
 const shale=vec3(.088,.096,.114).mul(bedding.mul(1.7).add(.34)).mul(reliefMask.mul(1.95).add(.3)).mul(cleft.mul(2.4).add(.52))
 const powder=vec3(.55,.68,.81).mul(reliefMask.mul(.48).add(.54))
 mat.colorNode=mix(shale,powder,drift).mul(base.g.mul(.57).add(.66))
 mat.roughnessNode=mix(.69,.94,drift)
 }
 if(sector==='fire'){
 // World-space channels wrap around the caldera and narrow over cooled crust.
 const bearing=normalize(p.xz.add(vec2(.01,350)))
 const radial=bearing.mul(26)
 const channel=noise(radial.add(p.y.mul(.0024)))
 const detail=noise(radial.mul(6.7).add(p.y.mul(.008)))
 const crust=stones.g.mul(.45).add(ledge.mul(.33)).add(detail.mul(.39))
 const ridge=smoothstep(.18,.38,abs(channel.sub(.5)))
 const stream=smoothstep(.77,1.07,ridge.mul(.6).add(crust.mul(.57)))
 const flow=stream.mul(smoothstep(4,36,p.y)).mul(smoothstep(210,410,p.y).oneMinus())
 const core=smoothstep(.34,.83,flow).mul(smoothstep(.24,.67,detail))
 const embers=smoothstep(.4,.87,ridge.mul(crust)).mul(smoothstep(5,52,p.y))
 mat.emissiveNode=mix(vec3(.85,.035,.002),vec3(3.6,.37,.014),crust).mul(flow)
 .add(vec3(3.3,1.02,.15).mul(core)).add(vec3(.35,.029,.003).mul(embers))
 mat.colorNode=mat.colorNode.mul(1.48).add(vec3(.16,.039,.011).mul(ridge))
 }
 // Slanted bedding breaks up large rock faces. Fade mineral seams with
 // projected footprint before they become narrower than a pixel.
 const bed=vec2(p.x.add(p.z.mul(.61)),p.y.add(p.x.mul(.23)).sub(p.z.mul(.16)))
 const strat=texture(tex,bed.mul(vec2(.021,.16)).add(stones.r.mul(.064))).r
 const fold=abs(strat.sub(.39).add(ledge.sub(.45).mul(.26)))
 const band=smoothstep(.018,.095,fold).oneMinus().mul(smoothstep(.28,2.5,max(dFdx(p).length(),dFdy(p).length())).oneMinus())
 const cleavage=band.mul(smoothstep(.31,.73,stones.g)).mul(axis.y.abs().oneMinus())
 mat.colorNode=mat.colorNode.mul(mix(vec3(1),vec3(.41,.44,.49),cleavage)).mul(strat.mul(.51).add(.77))
 const grit=sample(tex,.54)
 const close=smoothstep(18,118,cameraPosition.sub(p).length()).oneMinus()
 const fissure=smoothstep(.12,.47,grit.g.add(ledge.mul(.31)))
 mat.colorNode=mat.colorNode.mul(mix(1,fissure.mul(.44).add(.67),close))
 relief(mat,stones.g.add(ledge.mul(.36)).sub(cleavage.mul(.32)).add(grit.g.mul(close).mul(.16)),.21)
 return mat
 }
 const plate=sample(u.plates.value,1.08),scan=sample(u.weather.value,1.08*.77)
 const wear=smoothstep(.64,.92,scan.r.add(max(0,plate.g.sub(.53))))
 const oil=smoothstep(.44,.86,scan.b),ao=smoothstep(.17,.87,plate.r)
 mat.roughnessNode=clamp(scan.b.mul(.38).add(plate.b.sub(.38).mul(.31)).add(oil.mul(.099)).sub(wear.mul(.12)).add(.164),.14,.78)
 mat.colorNode=mix(base,vec3(.36,.38,.395),wear.mul(.84)).mul(mix(.18,1,ao)).mul(scan.r.mul(.77).add(.54)).mul(oil.mul(.28).oneMinus())
 mat.metalnessNode=mix(.76,.19,smoothstep(.26,.56,max(base.r,base.g)).mul(wear.oneMinus()))
 relief(mat,plate.g.add(scan.g.mul(.38)),.0033)
 mat.outputNode=vec4(output.rgb.mul(ao.mul(.42).add(.58)),output.a)
 return mat
 }
 const site=kind==='hull'?positionLocal.mul(vec3(...[0,1,2].map(i=>modelWorldMatrix.element(i).xyz.length()))):positionWorld
 const n=abs(normalWorld),side=n.x.greaterThan(n.z)
 const wall=n.y.greaterThan(.65).select(site.xz,vec2(side.select(site.z,site.x),site.y))
 if(kind==='windows'){
 const grid=wall.div(vec2(3.2,3.8)),room=floor(grid),cell=fract(grid)
 const seed=fract(sin(room.dot(vec2(71.23,91.21))).mul(4513))
 const view=normalize(cameraPosition.sub(site))
 // Trace through each window until the ray hits a jamb, floor or rear wall.
 const ray=vec2(side.select(view.z,view.x),view.y).negate().div(vec2(3.2,3.8))
 const stop=sign(ray).mul(.5).add(.5).sub(cell).abs().div(max(abs(ray),vec2(.00001)))
 const back=seed.mul(1.4).add(2.2).div(max(.001,abs(view.dot(normalWorld))))
 const travel=min(back,min(stop.x,stop.y))
 const hit=cell.add(ray.mul(travel))
 const rear=travel.div(back)
 const sampleUV=mix(hit,cell,rear.oneMinus().mul(.64))
 const shade=mix(vec3(.22,.24,.28),vec3(1),rear).mul(mix(.5,1,smoothstep(.01,.19,min(cell.x,cell.y))))
 const slat=sin(cell.y.mul(138.23)).mul(.09).add(.81)
 const blind=smoothstep(.69,.71,seed).mul(smoothstep(.31,.34,cell.y.sub(seed.sub(.8)))).mul(smoothstep(.01,.06,dFdy(grid).length()).oneMinus())
 const key=fract(vec2(room.x.add(room.y.mul(3)),room.y.add(floor(seed.mul(3)))).mul(.25))
 const interior=texture(u.windows.value,key.add(clamp(sampleUV,.01,.99).mul(.25))).grad(dFdx(grid).mul(.25),dFdy(grid).mul(.25)).rgb.mul(shade)
 // Lamps illuminate the ceiling and rear wall, leaving the jambs dark.
 const occupied=smoothstep(.75,.88,seed)
 const ceiling=smoothstep(.52,.94,hit.y).mul(rear.oneMinus())
 const warm=vec3(.42,.233,.084).mul(occupied).mul(ceiling.add(rear.mul(.19)))
 const roomColor=mix(interior.add(warm),vec3(.083,.079,.064).mul(slat),blind)
 const district=fract(sin(floor(side.select(site.x,site.z).mul(.25)).mul(71.1)).mul(22.3))
 const edge=min(cell,cell.oneMinus()),border=min(edge.x,edge.y)
 const footprint=max(dFdx(grid).length(),dFdy(grid).length())
 const pane=mix(smoothstep(.009,.021,border),.94,smoothstep(.012,.16,footprint))
 // Recess and gasket shadows fade into an averaged pane at distance.
 const recess=mix(smoothstep(.012,.105,border),.82,smoothstep(.025,.17,footprint))
 const incidence=abs(view.dot(normalWorld))
 const tint=mix(vec3(.012,.036,.052),vec3(.074,.064,.046),district)
 const rim=incidence.oneMinus().pow(3)
 mat.roughnessNode=mix(.43,seed.mul(.064).add(.135),pane)
 mat.metalnessNode=mix(.28,.57,pane)

 mat.colorNode=mix(vec3(.038,.052,.062),roomColor.mul(.38).add(mix(vec3(.023,.035,.048),vec3(.059,.076,.081),district)),pane)
 mat.colorNode=mat.colorNode.mul(recess.mul(.46).add(.54)).add(tint.mul(rim).mul(pane))
 mat.emissiveNode=roomColor.mul(pane).mul(recess.mul(.68).add(.32)).mul(incidence.mul(.58).add(.42)).mul(seed.mul(1.7).add(.09)).mul(smoothstep(.21,.38,seed).mul(.62).add(.38)).mul(district.mul(.54).add(.72)).mul(abs(view.dot(normalWorld)).mul(.73).add(.27))
 return mat
 }
 const tile=(p,x,y)=>texture(u.sheets.value,abs(fract(p.mul(.5)).mul(2).sub(1)).oneMinus().mul(.492).add(vec2(x+.004,y+.004))).grad(dFdx(p).mul(.492),dFdy(p).mul(.492)).rgb
 const road=['road','quay'].includes(kind),stone=['paving','concrete'].includes(kind)
 const sheet=tile(wall.div(road?2.1:stone?4.6:2.8),road||kind==='service'?.5:0,road||stone?.5:0)
 const stain=tile(wall.mul(.082),0,.5),pit=sheet.dot(vec3(.33)),wet=smoothstep(.52,.72,stain.g)
 const sq=sheet.mul(sheet),joint=abs(fract(wall.div(5)).sub(.5))
 if(road)mat.colorNode=sq.mul(stain.r.mul(.47).add(.45)).mul(mix(1,.56,wet)).mul(smoothstep(.001,.004,min(joint.x,joint.y)).mul(.38).add(.62))
 else if(stone)mat.colorNode=base.mul(sq).mul(2.5).mul(stain.g.mul(.73).add(.53))
 else if(kind==='service')mat.colorNode=sq
 else mat.colorNode=mix(base.mul(mix(vec3(.25),vec3(1.24),sq)).mul(stain.g.mul(.46).add(.77)),sheet.mul(vec3(.34,.14,.066)),smoothstep(.12,.48,pit).oneMinus().mul(.68))
 if(kind==='metal'||kind==='concrete'||kind==='hull'){
 const drip=tile(wall.mul(vec2(.66,.073)),0,.5).r
 const runoff=smoothstep(.51,.8,drip).mul(smoothstep(.35,.68,stain.g)).mul(n.y.oneMinus())
 mat.colorNode=mat.colorNode.mul(mix(vec3(1),vec3(.76,.49,.32),runoff))
 }
 mat.roughnessNode=clamp(materialRoughness.add(pit.negate().add(.55).mul(.28)).sub(wet.mul(road?.42:.12)),.19,.96)
 if(kind==='concrete'){
 // Salt crystallizes just above the dark, wet intertidal band.
 const tide=site.y.add(stain.g.mul(.72)).add(pit.mul(.22))
 const wetFoot=smoothstep(.78,2.25,tide).oneMinus().mul(n.y.oneMinus())
 const salt=smoothstep(.0,.21,abs(tide.sub(2.04))).oneMinus().mul(n.y.oneMinus())
 mat.colorNode=mat.colorNode.mul(mix(vec3(1),vec3(.34,.48,.39),wetFoot)).add(vec3(.052,.046,.033).mul(salt).mul(sheet))
 mat.roughnessNode=mix(mat.roughnessNode,.28,wetFoot)
 }
 if(sector==='ice'&&kind==='quay'){
 // Local metres on the array deck. The smaller annex shares the material.
 const q=positionGeometry.xz.mul(96),local=abs(q)
 const center=site.xz.sub(q)
 const distance=polarArrays.map(([x,z])=>center.sub(vec2(x,z)).length()).reduce((a,b)=>min(a,b))
 const main=smoothstep(1,3,distance).oneMinus()
 const top=smoothstep(.46,.5,positionGeometry.y)
 const box=(v,x,z,w,d)=>max(abs(v.x.sub(x)).sub(w),abs(v.y.sub(z)).sub(d))
 const skid=box(q,37,34,3.6,3.8)
 const housing=min(box(q,35,-21,8.6,7),box(q,-35,21,8.6,7))
 const crates=min(box(local,23,41,8,1.8),box(local,0,38,12,3))
 const pipes=min(box(q,40.5,0,2,12),box(q,-29.5,0,2,12))
 const occlusion=min(min(housing,skid),min(crates,pipes))
 const pad=smoothstep(20,31,local.length()).mul(.64).add(.36)
 const contact=mix(smoothstep(21,37,local.length()),pad.mul(smoothstep(-.55,3.4,occlusion)),main)
 const lane=abs(q.sub(vec2(37,34)).length().sub(6.45))
 const hazard=smoothstep(.09,.23,lane).oneMinus().mul(main)
 const pool=vec2(fract(q.x.div(13).add(.5)).sub(.5).mul(13),local.y.sub(45.6))
 const glow=smoothstep(.2,5.8,pool.length()).oneMinus().pow(2).mul(main)
 const puddle=smoothstep(.33,.62,stain.g.add(pit.mul(.14)))
 const paint=vec3(.85,.51,.12).mul(hazard).mul(sheet)
 const plate=mat.colorNode.mul(mix(1,.6,puddle)).add(paint)
 mat.colorNode=plate.mul(mix(.58,contact.mul(.84).add(.16),top))
 mat.emissiveNode=vec3(.56,.31,.105).mul(glow).mul(top).mul(sheet)
 mat.roughnessNode=mix(.53,.19,puddle)
 mat.metalnessNode=puddle.mul(.29)
 }
 // Runoff under seams, exposed aggregate and flecks of worn primer.
 const near=smoothstep(30,196,cameraPosition.sub(positionWorld).length()).oneMinus()
 const grit=tile(wall.mul(1.87),0,.5).g
 const flake=smoothstep(.59,.76,grit.add(pit.sub(.5).mul(.51))).mul(near)
 const groove=abs(fract(wall.y.mul(.333).add(.04)).sub(.5))
 const streak=tile(wall.mul(vec2(.37,.029)),0,.5).b
 const soot=smoothstep(.45,.72,streak).mul(n.y.oneMinus()).mul(smoothstep(.02,.28,groove).oneMinus()).mul(near)
 mat.colorNode=mat.colorNode.mul(soot.mul(.38).oneMinus()).mul(mix(1,grit.mul(.78).add(.62),near))
 if(kind==='metal'||kind==='hull'){
 mat.colorNode=mix(mat.colorNode,vec3(.31,.245,.18),flake.mul(.29))
 mat.metalnessNode=mix(.29,.76,flake)
 }
 mat.roughnessNode=clamp(mat.roughnessNode.add(soot.mul(.18)).sub(flake.mul(.16)),.16,.98)
 relief(mat,pit.add(grit.mul(near).mul(.22)).sub(soot.mul(.2)),road?.009:stone?.011:.005)
 return mat
}
export function shade(m,ocean,r,ultra){
 // Local coordinates keep the grain anchored to folding fins and tendons.
 if(m.name==='Marine enamel'){
 const mat=r.library.fromMaterial(m),p=positionWorld
 const panel=vec2(p.x.add(p.z.mul(.83)),p.y)
 const salt=noise(panel.mul(vec2(1.27,.17)))
 const dust=noise(panel.mul(.16))
 const foot=smoothstep(12,28,p.y).oneMinus()
 const streak=smoothstep(.42,.9,salt).mul(dust).mul(foot.mul(.51).add(.32))
 const seam=abs(fract(p.y.div(9)).sub(.5))
 const collar=smoothstep(.002,.009,seam).oneMinus().mul(smoothstep(20,26,p.y)).mul(smoothstep(60,175,cameraPosition.sub(p).length()).oneMinus())
 mat.colorNode=materialColor.rgb.mul(mix(vec3(1),vec3(.53,.34,.21),streak)).mul(collar.mul(.46).oneMinus())
 mat.roughnessNode=streak.mul(.5).add(.32)
 relief(mat,salt.sub(collar),.007)
 return mat
 }
 if(m.name==='Glacial ice'){
 const mat=r.library.fromMaterial(m),p=positionWorld
 const bend=noise(p.xz.mul(.018))
 const face=vec2(p.z.add(p.x.mul(.73)).add(p.y.mul(.12)),p.y.add(bend.mul(8)))
 const vein=noise(face.mul(.09)),fine=noise(face.mul(.67))
 const seam=smoothstep(.009,.095,abs(vein.add(fine.mul(.095)).sub(.52))).oneMinus()
 const strata=sin(p.y.mul(1.36).add(vein.mul(6)).add(fine.mul(.82)))
 const textureBreak=noise(vec2(face.x.mul(.59).add(vein.mul(.81)),p.y.mul(.073)))
 const fissures=noise(vec2(face.x.sub(p.y.mul(.21)).mul(.92),p.y.mul(.13).add(vein)))
 const frost=smoothstep(.15,.79,normalWorld.y.add(vein.mul(.22)).add(textureBreak.mul(.52)).add(smoothstep(12,65,p.y).mul(.21)))
 const cracks=smoothstep(.008,.052,abs(fissures.sub(.54))).oneMinus()
 const depth=smoothstep(.28,.88,vein.add(textureBreak.mul(.32)))
 const blue=mix(vec3(.022,.115,.19),vec3(.14,.46,.6),depth).mul(smoothstep(-1,9,p.y).mul(.76).add(.24))
 mat.colorNode=mix(blue,vec3(.64,.78,.91),frost).mul(seam.mul(.49).oneMinus()).mul(strata.mul(.042).add(.88)).mul(fine.mul(.34).add(.72)).mul(cracks.mul(.38).oneMinus()).mul(smoothstep(.09,5,p.y).mul(.36).add(.64))
 const splash=smoothstep(.5,5,p.y.add(textureBreak.mul(2))).oneMinus()
 const clear=seam.oneMinus().mul(cracks.oneMinus()).mul(frost.oneMinus())
 mat.emissiveNode=vec3(.009,.073,.094).mul(clear).mul(depth).mul(splash.oneMinus())
 mat.roughnessNode=mix(mix(.24,.82,frost),.115,splash)
 mat.colorNode=mat.colorNode.mul(mix(vec3(1),vec3(.34,.64,.71),splash))
 relief(mat,vein.add(fine.mul(.15)).add(fissures.mul(.11)).add(textureBreak.mul(.18)).sub(seam.mul(.15)),.33)
 return mat
 }
 if(m.name==='Coastal basalt'){
 const mat=r.library.fromMaterial(m)
 const p=positionWorld
 const seams=texture(m.map,vec2(p.x.add(p.z.mul(.58)).mul(.12),p.y.mul(.58).add(p.x.mul(.029)))).r
 const dry=smoothstep(.22,3.6,p.y.add(seams.mul(1.4)))
 const growth=smoothstep(.52,.86,normalWorld.y.add(seams.mul(.39))).mul(dry)
 mat.colorNode=materialColor.rgb.mul(texture(m.map,uv()).rgb).mul(mix(vec3(.61,.78,.84),vec3(1),dry))
 .mul(mix(vec3(1),(sector==='ice'?vec3(.96,1,1.08):sector==='fire'?vec3(.76,.38,.22):vec3(.49,.78,.34)),growth)).mul(seams.mul(1.12).add(.48))
 if(sector==='ice')mat.colorNode=mix(mat.colorNode,vec3(.55,.69,.83).mul(seams.add(.48)),smoothstep(.68,.88,normalWorld.y.add(seams.mul(.4))).mul(dry))
 if(sector==='bay'){
 const tide=p.y.add(seams.mul(2.1)).add(sin(p.z.mul(.83).add(p.x)).mul(.18))
 const salt=smoothstep(2.2,2.58,tide).mul(smoothstep(2.61,3.4,tide).oneMinus())
 mat.colorNode=mat.colorNode.mul(mix(vec3(.7,.97,.66),vec3(1),smoothstep(1.3,2.45,tide))).add(vec3(.085,.084,.071).mul(salt).mul(seams))
 mat.emissiveNode=mat.colorNode.mul(.14)
 }
 mat.roughnessNode=mix(.25,.91,dry)
 const side=vec2(p.z.add(p.x.mul(.77)),p.y.add(p.z.mul(.15)).sub(p.x.mul(.22)))
 const chips=texture(m.map,side.mul(vec2(.41,1.23))).g
 const cracks=smoothstep(.025,.105,abs(chips.add(seams.mul(.29)).sub(.51))).oneMinus()
 const chipsNear=smoothstep(35,195,cameraPosition.sub(p).length()).oneMinus()
 const chipsAO=cracks.mul(chipsNear).mul(smoothstep(.18,.52,seams))
 mat.colorNode=mat.colorNode.mul(chipsAO.mul(.53).oneMinus()).mul(chips.mul(.84).add(.64))
 relief(mat,seams.add(chips.mul(.38)).sub(chipsAO.mul(.18)),.104)
 return mat
 }
 if(m.name==='Brood skin'){
 const mat=r.library.fromMaterial(m),p=positionGeometry
 const plane=p.xy.add(p.z.mul(vec2(.54,-.72)))
 const scale=max(dFdx(p).length(),dFdy(p).length())
 const detail=smoothstep(.005,.038,scale).oneMinus()
 const patch=noise(plane.mul(4.7))
 const pores=noise(plane.mul(49).add(patch))
 const veins=abs(sin(plane.y.mul(38).add(plane.x.mul(13)).add(patch.mul(11))))
 const rim=smoothstep(.06,.18,veins).oneMinus().mul(detail)
 const tone=mix(.38,1.24,patch).mul(mix(1,pores.mul(.40).add(.80),detail))
 mat.colorNode=materialColor.rgb.mul(tone).mul(rim.mul(.43).oneMinus())
 mat.roughnessNode=mix(.38,pores.mul(.16).add(.25),detail).add(rim.mul(.13))
 relief(mat,pores.sub(rim).mul(detail),.0012)
 return mat
 }
 if(!m.isShaderMaterial){
 if(!Object.hasOwn(m,'onBeforeCompile'))return m
 const data={uniforms:{},vertexShader:'',fragmentShader:''}
 m.onBeforeCompile(data)
 if(ultra)for(const {value} of Object.values(data.uniforms))if(value?.isTexture&&value.generateMipmaps)value.anisotropy=16
 if(data.uniforms.cement||data.uniforms.cityHeight||data.uniforms.pilotPosition)return citySurface(r.library.fromMaterial(m),data.uniforms)
 if(!data.uniforms.rock&&!data.uniforms.plates&&!data.uniforms.sheets)throw Error('Unknown bay surface '+m.name)
 return mapped(r.library.fromMaterial(m),data.uniforms,m.customProgramCacheKey())
 }
 const mat=new G.NodeMaterial()
 mat.fog=false
 for(const key of ['side','depthTest','depthWrite','transparent','blending','forceSinglePass'])mat[key]=m[key]
 const u=mat.uniforms=m.uniforms
 if(u.panorama||u.wind)ocean.surface(mat,u)
 else if(u.time)mat.fragmentNode=spray(uv(),ocean.time,m.userData.air)
 else if(u.phase){
 const phase=uniform(0).onRenderUpdate(()=>u.phase.value),boost=uniform(0).onRenderUpdate(()=>u.powerUp.value)
 const t=positionGeometry.y.negate(),wave=cos(t.mul(23).sub(sin(phase.mul(.31)).mul(.5)))
 const edge=positionGeometry.xz.mul(wave.mul(.14).add(sin(t.mul(34).sub(phase)).mul(.052)).add(.96)).add(vec2(sin(t.mul(17).sub(phase)),cos(t.mul(23).sub(phase.mul(.8)))).mul(t.mul(t).mul(.041)))
 mat.positionNode=vec3(edge.x,positionGeometry.y,edge.y)
 const cells=max(0,wave.negate()).pow(2)
 const hot=mix(vec3(1.28,1.76,2.14),vec3(.05,.35,1.28),smoothstep(0,.29,t)).add(vec3(.29,.49,.39).mul(cells)).add(mix(vec3(2.6,4.7,5),vec3(.12,1.4,4.1),t).mul(boost).mul(cells.add(.62)))
 mat.fragmentNode=vec4(hot,sin(t.mul(35).sub(phase)).mul(.21).add(.73).add(cells.mul(.58)).mul(t.oneMinus()).mul(smoothstep(.02,.83,abs(normalView.dot(normalize(positionView))))))
 }else if(m.vertexShader.includes('power=uv.y')){
 const p=uv().y
 mat.positionNode=positionGeometry.mul(vec3(1,0,1).mul(sin(p.mul(26)).mul(.18).add(.95)).add(vec3(0,1,0)))
 mat.fragmentNode=vec4(mix(vec3(.035,.23,1),vec3(3,4,5),p.mul(p)),p.mul(cos(p.mul(26)).mul(.5).add(.5).pow(3).mul(.43).add(.57)))
 }else throw Error('Unmapped effect '+m.name)
 return mat
}

// WebGPU point lists have a fixed footprint. Render the original ballistic
// particles as view-facing quads with the original projected diameter.
export function waterSpray(points){
 const source=points.geometry.attributes
 const shape=new G.InstancedBufferGeometry().copy(new G.PlaneGeometry(1,1))
 shape.instanceCount=source.density.count
 for(const [name,input] of [['drop',source.position],['density',source.density]]){
 const field=new G.InstancedBufferAttribute(input.array,input.itemSize)
 field.setUsage(G.DynamicDrawUsage)
 shape.setAttribute(name,field)
 }
 const m=new G.NodeMaterial()
 m.fog=false
 m.transparent=true;m.depthWrite=false
 const center=cameraViewMatrix.mul(vec4(attribute('drop','vec3'),1))
 const clip=cameraProjectionMatrix.mul(center)
 const size=clamp(center.z.negate().max(1).reciprocal().mul(102),1,24)
 m.vertexNode=clip.add(vec4(positionGeometry.xy.mul(2).mul(size).mul(clip.w).div(screenSize),0,0))
 const q=uv().mul(2).sub(1)
 const spot=q.dot(q).oneMinus().max(0)
 const grain=fract(fract(screenCoordinate.dot(vec2(.06711,.00584))).mul(52.982))
 m.fragmentNode=vec4(.75,.88,.93,attribute('density','float').mul(spot.mul(spot)).mul(grain.mul(grain).add(.12)))
 const mesh=new G.Mesh(shape,m)
 mesh.frustumCulled=false
 mesh.onBeforeRender=()=>{
 shape.attributes.drop.needsUpdate=true
 shape.attributes.density.needsUpdate=true
 }
 points.parent.add(mesh)
 points.removeFromParent()
}

function citySurface(mat,u){
 const p=positionWorld
 if(u.pilotPosition){
 const ray=uniform(u.pilotPosition.value).sub(cameraPosition)
 const rel=p.sub(cameraPosition)
 const t=ray.dot(rel).div(max(.01,ray.dot(ray)))
 const mask=smoothstep(.34,.84,rel.sub(ray.mul(t)).mul(vec3(1,.48,1)).length().div(max(t,.001)))
 const hide=t.greaterThan(0).and(t.lessThan(1)).and(uniform(u.pilotPosition.value).y.lessThan(3))
 mat.opacityNode=hide.and(fract(floor(screenCoordinate).dot(vec2(.75488,.56984))).greaterThan(mix(.19,1,mask))).select(0,1)
 mat.alphaTest=.5
 mat.outputNode=vec4(output.rgb.mul(vec3(.88,.91,1)).mul(mix(.17,.86,smoothstep(.12,1.17,p.y))),1)
 return mat
 }
 const road=!!u.cityHeight
 let cover=uniform(0)
 for(let i=1;i<=(road?8:6);i++){
 const t=i*(road?7:8)
 const h=texture((u.cityHeight||u.heights).value,p.xz.add(vec2(.29,-1).mul(t)).mul(vec2(1,.8)).div(1024).add(.5)).r.mul(255)
 cover=max(cover,smoothstep(0,4,h.sub(p.y).sub(t*.2)))
 }
 const face=abs(normalWorld)
 const wall=face.y.greaterThan(.64).select(p.xz,vec2(face.x.greaterThan(face.z).select(p.z,p.x),p.y))
 const grain=road?texture(mat.bumpMap).r:texture(u.cement.value,wall.mul(.18)).r

 mat.colorNode=materialColor.rgb.mul(clamp(grain.mul(road?3:2.55),.42,1.68)).mul(mix(vec3(1),vec3(.39,.49,.64),cover))
 if(road){
 // Rainwater collects in depressions along the gutters. Keep the
 // crosswalks and stripes embedded in the same wet pavement.
 const block=abs(fract(p.xz.div(44).add(.5)).sub(.5)).mul(44)
 const edge=min(block.x,block.y)
 const pools=noise(p.xz.mul(.68)).mul(.46).add(grain.mul(.53)).add(noise(p.xz.mul(2.51)).mul(.23)).add(smoothstep(2.8,4.2,edge).mul(.17))
 const wet=smoothstep(.39,.92,pools)
 mat.colorNode=mat.colorNode.mul(mix(vec3(1),vec3(.47,.55,.62),wet))
 mat.roughnessNode=mix(clamp(grain.mul(.73).add(.38),.38,.89),.32,wet)
 mat.metalnessNode=mix(.12,.34,wet)
 }else{
 const streak=texture(u.cement.value,wall.mul(vec2(.34,.027))).r
 const foot=smoothstep(.22,1.6,p.y.add(grain.mul(.32)))
 mat.colorNode=mat.colorNode.mul(mix(vec3(.4,.43,.48),vec3(1),foot)).mul(streak.mul(.84).add(.7))
 mat.roughnessNode=clamp(materialRoughness.add(grain.mul(.24)).sub(streak.mul(.31)),.23,.96)
 relief(mat,grain.add(streak.mul(.29)),.012)
 }
 return mat
}
