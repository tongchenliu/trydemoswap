import asyncio,io
from PIL import Image
from playwright.async_api import async_playwright
U="file:///home/claude/merge/index.html"
PILE="[[10,60,430,-.12],[8,-105,462,.25],[6,-60,300,-.2],[4,-150,340,.3],[5,130,270,.15],[3,30,250,.4],[2,-168,268,.2],[1,-120,240,0],[4,60,215,-.3],[2,178,520,.1],[0,-185,535,0],[1,-10,540,0],[3,-140,200,.2],[0,100,200,0]]"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]); er=[]
        async def page():
            c=await b.new_context(viewport={"width":1280,"height":720},device_scale_factor=2,locale="zh-CN"); await c.add_init_script("localStorage.lemurmerge=JSON.stringify({best:6480})"); g=await c.new_page(); g.on("pageerror",lambda e:er.append(str(e))); await g.goto(U); await g.wait_for_timeout(300); await g.evaluate("lemurmerge.hold=true"); return g
        async def keep(g,n): Image.open(io.BytesIO(await g.screenshot())).convert("RGB").resize((1280,720),Image.LANCZOS).save("../"+n,"WEBP",quality=86,method=6)
        run="{g:{score:%d,cur:%d,next:%d,drops:120,drawn:6,best:0,high:%d,shake:2,bird:1,gift:0,wildIn:20,seed:5,t:200,king:0,longest:4},list:%s}"
        # cover: name, the basket and the big ones beside it
        g=await page(); await g.evaluate("""([s])=>{const h=lemurmerge;h.begin(eval('('+s+')'));for(let i=0;i<50;i++)h.frame(1/60);h.G.list.forEach((b,i)=>{if(i%3!==1)b.joy=2});h.put({aim:-30,mood:'happy'});for(let i=0;i<20;i++)h.frame(1/60);h.clean=true;h.draw();
          const c=document.getElementById('c').getContext('2d'),W=h.state.W,H=h.state.H;c.save();const px=132;c.translate(366,232);c.rotate(-.05);c.font='900 '+px+'px "PingFang SC","Microsoft YaHei",sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';for(const [t,y] of [['狐猴',0],['合合果',140]]){c.strokeStyle='#2b1d28';c.lineWidth=px*.32;c.strokeText(t,0,y+7);c.strokeStyle='#fff';c.lineWidth=px*.14;c.strokeText(t,0,y);const q=c.createLinearGradient(0,y-px*.5,0,y+px*.5);q.addColorStop(0,'#ffd23c');q.addColorStop(1,'#f0503c');c.fillStyle=q;c.fillText(t,0,y)}c.font='900 42px "Trebuchet MS",sans-serif';c.strokeStyle='#2b1d28';c.lineWidth=11;c.strokeText('LEMUR MERGE',0,248);c.fillStyle='#fff';c.fillText('LEMUR MERGE',0,248);c.restore();
          h.fruit(7,170,H-120,96,-.15,0,0,'happy',0,0,0);h.fruit(4,300,H-84,58,.2,0,0,'wow',.4,-.5,0);h.fruit(3,392,H-72,46,-.2,0,0,'happy',0,0,0);h.fruit(0,452,H-54,24,.1,0,0,'calm',.5,-.6,0);
          h.fruit(9,W-190,H-138,116,.1,0,0,'calm',-.7,-.3,0);h.fruit(5,W-352,H-92,66,-.12,0,0,'happy',0,0,0);h.fruit(1,W-440,H-58,30,.1,0,0,'calm',.5,-.6,0);h.fruit(2,W-60,H-66,40,.2,0,0,'happy',0,0,0)}""",[run%(3260,3,99,9,PILE)]); await g.wait_for_timeout(100); await keep(g,"cover.webp")
        # a big run, just as the name comes up
        g=await page(); await g.evaluate("""([s])=>{const h=lemurmerge;h.begin(eval('('+s+')'));for(let i=0;i<100;i++)h.frame(1/60);const G=h.G;G.chain=5;G.chainT=1.1;const a=G.list.find(b=>b.k===6);G.list.push(Object.assign({},a,{id:G.id++,x:a.x+20,y:a.y-150,vy:300,jam:{}}));for(let i=0;i<90&&G.chain<6;i++)h.frame(1/60);for(let i=0;i<13;i++)h.frame(1/60);h.draw()}""",[run%(2874,2,1,8,"[[8,-90,462,.25],[7,110,470,.2],[6,60,320,-.1],[5,-60,320,.15],[4,-160,350,.3],[3,150,250,.4],[2,-130,240,.2],[1,-20,240,0],[2,190,350,.1],[0,-185,535,0],[1,10,540,0],[3,-175,250,.2]]")]); await keep(g,"shot1.webp")
        # the biggest fruit arrives
        g=await page(); await g.evaluate("""([s])=>{const h=lemurmerge;h.begin(eval('('+s+')'));for(let i=0;i<600&&h.G.high<10;i++)h.frame(1/60);for(let i=0;i<46;i++)h.frame(1/60);h.draw()}""",[run%(5120,1,3,9,"[[9,-90,440,.2],[9,96,330,-.2],[4,-150,250,.2],[3,150,520,.3],[2,-180,180,0],[5,150,180,.2],[1,60,190,0],[2,190,460,.4],[0,-190,545,0]]")]); await keep(g,"shot2.webp")
        o=Image.new("RGB",(1280,1440)); [o.paste(Image.open("../"+n).convert("RGB").resize((960,540) if i==0 else (640,360)),[(160,0),(0,560),(640,560)][i]) for i,n in enumerate(("cover.webp","shot1.webp","shot2.webp"))]; o.crop((0,0,1280,920)).save("/tmp/merge_cov.jpg",quality=90); print(er); await b.close()
asyncio.run(main())
