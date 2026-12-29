from util import *
SAVE='{"open":21,"st":[3,2,3,1,2,3,3,2,1,3,2,3,3,2,3,1,2,3,3,3],"best":12,"lose":[],"said":{"helper":1,"two":1}}'
with sync_playwright() as p:
    b=browser(p);e=[];f=[]
    q=page(b,1280,720,e,touch=False,save=SAVE)
    # many moments; the best ones are chosen by eye
    for l,sd in((8,4),(10,7),(12,3),(17,5),(15,2),(5,6)):
        q.evaluate("([l,s])=>{lemurmatch.begin(l,{seed:s});lemurmatch.tick(2.6)}",[l,sd])
        n=0
        for k in range(400):
            s=q.evaluate("()=>{const L=lemurmatch,s=L.state();if(s.mode!=='play')return null;if(!s.busy&&s.G.state==='go'){const m=L.best();L.swap(m.a,m.b)}L.tick(.1);const z=L.state();return[z.epic?z.epic.n||1:0,z.bits.length||z.bits,z.G.moves]}")
            if not s: break
            if s[0]>=4 and n<4 and k%3==0: q.evaluate("lemurmatch.draw()");f.append((l,sd,k,shot(q)));n+=1
    print(len(f),[(i,a[:3]) for i,a in enumerate(f)],e)
    sheet([a[3] for a in f],'/tmp/m9.jpg',4,(480,270))
    for i,a in enumerate(f): a[3].save('/tmp/m9_%d.png'%i)
