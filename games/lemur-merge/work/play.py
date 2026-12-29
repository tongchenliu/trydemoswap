import asyncio,json
from playwright.async_api import async_playwright
U="file:///home/claude/merge/index.html"; ok=bad=0
def check(n,c,m=""):
    global ok,bad
    if c: ok+=1
    else: bad+=1; print("FAILED",n,m)
S=lambda g:g.evaluate("lemurmerge.state")
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]); er=[]
        def w(g): g.on("pageerror",lambda e:er.append(str(e))); g.on("console",lambda m:m.type=="error" and er.append(m.text)); return g
        # touch on a phone
        c=await b.new_context(viewport={"width":390,"height":844},device_scale_factor=2,has_touch=True,is_mobile=True,locale="zh-CN"); g=w(await c.new_page()); await g.goto(U); await g.wait_for_timeout(500); s=await S(g); check("title",s["mode"]=="title"); await g.touchscreen.tap(*s["btn"][1 if len(s["btn"])>1 and s["btn"][0][1]<100 else 0]); await g.wait_for_timeout(200); check("starts",(await S(g))["mode"]=="play",await S(g))
        cdp=await c.new_cdp_session(g); T=lambda k,pts:cdp.send("Input.dispatchTouchEvent",{"type":k,"touchPoints":[{"x":x,"y":y,"id":i} for i,(x,y) in enumerate(pts)]})
        await T("touchStart",[(120,500)]); await T("touchMove",[(200,520)]); await T("touchMove",[(260,500)]); await g.wait_for_timeout(120); n0=(await S(g))["n"]; await T("touchEnd",[]); await g.wait_for_timeout(120); x=await g.evaluate("lemurmerge.G.list.map(b=>b.x)"); check("drops where the finger lifts",n0==0 and len(x)==1 and abs(x[0]-(260*1.282-250))<4,x)
        for i in range(12): await g.touchscreen.tap(60+(i*83)%270,500); await g.wait_for_timeout(150)
        await g.wait_for_timeout(500); d=await g.evaluate("lemurmerge.G.drops"); check("quick taps are not lost beyond the pause",d>=4,d)
        # second finger does nothing, buttons work
        await T("touchStart",[(100,500)]); await T("touchStart",[(100,500),(300,500)]); await T("touchEnd",[(100,500)]); await T("touchEnd",[]); await g.wait_for_timeout(700)
        s=await S(g); n=s["n"]; await g.touchscreen.tap(*s["btn"][0]); await g.wait_for_timeout(300); check("shake used",await g.evaluate("lemurmerge.G.shake===0&&lemurmerge.G.shaking>0")); await g.wait_for_timeout(1900)
        s=await S(g); await g.touchscreen.tap(*s["btn"][1]); await g.wait_for_timeout(200); check("bird mode",(await S(g))["pick"]); q=await g.evaluate("(()=>{const h=lemurmerge,s=h.state,b=h.G.list[0];return [(b.x+s.OX)/s.S,(b.y+s.OY)/s.S,b.id]})()"); n=(await S(g))["n"]; await g.touchscreen.tap(q[0],q[1]); await g.wait_for_timeout(1300); check("bird took it",not await g.evaluate("i=>lemurmerge.G.list.some(b=>b.id===i)",q[2]))
        # hidden page pauses; reload goes on
        await g.evaluate("()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))}"); await g.wait_for_timeout(100); check("pauses when hidden",(await S(g))["paused"]); a=await g.evaluate("[lemurmerge.G.score,lemurmerge.G.list.length,lemurmerge.G.drops]"); await g.reload(); await g.wait_for_timeout(500); s=await S(g); await g.touchscreen.tap(s["btn"][0][0],s["btn"][0][1]); await g.wait_for_timeout(200); z=await g.evaluate("[lemurmerge.G.score,lemurmerge.G.list.length,lemurmerge.G.drops]"); check("goes on after a reload",a==z,(a,z))
        await g.set_viewport_size({"width":844,"height":390}); await g.wait_for_timeout(200); s=await S(g); check("turning the phone",s["land"] and s["n"]==z[1]); await c.close()
        # mouse and keys on a computer
        c=await b.new_context(viewport={"width":1280,"height":720},locale="en-US"); g=w(await c.new_page()); await g.goto(U); await g.wait_for_timeout(300); s=await S(g); await g.mouse.click(*s["btn"][0]); await g.wait_for_timeout(200); await g.mouse.move(600,400,steps=5); await g.mouse.move(700,400,steps=5); await g.mouse.click(700,400); await g.wait_for_timeout(100); x=await g.evaluate("lemurmerge.G.list.map(b=>b.x)"); s=await S(g); check("mouse",len(x)==1 and abs(x[0]-(700*s["S"]-s["OX"]))<4,x)
        await g.wait_for_timeout(500); await g.keyboard.down("ArrowLeft"); await g.wait_for_timeout(400); await g.keyboard.up("ArrowLeft"); await g.keyboard.press("Space"); await g.wait_for_timeout(150); x=await g.evaluate("lemurmerge.G.list.map(b=>b.x)"); check("keys",len(x)==2 and x[1]<x[0]-80,x)
        await g.keyboard.press("Digit2"); await g.keyboard.press("ArrowRight"); await g.keyboard.press("Space"); await g.wait_for_timeout(900); check("bird by keys",(await S(g))["n"]==1,await S(g)); await g.keyboard.press("KeyP"); check("P pauses",(await S(g))["paused"]); await g.keyboard.press("Space"); check("goes on",not (await S(g))["paused"]); await g.keyboard.press("KeyM"); await g.wait_for_timeout(50); check("mute kept",await g.evaluate("JSON.parse(localStorage.lemurmerge).mute===true"))
        # odd saves
        for v in ("{","[]","{\"run\":{\"g\":{},\"list\":[[99999,0,0,0]]}}","{\"best\":\"x\",\"run\":{\"g\":{\"score\":5},\"list\":[[1,0,400,0]]}}"):
            await g.evaluate("v=>{lemurmerge.toTitle();localStorage.lemurmerge=v}",v); await g.reload(); await g.wait_for_timeout(200); await g.keyboard.press("Space"); await g.wait_for_timeout(300); s=await S(g); check("odd save "+v[:12],s["mode"]=="play" and s["score"]==s["score"],s)
        await c.close()
        # a closed frame without storage
        c=await b.new_context(viewport={"width":900,"height":600},locale="zh-CN"); g=w(await c.new_page()); await g.goto("file:///tmp/frame_m.html"); await g.wait_for_timeout(700); f=g.frames[1]; s=await f.evaluate("lemurmerge.state"); await g.mouse.click(*s["btn"][0]); await g.wait_for_timeout(200); await g.mouse.click(450,400); await g.wait_for_timeout(200); s=await f.evaluate("lemurmerge.state"); check("closed frame",s["mode"]=="play" and s["n"]==1,s); await c.close()
        # speed with a full basket
        c=await b.new_context(viewport={"width":390,"height":844},device_scale_factor=2,has_touch=True,is_mobile=True,locale="zh-CN"); g=w(await c.new_page()); await g.goto(U); await g.wait_for_timeout(300); cdp=await c.new_cdp_session(g)
        await g.evaluate("""()=>{const L=[];let i=0;for(let y=540;y>60;y-=44)for(let x=-170;x<=170;x+=44)L.push([[0,1,2][i++%3],x+(y%88?12:0),y,i]);lemurmerge.begin({g:{score:2900,cur:3,next:1,drops:120,drawn:6,best:0,high:8,shake:9,bird:0,gift:0,wildIn:90,seed:9,t:200,king:0,longest:5},list:L.slice(0,80)})}""")
        for r in (1,4):
            await cdp.send("Emulation.setCPUThrottlingRate",{"rate":r}); print("slowdown",r,await g.evaluate("""()=>new Promise(R=>{const a=[],h=lemurmerge;h.hold=true;let st=0,dr=0;const f=()=>{const t0=performance.now();h.frame(1/60);const t1=performance.now();h.draw();const t2=performance.now();st+=t1-t0;dr+=t2-t1;a.push(t2-t0);a.length<90?requestAnimationFrame(f):(h.hold=false,R({fruits:h.G.list.length,step:+(st/90).toFixed(1),draw:+(dr/90).toFixed(1),worst:+Math.max(...a.slice(5)).toFixed(1)}))};requestAnimationFrame(f)})"""))
        l=await g.evaluate("()=>new Promise(r=>{let a=[],l=performance.now();const f=()=>{const x=performance.now();a.push(x-l);l=x;a.length<60?requestAnimationFrame(f):r(Math.round(a.sort((p,q)=>p-q)[30]*10)/10)};requestAnimationFrame(f)})"); print("real time between frames at 4x slowdown",l)
        print("passed",ok,"failed",bad,"errors",er[:4]); await b.close()
asyncio.run(main())
