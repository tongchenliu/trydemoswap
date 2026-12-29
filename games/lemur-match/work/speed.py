from util import *
e=[]
M="""async()=>{const L=lemurmatch;L.hold=true;const r={};const run=(name,pre)=>{pre();const a=[];for(let i=0;i<240;i++){const t=performance.now();L.tick(1/60);L.draw();a.push(performance.now()-t);const s=L.state();if(!s.busy&&s.mode==='play'&&s.G.state==='go'&&name!=='idle'){const m=L.best();L.swap(m.a,m.b)}}a.sort((x,y)=>x-y);r[name]=[a[120],a[228],a[239]].map(x=>+x.toFixed(2))};
run('menu',()=>{L.menu();L.tick(.1);L.draw()});run('idle',()=>{L.begin(8,{seed:4});L.tick(2);L.draw()});run('play',()=>{L.begin(8,{seed:4});L.tick(2);L.draw()});
run('party',()=>{L.begin(17,{seed:4});L.tick(2);L.draw();const G=L.state().G;[4,1,2,3,4,1].forEach((s,i)=>{const p=G.P.filter(p=>p&&!p.v&&!p.n&&!p.b)[i*5];p.s=s;if(s==4)p.k=-1});L.sync();const o=G.options()[0];L.swap(o.a,o.b)});return r}"""
R="""()=>new Promise(ok=>{const L=lemurmatch;L.hold=false;L.begin(8,{seed:9});const a=[];let l=0;const f=n=>{if(l)a.push(n-l);l=n;const s=L.state();if(!s.busy&&s.G.state==='go'){const m=L.best();L.swap(m.a,m.b)}if(a.length<300)requestAnimationFrame(f);else{a.sort((x,y)=>x-y);ok([a[150],a[285],a[299]].map(x=>+x.toFixed(1)))}};requestAnimationFrame(f)})"""
with sync_playwright() as p:
    b=browser(p)
    for d,cpu in((3,1),(3,4)):
        q=page(b,390,844,e,d=d);c=q.context.new_cdp_session(q);c.send('Emulation.setCPUThrottlingRate',{'rate':cpu});print('390x844@%d cpu/%d  median, 95%%, worst ms'%(d,cpu),q.evaluate(M));print('   real frames',q.evaluate(R))
    q=page(b,1920,1080,e,touch=False);print('1920',q.evaluate(M))
    # sound
    b2=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox","--autoplay-policy=no-user-gesture-required"]);c=b2.new_context(viewport={'width':390,'height':844},has_touch=True,locale='zh-CN');c.add_init_script("window.n={o:0,b:0,s:[]};const A=window.AudioContext;window.AudioContext=function(...a){const c=new A(...a);n.c=c;const o=c.createOscillator.bind(c);c.createOscillator=()=>{const x=o();n.o++;n.s.push(x);return x};const bb=c.createBufferSource.bind(c);c.createBufferSource=()=>{n.b++;return bb()};return c}")
    q=c.new_page();q.on('pageerror',lambda x:e.append('snd '+str(x)));q.goto(U);q.wait_for_timeout(300);q.touchscreen.tap(195,330);q.wait_for_timeout(1500);print('sound',q.evaluate("[n.c&&n.c.state,n.o,n.b]"))
    for i in range(6):
        m=q.evaluate("()=>{const m=lemurmatch.best();if(m)lemurmatch.swap(m.a,m.b)}");q.wait_for_timeout(1500)
    print('sound after 6 moves',q.evaluate("[n.c.state,n.o,n.b]"));print(e)
