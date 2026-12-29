from util import *
with sync_playwright() as p:
    b=browser(p);e=[];f=[]
    q=page(b,390,844,e)
    r=q.evaluate("""()=>{const L=lemurmatch;for(let sd=1;sd<60;sd++)for(const l of [17,18,19,16,14]){const G=L.begin(l,{seed:sd});L.tick(2);for(let n=0;n<14;n++){if(L.state().busy){L.tick(8);if(L.state().busy)break}if(G.state!=='go')break;const op=G.options();for(const o of op)for(let s=1;s<14;s++){const st=G.save();const r=G.move(o.a,o.b);const hit=r&&r.ph&&r.ph.some(p=>p.t==='shuffle');G.load(st,s*77);if(hit){/* same luck again */}const r2=G.move(o.a,o.b);const h2=r2&&r2.ph&&r2.ph.some(p=>p.t==='shuffle')&&G.state==='go';G.load(st,s*77);if(h2){L.swap(o.a,o.b);return[l,sd,n,o.a,o.b,L.state().line]}}const m=op[(n*7+sd)%op.length];L.swap(m.a,m.b);L.tick(6)}}return 0}""");print(r)
    if r:
        for i in range(160):
            q.evaluate("lemurmatch.tick(.05)")
            if q.evaluate("Object.keys(lemurmatch.state().vis).length") and q.evaluate("lemurmatch.state().label&&lemurmatch.state().label.s"): 
                pass
            if i%5==0: q.evaluate("lemurmatch.draw()");f.append(shot(q))
            if not q.evaluate("lemurmatch.state().busy"): break
        print(len(f),q.evaluate("lemurmatch.bad|0"))
        sheet(f[:24],'/tmp/m8a.jpg',8,(240,519))
    print(e)
