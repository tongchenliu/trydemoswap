import asyncio,sys,io
from PIL import Image
from playwright.async_api import async_playwright
U="file:///home/claude/merge/index.html"
RUN="n=>{const h=lemurmerge;h.hold=true;for(let i=0;i<n;i++)h.frame(1/60);h.draw()}"
# a careful helper plays n drops
BOT="""n=>{const h=lemurmerge;h.hold=true;let c=0,f=0;while(c<n&&f++<60*600&&h.state.mode==='play'){const G=h.G;if(G.ready()){const s=G.list.filter(b=>b.k===G.cur).sort((a,b)=>a.y-b.y)[0];const m=G.reach(G.cur);let x=s?s.x:(c*97%200-100)/100*m;h.put({aim:Math.max(-m,Math.min(m,x))});for(let i=0;i<9;i++)h.frame(1/60);h.drop();c++;for(let i=0;i<34;i++)h.frame(1/60)}else h.frame(1/60)}h.draw();return h.state}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]); er=[]
        async def page(w,h,touch=True,lang="zh-CN"):
            c=await b.new_context(viewport={"width":w,"height":h},device_scale_factor=2 if w<500 or h<500 else 1,has_touch=touch,is_mobile=touch,locale=lang); g=await c.new_page(); g.on("pageerror",lambda e:er.append(str(e))); g.on("console",lambda m:m.type=="error" and er.append(m.text)); await g.goto(U); await g.wait_for_timeout(300); return g
        async def shot(g): return Image.open(io.BytesIO(await g.screenshot())).convert("RGB")
        P=[]
        g=await page(390,844); await g.evaluate(RUN,900); P.append(await shot(g))
        await g.evaluate("lemurmerge.begin(null)"); await g.evaluate(RUN,40); P.append(await shot(g))
        print(await g.evaluate(BOT,45)); P.append(await shot(g))
        # a run of six, seen just after it starts
        await g.evaluate("()=>{const G=lemurmerge.G;G.chain=5;G.chainT=1;const s=G.list.filter(b=>b.k<TOPK&&0);}".replace("TOPK","9")); 
        await g.evaluate("""()=>{const h=lemurmerge,G=h.G,a=G.list.slice().sort((p,q)=>p.y-q.y)[0];G.list.push(Object.assign({},a,{id:G.id++,y:a.y-a.r*2-1,vy:200,age:1,touched:true,jam:{}}));for(let i=0;i<40;i++){h.frame(1/60);if(G.chain>5)break}for(let i=0;i<9;i++)h.frame(1/60);h.draw()}"""); P.append(await shot(g))
        await g.evaluate("""()=>{const L=[[8,-100,460,.3],[7,90,470,-.4],[6,-120,290,.2],[6,60,300,1],[5,150,330,.1],[4,-20,200,0],[5,-140,170,.4],[4,90,170,2],[3,160,230,0],[4,0,90,1],[3,-90,80,0],[2,150,110,0],[3,70,70,0],[1,-160,80,0],[4,-60,10,0],[2,30,10,0],[3,120,20,0]];lemurmerge.begin({g:{score:2900,cur:3,next:1,drops:120,drawn:6,best:0,high:8,shake:1,bird:0,gift:0,wildIn:20,seed:9,t:200,king:0,longest:5},list:L});const h=lemurmerge;for(let i=0;i<2000&&h.G.over<1.4&&h.state.mode==='play';i++){if(i%30===0&&h.G.ready()){h.G.cur=[0,4,2,3][i/30%4];h.put({aim:(i*7%360)-180});h.drop()}h.frame(1/60)}h.draw()}"""); print("over",await g.evaluate("lemurmerge.state.over")); P.append(await shot(g))
        await g.evaluate("""()=>{const h=lemurmerge;for(let i=0;i<4000&&h.state.mode!=='burst';i++)h.frame(1/60);for(let i=0;i<75;i++)h.frame(1/60);h.draw()}"""); P.append(await shot(g))
        await g.evaluate("""()=>{const h=lemurmerge;for(let i=0;i<4000&&h.state.mode!=='over';i++)h.frame(1/60);for(let i=0;i<60;i++)h.frame(1/60);h.draw()}"""); P.append(await shot(g))
        # the biggest fruit, then two of them
        await g.evaluate("lemurmerge.begin({g:{score:3100,cur:2,next:99,drops:120,drawn:6,best:0,high:9,shake:2,bird:1,gift:0,wildIn:20,seed:5,t:200,king:0,longest:4},list:[[9,-90,440,0.2],[9,80,330,-0.2],[3,150,510,0.3],[1,-180,250,0],[4,-120,270,0.2],[2,165,190,1]]})"); await g.evaluate(RUN,10)
        await g.evaluate("""()=>{const h=lemurmerge;for(let i=0;i<600&&h.G.high<10;i++)h.frame(1/60);for(let i=0;i<30;i++)h.frame(1/60);h.draw()}"""); P.append(await shot(g))
        await g.evaluate("""()=>{const h=lemurmerge;const a=h.G.list.find(b=>b.k===10);for(let i=0;i<240;i++)h.frame(1/60);h.G.list.push(Object.assign({},a,{id:h.G.id++,y:a.y-262,vy:100,jam:{}}));for(let i=0;i<300&&!h.G.king;i++)h.frame(1/60);for(let i=0;i<100;i++)h.frame(1/60);h.draw()}"""); P.append(await shot(g))
        await g.evaluate("lemurmerge.begin({g:{score:900,cur:99,next:3,drops:60,drawn:6,best:0,high:7,shake:0,bird:1,gift:0,wildIn:20,seed:5,t:200,king:0,longest:4},list:[[7,-90,440,0.2],[5,80,430,-0.2],[3,150,510,0.3],[1,-180,250,0],[4,-20,300,0.2]]})"); await g.evaluate(RUN,60); x=[q for q in (await g.evaluate("lemurmerge.state.btn"))]; await g.evaluate("lemurmerge.hold=false"); await g.touchscreen.tap(x[1][0],x[1][1]); await g.wait_for_timeout(300); print("pick",await g.evaluate("lemurmerge.state.pick")); P.append(await shot(g))
        o=Image.new("RGB",(5*330,2*714)); 
        for i,m in enumerate(P[:10]): o.paste(m.resize((330,714)),(330*(i%5),714*(i//5)))
        o.save("/tmp/merge_phone.jpg",quality=90)
        L=[]; d=await page(1280,720,False); await d.evaluate(RUN,700); L.append(await shot(d)); await d.evaluate("lemurmerge.begin(null)"); print(await d.evaluate(BOT,70)); L.append(await shot(d))
        e=await page(844,390,True,"en-US"); await e.evaluate("lemurmerge.begin(null)"); await e.evaluate(BOT,30); L.append(await shot(e)); f=await page(375,667); await f.evaluate("lemurmerge.begin(null)"); await f.evaluate(BOT,20); L.append((await shot(f)).resize((375,667)))
        o=Image.new("RGB",(1600,1130)); o.paste(L[0].resize((800,450)),(0,0)); o.paste(L[1].resize((800,450)),(800,0)); o.paste(L[2].resize((1040,480)),(0,460)); o.paste(L[3],(1060,460)); o.save("/tmp/merge_wide.jpg",quality=90); print("errors",er[:4]); await b.close()
asyncio.run(main())
