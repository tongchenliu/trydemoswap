"""Tests in a real browser: python3 tools/test.py   (needs playwright and chrome)"""
import asyncio,json,sys,time
from playwright.async_api import async_playwright
URL="file:///home/claude/king/index.html"; NOW=1798646400000; H=3600000
ok=bad=0
def check(name,c,more=""):
    global ok,bad
    if c: ok+=1
    else: bad+=1; print("FAILED",name,more)
CLOCK="{const N=Date.now.bind(Date),d=N()-%d,R=Date;Date=class extends R{constructor(...a){a.length?super(...a):super(N()-d-(window.__shift||0))}static now(){return N()-d-(window.__shift||0)}}}"
async def page(b,size=(390,844),save=None,now=NOW,lang="zh-CN",touch=True,raw=None):
    c=await b.new_context(viewport={"width":size[0],"height":size[1]},locale=lang,has_touch=touch,is_mobile=touch,timezone_id="Asia/Shanghai"); await c.add_init_script(CLOCK%now)
    if save is not None or raw is not None: await c.add_init_script("if(!sessionStorage.set){sessionStorage.set=1;localStorage.lemurking=%s}"%json.dumps(raw if raw is not None else json.dumps(save)))
    p=await c.new_page(); p.errs=[]; p.on("pageerror",lambda e:p.errs.append(str(e))); p.on("console",lambda m:m.type=="error" and p.errs.append(m.text)); p.reqs=[]; p.on("request",lambda r:p.reqs.append(r.url)); await p.goto(URL); await p.wait_for_timeout(250); return p
run=lambda p,n,dt=1/60:p.evaluate("([n,d])=>{king.hold(true);for(let i=0;i<n;i++){king.tick(d)}king.paint()}",[n,dt])
S=lambda p:p.evaluate("JSON.parse(JSON.stringify(king.A.s))")
peek=lambda p:p.evaluate("(()=>{const q=king.home.peek();return {sheet:q.sheet,dark:q.dark,work:!!q.work,modal:q.modal,intro:q.intro,act:q.act,trying:q.trying,scene:king.A.name}})()")
async def at(p,key): return await p.evaluate("k=>{king.paint();const a=king.ui.list().find(a=>a.key===k);return a?[(a.x+a.w/2)/king.K.S,(a.y+a.h/2)/king.K.S]:null}",key)
async def tap(p,key,touch=True):
    r=await at(p,key)
    if not r: return False
    if touch: await p.touchscreen.tap(*r)
    else: await p.mouse.click(*r)
    return True
