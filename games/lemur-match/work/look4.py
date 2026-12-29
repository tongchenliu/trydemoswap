from util import *
FIND="""()=>{const L=lemurmatch;for(let s=1;s<400;s++){const G=L.begin(2,{seed:s});for(let n=0;n<4;n++){const o=G.options();const st=G.save();for(const m of o){G.load(st);const r=G.move(m.a,m.b);const d=Math.max(...r.ph.filter(p=>p.t==='clear').map(p=>p.dep));if(d>=11&&!r.ph.some(p=>p.t==='won')){return{s,n,a:m.a,b:m.b,d}}}G.load(st);const m=o[0];G.move(m.a,m.b);if(G.state!=='go')break}}return null}"""
with sync_playwright() as p:
    b=browser(p);e=[];q=page(b,390,844,e);r=q.evaluate(FIND);print(r)
    q.evaluate("""r=>{const L=lemurmatch;L.set({said:{helper:1,two:1}});const G=L.begin(2,{seed:r.s});L.tick(2);for(let i=0;i<r.n;i++){const m=G.options()[0];G.move(m.a,m.b)}L.sync();L.draw();L.swap(r.a,r.b)}""",r)
    f=[];seen=0
    for i in range(900):
        q.evaluate("lemurmatch.tick(1/60)");s=q.evaluate("lemurmatch.state().epic&&[lemurmatch.state().epic.n,lemurmatch.state().epic.a]")
        if s and s[0]>seen and s[1]>.13: seen=s[0];q.evaluate("lemurmatch.draw()");f.append(shot(q));
        if i%200==199 and not q.evaluate("lemurmatch.state().busy"): break
    print(len(f),seen);sheet(f,'/tmp/m4.jpg',5,(330,714));print(e)
