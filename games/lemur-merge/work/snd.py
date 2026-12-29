import asyncio
from playwright.async_api import async_playwright
SPY=open('/home/claude/pack/snd.py').read().split('SPY="""')[1].split('"""')[0]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox","--autoplay-policy=user-gesture-required"]); er=[]
        c=await b.new_context(viewport={"width":390,"height":844},has_touch=True,is_mobile=True,locale="zh-CN"); await c.add_init_script(SPY); g=await c.new_page(); g.on("pageerror",lambda e:er.append(str(e))); await g.goto("http://127.0.0.1:18765/"); await g.wait_for_timeout(400); s=await g.evaluate("lemurmerge.state"); await g.touchscreen.tap(*s["btn"][0]); out=[]
        for i in range(4): await g.wait_for_timeout(1300); out.append(await g.evaluate("[SND.dec,SND.ac&&SND.ac.state,SND.rms()]"))
        loud=-99
        for i in range(14): await g.touchscreen.tap(60+(i*83)%270,500); await g.wait_for_timeout(420); loud=max(loud,await g.evaluate("SND.rms()"))
        s=await g.evaluate("lemurmerge.state"); await g.touchscreen.tap(*s["btn"][3]); await g.wait_for_timeout(1500); print("music",out,"loudest while playing",loud,"muted",await g.evaluate("SND.rms()"),"errors",er); await b.close()
asyncio.run(main())
