import asyncio,sys
from playwright.async_api import async_playwright
INT="()=>new Promise(r=>{let a=[],l=performance.now();const f=()=>{const x=performance.now();a.push(x-l);l=x;a.length<50?requestAnimationFrame(f):r(Math.round(a.sort((p,q)=>p-q)[25]*10)/10)};requestAnimationFrame(f)})"
FULL="""()=>{const L=[];let i=0;for(let y=540;y>60;y-=44)for(let x=-170;x<=170;x+=44)L.push([[0,1,2][i++%3],x+(y%88?12:0),y,i]);lemurmerge.begin({g:{score:2900,cur:3,next:1,drops:120,drawn:6,best:0,high:8,shake:9,bird:0,gift:0,wildIn:90,seed:9,t:200,king:0,longest:5},list:L.slice(0,80)})}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        for name,url,setup in (("merge","file:///home/claude/merge/index.html",FULL),("leap","file:///home/claude/leap4/index.html","()=>{}"),("chain","file:///home/claude/chain/index.html","()=>{}")):
            c=await b.new_context(viewport={"width":390,"height":844},device_scale_factor=2,has_touch=True,is_mobile=True,locale="zh-CN"); g=await c.new_page(); await g.goto(url); await g.wait_for_timeout(300); await g.evaluate(setup); await g.wait_for_timeout(3500); cdp=await c.new_cdp_session(g); o=[]
            for r in (1,4,4): await cdp.send("Emulation.setCPUThrottlingRate",{"rate":r}); await g.wait_for_timeout(6000 if len(o)==1 else 0); o.append(await g.evaluate(INT))
            print(name,o); await c.close()
        await b.close()
asyncio.run(main())
