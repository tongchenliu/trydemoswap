import asyncio,json,io
from PIL import Image
from playwright.async_api import async_playwright
save=dict(v=1,name="团团",gold=386,full=82,mood=90,str=44,spd=39,agi=41,xp=330,own=["scarf","leaf","straw","cape","round","bow"],worn={"hat":"straw","neck":"scarf"},rank=4,tip=5,gift={"day":99999,"n":2},found=["coins","fig"],best={"leap":86,"catch":214,"fling":11},larder={"melon":2},last=1798556400000,lang="zh")
async def main():
    async with async_playwright() as pw:
        b=await pw.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox","--disable-background-networking","--disable-component-update"])
        async def keep(p,name,w,h): Image.open(io.BytesIO(await p.screenshot())).convert("RGB").resize((w,h),Image.LANCZOS).save(name,"WEBP",quality=88,method=6)
        c=await b.new_context(viewport={"width":1280,"height":720},device_scale_factor=2); p=await c.new_page(); p.on("pageerror",lambda e:print("ERR",e)); await p.goto("file:///tmp/cover.html"); await p.wait_for_timeout(400); await keep(p,"cover.webp",1280,720)
        await c.add_init_script("{const N=Date.now.bind(Date),d=N()-1798560000000,R=Date;Date=class extends R{constructor(...a){a.length?super(...a):super(N()-d)}static now(){return N()-d}}};localStorage.lemurking="+json.dumps(json.dumps(save)))
        p=await c.new_page(); p.on("pageerror",lambda e:print("ERR",e)); await p.goto("file:///home/claude/king/index.html"); await p.wait_for_timeout(300); run=lambda n:p.evaluate("n=>{king.hold(true);for(let i=0;i<n;i++)king.tick(1/60);king.paint()}",n)
        await run(150); await p.evaluate("king.home.key('Digit3',true)"); await run(40); r=await p.evaluate("(()=>{const a=king.ui.list().find(a=>a.key==='wear:cape');return [(a.x+a.w/2)/king.K.S,(a.y+a.h/2)/king.K.S]})()"); await p.mouse.click(*r); await run(34); await keep(p,"shot1.webp",1280,720)
        await p.evaluate("king.A.start('duel',{i:3,kind:'arm',luck:0})"); await run(330); await keep(p,"shot2.webp",1280,720)
        await p.evaluate("king.A.start('home')"); await run(30); await p.evaluate("king.A.start('home');king.home.peek().pet.play('hi',9)"); await run(60); await keep(p,"shot3.webp",1280,720); await b.close()
asyncio.run(main())
