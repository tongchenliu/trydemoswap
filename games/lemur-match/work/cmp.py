from util import *
F="()=>new Promise(ok=>{const a=[];let l=0;const f=n=>{if(l)a.push(n-l);l=n;if(a.length<60)requestAnimationFrame(f);else{a.sort((x,y)=>x-y);ok([a[30],a[57]].map(x=>+x.toFixed(0)))}};requestAnimationFrame(f)})"
import util
with sync_playwright() as p:
    b=browser(p)
    for f,start in(('match3',"lemurmatch.begin(8,{seed:4})"),('match3',"lemurmatch.menu()"),('chain',""),('leap4',"")):
        for d in(1,3):
            c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=d,has_touch=True,locale='zh-CN');q=c.new_page();q.goto('file:///home/claude/%s/index.html'%f);q.wait_for_timeout(300)
            if start: q.evaluate("()=>{"+start+"}")
            else: q.touchscreen.tap(195,420)
            q.wait_for_timeout(2500);s=c.new_cdp_session(q);s.send('Emulation.setCPUThrottlingRate',{'rate':4});print(f,start[11:20],'dpr',d,q.evaluate(F));c.close()
