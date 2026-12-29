const {play,LEVELS}=require('./bot.js');let o=[];
for(const l of [6,8,11,13,17,18,19]){const a=[];for(const e of [0,1,2,3,4]){let w=0;for(let i=0;i<150;i++){const r=play({level:l,ease:e},'careless',i*37+l);if(r.err)throw r;if(r.won)w++}a.push(Math.round(w/1.5))}o.push('L'+(l+1)+' '+a.join('/'))}
console.log(o.join('  '))
