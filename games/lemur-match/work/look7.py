from util import *
SAVE='{"open":21,"st":[3,2,3,1,2,3,3,2,1,3,2,3,3,2,3,1,2,3,3,3],"best":12,"lose":[],"said":{"helper":1,"two":1}}'
with sync_playwright() as p:
    b=browser(p);e=[];f=[]
    q=page(b,390,844,e,save=SAVE)
    q.evaluate("lemurmatch.menu();lemurmatch.tick(2);lemurmatch.draw()");f.append(shot(q))
    # reshuffle: make a board without a move: two kinds of pattern
    r=q.evaluate("""()=>{const L=lemurmatch;let hit=null;for(let sd=1;sd<4000&&!hit;sd++){const G=L.begin(1+(sd%4),{seed:sd});}return 0}""") if False else None
    print(q.evaluate("""()=>{const L=lemurmatch;L.begin(0,{seed:5});L.tick(2);const G=L.state().G,w=7;G.P.forEach((p,i)=>{if(p){const x=i%w,y=Math.floor(i/w);p.k=(x*1+y*2)%4;}});G.pick&&0;L.sync();return[G.options().length,G.state]}"""));
    print(q.evaluate("""()=>{const L=lemurmatch,G=L.state().G;return[Object.keys(G).join(' ')]}"""))
    sheet(f,'/tmp/m7a.jpg',1)
    print(e)
