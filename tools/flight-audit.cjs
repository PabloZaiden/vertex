// Read Save debug JSON offline. Timing uses reported milliseconds only.
const fs=require('node:fs')
function audit({stats,columns,rows}){
 const index=name=>{
 const i=columns.indexOf(name)
 if(i<0)throw Error('Missing '+name)
 return i
 }
 const dt=index('intervalMs'),submit=index('submitMs'),elapsed=index('elapsedMs')
 const pos=['x','y','z'].map(index)
 if(!rows.length||rows.some(r=>!Number.isFinite(r[dt])||r[dt]<=0))throw Error('Missing or invalid intervals')
 const quantile=(i,q)=>rows.map(r=>r[i]).sort((a,b)=>a-b)[Math.ceil(rows.length*q)-1]
 let sum=0,slow=0,worst=rows[0],left=0,worstWindow=Infinity
 for(let i=0;i<rows.length;i++){
 const row=rows[i]
 sum+=row[dt]
 if(row[dt]>20)slow+=row[dt]
 if(row[dt]>worst[dt])worst=row
 const start=row[elapsed]-5000
 while(left<i&&rows[left][elapsed]<=start)left++
 if(start>=rows[0][elapsed]-rows[0][dt])worstWindow=Math.min(worstWindow,(i-left+1)/5)
 }
 const fps=1000*rows.length/sum
 const late=[stats.late,stats.flightBuffers,stats.flightTextures]
 const verdict=fps<59.5||slow>0||worstWindow<59.5||late.some(n=>n>0)?'miss':sum<60000||late.some(n=>n==null)?'insufficient data':'within tolerance'
 return {quality:stats.quality,seconds:sum/1000,fps:+fps.toFixed(2),worst5sFps:Number.isFinite(worstWindow)?worstWindow:null,
 p95Ms:quantile(dt,.95),p99Ms:quantile(dt,.99),submitP95Ms:quantile(submit,.95),msOver20:slow,
 worst:{atMs:worst[elapsed],intervalMs:worst[dt],position:pos.map(i=>Math.round(worst[i]))},
 latePipelines:stats.late,flightBuffers:stats.flightBuffers,flightTextures:stats.flightTextures,verdict}
}
module.exports=audit
if(require.main===module)for(const file of process.argv.slice(2))console.log(audit(JSON.parse(fs.readFileSync(file,'utf8'))))