base=dict(v=1,name="团团",gold=235,full=60,mood=74,str=14,spd=11,agi=12,xp=150,own=["scarf"],worn={"neck":"scarf"},larder={},best={"leap":41},rank=3,tip=5,gift={"day":0,"n":2},found=[],last=NOW-H,lang="zh")
async def main():
    async with async_playwright() as pw:
        b=await pw.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox","--disable-background-networking","--disable-component-update","--disable-sync"])
        # 1. first visit, by touch, to the first piece of clothing
        p=await page(b); q=await peek(p); check("first visit starts with the basket",q["intro"]==0); await run(p,10); await tap(p,"basket"); await run(p,120); check("naming",(await peek(p))["intro"]==2); await run(p,40); await tap(p,"dice"); await run(p,20); await tap(p,"named"); await run(p,90); s=await S(p); check("has a name",bool(s["name"]),s["name"])
        h=await p.evaluate("(()=>{const q=king.home.peek().pet;return [q.x/king.K.S,(q.yy-170*q.k)/king.K.S,q.k/king.K.S]})()")
        for _ in range(4): await p.touchscreen.tap(h[0],h[1]); await run(p,40)
        check("touching goes on to feeding",(await S(p))["tip"]==1); await tap(p,"food"); await run(p,30); check("food opens",(await peek(p))["sheet"]=="food"); f0=(await S(p))["full"]; await tap(p,"food:fig"); await run(p,60); s=await S(p); check("fed by tap",s["full"]>f0 and s["larder"]["fig"]==0 and s["str"]==2 and s["tip"]==2,s)
        # drag food to the mouth with real touch events
        cdp=await p.context.new_cdp_session(p); await run(p,120); a=await at(p,"food:mango"); m=await p.evaluate("(()=>{const q=king.home.peek().pet,m=q.mouth(),r=king.home.peek();return [m[0]/king.K.S,m[1]/king.K.S]})()"); st=await p.evaluate("king.K.wide?0:(()=>{const y=king.home.peek().pet.yy;return y})()")
        async def T(kind,x=0,y=0): await cdp.send("Input.dispatchTouchEvent",{"type":kind,"touchPoints":[] if kind=="touchEnd" else [{"x":x,"y":y}]})
        cam=await p.evaluate("(()=>{const l=king.ui.list().find(a=>a.key==='lamp');return 0})()"); off=await p.evaluate("(()=>{const q=king.home.peek().pet;const S=king.K.S;return 0})()")
        shift=await p.evaluate("king.home.cam()[1]/king.K.S"); await T("touchStart",*a); 
        for i in range(1,11): await T("touchMove",a[0]+(m[0]-a[0])*i/10,a[1]+(m[1]+shift-a[1])*i/10); await run(p,2)
        check("mouth opens for the food",(await peek(p))["act"]=="want"); await T("touchEnd"); await run(p,60); s=await S(p); check("fed by dragging",s["agi"]==2 and s["larder"]["mango"]==0,s); await run(p,100); await tap(p,"close"); await run(p,40)
        await tap(p,"play"); await run(p,40); await tap(p,"game:catch"); await run(p,40); check("game starts",(await peek(p))["scene"]=="game"); await p.evaluate("king.game.host.over(60)"); await run(p,60); await tap(p,"home"); await run(p,60); s=await S(p); check("gold after a round",s["gold"]>10 and s["tip"]==3,s["gold"]); await run(p,40); check("gift waits",bool(await at(p,"gift"))); await tap(p,"gift"); await run(p,50); check("gift opens",(await peek(p))["modal"]=="gift"); await tap(p,"okay"); await run(p,60); s=await S(p); check("gift paid once",s["gift"]["n"]==1 and not await at(p,"gift"),s["gift"])
        await p.evaluate("king.A.s.gold=61"); await tap(p,"dress"); await run(p,40); await tap(p,"wear:scarf"); await run(p,20); check("tries on",(await peek(p))["trying"]=="scarf"); await tap(p,"buy"); await run(p,30); s=await S(p); check("bought and worn",s["gold"]==1 and s["worn"].get("neck")=="scarf" and "scarf" in s["own"],s); await run(p,60); await tap(p,"wear:scarf"); await run(p,10); check("takes it off",not (await S(p))["worn"].get("neck")); await tap(p,"wear:crown"); await run(p,20); check("crown is not for sale",not await at(p,"buy"))
        # reload keeps everything
        await p.evaluate("king.A.save()"); g=(await S(p)); await p.reload(); await p.wait_for_timeout(250); s=await S(p); check("reload keeps the pet",s["name"]==g["name"] and s["own"]==g["own"] and s["gold"]==g["gold"]); check("no outside requests",all(u.startswith(("file:","data:","blob:")) for u in p.reqs),p.reqs); check("no errors first visit",not p.errs,p.errs); await p.context.close()
        # 2. a save from yesterday: hungry, never dead; found things; a new gift
        p=await page(b,save=dict(base,last=NOW-26*H,gift={"day":(NOW+8*H)//86400000-1,"n":3})); await run(p,30); s=await S(p); check("yesterday: hungrier, not empty",12<=s["full"]<60,s["full"]); check("found things",len(s["found"])==3,s["found"]); check("new gift today",bool(await at(p,"gift"))); await tap(p,"gift"); await run(p,40); await tap(p,"okay"); await run(p,60); check("gift counts on",(await S(p))["gift"]["n"]==4); await run(p,60)
        n0=(await S(p))["gold"]
        for i in range(3): await run(p,30); await tap(p,"find0")
        s=await S(p); check("collected",not s["found"] and (s["gold"]>n0 or sum(s["larder"].values())>0),s); await p.evaluate("king.home.hide()"); await p.evaluate("window.__shift=-9*%d"%H); await p.evaluate("king.home.back()"); s=await S(p); check("coming back in the same page",len(s["found"])==3); check("no errors yesterday",not p.errs,p.errs); await p.context.close()
        for name,sv in (("away for a year",dict(base,last=NOW-365*24*H)),("clock set back",dict(base,last=NOW+900*H))):
            p=await page(b,save=sv); await run(p,60); s=await S(p); check(name,12<=s["full"]<=100 and 25<=s["mood"]<=100 and s["name"]=="团团",s); check(name+" no errors",not p.errs,p.errs); await p.context.close()
        # 3. older, newer and damaged saves
        old=dict(v=0,name="豆豆",gold=77,own=["leaf"],last=NOW-2*H); p=await page(b,save=old); await run(p,90); s=await S(p); check("older save is filled up",s["name"]=="豆豆" and s["gold"]==77 and s["full"]>0 and s["str"]==1 and s["own"]==["leaf"] and s["v"]==1,s); [await tap(p,k) and await run(p,30) and await tap(p,"close") for k in ("dress",)]; check("older no errors",not p.errs,p.errs); await p.context.close()
        p=await page(b,save=dict(base,v=9,future={"x":1},gold="oops",full=None,own="no",worn=["x"],rank=99)); await run(p,90); s=await S(p); check("strange save is repaired",s["gold"]==0 and s["rank"]==12 and s["own"]==[] and s["name"]=="团团",s); await tap(p,"pk"); await run(p,40); check("king can still choose",bool(await at(p,"duel:arm")) and bool(await at(p,"prev"))); check("strange no errors",not p.errs,p.errs); await p.context.close()
        p=await page(b,raw="{broken"); await run(p,30); check("broken save: new start, old text kept",(await peek(p))["intro"]==0 and await p.evaluate("localStorage['lemurking.broken']")=="{broken"); await p.context.close()
        c=await b.new_context(viewport={"width":390,"height":844}); await c.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked')}})"); p=await c.new_page(); er=[]; p.on("pageerror",lambda e:er.append(str(e))); await p.goto(URL); await p.wait_for_timeout(200); check("works without storage",await p.evaluate("!!king.A.now") and not er,er); await c.close()
        # 4. training, hunger, contests, becoming king
        p=await page(b,save=dict(base,full=60)); await run(p,60); await tap(p,"train"); await run(p,40); await tap(p,"train:spd"); await run(p,20)
        for i in range(12): await p.touchscreen.tap(200,400); await run(p,32)
        await run(p,60); s=await S(p); check("trained once",s["spd"]==14 and 31<s["full"]<33,(s["spd"],s["full"])); await tap(p,"train:spd"); await run(p,20)
        for i in range(12): await p.touchscreen.tap(200,400); await run(p,32)
        await run(p,60); await tap(p,"train:spd"); await run(p,20); s=await S(p); check("too hungry to train",s["spd"]==17 and not (await peek(p))["work"],s["spd"]); await p.context.close()
        p=await page(b,save=dict(base,rank=11,str=500,spd=500,agi=500)); await run(p,60); await tap(p,"pk"); await run(p,40); await tap(p,"duel:race"); await run(p,40)
        for i in range(30): await p.touchscreen.tap(150,400); await run(p,30)
        s=await S(p); check("became king",s["rank"]==12 and "crown" in s["own"],(s["rank"],s["own"])); await run(p,60); await tap(p,"home"); await run(p,80); check("back home at the wardrobe",(await peek(p))["sheet"]=="dress",await peek(p)); await tap(p,"wear:crown"); await run(p,30); check("wears the crown",(await S(p))["worn"].get("hat")=="crown"); check("king no errors",not p.errs,p.errs); await p.context.close()
        # 5. a contest is decided by how the lemurs were raised
        p=await page(b,save=base); r=await p.evaluate("""()=>{const R=king.R,o=(k)=>R.odds({str:k,spd:k,agi:k},R.RIVALS[5],'race');return [o(10),o(44),o(110)]}"""); check("odds follow the stats",r[0]<.02 and .3<r[1]<.7 and r[2]>.98,r); await p.context.close()
        # 6. every sheet and scene, both languages, all shapes, mouse and touch; texts must stay inside
        for size,touch in (((390,844),True),((360,560),True),((844,390),True),((1280,720),False),((1920,1000),False),((320,480),True)):
            for lang in ("zh-CN","en-US"):
                p=await page(b,size=size,save=dict(base,lang="",found=["coins","fig","melon"],larder={"cake":3},name="团团" if lang=="zh-CN" else "Mango",gold=1234567,str=1234),lang=lang,touch=touch); await p.evaluate("()=>{const g=king.K.g,f=g.fillText.bind(g);window.__out={};g.fillText=(s,x,y)=>{const m=g.getTransform(),w=g.measureText(s).width,l=g.textAlign==='center'?x-w/2:g.textAlign==='right'?x-w:x,c=g.canvas;if(king.A.cut<=0&&g.globalAlpha>.9){const a=l*m.a+m.e,b=(l+w)*m.a+m.e;if((a<-1||b>c.width+1)&&Math.abs(m.b)<.01)__out[king.A.name+':'+s]=[Math.round(a),Math.round(b),c.width]}f(s,x,y)}}"); await run(p,140)
                for k in ("food","train","dress","play","pk","set"):
                    check(f"{size} {lang} opens {k}",await tap(p,k,touch)); await run(p,40); check(f"{size} {k} shows",(await peek(p))["sheet"]==k,await peek(p))
                    for a in await p.evaluate("king.ui.list().filter(a=>a.run).map(a=>[a.key,a.x,a.y,a.w,a.h,king.K.W,king.K.H])"):
                        if a[0] in("fly",) or (a[1]+a[3]<0): continue
                        if (await at(p,a[0])) and a[0] not in("gift","lamp","find0","find1","find2","think"): check(f"{size} {lang} {k}: {a[0]} inside",a[1]>=-1 and a[2]>=-6 and a[1]+a[3]<=a[5]+1 and a[2]+a[4]<=a[6]+14,a)
                    await tap(p,"close",touch); await run(p,30)
                await tap(p,"gift",touch); await run(p,60); await tap(p,"okay",touch); await run(p,30)
                for k in ("arm","race"): await p.evaluate("k=>king.A.go('duel',{i:4,kind:k})",k); await run(p,700); check(f"{size} {k} ends with a card",bool(await at(p,"again"))); await tap(p,"home",touch); await run(p,60)
                for k in ("leap","catch","fling"): await p.evaluate("k=>king.A.go('game',k)",k); await run(p,90); check(f"{size} {k} pause",await tap(p,"pause",touch)); await run(p,5); await tap(p,"go",touch); await run(p,30); await p.evaluate("king.game.hide()"); await run(p,5); check(f"{size} {k} pauses when hidden",bool(await at(p,"go"))); await tap(p,"home",touch); await run(p,60); check(f"{size} {k} home",(await peek(p))["scene"]=="home")
                out=await p.evaluate("__out"); out={k:v for k,v in out.items() if not k.startswith("game:")}; check(f"{size} {lang} texts inside",not out,out); check(f"{size} {lang} no errors",not p.errs,p.errs); await p.context.close()
        # 7. turning the phone in every scene
        p=await page(b,save=base); 
        for go in ("king.A.go('home')","king.A.go('game','leap')","king.A.go('game','catch')","king.A.go('game','fling')","king.A.go('duel',{i:2,kind:'arm'})","king.A.go('duel',{i:2,kind:'race'})"):
            await p.evaluate(go); await run(p,90); await p.set_viewport_size({"width":844,"height":390}); await p.wait_for_timeout(80); await run(p,60); w=await p.evaluate("[king.K.W,king.K.wide]"); await p.set_viewport_size({"width":390,"height":844}); await p.wait_for_timeout(80); await run(p,60); check("turning: "+go,w[1] and await p.evaluate("!king.K.wide"),w)
        check("turning no errors",not p.errs,p.errs); await p.context.close()
        # 8. a monkey: thousands of random taps, drags and keys
        for size,touch in (((390,844),True),((1280,720),False)):
            p=await page(b,size=size,save=dict(base,gold=3000,rank=4,str=60,spd=60,agi=60),touch=touch); r=await p.evaluate("""async([w,h])=>{king.hold(true);king.K.mute=true;const c=king.K.P.canvas,seen={},R=Math.random,ev=(t,x,y)=>c.dispatchEvent(new PointerEvent(t,{pointerId:1,clientX:x,clientY:y,bubbles:true,cancelable:true,pointerType:'touch',buttons:t==='pointerup'?0:1}));
              for(let i=0;i<6000;i++){let x=R()*w,y=R()*h;const L=king.ui.list();if(L.length&&R()<.5){const a=L[Math.floor(R()*L.length)];x=(a.x+a.w*R())/king.K.S;y=(a.y+a.h*R())/king.K.S}ev('pointerdown',x,y);if(R()<.4)for(let k=0;k<5;k++){x+=(R()-.5)*120;y+=(R()-.5)*120;ev('pointermove',x,y);king.tick(1/60)}ev('pointerup',x,y);if(R()<.05){const e=['Escape','Space','ArrowLeft','ArrowRight','Digit2','Enter'][Math.floor(R()*6)];dispatchEvent(new KeyboardEvent('keydown',{code:e}));dispatchEvent(new KeyboardEvent('keyup',{code:e}))}for(let k=0;k<1+R()*40;k++)king.tick(1/30);king.paint();const q=king.home.peek();seen[king.A.name+':'+(king.A.name==='home'?q.sheet||q.modal||(q.work?'work':'')||(q.dark?'dark':''):king.A.name==='game'?king.game.peek().id:'')]=1;if(i%60===0)await new Promise(r=>setTimeout(r,0))}
              const s=king.A.s;return [Object.keys(seen),s.gold,s.full,s.mood,s.rank,Object.values(s).some(v=>typeof v==='number'&&!Number.isFinite(v))]}""",list(size)); check("monkey kept a sound pet",r[1]>=0 and 12<=r[2]<=100 and 0<r[3]<=100 and not r[5],r); print("monkey",size,"saw",len(r[0]),r[0],"gold",r[1],"rank",r[4]); check("monkey no errors",not p.errs,p.errs[:3]); await p.context.close()
        await b.close(); print("passed",ok,"failed",bad)
asyncio.run(main())
