# plays whole levels through the picture code and checks that what is shown is what the rules say
from util import *
import sys
RUN="""([l,seed,rand])=>{const L=lemurmatch;L.bad=0;L.begin(l,{seed:seed});let n=0,max=0;for(let k=0;k<4000;k++){L.tick(.1);const s=L.state();max=Math.max(max,s.note);if(s.mode!=='play')break;if(!s.busy&&s.G.state==='go'){const o=s.G.options();const m=rand?o[Math.floor(Math.random()*o.length)]:L.best();L.swap(m.a,m.b);n++;if(rand&&Math.random()<.4){L.tick(.05);const q=s.G.options()[0];if(q)L.swap(q.a,q.b)}}if(k%7===0)L.draw()}
 const s=L.state();return{l,mode:s.mode,n,bad:L.bad,max,left:s.G.moves,stars:s.G.stars,score:[s.score,s.G.score],wave:s.G.wave,goals:s.goals.map(g=>g.t+g.c+'/'+g.n).join(' ')}}"""
with sync_playwright() as p:
    b=browser(p);e=[];q=page(b,390,844,e);bad=0;w=0
    for r in range(int(sys.argv[1])):
        for l in list(range(20))+[-1]:
            o=q.evaluate(RUN,[l,r*97+l+1,r%2==1]);bad+=o['bad'];w+=o['mode']=='won'
            if o['bad'] or o['mode']=='play' or r==0: print(o)
    print('mismatches',bad,'won',w,'errors',e[:5])
