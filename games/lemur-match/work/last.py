from util import *
SAVE='{"open":20,"st":[3,2,3,1,2],"said":{}}'
END="""([l,a,b,who])=>{const L=lemurmatch;for(let seed=a;seed<b;seed++){const G=L.begin(l,{seed:seed});let k=0;for(;k<4000;k++){L.tick(.1);const s=L.state();if(s.mode!=='play'){break}if(!s.busy&&G.state==='go'){const o=G.options();const m=k%3?o[(k*7)%o.length]:L.best();L.swap(m.a,m.b)}}if(L.state().mode==='won'&&G.stars===who){L.tick(2.2);L.draw();return[seed,G.stars]}}return 0}"""
with sync_playwright() as p:
    b=browser(p);e=[];f=[]
    q=page(b,1920,1080,e,touch=False,save=SAVE,loc='en-US')
    print(q.evaluate(END,[12,1,40,1]));f.append(shot(q));print(q.evaluate(END,[12,1,40,2]));f.append(shot(q))
    q.evaluate("lemurmatch.menu();lemurmatch.tick(3);lemurmatch.draw()");f.append(shot(q))
    q.evaluate("()=>{const L=lemurmatch,G=L.begin(19,{seed:3});L.tick(3);let i=0;for(;i<500;i++){L.tick(.1);const s=L.state();if(s.epic&&s.epic.n>4&&s.epic.a>.3)break;if(!s.busy&&G.state==='go'){const m=L.best();L.swap(m.a,m.b)}}L.draw()}");f.append(shot(q))
    sheet(f,'/tmp/m10.jpg',2,(960,540))
    f=[];q=page(b,390,844,e,save=SAVE);n=q.evaluate("()=>{const L=lemurmatch,G=L.begin(4,{seed:3});L.tick(3);for(let k=0;k<3000&&G.state==='go';k++){L.tick(.1);if(!L.state().busy){const m=L.best();L.swap(m.a,m.b)}}return[G.state,G.moves,G.spare,L.state().line]}");print(n)
    for i in range(16): q.evaluate("lemurmatch.tick(.32);lemurmatch.draw()");f.append(shot(q))
    sheet(f,'/tmp/m11.jpg',8,(240,519));print(e)
