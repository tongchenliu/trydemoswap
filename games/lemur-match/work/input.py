from util import *
import json
R=[];e=[]
def ok(n,c,x=''): R.append((n,bool(c)));print('OK ' if c else 'BAD',n,x)
S="()=>{const s=lemurmatch.state();return{mode:s.mode,paused:s.paused,busy:s.busy,moves:s.G.moves,line:s.line,first:s.first,mute:s.mute,level:s.G.level,endless:!!s.G.endless,score:s.G.score,open:s.save.open}}"
def st(q): return q.evaluate(S)
def rest(q):
    for _ in range(200):
        s=st(q)
        if not s['busy'] and not s['line']: return s
        q.wait_for_timeout(100)
    raise Exception('never at rest')
def pts(q):
    return q.evaluate("()=>{const m=lemurmatch.best();return[lemurmatch.px(m.a),lemurmatch.px(m.b)]}")
def tch(c,t,x,y,i=1): c.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[] if t=='touchEnd' else [{'x':x,'y':y,'id':i}]})
with sync_playwright() as p:
    b=browser(p)
    # finger
    q=page(b,390,844,e,hold=False);c=q.context.new_cdp_session(q)
    q.touchscreen.tap(195,340);q.wait_for_timeout(1500);s=rest(q);ok('tap on play starts level 1',s['mode']=='play' and s['level']==0,s)
    m0=s['moves'];a,d=pts(q);tch(c,'touchStart',*a);tch(c,'touchMove',(a[0]*.4+d[0]*.6),(a[1]*.4+d[1]*.6));tch(c,'touchEnd',0,0);s=rest(q);ok('swipe swaps',s['moves']==m0-1,s['moves'])
    m0=s['moves'];a,d=pts(q);q.touchscreen.tap(*a);q.wait_for_timeout(150);f=st(q)['first'];q.touchscreen.tap(*d);s=rest(q);ok('tap, tap swaps',s['moves']==m0-1 and f is not None,(f,s['moves']))
    a,d=pts(q);q.touchscreen.tap(*a);q.touchscreen.tap(*a);q.wait_for_timeout(200);ok('second tap on the same lets go',st(q)['first'] is None)
    # a swap that does nothing goes back
    bad=q.evaluate("()=>{const G=lemurmatch.state().G,o=G.options().map(m=>m.a+'-'+m.b);for(let i=0;i<G.V.length;i++){if(i%G.w===G.w-1)continue;}return null}") if False else q.evaluate("()=>{const G=lemurmatch.state().G,o={};G.options().forEach(m=>{o[m.a+'-'+m.b]=o[m.b+'-'+m.a]=1});const n=lemurmatch.state();const w=Math.round(Math.sqrt(G.V.length));for(let i=0;i<w-1;i++)if(!o[i+'-'+(i+1)]&&G.P[i].k!==G.P[i+1].k)return[lemurmatch.px(i),lemurmatch.px(i+1)]}")
    if bad:
        m0=st(q)['moves'];tch(c,'touchStart',*bad[0]);tch(c,'touchMove',*bad[1]);tch(c,'touchEnd',0,0);s=rest(q);ok('useless swap costs nothing',s['moves']==m0)
    # quick second swipe while busy
    m0=s['moves'];a,d=pts(q);tch(c,'touchStart',*a);tch(c,'touchMove',*d);tch(c,'touchEnd',0,0);q.wait_for_timeout(60);
    for k in range(6): tch(c,'touchStart',60+k*40,400);tch(c,'touchMove',60+k*40,460);tch(c,'touchEnd',0,0)
    s=rest(q);q.wait_for_timeout(600);s=rest(q);ok('wild swiping while busy breaks nothing',q.evaluate("lemurmatch.bad|0")==0 and s['moves']<=m0-1,s['moves'])
    # two fingers
    a,d=pts(q);c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':a[0],'y':a[1],'id':1}]});c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':a[0],'y':a[1],'id':1},{'x':300,'y':600,'id':2}]});c.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':d[0],'y':d[1],'id':1},{'x':200,'y':500,'id':2}]});c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});q.wait_for_timeout(300);s=rest(q);ok('two fingers: no error',s['mode'] in('play','won'))
    # hidden page
    q.evaluate("dispatchEvent(new Event('blur'))");q.wait_for_timeout(100);ok('losing focus pauses',st(q)['paused']);q.touchscreen.tap(195,398);q.wait_for_timeout(200);ok('go on button',not st(q)['paused'])
    q.evaluate("()=>{const s=lemurmatch.state();lemurmatch.begin(0,{seed:3})}");q.wait_for_timeout(1100)
    q.evaluate("()=>{lemurmatch.hold=true;for(let k=0;k<3000&&lemurmatch.state().mode==='play';k++){lemurmatch.tick(.1);const s=lemurmatch.state();if(!s.busy&&s.G.state==='go'){const m=lemurmatch.best();lemurmatch.swap(m.a,m.b)}}lemurmatch.tick(2);lemurmatch.hold=false}");s=st(q);ok('level 1 won',s['mode']=='won' and s['open']==2,s)
    q.reload();q.wait_for_timeout(400);ok('reload keeps progress',st(q)['open']==2)
    x=[z for z in q.evaluate("lemurmatch.state().btn.map(b=>[b.x+b.w/2,b.y+b.h/2,b.w])")];print('  menu buttons',len(x))
    # speaker icon
    q.touchscreen.tap(364,24);q.wait_for_timeout(100);ok('speaker icon mutes',st(q)['mute']);q.reload();q.wait_for_timeout(300);ok('mute is kept',st(q)['mute'])
    # mouse and keys
    q=page(b,1280,720,e,touch=False,hold=False);q.keyboard.press('Enter');q.wait_for_timeout(1100);s=rest(q);ok('Enter starts',s['mode']=='play')
    m0=s['moves'];a,d=pts(q);q.mouse.move(*a);q.mouse.down();q.mouse.move(*d,steps=4);q.mouse.up();s=rest(q);ok('mouse drag swaps',s['moves']==m0-1)
    m0=s['moves'];a,d=pts(q);q.mouse.click(*a);q.mouse.click(*d);s=rest(q);ok('click, click swaps',s['moves']==m0-1)
    def kbmove():
        h=q.evaluate("()=>{const s=lemurmatch.state(),m=lemurmatch.best(),W=s.vis;return{a:lemurmatch.px(m.a),b:lemurmatch.px(m.b),C:s.C*s.ui,bx:s.bx*s.ui,by:s.by*s.ui}}")
        f=lambda z:(round((z[0]-h['bx'])/h['C']-.5),round((z[1]-h['by'])/h['C']-.5));return f(h['a']),f(h['b'])
    m0=s['moves'];q.keyboard.press('ArrowRight');q.wait_for_timeout(50);A,B=kbmove();w=q.evaluate("Math.round(lemurmatch.state().G.V.length**.5)");x,y=w//2,w//2
    n=q.evaluate("()=>{const s=lemurmatch.state();return s.G.V.length}");print('  cells',n,A,B)
    gw=q.evaluate("()=>{let i=1;while(Math.abs(lemurmatch.px(i)[1]-lemurmatch.px(0)[1])<2)i++;return i}");gh=n//gw;x,y=gw//2,gh//2
    for _ in range(abs(A[0]-x)): q.keyboard.press('ArrowRight' if A[0]>x else 'ArrowLeft')
    for _ in range(abs(A[1]-y)): q.keyboard.press('ArrowDown' if A[1]>y else 'ArrowUp')
    q.keyboard.press(' ');q.wait_for_timeout(50);q.keyboard.press({(1,0):'ArrowRight',(-1,0):'ArrowLeft',(0,1):'ArrowDown',(0,-1):'ArrowUp'}[(B[0]-A[0],B[1]-A[1])]);s=rest(q);ok('arrows and space swap',s['moves']==m0-1,s['moves'])
    q.keyboard.press('p');ok('P pauses',st(q)['paused']);q.keyboard.press('p');ok('P goes on',not st(q)['paused']);q.keyboard.press('m');ok('M mutes',st(q)['mute']);q.keyboard.press('m');q.keyboard.press('r');q.wait_for_timeout(200);ok('R restarts',st(q)['score']==0);q.set_viewport_size({'width':500,'height':900});q.wait_for_timeout(1500);s=rest(q);m0=s['moves'];a,d=pts(q);q.mouse.move(*a);q.mouse.down();q.mouse.move(*d,steps=4);q.mouse.up();s=rest(q);ok('still works after a resize',s['moves']==m0-1)
    # broken and blocked storage
    for v in('garbage{{','null','[]','{"open":99,"st":"x","lose":7,"said":3,"best":"a"}','{"open":-4,"st":[9,-1,null]}'):
        q=page(b,390,844,e,save=v);q.evaluate("lemurmatch.menu();lemurmatch.tick(1);lemurmatch.draw();lemurmatch.begin(0);lemurmatch.tick(2);lemurmatch.draw()");o=q.evaluate("lemurmatch.state().save");ok('bad storage '+v[:24],1<=o['open']<=20,json.dumps(o)[:110])
    print('ERR',e);print('bad:',[n for n,k in R if not k])
