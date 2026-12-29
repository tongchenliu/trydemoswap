from util import *
with sync_playwright() as p:
    b=browser(p);e=[]
    for name,w,h,loc in(('a',390,844,'zh-CN'),('b',1280,720,'zh-CN')):
        q=page(b,w,h,e,loc=loc);f=[]
        for l in range(20):
            q.evaluate("([l])=>{lemurmatch.begin(l,{seed:7});lemurmatch.tick(2.4);for(let k=0;k<3;k++){const s=lemurmatch.state();if(!s.busy){const m=lemurmatch.best();lemurmatch.swap(m.a,m.b);lemurmatch.tick(k==2?.45:3)}}lemurmatch.draw()}",[l]);f.append(shot(q))
        sheet(f,'/tmp/m6%s.jpg'%name,5 if w<h else 4,(300,649) if w<h else (480,270))
    print(e)
