const {Round,LEVELS}=require('./core.js');
function check(G){ // nothing lost, nothing doubled, no board without a move, no match left lying
  const ids={};let bad=null;G.P.forEach((p,i)=>{if(G.V[i]!==!!p&&G.state==='go')bad='empty cell '+i;if(p){if(ids[p.id])bad='twice '+p.id;ids[p.id]=1;if(p.b&&G.cols[i%G.w].at(-1)===i&&G.state==='go')bad='nut left at the bottom'}});
  if(G.state==='go'){if(!G.can())bad='no move';}
  if(G.odd)bad='endless chain';if(G.moves<0)bad='moves';return bad}
function play(o,who,seed,max){
  let s=seed>>>0;const r=()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
  const G=Round(Object.assign({seed},o));let n=0,shuf=0,chains=[],helpers=0;
  while(G.state==='go'&&n<(max||999)){
    const op=G.options();let m;
    if(who==='careless')m=op[Math.floor(r()*op.length)];
    else{ // looks at a handful of swaps and takes the one that helps the goals most
      const st=G.save();let b=-1;const look=who==='careful'?99:7;const l=op.length>look?op.map(v=>[r(),v]).sort((x,y)=>x[0]-y[0]).slice(0,look).map(v=>v[1]):op;
      for(const c of l){G.load(st,Math.floor(r()*4e9));const g0=st.g.reduce((a,q)=>a+q.c,0);const q=G.move(c.a,c.b);const f=q.ph.find(p=>p.t==='clear');let v=r()*.4;v+=f.got.length*2+f.make.reduce((a,x)=>a+[0,3,3,4,6][x.s],0)+f.hit.length+f.leaf.length*1.5+f.rem.length*.15;if(who==='careful')v+=(G.goals.reduce((a,x)=>a+x.c,0)-g0)*.6+(G.state==='won'?50:0);
        // baobab nuts: anything that lets them drop
        st.P.forEach((p,i)=>{if(p&&p.b){const j=G.P.findIndex(z=>z&&z.id===p.id);v+=j<0?6:(j-i)/G.w*1.6}});if(v>b){b=v;m=c}}
      G.load(st)}
    const q=G.move(m.a,m.b);if(!q||!q.ph)return{err:'refused'};n++;shuf+=q.ph.filter(p=>p.t==='shuffle').length;helpers+=q.ph.reduce((a,p)=>a+(p.make?p.make.length:0),0);chains.push(Math.max(1,...q.ph.filter(p=>p.t==='clear').map(p=>p.dep)));const e=check(G);if(e)return{err:e,level:o.level,seed}}
  return{won:G.state==='won',n,left:G.spare||0,score:G.score,stars:G.stars,shuf,chains,helpers,wave:G.wave,miss:G.goals.map(g=>g.t+' '+g.c+'/'+g.n).join(' ')}}
module.exports={play,Round,LEVELS};
if(require.main===module){
  const N=+process.argv[2]||60;const err=[];
  for(let l=0;l<LEVELS.length;l++){const o=[(l+1+'').padStart(2)];for(const who of ['careless','normal','careful']){const k=who==='careful'?Math.ceil(N/3):N;let w=0,left=0,st=0,sh=0,hp=0,ch=[];for(let i=0;i<k;i++){const r=play({level:l},who,i*101+l*7+3);if(r.err){err.push(r);continue}if(r.won){w++;left+=r.left;st+=r.stars}sh+=r.shuf;hp+=r.helpers;ch.push(...r.chains)}ch.sort((a,b)=>a-b);o.push(who+' '+(100*w/k).toFixed(0)+'% left '+(left/Math.max(1,w)).toFixed(1)+' ★'+(st/Math.max(1,w)).toFixed(1)+' chain '+(ch.reduce((a,b)=>a+b,0)/ch.length).toFixed(1)+'/'+ch[Math.floor(ch.length*.95)]+' help '+(hp/k).toFixed(1)+' mix '+sh)}console.log(o.join(' | '))}
  for(const who of ['careless','normal']){const a=[];for(let i=0;i<30;i++){const r=play({endless:true},who,i*11+5,600);if(r.err)err.push(r);else a.push(r.wave)}a.sort((x,y)=>x-y);console.log('endless',who,'wave',a[3],a[15],a[27])}
  console.log('errors',err.length,JSON.stringify(err.slice(0,5)))}
