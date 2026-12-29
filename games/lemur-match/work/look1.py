from util import *
with sync_playwright() as p:
    b=browser(p);e=[];f=[]
    q=page(b,390,844,e);q.evaluate("lemurmatch.tick(1);lemurmatch.draw()");f.append(shot(q))
    for l in (0,2,4): q.evaluate("l=>{lemurmatch.begin(l,{seed:5});lemurmatch.tick(2.2);lemurmatch.draw()}",l);f.append(shot(q))
    sheet(f,'/tmp/m1.jpg',4);print(e)
