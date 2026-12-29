from util import *
SAVE='{"open":12,"st":[3,2,3,1,2,3,3,2,1,3,2],"best":7,"lose":[0,0,0,0,0,0,0,0,0,0,0,4],"said":{"helper":1,"two":1}}'
END="""([l,seed,win])=>{const L=lemurmatch;const G=L.begin(l,{seed:seed});for(let k=0;k<3000;k++){L.tick(.1);const s=L.state();if(s.mode!=='play'){L.tick(2.2);break}if(!s.busy&&G.state==='go'){const o=G.options();const m=win?L.best():o[o.length-1];L.swap(m.a,m.b)}}L.draw();return[L.state().mode,L.state().G.stars]}"""
def states(q,out):
    q.evaluate("lemurmatch.menu();lemurmatch.tick(1.6);lemurmatch.draw()");out.append(shot(q))
    q.evaluate("lemurmatch.begin(8,{seed:4});lemurmatch.tick(.9);lemurmatch.draw()");out.append(shot(q))
    q.evaluate("lemurmatch.tick(6.4);lemurmatch.draw()");out.append(shot(q))
    q.keyboard.press("p");q.evaluate("lemurmatch.draw()");out.append(shot(q))
    print(q.evaluate(END,[9,3,True]));out.append(shot(q))
    print(q.evaluate(END,[11,3,False]));out.append(shot(q))
    print(q.evaluate(END,[-1,3,False]));out.append(shot(q))
with sync_playwright() as p:
    b=browser(p);e=[]
    f=[];states(page(b,390,844,e,save=SAVE),f);sheet(f,'/tmp/m5a.jpg',4,(400,866))
    f=[];states(page(b,1280,720,e,touch=False,save=SAVE),f);sheet(f,'/tmp/m5b.jpg',2,(800,450))
    f=[];states(page(b,844,390,e,save=SAVE),f);sheet(f,'/tmp/m5c.jpg',2,(844,390))
    f=[];states(page(b,320,568,e,save=SAVE,loc='en-US'),f);sheet(f,'/tmp/m5d.jpg',4,(320,568))
    f=[];states(page(b,820,1180,e,save=SAVE),f);sheet(f,'/tmp/m5e.jpg',4,(410,590));print(e)
